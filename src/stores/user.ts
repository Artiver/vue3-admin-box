import { defineStore } from "pinia"
import { useTabsStore } from "./tabs"

export interface LoginParams {
  username: string
  password: string
}

/** 模板内置的 mock 登录凭证；接入后端后由接口返回 */
const MOCK_TOKEN = "mock-token"

export const useUserStore = defineStore("user", {
  state: () => ({
    token: "",
  }),
  actions: {
    /**
     * 登录。当前为模板内置的 mock（没有后端），接入后端后改为调用 src/utils/http 的 request 并保存接口返回的 token。
     */
    logIn(_params: LoginParams) {
      this.token = MOCK_TOKEN
      return Promise.resolve(true)
    },
    /**
     * 退出登录：清空用户态与所有标签页（页面缓存随之释放）。
     * 页面跳转由调用方负责，避免 store 依赖 router。
     */
    logOut() {
      this.$reset()
      useTabsStore().$reset()
    },
  },
  persist: true,
})
