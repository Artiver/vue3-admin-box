<template>
  <div class="app-container">
    <h1 id="markdown-title">Title</h1>
    <div ref="container" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue"
import Vditor from "vditor"
import "vditor/dist/index.css"

const container = useTemplateRef<HTMLElement>("container")
// vditor 运行时会从 CDN（默认 unpkg）加载 lute / katex 等资源；内网部署时把 cdn 选项指向本地静态目录
let vditor: Vditor | null = null

onMounted(() => {
  if (!container.value) {
    return
  }
  vditor = new Vditor(container.value, {
    cache: { enable: false },
  })
})

// 页面被 keep-alive 缓存，关闭标签时才会走到这里；不销毁会泄漏编辑器实例
onBeforeUnmount(() => {
  vditor?.destroy()
  vditor = null
})
</script>

<style scoped lang="scss">
#markdown-title {
  text-align: center;
}

// vditor 由脚本动态创建，样式需要穿透 scoped；外框跟随全局卡片圆角
:deep(.vditor) {
  overflow: hidden;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-md);
  background-color: var(--app-card-background);
  box-shadow: var(--app-card-shadow);
}
</style>
