/**
 * main.ts — Electron 主进程
 *
 * 主进程的职责：
 *  1. 创建浏览器窗口（加载 Vue 前端）
 *  2. 监听来自渲染进程的 IPC 消息
 *  3. 运行 Agent 循环，把事件推送回渲染进程
 *
 * Electron 的多进程架构：
 *  ┌─────────────┐     IPC      ┌─────────────┐
 *  │  Main Process │ ◄────────► │ Renderer Process │
 *  │  (Node.js)    │            │ (Vue + Chromium)  │
 *  │  - Agent 运行  │            │ - Chat UI        │
 *  │  - 工具执行    │            │ - 用户输入        │
 *  └─────────────┘            └─────────────┘
 */

import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { runAgent } from './agent/agent'
import { tools } from './agent/tools'
import type { Message, AgentEvent, LLMConfig } from './agent/types'

/** 对话历史（在主进程中维护，跨多轮对话保持上下文） */
let conversationHistory: Message[] = []

/** LLM 配置（动态可改） */
let llmConfig: LLMConfig = { apiKey: '', baseUrl: '', model: '' }

// ---- 配置持久化 ----

/** 配置文件路径（存放在 Electron 用户数据目录下） */
const configPath = join(app.getPath('userData'), 'config.json')

/** 从文件加载配置 */
function loadConfig(): LLMConfig {
  try {
    if (existsSync(configPath)) {
      return JSON.parse(readFileSync(configPath, 'utf-8'))
    }
  } catch { /* 文件损坏时忽略，使用默认值 */ }
  return { apiKey: '', baseUrl: '', model: '' }
}

/** 保存配置到文件 */
function saveConfig(config: LLMConfig) {
  writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8')
}

/** 创建主窗口 */
function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      // preload 脚本在渲染进程加载前执行，注入安全的 IPC 接口
      preload: join(__dirname, 'preload.js'),
      // 安全设置
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // 开发模式加载 Vite 开发服务器，生产模式加载打包后的文件
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(join(__dirname, '../dist/index.html'))
  }

  return win
}

// ---- 应用生命周期 ----

app.whenReady().then(() => {
  // 启动时加载已保存的配置
  llmConfig = loadConfig()

  const win = createWindow()

  // ---- IPC 处理：更新 LLM 配置 ----
  ipcMain.on('config:set', (_event, config: LLMConfig) => {
    llmConfig = config
    saveConfig(config) // 持久化到文件
  })

  // ---- IPC 处理：获取当前 LLM 配置 ----
  ipcMain.handle('config:get', () => {
    return llmConfig
  })

  // ---- IPC 处理：用户发送消息 ----
  ipcMain.on('agent:send', async (_event, userMessage: string) => {
    /**
     * 事件推送函数：通过 IPC 把 Agent 每一步的事件发给渲染进程
     * win.webContents.send 是主进程 → 渲染进程 的通信方式
     */
    const onEvent = (event: AgentEvent) => {
      win.webContents.send('agent:event', event)
    }

    try {
      // 运行 Agent 循环，返回更新后的完整对话历史
      conversationHistory = await runAgent(
        userMessage,
        conversationHistory,
        tools,
        llmConfig,
        onEvent,
      )
    } catch (err) {
      onEvent({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      })
      onEvent({ type: 'done' })
    }
  })

  // macOS: 点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// 所有窗口关闭时退出应用（macOS 除外）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
