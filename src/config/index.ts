/** 系统标题来自 VITE_APP_TITLE，与 index.html 的 %VITE_APP_TITLE% 保持同源 */
const systemTitle = import.meta.env.VITE_APP_TITLE || "Manage System"
const systemSubTitle = "Effective"
const welcomeDescription = "欢迎登录"

export { systemTitle, systemSubTitle, welcomeDescription }
