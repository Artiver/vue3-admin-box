import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import { createMemoryHistory, createRouter } from "vue-router"
import { ElMessageBox } from "element-plus"
import ArticleList from "../ArticleList.vue"
import ArticleDetail from "../ArticleDetail.vue"
import { articles } from "../mock"

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/article/list", component: ArticleList },
      { path: "/article/detail/:id", component: ArticleDetail, props: true },
    ],
  })
}

async function mountList() {
  const router = makeRouter()
  await router.push("/article/list")
  await router.isReady()
  const wrapper = mount(ArticleList, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

beforeEach(() => {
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
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ""
})

describe("ArticleList", () => {
  it("渲染富列表与带图标的查看/编辑/删除按钮", async () => {
    const { wrapper } = await mountList()
    expect(wrapper.text()).toContain(articles[0]!.title)
    expect(wrapper.text()).toContain("共 8 篇文章")

    const actionButtons = wrapper.findAll("button").filter((button) => ["查看", "编辑", "删除"].includes(button.text()))
    expect(actionButtons).toHaveLength(15)
    expect(actionButtons.slice(0, 3).map((button) => button.text())).toEqual(["查看", "编辑", "删除"])
    actionButtons.forEach((button) => expect(button.find(".el-icon").exists()).toBe(true))
  })

  it("查看按钮跳转到详情页", async () => {
    const { wrapper, router } = await mountList()
    const view = wrapper.findAll("button").find((button) => button.text() === "查看")
    await view?.trigger("click")
    await flushPromises()
    expect(router.currentRoute.value.path).toBe("/article/detail/1")
  })

  it("编辑按钮打开编辑弹窗，保存后更新标题", async () => {
    const { wrapper } = await mountList()
    const edit = wrapper.findAll("button").find((button) => button.text() === "编辑")
    await edit?.trigger("click")
    await flushPromises()

    const dialog = document.querySelector(".el-dialog") as HTMLElement
    expect(dialog).toBeTruthy()
    expect(dialog.textContent).toContain("编辑文章")

    const titleInput = dialog.querySelector("input") as HTMLInputElement
    titleInput.value = "新的标题"
    titleInput.dispatchEvent(new Event("input"))
    await flushPromises()

    const save = Array.from(dialog.querySelectorAll("button")).find((button) => button.textContent?.trim() === "保存")
    save?.click()
    await flushPromises()
    expect(wrapper.text()).toContain("新的标题")
  })

  it("删除按钮确认后移除对应行", async () => {
    vi.spyOn(ElMessageBox, "confirm").mockResolvedValue("confirm")
    const { wrapper } = await mountList()
    const before = wrapper.text()
    expect(before).toContain(articles[0]!.title)

    const remove = wrapper.findAll("button").find((button) => button.text() === "删除")
    await remove?.trigger("click")
    await flushPromises()
    expect(wrapper.text()).not.toContain(articles[0]!.title)
    expect(ElMessageBox.confirm).toHaveBeenCalled()
  })
})

describe("ArticleDetail", () => {
  it("渲染文章详情与评论模块", async () => {
    const router = makeRouter()
    await router.push("/article/detail/2")
    await router.isReady()
    const wrapper = mount(ArticleDetail, { props: { id: "2" }, global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.find("h1").text()).toBe(articles[1]!.title)
    expect(wrapper.text()).toContain("评论")
    expect(wrapper.text()).toContain("4 评论")
    expect(wrapper.findAll(".comments__item")).toHaveLength(4)
    expect(wrapper.text()).toContain("目录")
  })

  it("发表评论后出现在列表顶部，点赞会累加", async () => {
    const router = makeRouter()
    await router.push("/article/detail/1")
    await router.isReady()
    const wrapper = mount(ArticleDetail, { props: { id: "1" }, global: { plugins: [router] } })
    await flushPromises()

    const textarea = wrapper.find("textarea")
    await textarea.setValue("这是一条测试评论")
    const submit = wrapper.findAll("button").find((button) => button.text() === "发表评论")
    await submit?.trigger("click")
    await flushPromises()

    expect(wrapper.findAll(".comments__item")).toHaveLength(5)
    expect(wrapper.find(".comments__content").text()).toContain("这是一条测试评论")

    const like = wrapper.find(".comments__item .comments__actions button")
    const before = Number(like.text())
    await like.trigger("click")
    expect(Number(wrapper.find(".comments__item .comments__actions button").text())).toBe(before + 1)
  })
})
