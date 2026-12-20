import { defineStore } from "pinia"
import type { LocationQuery, RouteMeta } from "vue-router"

/**
 * 标签页需要的最小路由信息
 */
export interface TabInfo {
  path: string
  meta: RouteMeta
  query?: LocationQuery
}

/**
 * 标签页是 keep-alive 的唯一真相来源：
 * 哪些页面需要缓存由标签的 meta.cache 派生，关闭标签即释放缓存。
 */
export const useTabsStore = defineStore("tabs", {
  state: () => ({
    tabs: [] as TabInfo[],
  }),
  getters: {
    /** 需要 keep-alive 的页面路径，同时也是页面包装组件的 name */
    cachedViews: (state) => state.tabs.filter((tab) => tab.meta.cache).map((tab) => tab.path),
  },
  actions: {
    hasTab(path: string) {
      return this.tabs.some((tab) => tab.path === path)
    },
    addTab(tab: TabInfo) {
      if (tab.meta.hideTabs || this.hasTab(tab.path)) {
        return
      }
      this.tabs.push(tab)
    },
    /** 关闭标签页；hideClose 的标签（首页）不可关闭 */
    closeTab(path: string) {
      this.tabs = this.tabs.filter((tab) => tab.path !== path || Boolean(tab.meta.hideClose))
    },
  },
  persist: true,
})
