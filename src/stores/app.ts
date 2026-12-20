import { defineStore } from "pinia"
import { DEFAULT_FONT_SIZE } from "@/theme/index"
import type { ThemeFontFamily, ThemeFontSize, ThemeStyleName } from "@/theme/index"

/**
 * element-plus 支持的整体尺寸
 */
export type ElementSize = "large" | "default" | "small"

/** 全局组件大小候选值；显示顺序与设置面板一致 */
export const elementSizes: readonly ElementSize[] = ["large", "default", "small"]

/** 默认全局组件大小；沿用接入设置面板前 App.vue 里写死的尺寸 */
export const DEFAULT_ELEMENT_SIZE: ElementSize = "default"

export interface AppThemeState {
  style: ThemeStyleName
  primaryColor: string
  /** 全局组件大小，由 App.vue 的 el-config-provider 下发 */
  size: ElementSize
  /** 全局字号（px），从设置面板的候选值中选择 */
  fontSize: ThemeFontSize
  fontFamily: ThemeFontFamily
}

export interface AppOtherOptions {
  showLogo: boolean // 是否显示Logo
  showTabs: boolean // 是否显示标签页
  showBreadCrumb: boolean // 是否显示面包屑
  expandOneMenu: boolean // 一次是否只能展开一个菜单
}

interface AppState {
  isCollapse: boolean // 侧边栏是否收缩展示
  theme: { state: AppThemeState }
  other: AppOtherOptions
}

export const useAppStore = defineStore("app", {
  state: (): AppState => ({
    isCollapse: false,
    theme: {
      state: {
        style: "chinese",
        primaryColor: "#409eff",
        size: DEFAULT_ELEMENT_SIZE,
        fontSize: DEFAULT_FONT_SIZE,
        fontFamily: "system",
      },
    },
    other: {
      showLogo: true,
      showTabs: true,
      showBreadCrumb: true,
      expandOneMenu: true,
    },
  }),
  actions: {
    setCollapse(collapsed: boolean) {
      this.isCollapse = collapsed
    },
  },
  persist: true,
})
