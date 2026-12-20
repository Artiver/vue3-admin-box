<template>
  <el-container class="app-layout">
    <div v-if="isNarrow && !appStore.isCollapse" class="mask" @click="appStore.setCollapse(true)" />
    <el-aside
      :width="appStore.isCollapse ? 'var(--app-aside-collapsed-width)' : 'var(--app-aside-width)'"
      :class="appStore.isCollapse ? 'hide-aside' : 'show-side'"
    >
      <AppLogo v-if="appStore.other.showLogo" />
      <SidebarMenu />
    </el-aside>
    <el-container>
      <el-header>
        <AppHeader />
      </el-header>
      <TabsBar v-show="appStore.other.showTabs" />
      <el-main>
        <!-- iframe 页面渲染在 router-view 之外，切换标签时用 v-show 隐藏而不是卸载 -->
        <component
          v-for="path in iframePaths"
          :key="path"
          :is="iframeComponent(path)"
          v-show="isIframe && path === route.path"
        />
        <!-- hostFor 对 iframe 页面返回 undefined，渲染为注释节点；不要用 v-if 短路，否则 iframe 页面不会注册 -->
        <router-view v-slot="{ Component, route: viewRoute }">
          <transition name="fade-transform" mode="out-in">
            <keep-alive :include="tabsStore.cachedViews">
              <component :is="hostFor(Component, viewRoute.path)" :key="viewRoute.path" />
            </keep-alive>
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { watch } from "vue"
import { useRoute } from "vue-router"
import AppLogo from "./AppLogo.vue"
import AppHeader from "./AppHeader.vue"
import SidebarMenu from "./SidebarMenu.vue"
import TabsBar from "./TabsBar.vue"
import { useNarrowScreen } from "./useResponsive"
import { usePageHosting } from "./usePageHosting"
import { useAppStore } from "@/stores/app"
import { useTabsStore } from "@/stores/tabs"

const route = useRoute()
const appStore = useAppStore()
const tabsStore = useTabsStore()
const isNarrow = useNarrowScreen()
const { isIframe, iframePaths, hostFor, iframeComponent } = usePageHosting()

// 窄屏自动折叠侧栏，回到宽屏再展开
watch(isNarrow, (narrow) => appStore.setCollapse(narrow), { immediate: true })
</script>

<style scoped lang="scss">
.app-layout {
  height: 100%;
  // 页面级滚动一律交给 el-main，任何意外溢出都不会把文档撑出滚动条
  overflow: hidden;
}

.el-header {
  padding-left: 0;
  padding-right: 0;
}

.el-aside {
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  // 只过渡真正会变的两个属性：桌面端折叠是宽度，窄屏是左右位移
  transition:
    width 0.2s,
    left 0.2s;
}

// 不写 height：Element Plus 的 flex: auto 已让 el-main 填满剩余空间。
// 写成 100% 会把它的 flex 基准撑成整列高度，收缩时反而把标签栏压矮
.el-main {
  padding: 0;
  overflow-x: hidden;
  background-color: var(--system-container-background);
}

// 断点与 useResponsive.ts 的 NARROW_SCREEN_QUERY 保持一致
@media screen and (max-width: 1000px) {
  .el-aside {
    position: fixed;
    top: 0;
    left: 0;
    height: 100%;
    z-index: 1000;

    &.hide-aside {
      left: calc(var(--app-aside-width) * -1);
    }
  }

  .mask {
    position: fixed;
    inset: 0;
    z-index: 999;
    background: rgba(0, 0, 0, 0.5);
  }
}
</style>
