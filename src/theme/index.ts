export interface ThemeMenuStyle {
  textColor: string
  background: string
  childrenBackground: string
  hoverBackground: string
  submenuActiveColor: string
}

export interface ThemeLogoStyle {
  color: string
  background: string
}

export interface ThemeHeaderStyle {
  background: string
  textColor: string
  itemHoverColor: string
  breadcrumbTextColor: string
  borderColor: string
  tabBackground: string
}

export interface ThemeContainerStyle {
  background: string
  mainBackground: string
}

export interface ThemePageStyle {
  background: string
  color: string
  tipColor: string
  borderColor: string
}

export interface ThemeStyle {
  name: string
  menu: ThemeMenuStyle
  logo: ThemeLogoStyle
  header: ThemeHeaderStyle
  container: ThemeContainerStyle
  page: ThemePageStyle
}

export const style = {
  default: {
    name: "默认菜单风格",
    menu: {
      textColor: "#bfcbd9",
      background: "#181f31",
      childrenBackground: "#1f2d3d",
      hoverBackground: "#203448",
      submenuActiveColor: "#fff",
    },
    logo: {
      color: "#f1f1f1",
      background: "#263445",
    },
    header: {
      background: "#fff",
      textColor: "#303133",
      itemHoverColor: "rgba(0,0,0,.06)",
      breadcrumbTextColor: "#606266",
      borderColor: "#d8dce5",
      tabBackground: "#fff",
    },
    container: {
      background: "#f0f2f5",
      mainBackground: "#fff",
    },
    page: {
      background: "#fff",
      color: "#303133",
      tipColor: "rgba(0, 0, 0, 0.45)",
      borderColor: "#ebeef5",
    },
  },
  light: {
    name: "亮色菜单风格",
    menu: {
      textColor: "#272727",
      background: "#fff",
      childrenBackground: "#fff",
      hoverBackground: "#f1f1f1",
      submenuActiveColor: "var(--system-primary-color)",
    },
    logo: {
      color: "#000",
      background: "#fff",
    },
    header: {
      background: "#fff",
      textColor: "#303133",
      itemHoverColor: "rgba(0,0,0,.025)",
      breadcrumbTextColor: "#606266",
      borderColor: "#d8dce5",
      tabBackground: "#fff",
    },
    container: {
      background: "#f0f2f5",
      mainBackground: "#fff",
    },
    page: {
      background: "#fff",
      color: "#303133",
      tipColor: "rgba(0, 0, 0, 0.45)",
      borderColor: "#ebeef5",
    },
  },
  chinese: {
    name: "中国水墨风",
    menu: {
      textColor: "#c7c7c7",
      background: "#232323",
      childrenBackground: "#292929",
      hoverBackground: "#1d1d1d",
      submenuActiveColor: "var(--system-primary-color)",
    },
    logo: {
      color: "#fff",
      background: "#232323",
    },
    header: {
      background: "#f1f0ed",
      textColor: "#303133",
      itemHoverColor: "rgba(0,0,0,.025)",
      breadcrumbTextColor: "#606266",
      borderColor: "#d8dce5",
      tabBackground: "rgba(216, 216, 216, 0.51)",
    },
    container: {
      background: "rgba(255, 255, 255, 0.92)",
      mainBackground: "rgba(255, 255, 255, 0.92)",
    },
    page: {
      background: "rgba(255, 255, 255, 0.92)",
      color: "#303133",
      tipColor: "rgba(0, 0, 0, 0.45)",
      borderColor: "#ebeef5",
    },
  },
  dark: {
    name: "暗色菜单风格",
    menu: {
      textColor: "#bbb",
      background: "#18181c",
      childrenBackground: "#18181c",
      hoverBackground: "#000",
      submenuActiveColor: "#fff",
    },
    logo: {
      color: "#fff",
      background: "#18181c",
    },
    header: {
      background: "#18181c",
      textColor: "#e3e3e4",
      itemHoverColor: "#000",
      breadcrumbTextColor: "#fff",
      borderColor: "#3e3e3e",
      tabBackground: "#1b1b1b",
    },
    container: {
      background: "#000",
      mainBackground: "#18181c",
    },
    page: {
      background: "#18181c",
      color: "#c7c7c7",
      tipColor: "rgba(255, 255, 255, 0.45)",
      borderColor: "#3e3e3e",
    },
  },
} satisfies Record<string, ThemeStyle>

/**
 * 可用主题风格名称
 */
export type ThemeStyleName = keyof typeof style

/**
 * 字体预设：name 用于设置面板展示，value 是最终写入 CSS 变量的值
 */
export interface ThemeFontOption {
  name: string
  value: string
}

/**
 * 可选字号（px）：设置面板的下拉选项
 */
export const fontSizes = [12, 13, 14, 15, 16, 18, 20, 24] as const

export type ThemeFontSize = (typeof fontSizes)[number]

/** 默认字号（px），与 Element Plus 默认正文大小一致 */
export const DEFAULT_FONT_SIZE: ThemeFontSize = 14

/**
 * 把持久化数据里的字号规范成合法值：只接受候选列表里的数值，其余回退默认字号
 */
export function resolveFontSize(size: unknown): ThemeFontSize {
  if (typeof size !== "number" || !(fontSizes as readonly number[]).includes(size)) {
    return DEFAULT_FONT_SIZE
  }
  return size as ThemeFontSize
}

/**
 * 可选字体：value 是 CSS font-family 字体栈，会写到 --app-font-family
 */
export const fontFamilies = {
  system: {
    name: "系统默认",
    value: '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif',
  },
  pingfang: { name: "苹方", value: '"PingFang SC", "Microsoft YaHei", sans-serif' },
  yahei: { name: "微软雅黑", value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
  songti: { name: "宋体", value: '"Songti SC", SimSun, serif' },
  kaiti: { name: "楷体", value: '"Kaiti SC", KaiTi, "STKaiti", serif' },
  heiti: { name: "黑体", value: '"Heiti SC", SimHei, "Microsoft YaHei", sans-serif' },
  mono: { name: "等宽", value: '"JetBrains Mono", Consolas, "Courier New", monospace' },
} satisfies Record<string, ThemeFontOption>

export type ThemeFontFamily = keyof typeof fontFamilies
