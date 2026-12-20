<template>
  <div class="app-container">
    <div class="app-card iframe-page">
      <p>page {{ id }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
// 路由配置了 props: true；iframe 页面同样能拿到路由 props
defineProps<{
  id?: string
}>()
</script>

<style scoped lang="scss">
.iframe-page p {
  margin: 0;
  color: var(--system-page-tip-color);
}
</style>
