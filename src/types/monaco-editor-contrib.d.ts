// monaco-editor 只给公共 API 发了类型声明，editor/contrib 下的 contribution 入口是纯 JS，没有随包提供 .d.ts。
// 这里声明用到的副作用导入，避免 vue-tsc 报 TS2882；运行时由包 exports 映射到 esm/vs/editor/contrib/*.js。
declare module "monaco-editor/editor/contrib/suggest/browser/suggestController"
declare module "monaco-editor/editor/contrib/hover/browser/hoverContribution"
declare module "monaco-editor/editor/contrib/parameterHints/browser/parameterHints"
