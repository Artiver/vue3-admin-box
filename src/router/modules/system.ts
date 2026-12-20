import type { RouteRecordRaw } from "vue-router"
import ErrorPage from "@/components/ErrorPage.vue"
import notFoundImage from "@/assets/images/404.webp"
import unauthorizedImage from "@/assets/images/401.webp"
import Layout from "@/layout/Layout.vue"

export default [
  {
    path: "/system",
    component: Layout,
    redirect: "/404",
    meta: { title: "系统目录", hideMenu: true },
    children: [
      {
        path: "/404",
        component: ErrorPage,
        props: {
          image: notFoundImage,
          title: "页面不存在！",
          description: "请检查您输入的网址是否正确，或单击下面的按钮返回主页",
        },
        meta: { title: "404", hideTabs: true },
      },
      {
        path: "/401",
        component: ErrorPage,
        props: {
          image: unauthorizedImage,
          title: "无权限访问！",
          description: "您没有访问权限，如需权限，请联系上级授权！",
        },
        meta: { title: "401", hideTabs: true },
      },
    ],
  },
  {
    path: "/login",
    component: () => import("@/views/system/Login.vue"),
    meta: { title: "登录", hideTabs: true, hideMenu: true },
  },
  {
    // 找不到路由重定向到 404（纯重定向记录不需要 component）
    path: "/:pathMatch(.*)",
    redirect: "/404",
    meta: { title: "", hideMenu: true },
  },
] satisfies RouteRecordRaw[]
