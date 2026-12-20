<template>
  <div class="settings-trigger" title="系统设置" @click="drawer = true">
    <el-icon><Setting /></el-icon>
  </div>
  <el-drawer v-model="drawer" title="系统设置" size="300px" :show-close="false" direction="rtl">
    <h3>整体风格设置</h3>
    <div class="theme-box">
      <ThemeSwatch
        v-for="(theme, name) in style"
        :key="name"
        :name="name"
        :tip="theme.name"
        :active="appStore.theme.state.style === name"
        size="lg"
        @update:active="setStyle"
      >
        <div class="style-preview">
          <div class="style-preview-sidebar">
            <div class="style-preview-logo" :style="{ backgroundColor: theme.logo.background }" />
            <div class="style-preview-menu" :style="{ backgroundColor: theme.menu.background }" />
          </div>
          <div class="style-preview-content">
            <div class="style-preview-header" :style="{ backgroundColor: theme.header.background }" />
            <div class="style-preview-main" :style="{ backgroundColor: theme.container.background }" />
          </div>
        </div>
      </ThemeSwatch>
    </div>
    <h3>主题色</h3>
    <div class="theme-box">
      <ThemeSwatch
        v-for="color in themeColors"
        :key="color.value"
        :name="color.value"
        :tip="color.name"
        :active="appStore.theme.state.primaryColor === color.value"
        @update:active="setPrimaryColor"
      >
        <div class="color-preview" :style="{ backgroundColor: color.value }" />
      </ThemeSwatch>
    </div>
    <h3>全局组件大小</h3>
    <div class="list">
      <div class="list-item">
        <span>组件大小</span>
        <el-radio-group v-model="appStore.theme.state.size">
          <el-radio-button v-for="item in elementSizeOptions" :key="item.value" :value="item.value">
            {{ item.name }}
          </el-radio-button>
        </el-radio-group>
      </div>
    </div>
    <h3>字体设置</h3>
    <div class="list">
      <div class="list-item">
        <span>字体大小</span>
        <el-select v-model="appStore.theme.state.fontSize" class="font-select">
          <el-option v-for="size in fontSizes" :key="size" :label="`${size}px`" :value="size" />
        </el-select>
      </div>
      <div class="list-item">
        <span>字体</span>
        <el-select v-model="appStore.theme.state.fontFamily" class="font-select">
          <el-option v-for="(item, name) in fontFamilies" :key="name" :label="item.name" :value="name" />
        </el-select>
      </div>
    </div>
    <p class="font-preview" :style="fontPreviewStyle">字体预览 Aa 123</p>
    <h3>其他设置</h3>
    <div class="list">
      <div v-for="option in layoutOptions" :key="option.key" class="list-item">
        <span>{{ option.label }}</span>
        <el-switch v-model="appStore.other[option.key]" />
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { Setting } from "@element-plus/icons-vue"
import ThemeSwatch from "./ThemeSwatch.vue"
import { fontFamilies, fontSizes, resolveFontSize, style } from "@/theme/index"
import type { ThemeStyleName } from "@/theme/index"
import { elementSizes, useAppStore } from "@/stores/app"
import type { AppOtherOptions, ElementSize } from "@/stores/app"

const appStore = useAppStore()
const drawer = ref(false)

/** 可选主题色；主题色的应用见 theme/useTheme.ts */
const themeColors = [
  { name: "默认蓝", value: "#409eff" },
  { name: "玫瑰红", value: "#d60f20" },
  { name: "杏黄橙", value: "#e69966" },
  { name: "暗蓝紫", value: "#9932cc" },
  { name: "苹果绿", value: "#4dc86f" },
  { name: "蓝绿青", value: "#13c2c2" },
  { name: "极客黑", value: "#333333" },
]

/** 全局组件大小候选值；选中值由 App.vue 的 el-config-provider 下发给全部 Element Plus 组件 */
const elementSizeLabels: Record<ElementSize, string> = { large: "大", default: "默认", small: "小" }
const elementSizeOptions = elementSizes.map((value) => ({ value, name: elementSizeLabels[value] }))

/** 直接 v-model 到 store 的布局开关 */
const layoutOptions: { key: keyof AppOtherOptions; label: string }[] = [
  { key: "showLogo", label: "显示 Logo" },
  { key: "showBreadCrumb", label: "显示面包屑导航" },
  { key: "showTabs", label: "显示标签页导航" },
  { key: "expandOneMenu", label: "保持一个菜单展开" },
]

/** 设置面板里的预览文字：直接取预设值，不必等 applyTheme 写回 CSS 变量；未知值回退到默认预设 */
const fontPreviewStyle = computed(() => ({
  fontSize: `${resolveFontSize(appStore.theme.state.fontSize)}px`,
  fontFamily: (fontFamilies[appStore.theme.state.fontFamily] ?? fontFamilies.system).value,
}))

function setStyle(name: string) {
  appStore.theme.state.style = name as ThemeStyleName
}

function setPrimaryColor(color: string) {
  appStore.theme.state.primaryColor = color
}
</script>

<style scoped lang="scss">
.settings-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--app-radius-sm);
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--system-header-item-hover-color);
  }
}

.style-preview {
  display: flex;
  width: 100%;
  height: 100%;

  &-sidebar {
    width: 18px;
    display: flex;
    flex-direction: column;
  }

  &-logo {
    height: 10px;
  }

  &-menu {
    flex: 1;
  }

  &-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  &-header {
    height: 10px;
  }

  &-main {
    flex: 1;
  }
}

.color-preview {
  width: 100%;
  height: 100%;
}

.list {
  padding: 0 20px;

  &-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    span {
      font-size: 16px;
    }
  }
}

.font-select {
  width: 110px;
}

.font-preview {
  margin: 5px 20px 0;
  padding: 10px;
  border: 1px dashed var(--system-page-border-color);
  border-radius: var(--app-radius-sm);
  background-color: var(--system-page-background);
  color: var(--system-page-tip-color);
  line-height: 1.5;
  text-align: center;
}

h3 {
  margin-top: 40px;
  margin-bottom: 20px;
  // 跟随 Element Plus 的正文色，暗色主题下抽屉是深色底
  color: var(--el-text-color-primary);
  font-size: 14px;
  line-height: 22px;
  text-align: left;
  padding: 0 20px;

  &:first-child {
    margin-top: 0;
  }
}

.theme-box {
  text-align: left;
  padding-left: 20px;
}
</style>
