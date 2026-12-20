import type { Component } from "vue"
import {
  Box,
  Connection,
  Cpu,
  DataLine,
  Edit,
  House,
  Link,
  List,
  Monitor,
  Notebook,
  QuestionFilled,
  User,
  Warning,
} from "@element-plus/icons-vue"

/**
 * 允许用字符串引用的图标登记表。
 *
 * 路由 meta.icon、看板数据里的 icon 都是字符串（会随 tabs 持久化到 localStorage，不能直接存组件对象），
 * 模板里统一用 `resolveIcon(name)` 取组件；组件内部固定使用的图标仍直接 import。
 */
const icons: Record<string, Component> = {
  House,
  Edit,
  Notebook,
  Monitor,
  List,
  Link,
  Box,
  Connection,
  Cpu,
  DataLine,
  User,
  Warning,
}

/** 未登记的图标名回退到问号，避免渲染空白 */
export function resolveIcon(name?: string): Component {
  return (name && icons[name]) || QuestionFilled
}
