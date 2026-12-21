/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 系统标题，index.html 与登录页使用 */
  readonly VITE_APP_TITLE: string
  /** 接口请求的基础路径，见 src/utils/http */
  readonly VITE_BASE_URL: string
  /** 构建产物的部署路径前缀（如 GitHub Pages 的 /仓库名/），见 vite.config.ts 的 base */
  readonly VITE_PUBLIC_BASE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
