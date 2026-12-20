import { defineConfigWithVueTs, vueTsConfigs } from "@vue/eslint-config-typescript"
import pluginVue from "eslint-plugin-vue"
import skipFormatting from "eslint-config-prettier/flat"

export default defineConfigWithVueTs(
  { files: ["**/*.{ts,mts,tsx,vue}"] },
  { ignores: ["dist/**", "node_modules/**", "src/types/components.d.ts"] },
  pluginVue.configs["flat/essential"],
  vueTsConfigs.recommended,
  // 格式交给 Prettier，关闭所有与格式相关的规则
  skipFormatting,
  {
    rules: {
      // 直接解构 props 会丢失响应性，统一用 computed / toRefs
      "vue/no-setup-props-reactivity-loss": "error",
      // 项目约定：PascalCase 语义命名，允许 Layout / Login 这类单词名
      "vue/multi-word-component-names": "off",
      // `_` 前缀表示有意不使用的参数/变量；`const { a, ...rest } = obj` 里被丢弃的 a 不算未使用
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
)
