<template>
  <el-scrollbar>
    <el-menu
      class="layout-menu"
      popper-class="layout-menu-popper"
      :default-active="activeMenu"
      :class="appStore.isCollapse ? 'collapse' : ''"
      :collapse="appStore.isCollapse"
      :collapse-transition="false"
      :unique-opened="appStore.other.expandOneMenu"
      router
      @select="handleSelect"
    >
      <SidebarMenuItem v-for="node in menuTree" :key="node.path" :node="node" />
    </el-menu>
  </el-scrollbar>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import SidebarMenuItem from "./SidebarMenuItem.vue"
import { buildMenuTree } from "./useMenuTree"
import { useNarrowScreen } from "./useResponsive"
import { useAppStore } from "@/stores/app"

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const isNarrow = useNarrowScreen()

const menuTree = computed(() => buildMenuTree(router.options.routes))

/** meta.activeMenu 可指定高亮的菜单项（用于不在菜单里的页面，如详情页） */
const activeMenu = computed(() => route.meta.activeMenu ?? route.path)

// 窄屏下点击菜单项后自动收起侧栏
function handleSelect() {
  if (isNarrow.value) {
    appStore.setCollapse(true)
  }
}
</script>

<style scoped lang="scss">
.el-scrollbar {
  background-color: var(--system-menu-background);
}

.layout-menu {
  // Element Plus 通过这些变量决定菜单配色（它的 background-color / text-color / active-text-color 属性已废弃）
  --el-menu-bg-color: var(--system-menu-background);
  --el-menu-text-color: var(--system-menu-text-color);
  --el-menu-hover-bg-color: var(--system-menu-hover-background);
  --el-menu-active-color: var(--system-primary-color);
  // 去掉右侧的 1px 分隔线
  --el-menu-border-color: transparent;

  width: 100%;

  // 子菜单里的项、以及更深层子菜单的标题换用第二层底色（Element Plus 只有一层底色变量）；顶层子菜单标题保持菜单底色
  :deep(.el-sub-menu .el-menu-item),
  :deep(.el-sub-menu .el-sub-menu > .el-sub-menu__title) {
    background-color: var(--system-menu-children-background);

    &:hover {
      background-color: var(--system-menu-hover-background);
    }
  }

  // 选中项：主题色底 + 配套的文字色（Element Plus 默认只改文字色）。写在子菜单规则之后，选中态才能覆盖第二层底色
  :deep(.el-menu-item.is-active) {
    background-color: var(--system-primary-color);
    color: var(--system-primary-text-color);

    &:hover {
      background-color: var(--system-primary-color);
      color: var(--system-primary-text-color);
    }
  }

  // 子菜单里有选中项时，父级标题用主题指定的高亮色
  :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
    color: var(--system-menu-submenu-active-color);
  }

  // 展开态：菜单项做成圆角块，和页面卡片的圆角语言保持一致
  &:not(.collapse) {
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      margin: 2px 8px;
      border-radius: var(--app-radius-sm);
    }
  }
}

// 折叠后的子菜单以弹层形式挂在 body 下，不在本组件的 DOM 里；
// 通过 popper-class 给弹层里的菜单赋同一套变量，保证折叠态与展开态配色一致（:global 不支持嵌套，需整条选择器写出）
:global(.layout-menu-popper .el-menu) {
  --el-menu-bg-color: var(--system-menu-background);
  --el-menu-text-color: var(--system-menu-text-color);
  --el-menu-hover-bg-color: var(--system-menu-hover-background);
  --el-menu-active-color: var(--system-primary-color);
}

:global(.layout-menu-popper .el-menu-item),
:global(.layout-menu-popper .el-sub-menu__title) {
  margin: 2px 6px;
  border-radius: var(--app-radius-sm);
}

:global(.layout-menu-popper .el-menu-item.is-active) {
  background-color: var(--system-primary-color);
  color: var(--system-primary-text-color);
}
</style>
