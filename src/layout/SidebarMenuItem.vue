<template>
  <el-sub-menu v-if="node.children?.length" :index="node.path" :show-timeout="0" :hide-timeout="0">
    <template #title>
      <el-icon v-if="node.icon">
        <component :is="resolveIcon(node.icon)" />
      </el-icon>
      <span>{{ node.title }}</span>
    </template>
    <SidebarMenuItem v-for="child in node.children" :key="child.path" :node="child" />
  </el-sub-menu>
  <el-menu-item v-else :index="node.path">
    <el-icon v-if="node.icon">
      <component :is="resolveIcon(node.icon)" />
    </el-icon>
    <template #title>{{ node.title }}</template>
  </el-menu-item>
</template>

<script setup lang="ts">
import type { MenuNode } from "./useMenuTree"
import { resolveIcon } from "@/icons"

defineProps<{
  node: MenuNode
}>()
</script>

<style scoped lang="scss">
.el-sub-menu,
.el-menu-item {
  text-align: left;
}

.el-menu-item i,
.el-sub-menu__title i {
  padding-right: 8px;
}
</style>
