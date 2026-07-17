/**
 * calculator.ts — 计算器工具
 *
 * 这是最简单的工具示例：
 *  LLM 传入一个数学表达式字符串 → 我们计算它 → 返回结果字符串
 *
 * 工具的关键点：
 *  - input 参数由 LLM 根据 parameters schema 自动生成
 *  - execute 函数必须返回字符串（会作为 tool_result 反馈给 LLM）
 */

import type { Tool } from '../types'

export const calculator: Tool = {
  name: 'calculator',
  description: '计算数学表达式。当你需要进行数学运算时使用此工具。',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: '要计算的数学表达式，例如 "2 + 3 * 4"',
      },
    },
    required: ['expression'],
  },

  async execute(input) {
    const expr = input.expression as string
    try {
      // 安全检查：只允许数字和基本运算符
      // 防止恶意代码注入（如 "require('fs').rmSync('/')"）
      if (!/^[\d\s+\-*/().%^]+$/.test(expr)) {
        return '错误：表达式包含不允许的字符'
      }
      // 使用 Function 构造函数安全地求值数学表达式
      const result = new Function(`return (${expr})`)()
      return `计算结果: ${expr} = ${result}`
    } catch {
      return `错误：无法计算表达式 "${expr}"`
    }
  },
}
