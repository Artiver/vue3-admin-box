import { beforeEach, describe, expect, it, vi } from "vitest"
import { createPinia, setActivePinia } from "pinia"
import { AxiosError } from "axios"
import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios"

vi.mock("@/router", () => ({ default: { replace: vi.fn().mockResolvedValue(undefined) } }))
vi.mock("element-plus", () => ({ ElMessage: { error: vi.fn() } }))

import { ElMessage } from "element-plus"
import router from "@/router"
import { request, service } from "@/utils/http"
import { useUserStore } from "@/stores/user"

function respondWith(body: unknown, status = 200): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig) => ({
    data: body,
    status,
    statusText: "OK",
    headers: {},
    config,
  })
}

function failWith(status: number, body: unknown): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig) => {
    throw new AxiosError(
      `Request failed with status code ${status}`,
      String(status),
      config,
      {},
      {
        data: body,
        status,
        statusText: "ERROR",
        headers: {},
        config,
      },
    )
  }
}

let lastConfig: InternalAxiosRequestConfig | undefined

beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(ElMessage.error).mockReset()
  vi.mocked(router.replace).mockClear()
  service.defaults.adapter = async (config) => {
    lastConfig = config
    return respondWith({ code: 200, data: "ok" })(config)
  }
})

describe("http client", () => {
  it("请求头附带 Bearer token，响应直接解包为业务数据", async () => {
    useUserStore().token = "abc"

    const result = await request<{ value: number }>({ url: "/user/login", method: "post" })

    expect(lastConfig?.headers.Authorization).toBe("Bearer abc")
    expect(result.code).toBe(200)
    expect(result.data).toBe("ok")
  })

  it("业务码非 200 时提示错误并 reject", async () => {
    service.defaults.adapter = respondWith({ code: 500, msg: "出错了" })

    await expect(request({ url: "/x" })).rejects.toMatchObject({ code: 500 })
    expect(ElMessage.error).toHaveBeenCalledWith("出错了")
  })

  it("HTTP 错误优先展示响应体里的信息", async () => {
    service.defaults.adapter = failWith(500, { code: 500, message: "服务器开小差" })

    await expect(request({ url: "/x" })).rejects.toBeInstanceOf(AxiosError)
    expect(ElMessage.error).toHaveBeenCalledWith("服务器开小差")
  })

  it("401 时清空登录态并跳转登录页", async () => {
    useUserStore().token = "expired"
    service.defaults.adapter = failWith(401, null)

    await expect(request({ url: "/x" })).rejects.toBeInstanceOf(AxiosError)
    expect(useUserStore().token).toBe("")
    expect(router.replace).toHaveBeenCalledWith("/login")
    expect(ElMessage.error).not.toHaveBeenCalled()
  })

  it("没有响应（断网、超时）时提示 axios 的错误信息", async () => {
    service.defaults.adapter = async (config) => {
      throw new AxiosError("Network Error", "ERR_NETWORK", config)
    }

    await expect(request({ url: "/x" })).rejects.toBeInstanceOf(AxiosError)
    expect(ElMessage.error).toHaveBeenCalledWith("Network Error")
  })
})
