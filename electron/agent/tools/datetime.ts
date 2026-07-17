/**
 * datetime.ts — 日期时间工具
 *
 * 工具示例 2：获取当前日期和时间
 *
 * 这个工具不需要任何输入参数，
 * 展示了工具可以「无参数」调用。
 */

import type { Tool } from '../types'

export const datetime: Tool = {
  name: 'datetime',
  description: '获取当前的日期和时间。当你需要知道现在几点、今天日期时使用。',
  parameters: {
    type: 'object',
    properties: {},
  },

  async execute() {
    const now = new Date()
    return `当前时间: ${now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`
  },
}
