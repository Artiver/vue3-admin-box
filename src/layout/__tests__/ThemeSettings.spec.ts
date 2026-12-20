import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import { createPinia, setActivePinia } from "pinia"
import { nextTick } from "vue"
import ThemeSettings from "@/layout/ThemeSettings.vue"
import { DEFAULT_ELEMENT_SIZE, elementSizes, useAppStore } from "@/stores/app"
import { DEFAULT_FONT_SIZE, fontSizes } from "@/theme/index"

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ""
})

async function openDrawer() {
  const wrapper = mount(ThemeSettings, { attachTo: document.body })
  await wrapper.find(".settings-trigger").trigger("click")
  await flushPromises()
  return wrapper
}

describe("ThemeSettings", () => {
  it("主题色下方提供全局组件大小配置，切换后写入 store 的 ElementSize", async () => {
    const wrapper = await openDrawer()

    // 只有一组单选项：全局组件大小
    const sizeGroup = wrapper.findComponent({ name: "ElRadioGroup" })
    expect(sizeGroup.exists()).toBe(true)
    expect(sizeGroup.props("modelValue")).toBe(DEFAULT_ELEMENT_SIZE)
    expect(sizeGroup.findAllComponents({ name: "ElRadioButton" }).map((button) => button.props("value"))).toEqual([
      ...elementSizes,
    ])

    // 选项文案位于主题色与字体设置之间
    const drawer = document.body.querySelector(".el-drawer")!
    const sizeSection = drawer.querySelectorAll<HTMLElement>(".list-item")[0]
    expect(sizeSection.textContent).toContain("组件大小")
    expect([...drawer.querySelectorAll(".el-radio-button__inner")].map((item) => item.textContent?.trim())).toEqual([
      "大",
      "默认",
      "小",
    ])

    sizeGroup.vm.$emit("update:modelValue", "large")
    await nextTick()
    expect(useAppStore().theme.state.size).toBe("large")

    wrapper.unmount()
  })

  it("主题色下方提供字体设置，字号与字体都以 select 选择并即时预览", async () => {
    const wrapper = await openDrawer()
    const drawer = document.body.querySelector(".el-drawer")
    expect(drawer).not.toBeNull()

    // 标题顺序：主题色 -> 全局组件大小 -> 字体设置 -> 其他设置
    const titles = [...drawer!.querySelectorAll("h3")].map((title) => title.textContent?.trim())
    expect(titles).toEqual(["整体风格设置", "主题色", "全局组件大小", "字体设置", "其他设置"])

    // 两个下拉：字体大小、字体
    const [fontSizeSelect, fontFamilySelect] = wrapper.findAllComponents({ name: "ElSelect" })
    expect(fontSizeSelect.props("modelValue")).toBe(DEFAULT_FONT_SIZE)
    expect(fontSizeSelect.findAllComponents({ name: "ElOption" }).map((option) => option.props("value"))).toEqual([
      ...fontSizes,
    ])

    fontSizeSelect.vm.$emit("update:modelValue", 18)
    fontFamilySelect.vm.$emit("update:modelValue", "kaiti")
    await nextTick()

    expect(useAppStore().theme.state.fontSize).toBe(18)
    expect(useAppStore().theme.state.fontFamily).toBe("kaiti")

    // 预览文字直接使用当前字号与字体，修改后立刻可见
    const preview = document.body.querySelector<HTMLElement>(".font-preview")
    expect(preview?.style.fontSize).toBe("18px")
    expect(preview?.style.fontFamily).toContain("Kaiti SC")

    // 字体候选中包含楷体与黑体
    const familyLabels = fontFamilySelect.findAllComponents({ name: "ElOption" }).map((option) => option.props("label"))
    expect(familyLabels).toEqual(expect.arrayContaining(["楷体", "黑体"]))

    wrapper.unmount()
  })
})
