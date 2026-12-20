import { watch } from "vue"
import type { Pinia } from "pinia"
import { useAppStore } from "@/stores/app"
import type { AppThemeState } from "@/stores/app"
import { fontFamilies, resolveFontSize, style } from "./index"
import type { ThemeFontFamily, ThemeStyleName } from "./index"

/** 持久化数据里出现未知主题名时的兜底 */
const FALLBACK_THEME: ThemeStyleName = "default"
/** 旧版本持久化数据里还没有字体设置 / 字体名未知时回退到系统字体 */
const FALLBACK_FONT_FAMILY: ThemeFontFamily = "system"

function kebabCase(key: string) {
  return key.replace(/([A-Z])/g, "-$1").toLowerCase()
}

/**
 * 把主题状态写成 CSS 变量。
 *
 * - `data-theme`：供 SCSS 按主题切换（如水墨风背景图）
 * - `html.dark`：Element Plus 官方暗色模式依赖的 class
 * - `--app-font-size` / `--app-font-family`：全站字号与字体，样式侧在 common.scss、element.scss 消费
 */
export function applyTheme(state: AppThemeState) {
  const themeName: ThemeStyleName = state.style in style ? state.style : FALLBACK_THEME
  const fontSize = resolveFontSize(state.fontSize)
  const fontFamily: ThemeFontFamily = state.fontFamily in fontFamilies ? state.fontFamily : FALLBACK_FONT_FAMILY
  const { name: _name, ...groups } = style[themeName]
  const body = document.body

  body.dataset.theme = themeName
  body.style.setProperty("--system-primary-color", state.primaryColor)
  body.style.setProperty("--app-font-size", `${fontSize}px`)
  body.style.setProperty("--app-font-family", fontFamilies[fontFamily].value)
  for (const [group, item] of Object.entries(groups)) {
    for (const [key, value] of Object.entries(item)) {
      body.style.setProperty(`--system-${group}-${kebabCase(key)}`, value)
    }
  }
  document.documentElement.classList.toggle("dark", themeName === "dark")
}

/**
 * 在应用入口调用一次（pinia 安装后、挂载前）。
 * setup 先于首屏渲染执行，因此持久化的主题在第一帧就已生效，不会闪烁。
 */
export function useTheme(pinia?: Pinia) {
  const appStore = useAppStore(pinia)
  watch(() => appStore.theme.state, applyTheme, { deep: true, immediate: true })
}
