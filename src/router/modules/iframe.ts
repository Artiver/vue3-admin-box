import type { RouteRecordRaw } from "vue-router"
import Layout from "@/layout/Layout.vue"

/**
 * meta.iframe 的页面不走 keep-alive，而是渲染在 router-view 之外、用 v-show 切换，
 * 切换标签时不卸载（适合内嵌第三方页面）。见 layout/usePageHosting.ts
 */
export default [
  {
    path: "/iframe",
    component: Layout,
    redirect: "/iframe/page",
    meta: { title: "嵌套页面", icon: "Link" },
    children: [
      {
        path: "page",
        component: () => import("@/views/iframe/IframeDemo.vue"),
        meta: { title: "Iframe", icon: "Link", cache: true },
      },
      {
        path: "page/:id",
        component: () => import("@/views/iframe/IframePage.vue"),
        meta: { title: "Page", icon: "Link", iframe: true, cache: true, hideMenu: true, activeMenu: "/iframe/page" },
        props: true,
      },
    ],
  },
] satisfies RouteRecordRaw[]
