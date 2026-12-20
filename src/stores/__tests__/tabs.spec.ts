import { beforeEach, describe, expect, it } from "vitest"
import { createPinia, setActivePinia } from "pinia"
import type { RouteMeta } from "vue-router"
import { useTabsStore } from "@/stores/tabs"
import type { TabInfo } from "@/stores/tabs"

function tab(path: string, meta: RouteMeta = {}): TabInfo {
  return { path, meta: { title: path, ...meta } }
}

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
})

describe("tabs store", () => {
  it("新增标签按路径去重，hideTabs 的页面不进入标签栏", () => {
    const store = useTabsStore()
    store.addTab(tab("/a"))
    store.addTab(tab("/a"))
    store.addTab(tab("/hidden", { hideTabs: true }))

    expect(store.tabs.map((t) => t.path)).toEqual(["/a"])
  })

  it("关闭标签：hideClose 的标签不可关闭", () => {
    const store = useTabsStore()
    store.addTab(tab("/home", { hideClose: true }))
    store.addTab(tab("/a"))
    store.addTab(tab("/b"))

    store.closeTab("/a")
    store.closeTab("/home")
    store.closeTab("/not-exists")

    expect(store.tabs.map((t) => t.path)).toEqual(["/home", "/b"])
  })

  it("cachedViews 由 meta.cache 派生，关闭标签后随之移除", () => {
    const store = useTabsStore()
    store.addTab(tab("/home", { hideClose: true }))
    store.addTab(tab("/a", { cache: true }))
    store.addTab(tab("/b", { cache: true }))
    store.addTab(tab("/c"))

    expect(store.cachedViews).toEqual(["/a", "/b"])

    store.closeTab("/a")
    expect(store.cachedViews).toEqual(["/b"])
  })
})
