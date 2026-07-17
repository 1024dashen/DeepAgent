/**
 * index.ts — 工具注册表
 *
 * 所有工具在这里统一注册。
 * Agent 启动时加载这个列表，传给 LLM 让它知道有哪些工具可用。
 *
 * 扩展方法：
 *  1. 创建新的工具文件（参照 calculator.ts 的格式）
 *  2. 在这里 import 并添加到 tools 数组中
 */

import type { Tool } from '../types'
import { calculator } from './calculator'
import { datetime } from './datetime'
import { shell } from './shell'

/** 所有可用工具的列表 */
export const tools: Tool[] = [calculator, datetime, shell]

/** 通过名称查找工具（Agent 循环中用） */
export function getToolByName(name: string): Tool | undefined {
  return tools.find((t) => t.name === name)
}
