<template>
  <div class="app-container x6-page">
    <aside class="x6-palette">
      <h2 class="x6-palette__title">图形</h2>
      <p class="x6-palette__tip">按住拖到右侧画布</p>
      <div class="x6-palette__list">
        <div
          v-for="item in palette"
          :key="item.key"
          class="x6-palette__item"
          @mousedown.prevent="startDrag(item, $event)"
        >
          <span
            class="x6-palette__preview"
            :class="`x6-palette__preview--${item.key}`"
            :style="{ color: item.color }"
          />
          <span>{{ item.label }}</span>
        </div>
      </div>
    </aside>

    <section class="x6-workspace">
      <header class="x6-toolbar">
        <el-button-group>
          <el-button :icon="RefreshLeft" :disabled="!canUndo" @click="undo">撤销</el-button>
          <el-button :icon="RefreshRight" :disabled="!canRedo" @click="redo">重做</el-button>
        </el-button-group>
        <el-button :icon="Delete" :disabled="!hasSelection" @click="removeSelected">删除</el-button>
        <el-button :icon="DeleteFilled" @click="clearCanvas">清空</el-button>
        <el-button :icon="Upload" @click="triggerImport">导入</el-button>
        <el-button :icon="Download" :disabled="nodeCount === 0 && edgeCount === 0" @click="exportJson">导出</el-button>
        <input ref="fileInput" type="file" accept=".json,application/json" hidden @change="onFileChange" />
        <span class="x6-toolbar__stats">节点 {{ nodeCount }} · 连线 {{ edgeCount }}</span>
        <span class="x6-toolbar__spacer" />
        <div class="x6-toolbar__zoom">
          <el-button :icon="ZoomOut" circle @click="zoomBy(-ZOOM_STEP)" />
          <span class="x6-toolbar__scale">{{ scalePercent }}%</span>
          <el-button :icon="ZoomIn" circle @click="zoomBy(ZOOM_STEP)" />
        </div>
      </header>

      <div class="x6-canvas-wrap">
        <div ref="container" class="x6-canvas" />
        <p v-if="nodeCount === 0" class="x6-empty">从左侧拖拽图形到画布，开始搭建流程图</p>
        <p class="x6-hint">左键拖拽空白区域框选 · 右键拖拽平移 · Ctrl/⌘ + 滚轮缩放 · 双击节点重命名</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onActivated, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue"
import { ElMessage, ElMessageBox } from "element-plus"
import {
  Delete,
  DeleteFilled,
  Download,
  RefreshLeft,
  RefreshRight,
  Upload,
  ZoomIn,
  ZoomOut,
} from "@element-plus/icons-vue"
import { Dnd, Graph, History, Keyboard, Selection, Snapline } from "@antv/x6"
import type { Cell, FromJSONData, NodeMetadata } from "@antv/x6"

interface PaletteItem {
  key: string
  label: string
  color: string
  create: () => NodeMetadata
}

interface ShapeConfig {
  key: string
  label: string
  color: string
  fill: string
  shape: "rect" | "circle" | "ellipse" | "polygon"
  width: number
  height: number
  body?: Record<string, unknown>
}

/** 连接桩：所有图形共用左右两个，hover 时由样式显示，避免改节点属性污染撤销栈 */
function createPorts(color: string): NodeMetadata["ports"] {
  const circle = { r: 5, magnet: true, stroke: color, strokeWidth: 1.5, fill: "#fff" }
  return {
    groups: {
      in: { position: "left", attrs: { circle } },
      out: { position: "right", attrs: { circle } },
    },
    items: [
      { id: "in", group: "in" },
      { id: "out", group: "out" },
    ],
  }
}

/** 每次拖拽都新建一份 metadata，避免多个节点共用同一份 attrs 对象 */
function createPaletteItem(config: ShapeConfig): PaletteItem {
  const { key, label, color, fill, shape, width, height, body = {} } = config
  return {
    key,
    label,
    color,
    create: () => ({
      shape,
      width,
      height,
      label,
      attrs: {
        body: { fill, stroke: color, strokeWidth: 1.5, ...body },
        text: { fill: "#1f2d3d", fontSize: 13, fontFamily: "PingFang SC, Microsoft YaHei, sans-serif" },
      },
      ports: createPorts(color),
    }),
  }
}

const palette: PaletteItem[] = [
  createPaletteItem({
    key: "rect",
    label: "矩形",
    color: "#5f95ff",
    fill: "#eef4ff",
    shape: "rect",
    width: 120,
    height: 48,
    body: { rx: 4, ry: 4 },
  }),
  createPaletteItem({
    key: "rounded",
    label: "圆角矩形",
    color: "#36b37e",
    fill: "#eaf8f1",
    shape: "rect",
    width: 120,
    height: 48,
    body: { rx: 12, ry: 12 },
  }),
  createPaletteItem({
    key: "circle",
    label: "圆形",
    color: "#ff9f43",
    fill: "#fff4e8",
    shape: "circle",
    width: 88,
    height: 88,
  }),
  createPaletteItem({
    key: "ellipse",
    label: "椭圆",
    color: "#8e7dff",
    fill: "#f1efff",
    shape: "ellipse",
    width: 120,
    height: 64,
  }),
  createPaletteItem({
    key: "diamond",
    label: "菱形",
    color: "#f56c6c",
    fill: "#fef0f0",
    shape: "polygon",
    width: 88,
    height: 88,
    body: { refPoints: "0,10 10,0 20,10 10,20 0,10" },
  }),
]

const MIN_SCALE = 0.5
const MAX_SCALE = 2
const ZOOM_STEP = 0.1

const container = useTemplateRef<HTMLDivElement>("container")
const fileInput = useTemplateRef<HTMLInputElement>("fileInput")
const nodeCount = ref(0)
const edgeCount = ref(0)
const hasSelection = ref(false)
const canUndo = ref(false)
const canRedo = ref(false)
const scale = ref(1)
const scalePercent = computed(() => Math.round(scale.value * 100))

let graph: Graph | null = null
let dnd: Dnd | null = null
let history: History | null = null

function syncStats() {
  nodeCount.value = graph?.getNodes().length ?? 0
  edgeCount.value = graph?.getEdges().length ?? 0
}

function syncSelection() {
  hasSelection.value = (graph?.getSelectedCellCount() ?? 0) > 0
}

function syncHistory() {
  canUndo.value = history?.canUndo() ?? false
  canRedo.value = history?.canRedo() ?? false
}

function syncScale() {
  scale.value = graph?.zoom() ?? 1
}

function syncAll() {
  syncStats()
  syncSelection()
  syncHistory()
  syncScale()
}

function startDrag(item: PaletteItem, e: MouseEvent) {
  if (!graph || !dnd || e.button !== 0) {
    return
  }
  // createNode 只创建节点不加入画布，拖拽结束后由 Dnd 克隆并落到目标位置
  dnd.start(graph.createNode(item.create()), e)
}

function undo() {
  history?.undo()
}

function redo() {
  history?.redo()
}

function removeSelected() {
  if (!graph) {
    return
  }
  const cells = graph.getSelectedCells()
  if (cells.length === 0) {
    return
  }
  graph.removeCells(cells)
  graph.cleanSelection()
  syncSelection()
}

async function clearCanvas() {
  if (!graph || graph.getCells().length === 0) {
    return
  }
  try {
    await ElMessageBox.confirm("清空画布会删除所有节点和连线，且无法撤销。", "清空画布", {
      type: "warning",
      confirmButtonText: "清空",
      cancelButtonText: "取消",
    })
  } catch {
    return
  }
  graph.clearCells()
  graph.cleanSelection()
  history?.clean()
  syncAll()
}

function zoomBy(delta: number) {
  if (!graph) {
    return
  }
  const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, graph.zoom() + delta))
  graph.zoomTo(next)
  syncScale()
}

function triggerImport() {
  fileInput.value?.click()
}

function exportJson() {
  if (!graph) {
    return
  }
  const json = JSON.stringify(graph.toJSON(), null, 2)
  const url = URL.createObjectURL(new Blob([json], { type: "application/json;charset=utf-8" }))
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").replace("T", "-").slice(0, 19)
  const link = document.createElement("a")
  link.href = url
  link.download = `x6-graph-${stamp}.json`
  document.body.append(link)
  link.click()
  link.remove()
  // 下载已交给浏览器，稍后释放 Blob URL
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function isGraphJSON(value: unknown): value is FromJSONData {
  if (Array.isArray(value)) {
    return true
  }
  return typeof value === "object" && value !== null && Array.isArray((value as { cells?: unknown }).cells)
}

async function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  // 清空 value，保证连续选择同一个文件也能再次触发 change
  input.value = ""
  if (!file || !graph) {
    return
  }

  let payload: unknown
  try {
    payload = JSON.parse(await file.text())
  } catch {
    ElMessage.error("解析失败：文件内容不是合法的 JSON")
    return
  }
  if (!isGraphJSON(payload)) {
    ElMessage.error("格式不正确：需要包含 cells 数组，或直接是节点/连线数组")
    return
  }

  if (graph.getCells().length > 0) {
    try {
      await ElMessageBox.confirm("导入会覆盖当前画布内容，且无法撤销。", "导入 JSON", {
        type: "warning",
        confirmButtonText: "导入",
        cancelButtonText: "取消",
      })
    } catch {
      return
    }
  }
  // 确认框打开期间页面可能已被卸载
  if (!graph) {
    return
  }

  try {
    graph.fromJSON(payload)
  } catch {
    ElMessage.error("导入失败：节点或连线数据不合法")
    return
  }
  graph.cleanSelection()
  // 导入等同于新建文档，清空撤销栈
  history?.clean()
  if (graph.getCells().length > 0) {
    graph.zoomToFit({ padding: 40, maxScale: 1 })
  }
  syncAll()
  ElMessage.success(`导入成功：${graph.getNodes().length} 个节点、${graph.getEdges().length} 条连线`)
}

async function renameNode(cell: Cell) {
  if (!cell.isNode()) {
    return
  }
  const current = cell.getAttrByPath<string>("text/text") ?? ""
  try {
    const { value } = await ElMessageBox.prompt("请输入节点名称", "重命名节点", {
      inputValue: current,
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputValidator: (val) => (val?.trim() ? true : "名称不能为空"),
    })
    const label = value?.trim()
    if (label) {
      cell.setAttrByPath("text/text", label)
    }
  } catch {
    // 用户取消
  }
}

function setupGraph() {
  if (!container.value) {
    return
  }
  graph = new Graph({
    container: container.value,
    autoResize: true,
    background: { color: "#f7f9fc" },
    grid: { visible: true, type: "dot", size: 16, args: { color: "#d7dfeb", thickness: 1 } },
    // 左键留给框选，平移放到右键拖拽
    panning: { enabled: true, eventTypes: ["rightMouseDown"] },
    mousewheel: { enabled: true, modifiers: ["ctrl", "meta"], factor: 1.1, minScale: MIN_SCALE, maxScale: MAX_SCALE },
    connecting: {
      snap: true,
      allowBlank: false,
      allowLoop: false,
      allowMulti: false,
      highlight: true,
      anchor: "center",
      connectionPoint: "boundary",
      router: "manhattan",
      connector: { name: "rounded", args: { radius: 8 } },
      createEdge() {
        return this.createEdge({
          attrs: { line: { stroke: "#5f95ff", strokeWidth: 1.5, targetMarker: { name: "block", size: 8 } } },
        })
      },
    },
  })

  graph.use(new Snapline({ enabled: true }))
  // pointerEvents: none 让选中框不遮挡连接桩，选中节点仍可直接拖动
  graph.use(new Selection({ enabled: true, rubberband: true, showNodeSelectionBox: true, pointerEvents: "none" }))
  history = new History({ enabled: true })
  graph.use(history)
  graph.use(new Keyboard({ enabled: true }))

  graph.bindKey(["delete", "backspace"], removeSelected)
  graph.bindKey(["ctrl+z", "meta+z"], undo)
  graph.bindKey(["ctrl+shift+z", "meta+shift+z", "ctrl+y", "meta+y"], redo)

  dnd = new Dnd({ target: graph })

  graph.on("cell:added", syncStats)
  graph.on("cell:removed", syncStats)
  graph.on("cell:selected", syncSelection)
  graph.on("cell:unselected", syncSelection)
  graph.on("scale", syncScale)
  graph.on("cell:dblclick", async ({ cell }) => {
    await renameNode(cell)
  })
  history.on("change", syncHistory)

  syncAll()
}

onMounted(setupGraph)

// keep-alive 切回来时容器尺寸恢复，手动同步一次避免画布停留在隐藏时的尺寸
onActivated(() => {
  if (!graph || !container.value) {
    return
  }
  const { clientWidth, clientHeight } = container.value
  // 过渡未结束或容器被隐藏时尺寸可能为 0，此时不覆盖画布大小
  if (clientWidth > 0 && clientHeight > 0) {
    graph.resize(clientWidth, clientHeight)
  }
})

onBeforeUnmount(() => {
  dnd?.dispose()
  dnd = null
  graph?.dispose()
  graph = null
  history = null
})
</script>

<style scoped lang="scss">
.x6-page {
  height: 100%;
  display: flex;
  gap: var(--app-main-padding);
}

// 左侧图形库
.x6-palette {
  width: 160px;
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 14px 12px;
  overflow-y: auto;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-md);
  background-color: var(--app-card-background);
  box-shadow: var(--app-card-shadow);
}

.x6-palette__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--system-page-color);
}

.x6-palette__tip {
  margin: 4px 0 12px;
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.x6-palette__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.x6-palette__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-sm);
  font-size: 13px;
  color: var(--system-page-color);
  cursor: grab;
  user-select: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  &:hover {
    border-color: var(--system-primary-color);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }

  &:active {
    cursor: grabbing;
  }
}

.x6-palette__preview {
  width: 30px;
  height: 22px;
  flex: none;
  border: 2px solid currentColor;
  border-radius: 3px;
  background-color: color-mix(in srgb, currentColor 12%, transparent);

  &--rounded {
    border-radius: 9px;
  }

  &--circle {
    width: 22px;
    height: 22px;
    border-radius: 50%;
  }

  &--ellipse {
    height: 20px;
    border-radius: 50%;
  }

  &--diamond {
    width: 18px;
    height: 18px;
    margin: 0 6px;
    border-radius: 2px;
    transform: rotate(45deg);
  }
}

// 右侧画布区
.x6-workspace {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-md);
  background-color: var(--app-card-background);
  box-shadow: var(--app-card-shadow);
}

.x6-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--system-page-border-color);
}

.x6-toolbar__stats {
  font-size: 12px;
  color: var(--system-page-tip-color);
}

.x6-toolbar__spacer {
  flex: 1;
}

.x6-toolbar__zoom {
  display: flex;
  align-items: center;
  gap: 6px;
}

.x6-toolbar__scale {
  min-width: 44px;
  font-size: 12px;
  color: var(--system-page-tip-color);
  text-align: center;
}

.x6-canvas-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
}

.x6-canvas {
  width: 100%;
  height: 100%;
}

.x6-empty,
.x6-hint {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  font-size: 13px;
  color: #8a94a6;
  white-space: nowrap;
}

.x6-empty {
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 14px;
}

.x6-hint {
  bottom: 12px;
  padding: 4px 12px;
  border-radius: 999px;
  background-color: rgb(255 255 255 / 80%);
}

// 连接桩默认隐藏，hover 节点时再显示；用样式而非节点属性，避免 hover 产生撤销记录
:deep(.x6-port-body) {
  visibility: hidden;
}

:deep(.x6-node:hover .x6-port-body) {
  visibility: visible;
}
</style>
