/**
 * shell.ts — Shell 命令执行工具
 *
 * 工具示例 3：执行系统命令
 *
 * 这是最强大的工具类型 — 让 Agent 可以与操作系统交互。
 * 实际生产环境中需要更严格的安全控制（白名单、沙箱等）。
 */

import { exec } from 'child_process'
import type { Tool } from '../types'

export const shell: Tool = {
  name: 'shell',
  description: '执行 shell 命令。当你需要运行系统命令、查看文件、操作目录时使用。',
  parameters: {
    type: 'object',
    properties: {
      command: {
        type: 'string',
        description: '要执行的 shell 命令',
      },
    },
    required: ['command'],
  },

  async execute(input) {
    const command = input.command as string
    return new Promise((resolve) => {
      // 设置 10 秒超时，防止命令卡死
      exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
        if (error) {
          resolve(`命令执行失败: ${error.message}`)
          return
        }
        // 合并 stdout 和 stderr
        const output = [stdout, stderr].filter(Boolean).join('\n')
        resolve(output || '(命令执行成功，无输出)')
      })
    })
  },
}
