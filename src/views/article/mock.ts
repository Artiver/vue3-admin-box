/**
 * 文章模块共用的 mock 数据。
 *
 * 列表页与详情页读取同一份种子数据，避免两处标题 / 分类 / 作者各写一份后逐渐对不上。
 * 接入后端时把这里替换成接口返回即可，两个页面的代码结构不需要动。
 */

export type ArticleStatus = "published" | "review" | "draft"

export type ArticleTagType = "primary" | "success" | "warning" | "info" | "danger"

export interface ArticleSection {
  /** 锚点 id，详情页目录用它定位到正文段落 */
  id: string
  title: string
  paragraphs: string[]
  /** 需要强调的引用块 */
  quote?: string
}

export interface Article {
  id: number
  title: string
  summary: string
  category: string
  author: string
  authorRole: string
  status: ArticleStatus
  views: number
  likes: number
  publishedAt: string
  updatedAt: string
  tags: string[]
  sections: ArticleSection[]
}

/** 新建 / 编辑文章弹窗的模式 */
export type ArticleDialogMode = "create" | "edit"

/** 弹窗提交给列表页的表单数据（id 由列表页按模式决定） */
export interface ArticleFormPayload {
  title: string
  summary: string
  category: string
  author: string
  status: ArticleStatus
}

/** 评论列表项 */
export interface ArticleComment {
  id: number
  author: string
  role: string
  /** 头像强调色 */
  color: string
  time: string
  content: string
  likes: number
  liked: boolean
  /** 回复的目标作者 */
  replyTo?: string
  /** 当前登录用户发表的评论，可删除 */
  mine?: boolean
}

export interface ArticleCategory {
  label: string
  /** 分类强调色，用于列表徽标与标签 */
  color: string
}

export const articleCategories: ArticleCategory[] = [
  { label: "前端工程", color: "#409eff" },
  { label: "架构设计", color: "#1cc88a" },
  { label: "性能优化", color: "#e6a23c" },
  { label: "团队协作", color: "#8b5cf6" },
]

export const articleStatusMeta: Record<ArticleStatus, { label: string; type: ArticleTagType }> = {
  published: { label: "已发布", type: "success" },
  review: { label: "审核中", type: "warning" },
  draft: { label: "草稿", type: "info" },
}

/** 分类颜色，未知分类回退到主题蓝 */
export function articleColor(category: string): string {
  return articleCategories.find((item) => item.label === category)?.color ?? "#409eff"
}

/** 按正文段落估算字数，供详情页「文章信息」展示 */
export function articleWordCount(article: Article): number {
  return article.sections.reduce(
    (total, section) =>
      total +
      section.title.length +
      section.paragraphs.reduce((sum, text) => sum + text.length, 0) +
      (section.quote?.length ?? 0),
    0,
  )
}

const viteArticle: Article = {
  id: 1,
  title: "用 Vite 8 + Vue 3.5 重构后台管理模板",
  summary: "从布局、主题到标签页缓存，把后台模板里反复出现的脚手架一次性收敛进仓库。",
  category: "前端工程",
  author: "林深",
  authorRole: "前端架构师",
  status: "published",
  views: 5321,
  likes: 128,
  publishedAt: "2026-12-12 10:24",
  updatedAt: "2026-12-14 09:18",
  tags: ["Vite", "Vue 3", "工程化"],
  sections: [
    {
      id: "sec-why",
      title: "为什么又做了一套后台模板",
      paragraphs: [
        "后台系统的第一行代码往往不是业务，而是布局、菜单、主题和一堆重复的脚手架。每开一个新项目就复制粘贴一次，问题也会一起被复制过去。",
        "这一次我们把菜单折叠、标签页缓存、主题切换拆成独立的 composable 与 store，页面只负责渲染自己的内容，接入新业务时不再被模板细节牵制。",
      ],
    },
    {
      id: "sec-build",
      title: "构建链路：Vite 8 + 按需组件",
      paragraphs: [
        "冷启动从 4.2 秒降到 1.1 秒，热更新稳定在 100 毫秒以内。编辑器、图表这类重依赖统一走动态 import，首屏只加载当前页面真正用到的代码。",
        "Element Plus 采用按需注册，组件和样式都由 unplugin-vue-components 自动补全，既不用手写一长串 import，也不会把整包 CSS 打进产物。",
      ],
      quote: "把编辑器体验当作产品体验的一部分，开发效率才不会被工具拖慢。",
    },
    {
      id: "sec-cache",
      title: "页面缓存与标签页的协作",
      paragraphs: [
        "标签页是 keep-alive 的唯一真相来源：哪些页面需要缓存，由标签的 meta.cache 派生；关闭标签时缓存同步释放，不会出现「页面关了状态还在」的幽灵数据。",
        "详情页则按路由 path 拆成独立实例，同一个组件打开多个文章时互不干扰，表单草稿也能各自保留。",
      ],
    },
  ],
}

const performanceArticle: Article = {
  id: 2,
  title: "从 3 秒到 300 毫秒：首屏性能优化实录",
  summary: "一次完整的 LCP 优化过程：定位瓶颈、拆分依赖、建立性能预算。",
  category: "性能优化",
  author: "陈屿",
  authorRole: "性能工程师",
  status: "published",
  views: 4180,
  likes: 96,
  publishedAt: "2026-12-11 08:40",
  updatedAt: "2026-12-13 21:02",
  tags: ["性能优化", "LCP", "懒加载"],
  sections: [
    {
      id: "sec-measure",
      title: "先找瓶颈，再谈优化",
      paragraphs: [
        "优化前首屏 LCP 是 3.1 秒。Performance 面板显示主线程有 1.8 秒花在解析脚本上，而真正的业务渲染只占不到 200 毫秒。",
        "把依赖按路由拆包、给图片补上尺寸、把字体改为本地托管之后，LCP 先降到了 1.2 秒，剩下的时间主要花在编辑器模块上。",
      ],
    },
    {
      id: "sec-lazy",
      title: "把重资源挪出首屏",
      paragraphs: [
        "Monaco、vditor 和 X6 都属于「打开对应页面才需要」的资源，统一改成路由级懒加载，并配合骨架屏遮住加载过程。",
        "首屏 JS 从 2.4 MB 降到 380 KB，Lighthouse 分数从 61 提升到 94，编辑器的加载则由用户点击时按需触发。",
      ],
      quote: "性能优化不是把所有东西做快，而是只做此刻必须做的事。",
    },
    {
      id: "sec-budget",
      title: "守住成果：性能预算与回归",
      paragraphs: [
        "我们在 CI 里加了体积预算：首屏 JS 超过 450 KB 就失败，单路由 chunk 超过 300 KB 会给出提示。",
        "有了预算，后续功能迭代不会再悄悄把包体撑大，性能从一次性的运动变成了日常约束。",
      ],
    },
  ],
}

const layoutArticle: Article = {
  id: 3,
  title: "卡片式后台的信息架构与排版",
  summary: "从信息层级出发，讲清后台页面为什么适合用卡片组织，以及留白、间距和对齐的取舍。",
  category: "架构设计",
  author: "苏澜",
  authorRole: "设计负责人",
  status: "published",
  views: 2860,
  likes: 74,
  publishedAt: "2026-12-10 14:12",
  updatedAt: "2026-12-12 18:36",
  tags: ["设计系统", "布局", "一致性"],
  sections: [
    {
      id: "sec-info",
      title: "信息架构先于视觉",
      paragraphs: [
        "后台页面天然是「多块信息并列」，统计、筛选、表格、操作各自承担不同任务。先把这些信息按优先级排好，再决定用几张卡片承载。",
        "一张卡片只讲一件事：数据卡片看趋势，表格卡片看明细，评论卡片看讨论。混在一起就会让用户找不到阅读入口。",
      ],
    },
    {
      id: "sec-card",
      title: "卡片是后台页面的基本单元",
      paragraphs: [
        "统一的圆角、描边和阴影让页面有稳定的骨架，内容变化时用户不会重新学习界面。卡片内部再按标题、描述、内容、操作四层组织。",
        "卡片之间的间距大于卡片内部的间距，视觉分组就会自然成立，不需要额外的分割线。",
      ],
      quote: "一致性不是所有页面长得一样，而是同一个动作在哪里点都长得一样。",
    },
    {
      id: "sec-space",
      title: "留白让页面有呼吸感",
      paragraphs: [
        "信息密集不等于挤在一起。把行高放到 1.6 以上、段落间距拉开到 12px，长文阅读的疲劳感会明显下降。",
        "在宽屏上给正文配一个固定宽度的侧栏，目录和元信息始终可见，主内容又不会被拉得过宽。",
      ],
    },
  ],
}

const cacheArticle: Article = {
  id: 4,
  title: "可缓存页面的设计与取舍",
  summary: "keep-alive 让标签页切换不再丢失状态，但缓存什么、缓存多久需要提前约定。",
  category: "架构设计",
  author: "林深",
  authorRole: "前端架构师",
  status: "review",
  views: 932,
  likes: 21,
  publishedAt: "2026-12-13 11:05",
  updatedAt: "2026-12-14 08:47",
  tags: ["keep-alive", "路由", "缓存"],
  sections: [
    {
      id: "sec-when",
      title: "什么时候值得缓存",
      paragraphs: [
        "列表页的筛选条件、滚动位置、表单未提交的草稿，都值得在标签页维度保留；纯展示页缓存收益有限，反而会占用更多内存。",
        "项目里用 meta.cache 显式声明，默认不缓存，让每个页面自己决定生命周期。",
      ],
    },
    {
      id: "sec-boundary",
      title: "缓存的边界：数据与滚动位置",
      paragraphs: [
        "缓存组件实例不代表缓存接口数据。列表数据仍应在激活时按需刷新，否则用户会看到过期的分页与统计。",
        "滚动位置可以通过 onActivated 恢复，避免用户切回来时又回到页面顶部。",
      ],
    },
    {
      id: "sec-close",
      title: "关掉标签页之后",
      paragraphs: [
        "关闭标签时从缓存列表中移除对应路径，keep-alive 会自动销毁实例，定时器、编辑器、事件监听随之释放。",
        "如果页面里注册了全局事件，仍要在 onBeforeUnmount 里手动清理，缓存和卸载是两条不同的路径。",
      ],
    },
  ],
}

const reviewArticle: Article = {
  id: 5,
  title: "团队协作中的代码评审清单",
  summary: "一份可以贴在评审模板里的清单：先对齐目标，再看实现，最后留下可执行的建议。",
  category: "团队协作",
  author: "舟白",
  authorRole: "团队负责人",
  status: "published",
  views: 1760,
  likes: 58,
  publishedAt: "2026-12-09 09:30",
  updatedAt: "2026-12-11 16:20",
  tags: ["Code Review", "协作", "规范"],
  sections: [
    {
      id: "sec-goal",
      title: "先对齐目标，再看实现",
      paragraphs: [
        "评审的第一步不是找 bug，而是确认这个改动是否解决了正确的问题。需求背景、影响范围、回滚方式都应该写在描述里。",
        "如果目标是修一个线上问题，那么「最小改动、可快速回滚」比「顺手重构一遍」更重要。",
      ],
    },
    {
      id: "sec-suggest",
      title: "把评论写成建议",
      paragraphs: [
        "指出问题时附上可执行的方案，比如「这里可以用 computed 缓存过滤结果」，而不是只留一句「这里不对」。",
        "区分阻断性和非阻断性意见：前者影响正确性必须修改，后者可以标记为 nit，交给作者自行决定。",
      ],
      quote: "评审的产出是可合并的代码和更清楚的思路，不是谁说服了谁。",
    },
  ],
}

const monacoArticle: Article = {
  id: 6,
  title: "Monaco 编辑器按需加载实践",
  summary: "只引入需要的语言服务和 worker，把 12 MB 的编辑器依赖压到可接受的范围。",
  category: "前端工程",
  author: "陈屿",
  authorRole: "性能工程师",
  status: "draft",
  views: 128,
  likes: 3,
  publishedAt: "2026-12-14 10:10",
  updatedAt: "2026-12-14 10:10",
  tags: ["Monaco", "按需加载", "打包"],
  sections: [
    {
      id: "sec-api",
      title: "只引入编辑器核心",
      paragraphs: [
        "直接 import 整个 monaco-editor 会把全部语言、LSP 客户端和四种 worker 都打进产物，体积接近 12 MB。",
        "改用 editor/editor.api 加上 JavaScript 语言注册后，产物缩到 2 MB 左右，运行时的语言服务仍然可用。",
      ],
    },
    {
      id: "sec-worker",
      title: "worker 与打包体积",
      paragraphs: [
        "TypeScript 的 worker 由 Vite 单独打包，只在打开编辑器页面时加载，不会拖慢首屏。",
        "如果只需要语法高亮，可以进一步换成 definitions 注册，ts.worker 就不会再出现在产物里。",
      ],
    },
  ],
}

const speedArticle: Article = {
  id: 7,
  title: "Vite 8 构建提速笔记",
  summary: "依赖预构建、持久化缓存与产物分析，一次把构建时间砍掉一半的实践记录。",
  category: "前端工程",
  author: "苏澜",
  authorRole: "设计负责人",
  status: "published",
  views: 2204,
  likes: 43,
  publishedAt: "2026-12-08 20:15",
  updatedAt: "2026-12-10 09:05",
  tags: ["Vite", "构建", "缓存"],
  sections: [
    {
      id: "sec-pre",
      title: "依赖预构建的命中率",
      paragraphs: [
        "频繁变动的 lockfile 会让依赖预构建反复失效。把不常升级的依赖固定下来，冷启动时间可以稳定在一个区间。",
        "同时检查是否有包被重复打包，体积异常往往来自多版本共存。",
      ],
    },
    {
      id: "sec-analyze",
      title: "构建产物分析",
      paragraphs: [
        "通过产物可视化确认每个 chunk 的归属，优先拆分体积大且访问频率低的模块，例如编辑器与图表库。",
        "路由级分包之后，首屏只保留布局与当前页面的代码，其余模块按需加载。",
      ],
    },
  ],
}

const tokenArticle: Article = {
  id: 8,
  title: "把设计令牌落到 CSS 变量",
  summary: "从命名、分层到暗色模式派生色，让主题切换只改变量，不改业务样式。",
  category: "架构设计",
  author: "舟白",
  authorRole: "团队负责人",
  status: "review",
  views: 640,
  likes: 12,
  publishedAt: "2026-12-13 19:42",
  updatedAt: "2026-12-14 07:58",
  tags: ["CSS 变量", "主题", "设计令牌"],
  sections: [
    {
      id: "sec-name",
      title: "令牌的命名与分层",
      paragraphs: [
        "按「语义层 + 主题层」拆成两组变量：业务样式只引用语义变量，主题只负责给语义变量赋值。",
        "这样新增主题时不用改任何组件，只需要补一份变量映射。",
      ],
    },
    {
      id: "sec-dark",
      title: "暗色模式下的派生色",
      paragraphs: [
        "主色的浅色变体需要和背景色混色生成，暗色模式下混入深色而不是白色，才能保持对比度。",
        "用 color-mix 按比例派生，避免为每个主题手写一整套色阶。",
      ],
      quote: "主题切换只应该改变量，业务代码不应该感知自己正处在哪种主题里。",
    },
  ],
}

/** 详情页找不到对应 id 时的兜底文章 */
const defaultArticle = viteArticle

export const articles: Article[] = [
  viteArticle,
  performanceArticle,
  layoutArticle,
  cacheArticle,
  reviewArticle,
  monacoArticle,
  speedArticle,
  tokenArticle,
]

/** 按路由参数取文章，找不到时回退到默认文章 */
export function findArticle(id?: string | number): Article {
  const target = Number(id)
  return articles.find((article) => article.id === target) ?? defaultArticle
}
