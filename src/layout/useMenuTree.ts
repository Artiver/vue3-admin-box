import type { RouteRecordRaw } from "vue-router"

/** 归一化后的菜单节点：字段全部必填（除可选的 icon / children），模板里不需要再碰路由表的散落字段 */
export interface MenuNode {
  /** 完整路径，同时作为 el-menu 的 index */
  path: string
  title: string
  icon?: string
  children?: MenuNode[]
}

function joinPath(parent: string, child: string) {
  return child.startsWith("/") ? child : `${parent.replace(/\/$/, "")}/${child}`
}

/**
 * 把路由表归一化为菜单树：
 * - 过滤 meta.hideMenu 的路由
 * - 只有一个可见子节点时（且未设置 meta.alwaysShow），把子节点上提为叶子，继承父级的 icon
 * - 解析出完整路径
 */
export function buildMenuTree(routes: readonly RouteRecordRaw[], basePath = ""): MenuNode[] {
  const nodes: MenuNode[] = []
  for (const route of routes) {
    const meta = route.meta ?? {}
    if (meta.hideMenu) {
      continue
    }
    const path = joinPath(basePath, route.path)
    const children = route.children ? buildMenuTree(route.children, path) : []
    const onlyChild = children.length === 1 ? children[0] : undefined

    if (onlyChild && !meta.alwaysShow) {
      nodes.push({ ...onlyChild, icon: onlyChild.icon ?? meta.icon })
    } else {
      nodes.push({ path, title: meta.title ?? "", icon: meta.icon, children: children.length ? children : undefined })
    }
  }
  return nodes
}
