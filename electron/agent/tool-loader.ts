/**
 * tool-loader.ts — 动态工具加载器
 *
 * 核心思路：
 *  工具是独立的 .js 文件，放在用户数据目录的 tools/ 文件夹下。
 *  启动时自动扫描目录，require() 每个文件，得到工具列表。
 *
 * 用户添加新工具的方式：
 *  1. 在 tools/ 目录下放一个 .js 文件
 *  2. 文件必须导出: module.exports = { name, description, parameters, execute }
 *  3. 重启应用即可生效
 *
 * 目录结构（用户数据目录下）：
 *  deep-agent/
 *    config.json          ← API 配置
 *    tools/               ← 工具目录
 *      calculator.js      ← 内置工具（首次运行自动创建）
 *      datetime.js
 *      shell.js
 *      my-tool.js         ← 用户自定义工具
 */

import { app } from 'electron'
import { join } from 'path'
import { readdirSync, existsSync, mkdirSync, writeFileSync } from 'fs'
import type { Tool } from './types'

/** 工具目录路径 */
const toolsDir = join(app.getPath('userData'), 'tools')

/** 已加载的工具列表（运行时缓存） */
let loadedTools: Tool[] = []

// ============================================================
// 内置工具定义（首次运行时写入文件）
// ============================================================

/**
 * 内置工具以字符串形式存在，首次运行时写入 tools/ 目录。
 * 这样用户可以直接查看和编辑这些文件，理解工具的格式。
 */
const BUILTIN_TOOLS: Record<string, string> = {
  'calculator.js': `/**
 * 计算器工具
 *
 * 工具文件格式说明：
 *  - module.exports 导出一个对象
 *  - name: 工具名称（LLM 用这个名字调用）
 *  - description: 工具描述（告诉 LLM 什么时候该用）
 *  - parameters: JSON Schema 格式的参数定义
 *  - execute: 异步函数，接收 LLM 传来的参数，返回结果字符串
 */
module.exports = {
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
    const expr = input.expression;
    try {
      // 安全检查：只允许数字和基本运算符
      if (!/^[\\d\\s+\\-*/().%^]+$/.test(expr)) {
        return '错误：表达式包含不允许的字符';
      }
      const result = new Function('return (' + expr + ')')();
      return '计算结果: ' + expr + ' = ' + result;
    } catch (e) {
      return '错误：无法计算表达式 "' + expr + '"';
    }
  },
};
`,

  'datetime.js': `/**
 * 日期时间工具
 * 无参数工具示例 — 展示了工具可以不需要任何输入
 */
module.exports = {
  name: 'datetime',
  description: '获取当前的日期和时间。当你需要知道现在几点、今天日期时使用。',
  parameters: {
    type: 'object',
    properties: {},
  },
  async execute() {
    const now = new Date();
    return '当前时间: ' + now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
  },
};
`,

  'shell.js': `/**
 * Shell 命令工具
 * 让 Agent 可以执行系统命令（最强大的工具类型）
 */
const { exec } = require('child_process');

module.exports = {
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
    const command = input.command;
    return new Promise((resolve) => {
      exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
        if (error) {
          resolve('命令执行失败: ' + error.message);
          return;
        }
        const output = [stdout, stderr].filter(Boolean).join('\\n');
        resolve(output || '(命令执行成功，无输出)');
      });
    });
  },
};
`,
}

// ============================================================
// 核心功能
// ============================================================

/**
 * 初始化内置工具（首次运行时写入文件）
 *
 * 只在 tools/ 目录不存在或为空时执行。
 * 已存在的文件不会被覆盖，这样用户的修改不会丢失。
 */
function initBuiltinTools() {
  // 创建目录（如果不存在）
  if (!existsSync(toolsDir)) {
    mkdirSync(toolsDir, { recursive: true })
  }

  // 写入内置工具文件（只写不存在的）
  for (const [filename, content] of Object.entries(BUILTIN_TOOLS)) {
    const filePath = join(toolsDir, filename)
    if (!existsSync(filePath)) {
      writeFileSync(filePath, content, 'utf-8')
    }
  }
}

/**
 * 加载所有工具
 *
 * 扫描 tools/ 目录下的所有 .js 文件，require() 加载。
 * 加载失败的工具会跳过并打印警告，不影响其他工具。
 */
export function loadTools(): Tool[] {
  // 1. 确保内置工具已初始化
  initBuiltinTools()

  // 2. 扫描目录下所有 .js 文件
  const files = readdirSync(toolsDir).filter((f) => f.endsWith('.js'))
  const tools: Tool[] = []

  for (const file of files) {
    try {
      const filePath = join(toolsDir, file)

      // 清除 require 缓存（支持热更新：修改文件后重新加载）
      delete require.cache[require.resolve(filePath)]

      // 加载工具模块
      const tool = require(filePath)

      // 校验工具必须包含的字段
      if (!tool.name || !tool.execute) {
        console.warn(`[Tool Loader] 跳过 ${file}: 缺少 name 或 execute 字段`)
        continue
      }

      tools.push(tool as Tool)
    } catch (err) {
      console.warn(`[Tool Loader] 加载 ${file} 失败:`, err)
    }
  }

  // 3. 缓存并返回
  loadedTools = tools
  console.log(`[Tool Loader] 已加载 ${tools.length} 个工具:`, tools.map((t) => t.name).join(', '))
  return tools
}

/** 获取当前已加载的工具列表 */
export function getTools(): Tool[] {
  return loadedTools
}

/** 通过名称查找工具 */
export function getToolByName(name: string): Tool | undefined {
  return loadedTools.find((t) => t.name === name)
}

/** 获取工具目录路径（方便外部访问） */
export function getToolsDir(): string {
  return toolsDir
}
