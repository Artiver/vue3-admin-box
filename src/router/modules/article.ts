import type { RouteRecordRaw } from "vue-router"
import Layout from "@/layout/Layout.vue"

export default [
  {
    path: "/article",
    component: Layout,
    redirect: "/article/list",
    meta: { title: "列表", icon: "List" },
    children: [
      {
        path: "list",
        component: () => import("@/views/article/ArticleList.vue"),
        meta: { title: "文章", icon: "List", cache: true },
      },
      {
        path: "detail/:id",
        component: () => import("@/views/article/ArticleDetail.vue"),
        meta: { title: "详情", hideMenu: true, cache: true, activeMenu: "/article/list" },
        props: true,
      },
    ],
  },
] satisfies RouteRecordRaw[]
