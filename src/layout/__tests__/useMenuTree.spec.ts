import { describe, expect, it } from "vitest"
import type { RouteRecordRaw } from "vue-router"
import { buildMenuTree } from "@/layout/useMenuTree"

const Page = { render: () => null }

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: Page,
    redirect: "/dashboard",
    meta: { title: "首页", icon: "House" },
    children: [{ path: "dashboard", component: Page, meta: { title: "仪表盘", hideClose: true } }],
  },
  {
    path: "/editor",
    component: Page,
    redirect: "/editor/markdown",
    meta: { title: "编辑器", icon: "Edit" },
    children: [
      { path: "markdown", component: Page, meta: { title: "Markdown" } },
      { path: "monaco", component: Page, meta: { title: "Monaco" } },
    ],
  },
  {
    path: "/article",
    component: Page,
    meta: { title: "列表", icon: "List" },
    children: [
      { path: "list", component: Page, meta: { title: "Article" } },
      { path: "detail/:id", component: Page, meta: { title: "Detail", hideMenu: true } },
    ],
  },
  {
    path: "/single",
    component: Page,
    meta: { title: "单子节点", icon: "Notebook", alwaysShow: true },
    children: [{ path: "child", component: Page, meta: { title: "子节点" } }],
  },
  { path: "/login", component: Page, meta: { title: "登录", hideMenu: true } },
  { path: "/:pathMatch(.*)", redirect: "/404", meta: { hideMenu: true } },
]

describe("buildMenuTree", () => {
  it("过滤 hideMenu、上提单子节点、解析完整路径", () => {
    expect(buildMenuTree(routes)).toEqual([
      // 只有一个可见子节点：上提为叶子，继承父级 icon
      { path: "/dashboard", title: "仪表盘", icon: "House" },
      {
        path: "/editor",
        title: "编辑器",
        icon: "Edit",
        children: [
          { path: "/editor/markdown", title: "Markdown" },
          { path: "/editor/monaco", title: "Monaco" },
        ],
      },
      // detail 被隐藏后只剩 list 一个可见子节点，同样上提
      { path: "/article/list", title: "Article", icon: "List" },
      // alwaysShow：即使只有一个子节点也保留父级
      { path: "/single", title: "单子节点", icon: "Notebook", children: [{ path: "/single/child", title: "子节点" }] },
    ])
  })

  it("子路由使用绝对路径时直接采用", () => {
    const tree = buildMenuTree([
      {
        path: "/system",
        component: Page,
        meta: { title: "系统" },
        children: [
          { path: "/absolute", component: Page, meta: { title: "绝对路径" } },
          { path: "/another", component: Page, meta: { title: "另一个" } },
        ],
      },
    ])
    expect(tree[0]?.children?.map((node) => node.path)).toEqual(["/absolute", "/another"])
  })

  it("空路由表返回空数组", () => {
    expect(buildMenuTree([])).toEqual([])
  })
})
