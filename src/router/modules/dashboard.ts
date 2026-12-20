import type { RouteRecordRaw } from "vue-router"
import Layout from "@/layout/Layout.vue"

export default [
  {
    path: "/",
    component: Layout,
    redirect: "/dashboard",
    meta: { title: "首页", icon: "House" },
    children: [
      {
        path: "dashboard",
        component: () => import("@/views/dashboard/index.vue"),
        meta: { title: "仪表盘", icon: "House", hideClose: true },
      },
    ],
  },
] satisfies RouteRecordRaw[]
