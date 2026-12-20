<template>
  <div class="layout-container flex center">
    <div class="error-page">
      <img class="error-page-image" :src="image" :alt="title" :style="imageWidth ? { width: imageWidth } : undefined" />
      <div class="error-page-content">
        <div class="error-page-title">{{ title }}</div>
        <div class="error-page-desc">{{ description }}</div>
        <el-button type="primary" round @click="router.push(homePath)">跳转首页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router"
import { getHomePath } from "@/router/guards"

/** 404 / 401 等错误页的通用外壳 */
defineProps<{
  image: string
  title: string
  description: string
  /** 默认 600px，小图可显式指定 */
  imageWidth?: string
}>()

const router = useRouter()
const homePath = getHomePath(router)
</script>

<style scoped lang="scss">
.error-page {
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;

  &-image {
    width: 600px;
    max-width: 60vw;
  }

  &-content {
    width: 190px;
    padding: 30px 0;
    overflow: hidden;
  }

  &-title {
    font-size: 32px;
    font-weight: bold;
    line-height: 40px;
    color: var(--system-primary-color);
    margin-bottom: 20px;
    animation: slide-up 0.5s both;
  }

  &-desc {
    font-size: 13px;
    line-height: 21px;
    color: var(--system-page-tip-color);
    margin-bottom: 30px;
    animation: slide-up 0.5s 0.2s both;
  }
}

@keyframes slide-up {
  from {
    transform: translateY(60px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
