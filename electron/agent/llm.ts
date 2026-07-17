/**
 * llm.ts — OpenAI 兼容 API 封装（通用 HTTP 请求）
 *
 * 这是 Agent 的「大脑」，负责与 LLM 对话。
 *
 * 为什么不依赖特定 SDK？
 *  使用 OpenAI Chat Completions API 格式（业界通用标准），
 *  通过 fetch 直接发 HTTP 请求，兼容所有 OpenAI 兼容服务：
 *  - OpenAI (GPT-4, GPT-3.5)
 *  - 本地代理 (Ollama, LM Studio, vLLM)
 *  - 第三方兼容服务 (DeepSeek, Moonshot, 等)
 *
 * 核心流程：
 *  1. 把对话历史 + 可用工具列表通过 POST 发给 LLM
 *  2. LLM 返回：纯文字回复 OR 工具调用请求
 *  3. 我们把结果返回给 Agent 循环
 *
 * OpenAI Chat Completions API 关键概念：
 *  - messages: 对话消息数组，role 有 system/user/assistant/tool
 *  - tools: 工具定义数组，格式为 { type: "function", function: {...} }
 *  - tool_calls: assistant 消息中的工具调用请求
 *  - finish_reason: "stop"（正常结束）或 "tool_calls"（需要调用工具）
 */

import type { Message, Tool, ToolCall, LLMConfig } from './types'

/** 默认模型 */
const DEFAULT_MODEL = 'gpt-4o'

/** 默认 API 地址 */
const DEFAULT_BASE_URL = 'https://api.openai.com/v1'

// ============================================================
// OpenAI API 请求/响应类型（仅定义用到的部分）
// ============================================================

/** OpenAI 工具定义格式 */
interface OpenAITool {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

/** OpenAI 消息格式（发送用） */
interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | null
  /** assistant 消息中，LLM 请求调用的工具 */
  tool_calls?: {
    id: string
    type: 'function'
    function: { name: string; arguments: string }
  }[]
  /** tool 消息中，关联回对应的工具调用 */
  tool_call_id?: string
}

/** OpenAI Chat Completion 响应（只取用到的字段） */
interface OpenAIResponse {
  choices: {
    message: {
      role: string
      content: string | null
      tool_calls?: {
        id: string
        type: 'function'
        function: { name: string; arguments: string }
      }[]
    }
    finish_reason: string
  }[]
}

// ============================================================
// 格式转换
// ============================================================

/**
 * 将内部工具定义转换为 OpenAI API 格式
 *
 * OpenAI 工具格式：
 * { type: "function", function: { name, description, parameters } }
 */
function toOpenAITools(tools: Tool[]): OpenAITool[] {
  return tools.map((tool) => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }))
}

/**
 * 将内部消息格式转换为 OpenAI API 格式
 *
 * 对应关系：
 *  内部 user     → OpenAI { role: "user", content }
 *  内部 assistant → OpenAI { role: "assistant", content, tool_calls }
 *  内部 tool     → OpenAI { role: "tool", content, tool_call_id }
 */
function toOpenAIMessages(messages: Message[]): OpenAIMessage[] {
  return messages.map((msg) => {
    // 用户消息
    if (msg.role === 'user') {
      return { role: 'user', content: msg.content || '' }
    }

    // 助手消息：可能有文字 + 工具调用
    if (msg.role === 'assistant') {
      const result: OpenAIMessage = {
        role: 'assistant',
        content: msg.content || null,
      }
      if (msg.toolCalls && msg.toolCalls.length > 0) {
        result.tool_calls = msg.toolCalls.map((call) => ({
          id: call.id,
          type: 'function',
          function: {
            name: call.name,
            // OpenAI 要求 arguments 是 JSON 字符串
            arguments: JSON.stringify(call.input),
          },
        }))
      }
      return result
    }

    // 工具结果消息：用 role "tool"，通过 tool_call_id 关联
    if (msg.role === 'tool' && msg.toolResult) {
      return {
        role: 'tool',
        content: msg.toolResult.content,
        tool_call_id: msg.toolResult.tool_call_id,
      }
    }

    return { role: 'user', content: msg.content || '' }
  })
}

// ============================================================
// 核心 API 调用
// ============================================================

/**
 * 调用 LLM（OpenAI 兼容格式）
 *
 * 直接用 fetch 发 HTTP 请求，不依赖任何 SDK。
 * 任何兼容 OpenAI Chat Completions API 的服务都能使用。
 *
 * @param messages - 完整对话历史
 * @param tools    - 可用工具列表
 * @param config   - API 连接配置（key, url, model）
 * @returns 解析后的助手消息（包含文字和/或工具调用）
 */
export async function callLLM(
  messages: Message[],
  tools: Tool[],
  config: LLMConfig,
): Promise<Message> {
  const baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, '')
  const url = `${baseUrl}/chat/completions`

  // 构造 OpenAI 请求体
  const body = {
    model: config.model || DEFAULT_MODEL,
    messages: [
      // 系统提示：告诉 LLM 它是一个 Agent
      {
        role: 'system',
        content: '你是一个有用的 AI 助手，可以使用工具来帮助用户完成任务。请根据需要使用合适的工具。',
      },
      ...toOpenAIMessages(messages),
    ],
    tools: toOpenAITools(tools),
  }

  // 发送 HTTP 请求
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`API 请求失败 (${response.status}): ${errorText}`)
  }

  const data: OpenAIResponse = await response.json()
  const choice = data.choices[0]

  if (!choice) {
    throw new Error('API 返回了空的响应')
  }

  const { message: apiMessage } = choice

  // ---- 解析 LLM 的回复 ----

  // 提取文字内容
  const text = apiMessage.content || ''

  // 提取工具调用请求
  const toolCalls: ToolCall[] = (apiMessage.tool_calls || []).map((tc) => ({
    id: tc.id,
    name: tc.function.name,
    // OpenAI 的 arguments 是 JSON 字符串，需要解析
    input: JSON.parse(tc.function.arguments) as Record<string, unknown>,
  }))

  // 构造内部消息格式
  const result: Message = { role: 'assistant' }
  if (text) result.content = text
  if (toolCalls.length > 0) result.toolCalls = toolCalls
  return result
}
