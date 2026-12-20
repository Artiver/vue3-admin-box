import { createRouter, createWebHashHistory } from "vue-router"
import type { RouteRecordRaw } from "vue-router"
import { setupRouterGuards } from "./guards"
import dashboard from "./modules/dashboard"
import editor from "./modules/editor"
import article from "./modules/article"
import iframe from "./modules/iframe"
import user from "./modules/user"
import system from "./modules/system"

const routes: RouteRecordRaw[] = [...dashboard, ...editor, ...article, ...iframe, ...user, ...system]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

setupRouterGuards(router)

export default router
