# 简介

Vue 3 + Vite + TypeScript + Pinia + Element Plus

一款简洁的后台管理系统，内置常用的组件：Markdown 编辑器（vditor）、代码编辑器（monaco-editor）、图编辑器（x6）等。

# 安装

```shell
pnpm install
```

# 脚本

```shell
pnpm run dev          # 启动开发服务
pnpm run build        # 类型检查 + 生产构建
pnpm run build-only   # 仅生产构建，跳过类型检查
pnpm run type-check   # vue-tsc 类型检查
pnpm run lint         # ESLint 检查并自动修复
pnpm run format       # Prettier 格式化
pnpm run format:check # Prettier 只检查不修改
pnpm run test         # Vitest 单元 / 组件测试（单次）
pnpm run test:watch   # Vitest 监听模式
pnpm run preview      # 预览构建产物
```

# 配置

- **环境变量**：`.env`（所有环境共享）、`.env.development`、`.env.production`。`VITE_APP_TITLE` 是系统标题；`VITE_BASE_URL` 是接口基础路径，开发环境配合 `vite.config.ts` 里的 `server.proxy` 把 `/api` 转发到后端。
- **登录**：目前是模板内置的 mock（见 `src/stores/user.ts`），接入后端后改为调用 `src/utils/http.ts` 的 `request`。
- **主题**：风格与配色在 `src/theme/index.ts` 定义，由 `src/theme/useTheme.ts` 在应用启动时写成 CSS 变量；暗色风格会同时给 `<html>` 挂上 Element Plus 暗色模式的 `dark` class。水墨风格的背景图与对应样式都在 `src/theme/` 内。
- **全局圆角**：圆角 / 阴影令牌在 `src/assets/style/common.scss`（`--app-radius-*`、`--app-card-*`），Element Plus 组件的圆角皮肤在 `src/assets/style/element.scss`；普通内容卡片直接使用 `.app-card` 类。
- **图标**：组件里固定使用的图标直接 `import`；路由 `meta.icon` 这类用字符串引用的图标，需要先在 `src/icons/index.ts` 登记，模板里用 `resolveIcon(name)` 取组件。
- **标签页与页面缓存**：`meta.cache` 的页面按标签路径 keep-alive，关闭标签即释放缓存；`meta.iframe` 的页面渲染在 router-view 之外，切换标签时不卸载（见 `src/layout/usePageHosting.ts`）。

# 目录结构

```
src/
├── assets/       # 静态资源与全局样式
├── components/   # 通用组件（ErrorPage）
├── config/       # 应用配置（标题等，读取环境变量）
├── icons/        # 可按字符串引用的图标登记表
├── layout/       # 布局：Layout、AppHeader、SidebarMenu、TabsBar、ThemeSettings、页面承载（usePageHosting.ts）
├── router/       # 路由表（modules/ 按业务域拆分）、守卫（guards.ts）
├── stores/       # Pinia：app / user / tabs
├── theme/        # 主题定义与应用、主题背景图
├── utils/        # http 请求封装
└── views/        # 页面，按业务域分目录：dashboard / editor / article / iframe / user / system
```

测试放在各模块的 `__tests__/` 目录下，运行 `pnpm run test`。

# 部署到 GitHub Pages

路由使用 `createWebHashHistory`（`#/` 形式的地址），静态托管不需要 404 回退配置；页面数据来自 `src/**/mock.ts`，不依赖后端接口。

1. **配置部署路径**：仓库名不是 `vue3-admin-box` 时，改 `.env.production` 的 `VITE_PUBLIC_BASE`（形如 `/<仓库名>/`）；部署在根路径时留空。
2. **工作流**：`.github/workflows/deploy.yml` 在推送到 `master` 时构建并发布 `dist`。
3. **仓库设置**：`Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**，推送后在 `Actions` 里查看进度。

本地验证构建产物：

```shell
pnpm run build && pnpm run preview
# 预览地址为 http://localhost:4173/vue3-admin-box/
```

`public/.nojekyll` 仅在改用分支发布（Deploy from a branch）时起作用，避免 Jekyll 丢弃 `_` 开头的文件；走上面的 Actions 发布则不需要，留着无副作用。

# 预览

![login](assets/login.webp)

![dashboard](assets/dashboard.webp)

![markdown](assets/markdown.webp)

![monaco](assets/monaco.webp)

![x6](assets/x6.webp)

![article](assets/article.webp)

# License

vue-admin-box 1.x was forked from: [vue-admin-box](https://github.com/cmdparkour/vue-admin-box) which branch is [template-js](https://github.com/cmdparkour/vue-admin-box/tree/template-js).

Vue3-admin-box 3.x, I fixed some bugs and tried upgrading with some new components.
