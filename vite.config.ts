import { fileURLToPath, URL } from "node:url"

import { defineConfig, loadEnv } from "vite"
import vue from "@vitejs/plugin-vue"
import vueDevTools from "vite-plugin-vue-devtools"

import Components from "unplugin-vue-components/vite"
import { ElementPlusResolver } from "unplugin-vue-components/resolvers"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  // 静态资源与路由的 URL 前缀。部署在子路径（如 GitHub Pages 的 /仓库名/）时必须与之一致，
  // 由 .env.production 的 VITE_PUBLIC_BASE 提供，未配置时站点部署在根路径
  const base = env.VITE_PUBLIC_BASE || "/"

  return {
    base,
    plugins: [
      vue(),
      // 仅开发模式接入 devtools，构建产物不包含
      mode === "development" && vueDevTools(),
      Components({
        resolvers: [ElementPlusResolver()],
        // 声明文件放进 src/types，随仓库提交并纳入 vue-tsc 的类型检查
        dts: "src/types/components.d.ts",
      }),
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      proxy: {
        // 与 .env.development 的 VITE_BASE_URL 对应
        "/api": {
          target: "http://localhost:8080",
          changeOrigin: true,
        },
      },
    },
  }
})
