---
kind: business_term
name: Business Glossary
category: business_term
scope:
    - '**'
---

### Agent 循环
- Definition：The core agent loop pattern where the system repeatedly calls the LLM, executes any requested tool calls, feeds results back into conversation history, and continues until the LLM provides a final text response without tool requests
- Aliases：agent loop、runAgent

### 工具调用
- Definition：When the LLM responds with a request to execute a specific tool function, containing the tool name, unique ID, and input parameters that the agent must execute before continuing the conversation
- Aliases：tool call、tool_use

### 对话历史
- Definition：The complete conversation context maintained in the main process across multiple turns, including user messages, assistant responses, and tool results, enabling multi-turn coherent dialogue
- Aliases：conversation history、messages

### 预发
- Definition：Pre-release/staging environment used for testing before production deployment, indicated by environment-specific configuration patterns
- Aliases：staging、pre-release
