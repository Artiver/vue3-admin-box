import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import { createPinia, setActivePinia } from "pinia"
import { defineComponent, h, nextTick } from "vue"
import { RouterView } from "vue-router"
import { applyTheme } from "@/theme/useTheme"
import router from "@/router"
import { useAppStore } from "@/stores/app"
import { useTabsStore } from "@/stores/tabs"
import { useUserStore } from "@/stores/user"

/**
 * 与 App.vue 一致：Layout 必须由外层 <router-view> 渲染，
 * 否则 Layout 内部的 RouterView 拿不到 viewDepthKey，会渲染 matched[0]（Layout 自己）导致无限嵌套。
 */
const Root = defineComponent({
  render: () => h(RouterView),
})

/** jsdom 没有 ResizeObserver / matchMedia，Element Plus 与 VueUse 依赖它们 */
let mediaListeners: Array<(event: { matches: boolean }) => void> = []
/** 组件树里的任何运行时错误都算失败 */
const capturedErrors: unknown[] = []

beforeEach(() => {
  mediaListeners = []
  capturedErrors.length = 0
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => mediaListeners.push(listener),
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }))
  setActivePinia(createPinia())
  localStorage.clear()
  document.body.removeAttribute("style")
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ""
  expect(capturedErrors).toEqual([])
})

async function mountApp(path: string) {
  useUserStore().token = "token"
  applyTheme(useAppStore().theme.state)
  await router.push(path)
  await router.isReady()
  const wrapper = mount(Root, {
    attachTo: document.body,
    global: { plugins: [router], config: { errorHandler: (err: unknown) => capturedErrors.push(err) } },
  })
  await flushPromises()
  return wrapper
}

function setNarrowScreen(narrow: boolean) {
  for (const listener of mediaListeners) {
    listener({ matches: narrow })
  }
}

function tabTitles(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll(".tags-view-item a").map((el) => el.text())
}

describe("Layout（真实路由 + Element Plus 组件的冒烟测试）", () => {
  it("菜单、标签、页面内容与首页标签的不可关闭性", async () => {
    const wrapper = await mountApp("/dashboard")

    // 菜单：单子节点已上提（/article、/iframe 各只有一个可见子页面），隐藏页面不显示
    const menuTitles = wrapper
      .findAll(".layout-menu > .el-menu-item, .layout-menu > .el-sub-menu > .el-sub-menu__title")
      .map((el) => el.text())
    expect(menuTitles).toEqual(["仪表盘", "编辑器", "文章", "Iframe", "用户信息"])
    expect(wrapper.findAll(".el-sub-menu .el-menu-item").map((el) => el.text())).toEqual(["Markdown", "Monaco", "X6"])
    // 当前菜单项高亮
    expect(wrapper.find(".el-menu-item.is-active").text()).toBe("仪表盘")

    // 首页标签自动补齐，且没有关闭按钮
    expect(tabTitles(wrapper)).toEqual(["仪表盘"])
    expect(wrapper.find(".tags-view-item-close").exists()).toBe(false)
    expect(wrapper.find(".tags-view-item-refresh").exists()).toBe(true)

    // 页面内容渲染
    expect(wrapper.findAll(".stat-card")).toHaveLength(4)
    expect(document.title).toBe("仪表盘 - Manage System")

    // 进入其他页面后新增标签
    await router.push("/iframe/page")
    await flushPromises()
    expect(tabTitles(wrapper)).toEqual(["仪表盘", "Iframe"])
    expect(wrapper.text()).toContain("Page1")

    // iframe 页面：标签可见，页面渲染在 router-view 之外
    await router.push("/iframe/page/1")
    await flushPromises()
    expect(tabTitles(wrapper)).toEqual(["仪表盘", "Iframe", "Page"])
    const iframePage = () => wrapper.findAll(".app-container").find((el) => el.text().includes("page 1"))
    expect(iframePage()).toBeDefined()
    expect(iframePage()?.isVisible()).toBe(true)
    // 隐藏页面的路由通过 activeMenu 让父级菜单保持高亮
    expect(wrapper.find(".el-menu-item.is-active").text()).toBe("Iframe")

    // 切回首页：iframe 页面只是隐藏，不卸载
    await router.push("/dashboard")
    await flushPromises()
    expect(iframePage()?.isVisible()).toBe(false)
    expect(wrapper.findAll(".stat-card")).toHaveLength(4)

    // 关闭标签后对应缓存被释放
    useTabsStore().closeTab("/iframe/page/1")
    await nextTick()
    expect(tabTitles(wrapper)).toEqual(["仪表盘", "Iframe"])
    expect(iframePage()).toBeUndefined()

    wrapper.unmount()
  })

  it("用户信息路由：渲染资料页并进入标签页", async () => {
    const wrapper = await mountApp("/user/info")

    expect(tabTitles(wrapper)).toEqual(["仪表盘", "用户信息"])
    expect(wrapper.find(".user-page").text()).toContain("管理员")
    expect(wrapper.find(".user-page").text()).toContain("基本资料")
    expect(document.title).toBe("用户信息 - Manage System")

    wrapper.unmount()
  })

  it("404 / 401 直接复用 ErrorPage，路由 props 生效", async () => {
    const wrapper = await mountApp("/404")
    expect(wrapper.find(".error-page-title").text()).toBe("页面不存在！")
    expect(wrapper.find(".error-page-image").attributes("src")).toContain("404")

    await router.push("/401")
    await flushPromises()
    expect(wrapper.find(".error-page-title").text()).toBe("无权限访问！")

    wrapper.unmount()
  })

  it("窄屏下侧栏自动折叠并显示遮罩，回到宽屏再展开", async () => {
    const wrapper = await mountApp("/dashboard")

    expect(useAppStore().isCollapse).toBe(false)
    expect(wrapper.find(".mask").exists()).toBe(false)

    setNarrowScreen(true)
    await nextTick()
    expect(useAppStore().isCollapse).toBe(true)
    expect(wrapper.find(".el-aside").classes()).toContain("hide-aside")

    // 已折叠时遮罩不显示；手动展开后才出现，点击遮罩再次折叠
    useAppStore().setCollapse(false)
    await nextTick()
    expect(wrapper.find(".mask").exists()).toBe(true)
    await wrapper.find(".mask").trigger("click")
    expect(useAppStore().isCollapse).toBe(true)

    setNarrowScreen(false)
    await nextTick()
    expect(useAppStore().isCollapse).toBe(false)

    wrapper.unmount()
  })

  it("布局开关直接绑定 store：关闭标签栏后不再显示", async () => {
    const wrapper = await mountApp("/dashboard")

    expect(wrapper.find(".tabs").isVisible()).toBe(true)
    useAppStore().other.showTabs = false
    await nextTick()
    expect(wrapper.find(".tabs").isVisible()).toBe(false)

    wrapper.unmount()
  })
})
