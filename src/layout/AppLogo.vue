<template>
  <div class="logo-container">
    <el-space :size="10">
      <img :src="logoUrl" alt="logo" />
      <h1 v-if="!appStore.isCollapse">{{ systemTitle }}</h1>
    </el-space>
  </div>
</template>

<script setup lang="ts">
import { systemTitle } from "@/config/index"
import { useAppStore } from "@/stores/app"

const appStore = useAppStore()

// 走 base 前缀，部署在子路径（GitHub Pages）时也能取到 public 下的静态资源
const logoUrl = `${import.meta.env.BASE_URL}favicon.svg`
</script>

<style scoped lang="scss">
.logo-container {
  // 不参与收缩，否则会被下方 height: 100% 的菜单滚动区挤压
  flex-shrink: 0;
  height: var(--app-header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  background-color: var(--system-logo-background);

  img {
    height: 20px;
    width: 20px;
  }

  h1 {
    font-size: 18px;
    white-space: nowrap;
    color: var(--system-logo-color);
  }
}
</style>
