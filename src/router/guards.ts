import type { RouteLocationNormalizedLoaded, Router } from "vue-router"
import NProgress from "nprogress"
import "nprogress/nprogress.css"
import { systemTitle } from "@/config/index"
import { useUserStore } from "@/stores/user"
import { useTabsStore } from "@/stores/tabs"
import type { TabInfo } from "@/stores/tabs"

// 进度条只配置一次；颜色在 src/theme/index.scss 中跟随主题色
NProgress.configure({
  easing: "ease",
  speed: 500,
  showSpinner: false,
  trickleSpeed: 200,
  minimum: 0.3,
})

/** 无需登录即可访问的路径 */
const WHITE_LIST = ["/login"]

/** 发版后旧页面懒加载 chunk 失效时的报错，刷新即可恢复 */
const CHUNK_LOAD_ERROR = /Failed to fetch dynamically imported module|Importing a module script failed/

function changeTitle(name: string) {
  document.title = `${name} - ${systemTitle}`
}

/** 根路由的 redirect 即首页路径（所有标签关闭后回到这里） */
export function getHomePath(router: Router): string {
  const root = router.options.routes.find((route) => route.path === "/")
  return typeof root?.redirect === "string" ? root.redirect : "/"
}

function toTab(route: RouteLocationNormalizedLoaded): TabInfo | null {
  if (route.meta.hideTabs) {
    return null
  }
  return { path: route.path, meta: route.meta, query: route.query }
}

/** 首页标签不可关闭；标签列表为空时（首次进入、退出登录后）自动补上 */
function ensureHomeTab(router: Router, tabs: ReturnType<typeof useTabsStore>) {
  if (tabs.tabs.length > 0) {
    return
  }
  const home = router.resolve(getHomePath(router))
  tabs.addTab({ path: home.path, meta: home.meta })
}

/**
 * 路由守卫：登录校验、动态标题、进度条、标签页同步。
 * 所有 router 钩子集中在这里，组件内不再各自注册。
 */
export function setupRouterGuards(router: Router) {
  router.beforeEach((to) => {
    NProgress.start()
    if (to.meta.title) {
      changeTitle(to.meta.title)
    }

    if (useUserStore().token) {
      return to.path === "/login" ? { path: "/" } : true
    }
    return WHITE_LIST.includes(to.path) ? true : { path: "/login" }
  })

  router.afterEach((to) => {
    NProgress.done()
    const tabs = useTabsStore()
    ensureHomeTab(router, tabs)
    const tab = toTab(to)
    if (tab) {
      tabs.addTab(tab)
    }
  })

  router.onError((error) => {
    NProgress.done()
    if (CHUNK_LOAD_ERROR.test(error.message)) {
      window.location.reload()
    }
  })
}
