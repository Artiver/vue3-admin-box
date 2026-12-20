import { fileURLToPath, URL } from "node:url"

import { defineConfig } from "vitest/config"
import vue from "@vitejs/plugin-vue"
import Components from "unplugin-vue-components/vite"
import { ElementPlusResolver } from "unplugin-vue-components/resolvers"

// https://vitest.dev/config/
export default defineConfig({
  // 与 vite.config.ts 保持一致，保证组件测试里 Element Plus 组件能按需解析
  plugins: [vue(), Components({ resolvers: [ElementPlusResolver()], dts: false })],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/__tests__/**/*.spec.ts"],
    restoreMocks: true,
    // element-plus 的按需样式模块会 import .css，需要交给 Vite 处理而不是由 Node 原生加载
    server: { deps: { inline: ["element-plus"] } },
  },
})
