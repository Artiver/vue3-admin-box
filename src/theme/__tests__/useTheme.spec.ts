import { beforeEach, describe, expect, it } from "vitest"
import { applyTheme } from "@/theme/useTheme"
import { DEFAULT_FONT_SIZE, fontFamilies, fontSizes, resolveFontSize, style } from "@/theme/index"
import type { ThemeFontFamily, ThemeFontSize, ThemeStyleName } from "@/theme/index"
import type { AppThemeState } from "@/stores/app"

function cssVar(name: string) {
  return document.body.style.getPropertyValue(name)
}

function themeState(overrides: Partial<AppThemeState> = {}): AppThemeState {
  return {
    style: "default",
    primaryColor: "#409eff",
    fontSize: DEFAULT_FONT_SIZE,
    fontFamily: "system",
    ...overrides,
  }
}

beforeEach(() => {
  document.body.removeAttribute("style")
  delete document.body.dataset.theme
  document.documentElement.classList.remove("dark")
})

describe("applyTheme", () => {
  it("把主题定义写成 --system-* 变量，并维护 data-theme", () => {
    applyTheme(themeState({ style: "dark", primaryColor: "#123456" }))

    expect(document.body.dataset.theme).toBe("dark")
    expect(cssVar("--system-primary-color")).toBe("#123456")
    expect(cssVar("--system-menu-background")).toBe(style.dark.menu.background)
    expect(cssVar("--system-page-tip-color")).toBe(style.dark.page.tipColor)
  })

  it("只有 dark 风格才会给 html 挂上 Element Plus 暗色模式的 class", () => {
    applyTheme(themeState({ style: "chinese", primaryColor: "#e69966" }))
    expect(document.documentElement.classList.contains("dark")).toBe(false)
    expect(cssVar("--system-menu-background")).toBe(style.chinese.menu.background)

    applyTheme(themeState({ style: "dark", primaryColor: "#e69966" }))
    expect(document.documentElement.classList.contains("dark")).toBe(true)
  })

  it("遇到未知主题名（如旧版本持久化数据）时回退到 default", () => {
    applyTheme(themeState({ style: "no-longer-exists" as ThemeStyleName, primaryColor: "#000000" }))

    expect(document.body.dataset.theme).toBe("default")
    expect(cssVar("--system-menu-background")).toBe(style.default.menu.background)
  })

  it("所有内置主题都能完整应用", () => {
    for (const name of Object.keys(style) as ThemeStyleName[]) {
      applyTheme(themeState({ style: name, primaryColor: "#409eff" }))
      expect(document.body.dataset.theme).toBe(name)
      expect(cssVar("--system-header-background")).toBe(style[name].header.background)
    }
  })

  it("把数值字号与字体写成 --app-font-* 变量", () => {
    applyTheme(themeState({ fontSize: 18, fontFamily: "kaiti" }))

    expect(cssVar("--app-font-size")).toBe("18px")
    expect(cssVar("--app-font-family")).toBe(fontFamilies.kaiti.value)
  })

  it("字号不在候选列表时回退默认字号，未知字体回退到系统字体", () => {
    applyTheme(themeState({ fontSize: 17 as ThemeFontSize, fontFamily: "no-longer-exists" as ThemeFontFamily }))
    expect(cssVar("--app-font-size")).toBe(`${DEFAULT_FONT_SIZE}px`)
    expect(cssVar("--app-font-family")).toBe(fontFamilies.system.value)
  })
})

describe("resolveFontSize", () => {
  it("只接受候选列表里的数值，其余回退默认字号", () => {
    expect(fontSizes).toContain(DEFAULT_FONT_SIZE)
    expect(resolveFontSize(18)).toBe(18)
    expect(resolveFontSize(17)).toBe(DEFAULT_FONT_SIZE)
    expect(resolveFontSize("default")).toBe(DEFAULT_FONT_SIZE)
    expect(resolveFontSize(Number.NaN)).toBe(DEFAULT_FONT_SIZE)
    expect(resolveFontSize(undefined)).toBe(DEFAULT_FONT_SIZE)
  })
})

describe("fontFamilies", () => {
  it("候选中包含楷体与黑体", () => {
    const names = Object.values(fontFamilies).map((font) => font.name)
    expect(names).toContain("楷体")
    expect(names).toContain("黑体")
  })
})
