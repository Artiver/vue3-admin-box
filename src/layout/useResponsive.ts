import { useMediaQuery } from "@vueuse/core"

/** 小屏断点，需与 Layout.vue 中侧栏悬浮的媒体查询保持一致 */
export const NARROW_SCREEN_QUERY = "(max-width: 1000px)"

/** 是否为窄屏：侧栏悬浮显示、点击菜单后自动收起 */
export function useNarrowScreen() {
  return useMediaQuery(NARROW_SCREEN_QUERY)
}
