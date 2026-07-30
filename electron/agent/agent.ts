/**
 * agent.ts — Agent 核心循环
 *
 * ⭐ 这是整个项目最重要的文件，理解了这个文件就理解了 Agent 的运行原理。
 *
 * Agent 循环的本质是一个 while 循环：
 *
 *   while (true) {
 *     1. 把对话历史 + 工具列表 发给 LLM
 *     2. LLM 返回结果：
 *        a. 如果返回纯文字 → 结束循环，给用户最终回复
 *        b. 如果返回工具调用 → 执行工具 → 把结果加入对话历史 → 回到步骤 1
 *   }
 *
 * 举例：用户问 "现在几点了？"
 *   第 1 轮：发给 Claude → Claude 返回 tool_use(datetime)
 *           → 执行 datetime 工具 → 得到 "当前时间: 2024/1/1 12:00"
 *           → 把结果加入对话历史
 *   第 2 轮：发给 Claude → Claude 返回文字 "现在是 2024年1月1日 中午12点"
 *           → 没有工具调用 → 结束循环
 *
 * 设置最大迭代次数是为了安全，防止 LLM 陷入无限工具调用循环。
 */

import type { Message, Tool, AgentEvent, LLMConfig } from './types'
import { callLLM } from './llm'
import { getToolByName } from './tool-loader'

/** 最大循环次数（安全限制） */
const MAX_ITERATIONS = 10

/**
 * 运行 Agent 循环
 *
 * @param userMessage - 用户输入的消息
 * @param history     - 之前的对话历史（用于多轮对话）
 * @param tools       - 可用工具列表
 * @param onEvent     - 事件回调（推送给 UI）
 * @returns 完整的对话历史（包含本次所有交互）
 */
export async function runAgent(
  userMessage: string,
  history: Message[],
  tools: Tool[],
  config: LLMConfig,
  onEvent: (event: AgentEvent) => void,
): Promise<Message[]> {
  // 把用户消息加入对话历史
  const messages: Message[] = [...history, { role: 'user', content: userMessage }]

  // ---- Agent 核心循环 ----
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    // 通知 UI：Agent 正在思考
    onEvent({ type: 'thinking' })

    try {
      // ① 调用 LLM，传入完整对话历史、工具列表和配置
      const assistantMessage = await callLLM(messages, tools, config)

      // 把助手回复加入对话历史
      messages.push(assistantMessage)

      // ② 检查 LLM 是否请求调用工具
      const hasToolCalls = assistantMessage.toolCalls && assistantMessage.toolCalls.length > 0

      if (!hasToolCalls) {
        // ---- 没有工具调用 → LLM 给出了最终回复，结束循环 ----
        onEvent({ type: 'text', text: assistantMessage.content || '' })
        onEvent({ type: 'done' })
        return messages
      }

      // ---- 有工具调用 → 逐个执行 ----
      for (const toolCall of assistantMessage.toolCalls!) {
        // 通知 UI：正在调用工具
        onEvent({ type: 'tool-call', name: toolCall.name, input: toolCall.input })

        // 查找工具实现
        const tool = getToolByName(toolCall.name)
        let result: string

        if (!tool) {
          // 工具不存在，返回错误信息给 LLM
          result = `错误：找不到工具 "${toolCall.name}"`
        } else {
          try {
            // ③ 执行工具，获取结果
            result = await tool.execute(toolCall.input)
          } catch (err) {
            result = `工具执行失败: ${err instanceof Error ? err.message : String(err)}`
          }
        }

        // 通知 UI：工具执行结果
        onEvent({ type: 'tool-result', name: toolCall.name, result })

        // ④ 把工具结果加入对话历史
        // 这样下一轮循环时，LLM 就能看到工具的执行结果
        messages.push({
          role: 'tool',
          toolResult: {
            tool_call_id: toolCall.id,
            content: result,
          },
        })
      }

      // 工具执行完毕，回到循环顶部，再次调用 LLM
      // LLM 会根据工具结果决定：继续调用其他工具，还是给出最终回复
    } catch (err) {
      onEvent({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      })
      onEvent({ type: 'done' })
      return messages
    }
  }

  // 达到最大迭代次数
  onEvent({ type: 'error', message: `达到最大迭代次数 (${MAX_ITERATIONS})，Agent 循环终止` })
  onEvent({ type: 'done' })
  return messages
}
