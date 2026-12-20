import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import { createPinia, setActivePinia } from "pinia"
import { createCommentVNode, defineComponent, h, KeepAlive, nextTick, onMounted, onUnmounted, watch } from "vue"
import type { VNode } from "vue"
import { createMemoryHistory, createRouter, RouterView, useRoute } from "vue-router"
import { reloadPage, usePageHosting } from "@/layout/usePageHosting"
import { useTabsStore } from "@/stores/tabs"

/** 当前仍存活（未被卸载）的页面实例数，用来验证 keep-alive 与释放 */
let alive = 0

/** 模拟业务页面：接收路由 props（id），并记录自己的挂载/卸载 */
const Page = defineComponent({
  props: { id: { type: String, default: "" } },
  setup(props) {
    onMounted(() => {
      alive++
    })
    onUnmounted(() => {
      alive--
    })
    return () => h("span", { class: "page", "data-id": props.id })
  },
})

/**
 * 复刻 Layout.vue 中与页面承载相关的渲染结构：
 * iframe 页面渲染在 router-view 之外，其余页面经包装组件交给 keep-alive。
 */
const Harness = defineComponent({
  setup() {
    const route = useRoute()
    const tabs = useTabsStore()
    const { isIframe, iframePaths, hostFor, iframeComponent } = usePageHosting()
    // 真实应用里由 router/guards.ts 同步标签，这里做最小模拟
    watch(
      () => route.path,
      (path) => tabs.addTab({ path, meta: route.meta }),
      { immediate: true },
    )

    return () =>
      h("div", [
        ...iframePaths.map((path) =>
          h(iframeComponent(path)!, {
            key: path,
            style: { display: isIframe.value && path === route.path ? "" : "none" },
          }),
        ),
        h(RouterView, null, {
          // 与 Layout.vue 一致：hostFor 对 iframe 页面返回 undefined，`<component :is="undefined">` 渲染为注释节点
          default: ({ Component, route: viewRoute }: { Component: VNode; route: { path: string } }) =>
            h(KeepAlive, { include: tabs.cachedViews }, [
              hostFor(Component, viewRoute.path)
                ? h(hostFor(Component, viewRoute.path)!, { key: viewRoute.path })
                : createCommentVNode("v-if", true),
            ]),
        }),
      ])
  },
})

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: "/a", component: Page, meta: { title: "A", cache: true } },
    { path: "/b/:id", component: Page, meta: { title: "B", iframe: true, cache: true }, props: true },
    { path: "/c/:id", component: Page, meta: { title: "C", cache: true }, props: true },
  ],
})

let wrapper: ReturnType<typeof mount>

async function go(path: string) {
  await router.push(path)
  await flushPromises()
}

/** 处于 display: none 之外的页面元素（keep-alive 中失活的实例不在 DOM 里） */
function visiblePages() {
  return wrapper.findAll(".page").filter((el) => el.attributes("style") !== "display: none;")
}

// usePageHosting 的缓存是模块级单例，因此整个文件只挂载一次，下面的用例按顺序组成一条流程
beforeAll(async () => {
  const pinia = createPinia()
  setActivePinia(pinia)
  await router.push("/a")
  await router.isReady()
  wrapper = mount(Harness, { global: { plugins: [pinia, router] } })
  await flushPromises()
})

afterAll(() => {
  wrapper.unmount()
})

describe("usePageHosting", () => {
  it("普通页面经包装组件渲染，路由 props 透传到页面", () => {
    expect(visiblePages()).toHaveLength(1)
    expect(wrapper.find(".page").attributes("data-id")).toBe("")
    expect(alive).toBe(1)
    expect(useTabsStore().tabs.map((t) => t.path)).toEqual(["/a"])
  })

  it("同一路由不同参数各占一个缓存实例，切回旧标签时实例未卸载", async () => {
    await go("/c/1")
    expect(wrapper.find(".page").attributes("data-id")).toBe("1")
    await go("/c/2")
    expect(wrapper.find(".page").attributes("data-id")).toBe("2")
    await go("/a")
    expect(wrapper.find(".page").attributes("data-id")).toBe("")
    // /a、/c/1、/c/2 三个实例都在 keep-alive 缓存里
    expect(alive).toBe(3)
    expect(useTabsStore().cachedViews).toEqual(["/a", "/c/1", "/c/2"])
  })

  it("iframe 页面渲染在 router-view 之外，切换标签时只隐藏不卸载", async () => {
    await go("/b/1")
    // router-view 不渲染 iframe 页面，只有注册到外层的实例可见
    expect(visiblePages()).toHaveLength(1)
    expect(visiblePages()[0]?.attributes("data-id")).toBe("1")
    expect(alive).toBe(4)

    await go("/a")
    // /b/1 仍在 DOM 中，只是 display: none
    expect(wrapper.findAll(".page")).toHaveLength(2)
    expect(visiblePages()).toHaveLength(1)
    expect(visiblePages()[0]?.attributes("data-id")).toBe("")
    expect(alive).toBe(4)
  })

  it("reloadPage 重新挂载页面组件，包装组件本身保留在缓存中", async () => {
    const before = alive
    await reloadPage("/a")
    await nextTick()
    // 旧实例卸载、新实例挂载，存活数不变
    expect(alive).toBe(before)
    expect(visiblePages()[0]?.attributes("data-id")).toBe("")

    // 未注册过的路径不会报错也不会有副作用
    await reloadPage("/not-registered")
    expect(alive).toBe(before)
  })

  it("关闭标签后释放对应缓存：keep-alive 实例卸载、iframe 页面移出 DOM", async () => {
    const tabs = useTabsStore()
    expect(alive).toBe(4)

    tabs.closeTab("/c/1")
    await nextTick()
    expect(alive).toBe(3)
    expect(tabs.cachedViews).not.toContain("/c/1")

    tabs.closeTab("/b/1")
    await nextTick()
    // 剩下 /a（激活）与 /c/2（缓存中，不在 DOM 里）
    expect(wrapper.findAll(".page")).toHaveLength(1)
    expect(alive).toBe(2)
  })
})
