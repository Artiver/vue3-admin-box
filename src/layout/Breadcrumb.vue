<template>
  <el-breadcrumb v-show="!isNarrow" class="app-breadcrumb" separator="/">
    <transition-group appear name="breadcrumb">
      <el-breadcrumb-item v-for="(item, index) in levelList" :key="item.path">
        <span v-if="index === levelList.length - 1" class="no-redirect">{{ item.meta.title }}</span>
        <a v-else @click.prevent="handleLink(item)">
          {{ item.meta.title }}
        </a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import type { RouteLocationMatched } from "vue-router"
import { useNarrowScreen } from "./useResponsive"

const route = useRoute()
const router = useRouter()
const isNarrow = useNarrowScreen()

/** 有标题且未显式隐藏（meta.breadcrumb === false）的匹配记录 */
const levelList = computed(() => route.matched.filter((item) => item.meta.title && item.meta.breadcrumb !== false))

function handleLink({ redirect, path }: RouteLocationMatched) {
  if (typeof redirect === "function") {
    router.push(redirect(route, route))
  } else if (redirect) {
    router.push(redirect)
  } else {
    router.push(path)
  }
}
</script>

<style scoped lang="scss">
.app-breadcrumb {
  // 离开中的面包屑项会变成 position: absolute（见 transition.scss），需要在这里定位
  position: relative;
  display: inline-block;
  font-size: 14px;
  line-height: 50px;

  .no-redirect {
    color: var(--system-header-breadcrumb-text-color);
    cursor: text;
  }

  a {
    color: var(--system-header-text-color);
  }
}
</style>
