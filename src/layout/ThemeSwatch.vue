<template>
  <el-tooltip effect="dark" :content="tip" placement="top">
    <div class="theme-swatch" :class="size" @click="emit('update:active', name)">
      <slot />
      <div v-if="active" class="theme-swatch-check">
        <el-icon>
          <Check />
        </el-icon>
      </div>
    </div>
  </el-tooltip>
</template>

<script setup lang="ts">
import { Check } from "@element-plus/icons-vue"

withDefaults(
  defineProps<{
    /** 选中后通过 update:active 抛出的值 */
    name: string
    tip: string
    active?: boolean
    /** sm：色块；lg：带缩略图的大预览 */
    size?: "sm" | "lg"
  }>(),
  { active: false, size: "sm" },
)

const emit = defineEmits<{
  "update:active": [name: string]
}>()
</script>

<style scoped lang="scss">
.theme-swatch {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  outline: none;
  border-radius: var(--app-radius-sm);
  overflow: hidden;

  &.sm {
    width: 20px;
    height: 20px;

    & + .theme-swatch {
      margin-left: 10px;
    }
  }

  &.lg {
    width: 50px;
    height: 50px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.12),
      0 0 6px rgba(0, 0, 0, 0.04);

    & + .theme-swatch {
      margin-left: 12px;
    }
  }

  .theme-swatch-check {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    color: #fff;

    .el-icon {
      font-size: 14px;
    }
  }

  &.lg .theme-swatch-check {
    color: #000;

    .el-icon {
      font-size: 22px;
    }
  }
}
</style>
