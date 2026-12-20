<template>
  <div class="app-container">
    <div class="toolbar">
      <span class="toolbar-label">语言</span>
      <el-select v-model="language" class="language-select" placeholder="选择语言" filterable aria-label="选择代码语言">
        <el-option v-for="item in LANGUAGE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button :icon="Document" type="primary" plain @click="showContent">内容</el-button>
    </div>
    <div ref="container" class="editor" />
  </div>
</template>

<script setup lang="ts">
import { onActivated, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue"
import { ElNotification } from "element-plus"
import { Document } from "@element-plus/icons-vue"
// 按需引入：编辑器核心 + JS/TS 语言服务（IntelliSense、诊断）+ 语法高亮。
// 不要改成 `import * as monaco from "monaco-editor"`：那会引入全部语言、LSP 客户端和 4 种 worker（约 12 MB）。
// 子路径写法由包的 exports 映射（"./*" → "./esm/vs/*.js"）决定，不能带 esm/vs 前缀。
import * as monaco from "monaco-editor/editor/editor.api"
// editor.api 只含编辑器核心。补全列表、悬停文档、参数提示属于独立的 editor contribution，
// 而且 monaco.editor.create() 会在创建时快照贡献列表：必须在这之前注册，之后再导入不会作用于已创建的编辑器。
// 语言服务虽然能算出补全项，但缺少 suggestController 时界面上不会有任何提示。
import "monaco-editor/editor/contrib/suggest/browser/suggestController"
import "monaco-editor/editor/contrib/hover/browser/hoverContribution"
import "monaco-editor/editor/contrib/parameterHints/browser/parameterHints"
// 语言服务只提供补全、悬停、诊断等能力，不提供着色；着色必须注册下面的 definitions。
import "monaco-editor/languages/features/typescript/register"
// JSON 没有 definitions 目录，语法着色与校验都在 features/json 里注册，会额外带一个按需加载的 worker。
import "monaco-editor/languages/features/json/register"

// definitions/register 只登记语言元数据和懒加载器，真正的 Monarch 语法文件在首次用到该语言时才下载，
// 所以多注册几种语言只会让每个语法单独成一个按需 chunk，不会增大首屏。
// 需要更多语言时，照抄一行 `import "monaco-editor/languages/definitions/<目录>/register"`
// 并把对应条目补进 LANGUAGE_OPTIONS 即可（目录列表见 monaco-editor/esm/vs/languages/definitions）。
import "monaco-editor/languages/definitions/javascript/register"
import "monaco-editor/languages/definitions/typescript/register"
import "monaco-editor/languages/definitions/python/register"
import "monaco-editor/languages/definitions/java/register"
import "monaco-editor/languages/definitions/go/register"
import "monaco-editor/languages/definitions/cpp/register"
import "monaco-editor/languages/definitions/csharp/register"
import "monaco-editor/languages/definitions/rust/register"
import "monaco-editor/languages/definitions/php/register"
import "monaco-editor/languages/definitions/ruby/register"
import "monaco-editor/languages/definitions/kotlin/register"
import "monaco-editor/languages/definitions/swift/register"
import "monaco-editor/languages/definitions/sql/register"
import "monaco-editor/languages/definitions/shell/register"
import "monaco-editor/languages/definitions/html/register"
import "monaco-editor/languages/definitions/css/register"
import "monaco-editor/languages/definitions/yaml/register"
import "monaco-editor/languages/definitions/xml/register"
import "monaco-editor/languages/definitions/markdown/register"

interface LanguageOption {
  label: string
  value: string
}

const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { label: "JavaScript", value: "javascript" },
  { label: "TypeScript", value: "typescript" },
  { label: "Python", value: "python" },
  { label: "Java", value: "java" },
  { label: "Go", value: "go" },
  { label: "C", value: "c" },
  { label: "C++", value: "cpp" },
  { label: "C#", value: "csharp" },
  { label: "Rust", value: "rust" },
  { label: "PHP", value: "php" },
  { label: "Ruby", value: "ruby" },
  { label: "Kotlin", value: "kotlin" },
  { label: "Swift", value: "swift" },
  { label: "SQL", value: "sql" },
  { label: "Shell", value: "shell" },
  { label: "HTML", value: "html" },
  { label: "CSS", value: "css" },
  { label: "JSON", value: "json" },
  { label: "YAML", value: "yaml" },
  { label: "XML", value: "xml" },
  { label: "Markdown", value: "markdown" },
]

const container = useTemplateRef<HTMLElement>("container")
const language = ref("javascript")
let editor: monaco.editor.IStandaloneCodeEditor | null = null

// 切换语言只改 model 的语言标记，保留用户已经写下的代码。
watch(language, (current) => {
  const model = editor?.getModel()
  if (model && model.getLanguageId() !== current) {
    monaco.editor.setModelLanguage(model, current)
  }
  editor?.focus()
})

function showContent() {
  ElNotification({
    title: "Content",
    message: editor?.getValue() ?? "",
    type: "success",
  })
}

onMounted(() => {
  if (!container.value) {
    return
  }
  editor = monaco.editor.create(container.value, {
    theme: "vs",
    language: language.value,
    value: "const a = 1;",
  })
})

onBeforeUnmount(() => {
  editor?.getModel()?.dispose()
  editor?.dispose()
  editor = null
})

onActivated(() => editor?.focus())
</script>

<style scoped lang="scss">
// 编辑器填满 el-main 的剩余空间，而不是写死视口高度
.app-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--app-main-padding);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar-label {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.language-select {
  width: 180px;
}

.editor {
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-md);
  background-color: var(--app-card-background);
  box-shadow: var(--app-card-shadow);
}
</style>
