/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 系统标题，index.html 与登录页使用 */
  readonly VITE_APP_TITLE: string
  /** 接口请求的基础路径，见 src/utils/http */
  readonly VITE_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
