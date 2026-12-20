<template>
  <div class="tabs">
    <el-scrollbar class="scroll-container">
      <div v-for="tab in tabs" :key="tab.path" class="tags-view-item" :class="{ active: route.path === tab.path }">
        <router-link :to="{ path: tab.path, query: tab.query }">{{ tab.meta.title }}</router-link>
        <el-space :size="3">
          <el-icon v-if="route.path === tab.path" class="tags-view-item-refresh" @click.stop="reloadPage(tab.path)">
            <RefreshRight />
          </el-icon>
          <el-icon v-if="!tab.meta.hideClose" class="tags-view-item-close" @click.stop="closeTab(tab.path)">
            <Close />
          </el-icon>
        </el-space>
      </div>
    </el-scrollbar>
    <div class="handle">
      <el-dropdown placement="bottom">
        <div class="el-dropdown-link">
          <el-icon>
            <ArrowDown />
          </el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item :icon="Refresh" @click="reloadPage(route.path)">重新加载</el-dropdown-item>
            <el-dropdown-item :icon="CircleClose" :disabled="tabs.length < 3" @click="closeOthers">
              关闭其他标签
            </el-dropdown-item>
            <el-dropdown-item :icon="CircleClose" :disabled="tabs.length <= 1" @click="closeAll">
              关闭所有标签
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from "vue-router"
import { storeToRefs } from "pinia"
import { ArrowDown, CircleClose, Close, Refresh, RefreshRight } from "@element-plus/icons-vue"
import { reloadPage } from "./usePageHosting"
import { getHomePath } from "@/router/guards"
import { useTabsStore } from "@/stores/tabs"
import type { TabInfo } from "@/stores/tabs"

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()
const { tabs } = storeToRefs(tabsStore)

/** 关闭的是当前激活标签时，先跳到相邻标签（左侧，没有则回首页） */
function closeTab(path: string) {
  const tab = tabs.value.find((item) => item.path === path)
  if (!tab) {
    return
  }
  if (route.path === path) {
    const prev: TabInfo = tabs.value[tabs.value.indexOf(tab) - 1] ?? { path: getHomePath(router), meta: {} }
    router.push({ path: prev.path, query: prev.query ?? {} })
  }
  tabsStore.closeTab(path)
}

/** hideClose 的标签（首页）由 store 跳过，不会真的关闭 */
function closeOthers() {
  for (const tab of tabs.value) {
    if (tab.path !== route.path) {
      tabsStore.closeTab(tab.path)
    }
  }
}

function closeAll() {
  router.push(getHomePath(router))
  for (const tab of tabs.value) {
    tabsStore.closeTab(tab.path)
  }
}
</script>

<style scoped lang="scss">
.tabs {
  display: flex;
  justify-content: space-between;
  align-items: center;
  // 与 el-header 一样是固定高度的栏，不参与 el-main 的伸缩
  flex-shrink: 0;
  height: var(--app-tabs-height);
  background: var(--system-header-background);
  border-bottom: 1px solid var(--system-header-border-color);
  border-top: 1px solid var(--system-header-border-color);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  .handle {
    min-width: 50px;
    height: 100%;
    display: flex;
    align-items: center;

    .el-dropdown-link {
      height: 28px;
      width: 32px;
      margin-right: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: var(--app-radius-xs);
      transition: background-color 0.2s;

      &:hover {
        background-color: var(--system-header-item-hover-color);
      }
    }

    .el-icon {
      color: var(--system-header-text-color);
    }
  }
}

// 标签滚动区。el-scrollbar 自带 position: relative / overflow: hidden，
// 原生滚动条也由它的 hidden-default 隐藏，这里只需定高和禁止换行
.scroll-container {
  flex: 1;
  min-width: 0;
  height: 34px;
  white-space: nowrap;

  :deep(.el-scrollbar__bar) {
    bottom: 0;
  }
}

.tags-view-item {
  display: inline-flex;
  align-items: center;
  position: relative;
  cursor: pointer;
  // 总高 28px（含 1px 边框），在 34px 高的标签栏里上下各留 3px
  height: 28px;
  line-height: 26px;
  border: 1px solid var(--system-header-border-color);
  color: var(--system-header-text-color);
  background: var(--system-header-tab-background);
  padding: 0 8px;
  font-size: 12px;
  margin-left: 5px;
  margin-top: 3px;
  border-radius: var(--app-radius-sm);
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s;

  a {
    color: var(--system-header-text-color);
    height: 26px;
    display: inline-block;
    padding-left: 8px;
    padding-right: 8px;
  }

  &-refresh,
  &-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
  }

  &:first-of-type {
    margin-left: 15px;
  }

  &:last-of-type {
    margin-right: 15px;
  }

  &.active {
    background: var(--system-primary-color);
    border-color: var(--system-primary-color);
    color: var(--system-primary-text-color);

    a {
      color: var(--system-primary-text-color);
    }

    &:hover {
      background: var(--system-primary-color);
    }
  }

  &:hover {
    background-color: var(--system-header-item-hover-color);
  }
}
</style>
