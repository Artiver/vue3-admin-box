<template>
  <div class="dashboard-hero">
    <div class="dashboard-hero__intro">
      <div class="dashboard-hero__title">
        <h1>{{ dashboardHero.title }}</h1>
        <el-tag :type="dashboardHero.environmentType" effect="light" round>{{ dashboardHero.environment }}</el-tag>
      </div>
      <p>{{ dashboardHero.description }} · 数据更新于 {{ updatedAt }}</p>
    </div>
    <el-button type="primary" :loading="refreshing" @click="handleRefresh">
      <el-icon v-if="!refreshing"><Refresh /></el-icon>
      刷新数据
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue"
import { Refresh } from "@element-plus/icons-vue"
import { dashboardHero } from "../mock"

const refreshing = ref(false)
const updatedAt = ref(formatTime(new Date()))
let refreshTimer: number | undefined

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date)
}

/** 演示环境：仅模拟一次数据刷新 */
function handleRefresh() {
  if (refreshing.value) return
  refreshing.value = true
  window.clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(() => {
    refreshing.value = false
    updatedAt.value = formatTime(new Date())
  }, 600)
}

onBeforeUnmount(() => window.clearTimeout(refreshTimer))
</script>

<style scoped lang="scss">
.dashboard-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 18px 22px;
  border: 1px solid var(--app-card-border-color);
  border-radius: var(--app-radius-md);
  background:
    radial-gradient(
      1200px circle at 100% -20%,
      color-mix(in srgb, var(--system-primary-color) 16%, transparent),
      transparent 45%
    ),
    var(--app-card-background);
}

.dashboard-hero__title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--system-page-color);
  }
}

.dashboard-hero__intro p {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--system-page-tip-color);
}
</style>
