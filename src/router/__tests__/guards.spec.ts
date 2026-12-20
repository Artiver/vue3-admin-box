import { beforeEach, describe, expect, it } from "vitest"
import { createPinia, setActivePinia } from "pinia"
import { createMemoryHistory, createRouter } from "vue-router"
import type { Router } from "vue-router"
import { getHomePath, setupRouterGuards } from "@/router/guards"
import { useTabsStore } from "@/stores/tabs"
import { useUserStore } from "@/stores/user"

const Page = { render: () => null }

function createTestRouter(): Router {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/",
        redirect: "/home",
        meta: { title: "首页" },
        children: [{ path: "home", component: Page, meta: { title: "主页", hideClose: true } }],
      },
      { path: "/login", component: Page, meta: { title: "登录", hideTabs: true } },
      { path: "/protected", component: Page, meta: { title: "机密", cache: true } },
      { path: "/hidden", component: Page, meta: { hideTabs: true } },
    ],
  })
  setupRouterGuards(router)
  return router
}

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
  document.title = ""
})

describe("getHomePath", () => {
  it("取根路由的 redirect 作为首页路径", () => {
    expect(getHomePath(createTestRouter())).toBe("/home")
  })
})

describe("router guards", () => {
  it("未登录访问受保护页面时重定向到 /login", async () => {
    const router = createTestRouter()
    await router.push("/protected")

    expect(router.currentRoute.value.path).toBe("/login")
  })

  it("未登录可以访问白名单页面", async () => {
    const router = createTestRouter()
    await router.push("/login")

    expect(router.currentRoute.value.path).toBe("/login")
  })

  it("已登录访问 /login 时回到首页", async () => {
    useUserStore().token = "token"
    const router = createTestRouter()
    await router.push("/login")

    expect(router.currentRoute.value.path).toBe("/home")
  })

  it("导航后同步标签页：首页标签自动补齐，hideTabs 的页面不进标签", async () => {
    useUserStore().token = "token"
    const router = createTestRouter()
    const tabs = useTabsStore()

    await router.push("/hidden")
    expect(tabs.tabs.map((t) => t.path)).toEqual(["/home"])
    // 首页标签带 hideClose，不可关闭
    expect(tabs.tabs[0]?.meta.hideClose).toBe(true)

    await router.push("/protected")
    expect(tabs.tabs.map((t) => t.path)).toEqual(["/home", "/protected"])

    // 退出登录后标签清空，下一次导航再次补齐首页
    useUserStore().logOut()
    expect(tabs.tabs).toHaveLength(0)
    await router.push("/protected")
    expect(tabs.tabs.map((t) => t.path)).toEqual(["/home", "/protected"])
  })

  it("根据路由 meta.title 设置页面标题", async () => {
    useUserStore().token = "token"
    const router = createTestRouter()
    await router.push("/protected")

    expect(document.title).toBe("机密 - Manage System")
  })
})
