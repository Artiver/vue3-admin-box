import { cloneVNode, computed, defineComponent, markRaw, nextTick, reactive, shallowRef, watch } from "vue"
import type { Component, ShallowRef, VNode } from "vue"
import { useRoute } from "vue-router"
import { useTabsStore } from "@/stores/tabs"

interface PageHost {
  /** 交给 keep-alive 的包装组件，name 即页面路径，include 按它匹配 */
  component: Component
  /** 路由视图最近一次给出的页面 VNode（含路由 props） */
  vnode: ShallowRef<VNode | undefined>
}

/**
 * 页面承载：所有缓存都是运行时对象，放在模块级而不是 Pinia 里
 * （Pinia 的 state 应当是可序列化的纯数据，VNode / 组件不适合放进去）。
 */
/** 普通页面的包装组件，按路径缓存 */
const hosts = new Map<string, PageHost>()
/** iframe 页面（meta.iframe）的包装组件，切换标签不卸载 */
const iframeHosts = new Map<string, PageHost>()
/** 已注册的 iframe 页面路径，供布局 v-for 渲染 */
const iframePaths = reactive<string[]>([])
/** 正在重载的页面路径 */
const reloading = reactive(new Set<string>())

function createHost(path: string): PageHost {
  const vnode = shallowRef<VNode>()
  const component = markRaw(
    defineComponent({
      name: path,
      render: () => (reloading.has(path) || !vnode.value ? null : cloneVNode(vnode.value)),
    }),
  )
  return { component, vnode }
}

function getHost(map: Map<string, PageHost>, path: string) {
  let host = map.get(path)
  if (!host) {
    host = createHost(path)
    map.set(path, host)
  }
  return host
}

/**
 * 重载页面：卸载并重新挂载该路径下的页面组件（状态随之重置），
 * 包装组件本身仍留在 keep-alive 缓存里。
 */
export async function reloadPage(path: string) {
  if (!hosts.has(path) && !iframeHosts.has(path)) {
    return
  }
  reloading.add(path)
  await nextTick()
  reloading.delete(path)
}

/** 关闭标签后释放对应的包装组件；keep-alive 的缓存随 include（cachedViews）同步清除 */
function releasePage(path: string) {
  hosts.delete(path)
  if (iframeHosts.delete(path)) {
    iframePaths.splice(iframePaths.indexOf(path), 1)
  }
}

export function usePageHosting() {
  const route = useRoute()
  const tabsStore = useTabsStore()
  /** 当前路由是否为 iframe 页面 */
  const isIframe = computed(() => Boolean(route.meta.iframe))

  // 标签关闭后释放对应的包装组件；keep-alive 的缓存随 include（cachedViews）同步清除。
  // immediate：初始化时即保证「包装组件 ⊆ 标签列表」（持久化的标签在此之前已完成水合）
  watch(
    () => tabsStore.tabs.map((tab) => tab.path).join("|"),
    (paths) => {
      const alive = new Set(paths.split("|"))
      for (const path of [...hosts.keys(), ...iframeHosts.keys()]) {
        if (!alive.has(path)) {
          releasePage(path)
        }
      }
    },
    { immediate: true },
  )

  /**
   * 由 router-view 的 slot 调用（幂等，可在渲染中调用）：
   * - 普通页面：返回并更新该路径的包装组件，交给 keep-alive 渲染
   * - iframe 页面：只注册包装组件（渲染在 router-view 之外），返回 undefined，
   *   `<component :is="undefined">` 会渲染成注释节点
   *
   * 注意：模板里不要用 `v-if="!isIframe"` 包住这个调用，否则 iframe 页面永远不会被注册。
   */
  function hostFor(vnode: VNode | undefined, path: string): Component | undefined {
    if (!vnode) {
      return undefined
    }
    if (isIframe.value) {
      const host = getHost(iframeHosts, path)
      host.vnode.value = vnode
      if (!iframePaths.includes(path)) {
        iframePaths.push(path)
      }
      return undefined
    }
    const host = getHost(hosts, path)
    host.vnode.value = vnode
    return host.component
  }

  function iframeComponent(path: string): Component | undefined {
    return iframeHosts.get(path)?.component
  }

  return { isIframe, iframePaths, hostFor, iframeComponent }
}
