import { beforeEach, describe, expect, it } from "vitest"
import { mount } from "@vue/test-utils"
import { createPinia, setActivePinia } from "pinia"
import App from "@/App.vue"
import { DEFAULT_ELEMENT_SIZE, useAppStore } from "@/stores/app"

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
})

describe("App", () => {
  it("通过 el-config-provider 把 store 的 ElementSize 下发给全局组件", async () => {
    const wrapper = mount(App, { global: { stubs: { RouterView: true } } })
    const provider = wrapper.findComponent({ name: "ElConfigProvider" })

    expect(provider.props("size")).toBe(DEFAULT_ELEMENT_SIZE)

    useAppStore().theme.state.size = "large"
    await wrapper.vm.$nextTick()

    expect(provider.props("size")).toBe("large")
    wrapper.unmount()
  })
})
