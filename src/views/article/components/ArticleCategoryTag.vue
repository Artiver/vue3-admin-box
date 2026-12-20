<template>
  <el-tag effect="plain" round :style="tagStyle">{{ category }}</el-tag>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { articleColor } from "../mock"

const props = defineProps<{
  category: string
}>()

const tagStyle = computed(() => {
  const color = articleColor(props.category)
  return { color, backgroundColor: `${color}1f`, borderColor: `${color}33` }
})
</script>
