/// <reference types="vite/client" />

// 让 TypeScript 认识 .vue 文件
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// preload 脚本注入到 window 上的 API 类型
interface LLMConfig {
  apiKey: string
  baseUrl?: string
  model?: string
}

interface ElectronAPI {
  /** 发送用户消息给 Agent */
  send: (message: string) => void
  /** 监听 Agent 事件（思考、工具调用、结果等） */
  onEvent: (callback: (event: import('../electron/agent/types').AgentEvent) => void) => void
  /** 取消监听 */
  offEvent: (callback: (...args: any[]) => void) => void
  /** 设置 LLM 配置（API Key、Base URL、模型） */
  setConfig: (config: LLMConfig) => void
  /** 获取当前 LLM 配置 */
  getConfig: () => Promise<LLMConfig>
  /** 上传工具 JS 文件（打开文件选择对话框） */
  uploadTool: () => Promise<string[]>
  /** 获取已加载的工具列表 */
  listTools: () => Promise<{ name: string; description: string }[]>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
