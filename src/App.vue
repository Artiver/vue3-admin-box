<template>
  <el-config-provider :size="appStore.theme.state.size" :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
import zhCn from "element-plus/es/locale/lang/zh-cn"
import { useAppStore } from "@/stores/app"

const appStore = useAppStore()
</script>
