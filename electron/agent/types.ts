/**
 * types.ts — Agent 系统的核心类型定义
 *
 * 理解 Agent 的关键：
 *  Agent = LLM + 工具 + 循环
 *  类型定义了「消息」「工具」「事件」三大核心概念
 */

// ============================================================
// 1. 消息类型 — Agent 与 LLM 之间的通信格式
// ============================================================

/**
 * 对话中的一条消息
 *
 * Agent 运行时会维护一个消息列表（conversation history），
 * 每一轮 LLM 调用都会把完整的消息列表发送过去。
 *
 * 消息角色：
 *  - user:      用户输入
 *  - assistant:  LLM 的回复（可能包含文字和工具调用）
 *  - tool:      工具执行结果，反馈给 LLM
 */
export interface Message {
  role: 'user' | 'assistant' | 'tool'
  /** 文本内容（user/assistant 消息有） */
  content?: string
  /**
   * 工具调用请求（assistant 消息中，LLM 要求调用工具时产生）
   * 对应 OpenAI API 的 tool_calls
   */
  toolCalls?: ToolCall[]
  /**
   * 工具调用结果（tool 消息中）
   * 对应 OpenAI API 的 tool message，通过 tool_call_id 关联
   */
  toolResult?: {
    tool_call_id: string
    content: string
  }
}

/** LLM 请求调用一个工具 */
export interface ToolCall {
  /** 唯一标识，工具结果需要关联回这个 id */
  id: string
  /** 要调用的工具名称 */
  name: string
  /** 传给工具的参数 */
  input: Record<string, unknown>
}

// ============================================================
// 2. 工具类型 — Agent 的能力扩展
// ============================================================

/**
 * 一个工具的定义
 *
 * Agent 的强大之处在于它可以调用外部工具。
 * 每个工具包含两部分：
 *  1. 描述信息（name, description, parameters）— 告诉 LLM 这个工具能做什么
 *  2. 执行函数（execute）— 真正干活的部分
 *
 * LLM 根据描述信息决定是否调用某个工具，
 * 然后 Agent 框架执行对应的 execute 函数，把结果返回给 LLM。
 */
export interface Tool {
  /** 工具名称（LLM 用这个名字来调用） */
  name: string
  /** 工具描述（告诉 LLM 什么时候该用这个工具） */
  description: string
  /**
   * JSON Schema 格式的参数描述
   * 告诉 LLM 这个工具需要什么参数
   */
  parameters: Record<string, unknown>
  /**
   * 执行工具
   * @param input - LLM 提供的参数
   * @returns 执行结果的字符串（会反馈给 LLM 作为上下文）
   */
  execute: (input: Record<string, unknown>) => Promise<string>
}

// ============================================================
// 3. LLM 配置类型 — 动态 API 连接参数
// ============================================================

/**
 * LLM 连接配置
 *
 * 支持动态配置 API Key 和 Base URL，
 * 这样用户可以在 UI 中切换不同的 API 提供商或代理。
 */
export interface LLMConfig {
  apiKey: string
  baseUrl?: string
  model?: string
}

// ============================================================
// 4. 事件类型 — Agent 运行过程中推送给 UI 的事件
// ============================================================

/**
 * Agent 事件 — 让 UI 能看到 Agent 的每一步操作
 *
 * Agent 循环中会产生一系列事件：
 *  thinking → 正在调用 LLM
 *  tool-call → LLM 决定调用工具
 *  tool-result → 工具执行完毕
 *  text → LLM 给出文字回复
 *  error → 出错
 *  done → 整个循环结束
 */
export type AgentEvent =
  | { type: 'thinking' }
  | { type: 'text'; text: string }
  | { type: 'tool-call'; name: string; input: Record<string, unknown> }
  | { type: 'tool-result'; name: string; result: string }
  | { type: 'error'; message: string }
  | { type: 'done' }
