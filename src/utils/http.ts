import axios from "axios"
import type { AxiosRequestConfig, AxiosResponse } from "axios"
import { ElMessage } from "element-plus"
import router from "@/router"
import { useUserStore } from "@/stores/user"

/** 后端统一返回结构 */
export interface ApiResult<T = unknown> {
  code: number
  msg?: string
  message?: string
  data: T
}

/** 未登录 / token 过期时服务端返回的状态码 */
const UNAUTHORIZED = 401

const service = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 5000,
})

// 请求前：附带 token
service.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${useUserStore().token}`
  return config
})

// 响应后：解包业务数据，非 200 统一提示
service.interceptors.response.use(
  (response) => {
    const result = response.data as ApiResult
    if (result.code === 200) {
      // 拦截器直接返回业务数据，因此需要绕过 axios 对 AxiosResponse 的类型约束
      return result as unknown as AxiosResponse
    }
    handleError(result.code, result.msg ?? result.message)
    return Promise.reject(result)
  },
  (error) => {
    const data = axios.isAxiosError(error) ? (error.response?.data as ApiResult | undefined) : undefined
    const status = axios.isAxiosError(error) ? error.response?.status : undefined
    handleError(status, data?.msg ?? data?.message ?? error.message)
    return Promise.reject(error)
  },
)

function handleError(code: number | undefined, message: string | undefined) {
  if (code === UNAUTHORIZED) {
    // token 失效：清空本地状态并回到登录页
    useUserStore().logOut()
    router.replace("/login")
    return
  }
  ElMessage.error(message || "服务异常")
}

/**
 * 统一请求方法，返回值即为后端返回的 ApiResult
 */
export function request<T = unknown>(config: AxiosRequestConfig): Promise<ApiResult<T>> {
  return service.request<ApiResult<T>, ApiResult<T>>(config)
}

/** 暴露实例，便于测试时替换 adapter */
export { service }
