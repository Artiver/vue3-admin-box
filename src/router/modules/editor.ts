import type { RouteRecordRaw } from "vue-router"
import Layout from "@/layout/Layout.vue"

export default [
  {
    path: "/editor",
    component: Layout,
    redirect: "/editor/markdown",
    meta: { title: "编辑器", icon: "Edit" },
    children: [
      {
        path: "markdown",
        component: () => import("@/views/editor/MarkdownEditor.vue"),
        meta: { title: "Markdown", icon: "Notebook", cache: true },
      },
      {
        path: "monaco",
        component: () => import("@/views/editor/MonacoEditor.vue"),
        meta: { title: "Monaco", icon: "Monitor", cache: true },
      },
      {
        path: "x6",
        component: () => import("@/views/editor/X6Editor.vue"),
        meta: { title: "X6", icon: "Connection", cache: true },
      },
    ],
  },
] satisfies RouteRecordRaw[]
