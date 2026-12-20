<template>
  <div class="app-container">
    <div class="app-card">
      <el-button type="primary" plain @click="toPage(1)">Page1</el-button>
      <el-button type="success" plain @click="toPage(2)">Page2</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router"

const router = useRouter()

// 目标页面带 meta.iframe，切换标签时不会卸载（见 layout/usePageHosting.ts）
function toPage(id: number) {
  router.push(`/iframe/page/${id}`)
}
</script>
