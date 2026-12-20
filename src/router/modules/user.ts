import type { RouteRecordRaw } from "vue-router"
import Layout from "@/layout/Layout.vue"

export default [
  {
    path: "/user",
    component: Layout,
    redirect: "/user/info",
    meta: { title: "用户", icon: "User" },
    children: [
      {
        path: "info",
        component: () => import("@/views/user/UserInfo.vue"),
        meta: { title: "用户信息", icon: "User", cache: true },
      },
    ],
  },
] satisfies RouteRecordRaw[]
