/**
 * 仪表盘模块共用的 mock 数据。
 *
 * 概览文案、统计卡片、趋势曲线、集群资源、部署记录、服务健康与动态时间线都集中放在这里，
 * 组件只负责渲染。接入后端时把这里替换成接口返回即可，各个组件的代码结构不需要动。
 */

/** Element Plus 标签 / 时间线可用的语义色 */
export type TagType = "primary" | "success" | "info" | "warning" | "danger"

/** 顶部概览区的标题、环境标识与说明文案 */
export interface DashboardHeroMeta {
  title: string
  /** 环境标签文案，如「生产环境 · 运行中」 */
  environment: string
  environmentType: TagType
  /** 概览说明，模板会在末尾追加数据更新时刻 */
  description: string
}

export const dashboardHero: DashboardHeroMeta = {
  title: "系统概览",
  environment: "生产环境 · 运行中",
  environmentType: "success",
  description: "实时掌握计算集群、服务健康度与研发交付状态",
}

/** 仪表盘顶部数据卡片 */
export interface StatCard {
  id: number
  name: string
  value: number
  /** 数值后缀，如 台 / 万次 / % */
  unit: string
  /** 小数位，默认取整 */
  precision?: number
  /** 强调色，用于图标与顶部装饰线 */
  color: string
  /** 图标名，需在 src/icons/index.ts 登记 */
  icon: string
  trend: {
    text: string
    type: TagType
    /** 是否显示向下的箭头 */
    down?: boolean
  }
  hint: string
}

export const statCards: StatCard[] = [
  {
    id: 1,
    name: "在线主机",
    value: 1286,
    unit: "台",
    color: "#4e73df",
    icon: "Monitor",
    trend: { text: "+12.5%", type: "success" },
    hint: "较昨日新增 143 台",
  },
  {
    id: 2,
    name: "今日请求",
    value: 842.6,
    unit: "万次",
    precision: 1,
    color: "#1cc88a",
    icon: "Connection",
    trend: { text: "+8.2%", type: "success" },
    hint: "峰值 QPS 12.6k",
  },
  {
    id: 3,
    name: "CPU 平均负载",
    value: 42.8,
    unit: "%",
    precision: 1,
    color: "#36b9cc",
    icon: "Cpu",
    trend: { text: "-3.6%", type: "success", down: true },
    hint: "128 核 · 12 节点",
  },
  {
    id: 4,
    name: "待处理告警",
    value: 17,
    unit: "条",
    color: "#f6c23e",
    icon: "Warning",
    trend: { text: "-23.5%", type: "success", down: true },
    hint: "P1 级 2 条 · P2 级 5 条",
  },
]

export type TrendRangeKey = "today" | "week" | "month"

/** 请求趋势图的一个时间区间 */
export interface TrendRange {
  label: string
  /** 柱状图数值单位 */
  unit: string
  /** 纵轴最大值，用于计算柱高与刻度 */
  max: number
  total: string
  successRate: string
  latency: string
  labels: string[]
  values: number[]
}

export const requestTrendRanges: Record<TrendRangeKey, TrendRange> = {
  today: {
    label: "今日",
    unit: "k",
    max: 80,
    total: "470.0k",
    successRate: "99.96%",
    latency: "128 ms",
    labels: [
      "00:00",
      "02:00",
      "04:00",
      "06:00",
      "08:00",
      "10:00",
      "12:00",
      "14:00",
      "16:00",
      "18:00",
      "20:00",
      "22:00",
    ],
    values: [12, 9, 8, 14, 26, 38, 52, 61, 58, 66, 72, 54],
  },
  week: {
    label: "本周",
    unit: "万",
    max: 60,
    total: "318.9 万",
    successRate: "99.93%",
    latency: "136 ms",
    labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    values: [42.6, 48.3, 51.2, 46.8, 57.4, 39.5, 33.1],
  },
  month: {
    label: "本月",
    unit: "万",
    max: 100,
    total: "470.9 万",
    successRate: "99.90%",
    latency: "142 ms",
    labels: ["01 日", "05 日", "09 日", "13 日", "17 日", "21 日", "25 日"],
    values: [38.4, 52.1, 64.8, 58.2, 76.5, 88.6, 92.3],
  },
}

/** 趋势图右上角的区间切换按钮 */
export const requestTrendRangeOptions: { key: TrendRangeKey; label: string }[] = [
  { key: "today", label: "今日" },
  { key: "week", label: "本周" },
  { key: "month", label: "本月" },
]

/** 趋势图顶部的三项汇总指标 */
export function trendSummary(range: TrendRange) {
  return [
    { label: "总请求", value: range.total },
    { label: "成功率", value: range.successRate },
    { label: "平均响应", value: range.latency },
  ]
}

/** 纵轴 5 档刻度（含 0） */
export function trendTicks(range: TrendRange): string[] {
  const { max, unit } = range
  return [1, 0.75, 0.5, 0.25, 0].map((ratio) => {
    const value = Number((max * ratio).toFixed(1))
    return value === 0 ? "0" : `${value}${unit}`
  })
}

export interface TrendBar {
  label: string
  /** 悬浮提示中的数值，如 12 k */
  display: string
  /** 占区间总请求的比例 */
  share: string
  /** 柱高百分比 */
  height: string
}

/** 把区间数值换算成柱状图需要的标签、占比与高度 */
export function trendBars(range: TrendRange): TrendBar[] {
  const { values, labels, max, unit } = range
  const sum = values.reduce((total, value) => total + value, 0)
  return values.map((value, index) => ({
    label: labels[index] ?? "",
    display: `${value} ${unit}`,
    share: `${((value / sum) * 100).toFixed(1)}%`,
    // 最低保留 3% 的高度，避免小数值柱子不可见
    height: `${Math.max((value / max) * 100, 3)}%`,
  }))
}

/** 集群概览信息 */
export interface ClusterInfo {
  /** 节点总数 */
  totalNodes: number
  /** 在线节点数 */
  onlineNodes: number
  /** 采样方式文案 */
  samplingLabel: string
  /** 采样状态文案 */
  statusLabel: string
  /** 最近一次采样时间文案 */
  updatedAgo: string
}

export const clusterInfo: ClusterInfo = {
  totalNodes: 12,
  onlineNodes: 12,
  samplingLabel: "实时采样",
  statusLabel: "运行正常",
  updatedAgo: "10 秒前更新",
}

/** 集群资源占用 */
export interface ClusterResource {
  name: string
  used: string
  total: string
  unit: string
  percent: number
  color: string
}

export const clusterResources: ClusterResource[] = [
  { name: "CPU 使用率", used: "54.8", total: "128", unit: "核", percent: 42.8, color: "#409eff" },
  { name: "内存占用", used: "20.3", total: "32", unit: "GB", percent: 63.4, color: "#67c23a" },
  { name: "磁盘空间", used: "1.02", total: "2.0", unit: "TB", percent: 51.0, color: "#e6a23c" },
  { name: "网络带宽", used: "7.86", total: "10", unit: "Gbps", percent: 78.6, color: "#f56c6c" },
]

export type DeploymentEnv = "production" | "staging" | "dev"

export type DeploymentStatus = "success" | "building" | "failed"

/** 最近部署记录 */
export interface Deployment {
  id: number
  service: string
  branch: string
  version: string
  env: DeploymentEnv
  status: DeploymentStatus
  duration: string
  time: string
  icon: string
  color: string
}

export const deployments: Deployment[] = [
  {
    id: 1,
    service: "api-gateway",
    branch: "main",
    version: "v2.8.1",
    env: "production",
    status: "success",
    duration: "02:14",
    time: "10 分钟前",
    icon: "Connection",
    color: "#409eff",
  },
  {
    id: 2,
    service: "user-service",
    branch: "release/3.2",
    version: "v3.2.0-rc1",
    env: "staging",
    status: "building",
    duration: "--",
    time: "18 分钟前",
    icon: "User",
    color: "#1cc88a",
  },
  {
    id: 3,
    service: "web-console",
    branch: "feat/dashboard",
    version: "v1.7.4",
    env: "production",
    status: "success",
    duration: "01:38",
    time: "32 分钟前",
    icon: "Monitor",
    color: "#36b9cc",
  },
  {
    id: 4,
    service: "order-service",
    branch: "hotfix/timeout",
    version: "v4.1.2",
    env: "production",
    status: "failed",
    duration: "00:52",
    time: "1 小时前",
    icon: "Box",
    color: "#f56c6c",
  },
  {
    id: 5,
    service: "search-indexer",
    branch: "main",
    version: "v0.9.6",
    env: "dev",
    status: "success",
    duration: "03:05",
    time: "2 小时前",
    icon: "DataLine",
    color: "#e6a23c",
  },
]

export const deploymentEnvMeta: Record<DeploymentEnv, { label: string; type: TagType }> = {
  production: { label: "生产", type: "primary" },
  staging: { label: "预发", type: "warning" },
  dev: { label: "开发", type: "info" },
}

export const deploymentStatusMeta: Record<DeploymentStatus, { label: string; type: TagType }> = {
  success: { label: "成功", type: "success" },
  building: { label: "构建中", type: "warning" },
  failed: { label: "失败", type: "danger" },
}

/** 部署卡片底部汇总 */
export const deploymentSummary = {
  /** 今日部署次数 */
  todayTotal: 24,
  successRate: "95.8%",
  averageDuration: "01:46",
}

/** 技术栈占用的代码仓库总数 */
export const techStackRepoCount = 128

export interface TechStackLanguage {
  name: string
  percent: number
  color: string
}

export const techStackLanguages: TechStackLanguage[] = [
  { name: "TypeScript", percent: 34, color: "#3178c6" },
  { name: "Java", percent: 26, color: "#e76f00" },
  { name: "Go", percent: 18, color: "#00add8" },
  { name: "Python", percent: 12, color: "#3776ab" },
  { name: "Rust", percent: 6, color: "#dea584" },
  { name: "其他", percent: 4, color: "#909399" },
]

export const techStackFrameworks: string[] = ["Vue 3", "Spring Boot", "React 19", "Gin", "FastAPI", "Kubernetes"]

export type HealthStatus = "healthy" | "warning" | "degraded"

/** 服务健康表的行数据 */
export interface ServiceHealthRow {
  name: string
  version: string
  instances: number
  latency: string
  availability: string
  status: HealthStatus
}

export const services: ServiceHealthRow[] = [
  {
    name: "api-gateway",
    version: "v2.8.1",
    instances: 6,
    latency: "42 ms",
    availability: "99.99%",
    status: "healthy",
  },
  {
    name: "user-service",
    version: "v3.2.0",
    instances: 8,
    latency: "56 ms",
    availability: "99.98%",
    status: "healthy",
  },
  {
    name: "order-service",
    version: "v4.1.1",
    instances: 4,
    latency: "128 ms",
    availability: "99.92%",
    status: "warning",
  },
  {
    name: "message-queue",
    version: "v3.6.0",
    instances: 3,
    latency: "18 ms",
    availability: "99.99%",
    status: "healthy",
  },
  {
    name: "cache-cluster",
    version: "v7.2.4",
    instances: 6,
    latency: "6 ms",
    availability: "100.00%",
    status: "healthy",
  },
  {
    name: "search-service",
    version: "v0.9.6",
    instances: 2,
    latency: "210 ms",
    availability: "98.76%",
    status: "degraded",
  },
]

export const serviceHealthMeta: Record<HealthStatus, { label: string; type: TagType }> = {
  healthy: { label: "健康", type: "success" },
  warning: { label: "告警", type: "warning" },
  degraded: { label: "降级", type: "danger" },
}

/** 健康服务数 / 服务总数，用于卡片右上角的健康标签 */
export function serviceHealthRatio(rows: ServiceHealthRow[]): string {
  const healthy = rows.filter((row) => row.status === "healthy").length
  return `${healthy} / ${rows.length} 健康`
}

/** 服务健康卡片底部的汇总指标：实例数、异常数与加权平均可用性都由行数据推导 */
export function serviceHealthSummary(rows: ServiceHealthRow[]) {
  const totalInstances = rows.reduce((total, row) => total + row.instances, 0)
  const weightedAvailability = rows.reduce(
    (total, row) => total + Number.parseFloat(row.availability) * row.instances,
    0,
  )
  return {
    totalInstances,
    averageAvailability: totalInstances === 0 ? "—" : `${(weightedAvailability / totalInstances).toFixed(2)}%`,
    abnormalServices: rows.filter((row) => row.status !== "healthy").length,
  }
}

/** 服务健康卡片中的告警提示 */
export const serviceHealthAlert = {
  type: "warning" as const,
  message: "search-service 已降级，建议检查索引节点与堆内存使用情况",
}

/** 最新动态时间线 */
export interface ActivityItem {
  id: number
  time: string
  tag: string
  tagType: TagType
  title: string
  description: string
  author: string
  type: TagType
  hollow?: boolean
}

export const activities: ActivityItem[] = [
  {
    id: 1,
    time: "10 分钟前",
    tag: "生产发布",
    tagType: "success",
    title: "api-gateway v2.8.1 部署完成",
    description: "灰度 20% 校验通过，已全量发布至 6 个实例。",
    author: "Deepseek · DevOps",
    type: "success",
  },
  {
    id: 2,
    time: "26 分钟前",
    tag: "代码合并",
    tagType: "primary",
    title: "feature/dashboard-ui 已合入 main",
    description: "本次合并包含 18 个提交、42 个文件变更，CI 全部通过。",
    author: "Gemini · web-console",
    type: "primary",
  },
  {
    id: 3,
    time: "48 分钟前",
    tag: "P2 告警",
    tagType: "warning",
    title: "order-service P99 延迟超过阈值",
    description: "过去 5 分钟 P99 达到 218 ms，已自动扩容 2 个实例。",
    author: "GLM · Prometheus",
    type: "warning",
  },
  {
    id: 4,
    time: "1 小时前",
    tag: "弹性扩容",
    tagType: "info",
    title: "计算节点 node-13 已加入集群",
    description: "集群节点数由 12 增至 13，可用容量提升 8.3%。",
    author: "GPT · 基础设施",
    type: "info",
    hollow: true,
  },
  {
    id: 5,
    time: "2 小时前",
    tag: "安全修复",
    tagType: "success",
    title: "依赖漏洞扫描完成",
    description: "共修复 3 个中危依赖，无高危漏洞，镜像已重新构建。",
    author: "Claude · 安全扫描",
    type: "success",
    hollow: true,
  },
]
