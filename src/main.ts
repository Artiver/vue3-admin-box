import { createApp } from "vue"
import { createPinia } from "pinia"
import piniaPluginPersistedstate from "pinia-plugin-persistedstate"
// Element Plus 组件CSS
import "element-plus/es/components/notification/style/css"
import "element-plus/es/components/message/style/css"
import "element-plus/es/components/message-box/style/css"
// Element Plus 暗色模式（html.dark）；是否开启由 theme/useTheme.ts 根据主题风格切换
import "element-plus/theme-chalk/dark/css-vars.css"
import "./assets/style/common.scss"
import App from "./App.vue"
import router from "./router"
import { useTheme } from "./theme/useTheme"

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 挂载前把持久化的主题写成 CSS 变量，首屏渲染时主题已经就绪
useTheme(pinia)

createApp(App).use(pinia).use(router).mount("#app")
