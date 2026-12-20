/**
 * 用户信息页的 mock 数据。
 *
 * 接入后端后把这里替换成接口返回即可，页面结构不需要改动。
 */

export interface UserProfile {
  /** 登录账号 */
  username: string
  /** 显示名 */
  nickname: string
  /** 角色名称 */
  role: string
  department: string
  email: string
  phone: string
  location: string
  /** 加入时间 */
  joinedAt: string
  bio: string
  /** 角色 / 技能标签 */
  tags: string[]
  /** 账号状态，展示为标签颜色 */
  status: "active" | "disabled"
  /** 最近一次登录时间 */
  lastLoginAt: string
}

export const userProfile: UserProfile = {
  username: "admin",
  nickname: "管理员",
  role: "超级管理员",
  department: "平台研发部",
  email: "admin@example.com",
  phone: "138 0000 0000",
  location: "浙江 · 杭州",
  joinedAt: "2024-03-18",
  bio: "负责平台前端与后台管理系统建设，关注工程化、性能与可维护性。",
  tags: ["前端工程", "系统管理", "Vue 3"],
  status: "active",
  lastLoginAt: "2026-12-14 22:40",
}
