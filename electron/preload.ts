/**
 * preload.ts — 渲染进程与主进程之间的安全桥梁
 *
 * 为什么需要 preload？
 *  Electron 出于安全考虑，渲染进程（Vue UI）不能直接访问 Node.js API。
 *  preload 脚本通过 contextBridge 暴露有限的 API 给渲染进程，
 *  实现「最小权限原则」。
 *
 * 数据流：
 *  渲染进程 → window.electronAPI.send(msg) → ipcRenderer → 主进程
 *  主进程 → webContents.send(event) → ipcRenderer → window.electronAPI.onEvent(cb) → 渲染进程
 */

import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * 发送用户消息给主进程的 Agent
   * IPC channel: 'agent:send'
   */
  send: (message: string) => {
    ipcRenderer.send('agent:send', message)
  },

  /**
   * 监听 Agent 产生的事件
   * IPC channel: 'agent:event'
   */
  onEvent: (callback: (event: unknown) => void) => {
    const handler = (_: unknown, event: unknown) => callback(event)
    ipcRenderer.on('agent:event', handler)
  },

  /**
   * 取消监听（组件卸载时调用，防止内存泄漏）
   */
  offEvent: (callback: (...args: unknown[]) => void) => {
    ipcRenderer.removeListener('agent:event', callback as never)
  },

  /**
   * 设置 LLM 配置（API Key、Base URL、模型）
   * IPC channel: 'config:set'
   */
  setConfig: (config: { apiKey: string; baseUrl?: string; model?: string }) => {
    ipcRenderer.send('config:set', config)
  },

  /**
   * 获取当前 LLM 配置
   * IPC channel: 'config:get'
   */
  getConfig: (): Promise<{ apiKey: string; baseUrl?: string; model?: string }> => {
    return ipcRenderer.invoke('config:get')
  },

  /**
   * 上传工具文件（打开文件选择对话框，选择 .js 文件）
   * 文件会被复制到 tools/ 目录并自动加载，无需重启
   * IPC channel: 'tool:upload'
   */
  uploadTool: (): Promise<string[]> => {
    return ipcRenderer.invoke('tool:upload')
  },

  /**
   * 获取已加载的工具列表
   * IPC channel: 'tool:list'
   */
  listTools: (): Promise<{ name: string; description: string }[]> => {
    return ipcRenderer.invoke('tool:list')
  },
})
