Three-layer Electron layout:
- `main.ts` — application entry; creates the BrowserWindow (Vite dev server or `dist/index.html`), registers one `ipcMain` handler on channel `'agent:send'`, and persists `conversationHistory` across turns. It delegates all AI logic to the agent layer.
- `preload.ts` — contextBridge bridge exposing only three methods (`send`, `onEvent`, `offEvent`) over channels `'agent:send'` / `'agent:event'`, enforcing least-privilege so the renderer never touches Node.js directly.
- `agent/` — pure Node-side runtime, isolated from Electron APIs:
  - `types.ts` defines the shared contract: `Message` (user/assistant/tool with optional `toolCalls`/`toolResult`), `ToolCall`, `Tool { name, description, parameters, execute }`, and discriminated-union `AgentEvent`.
  - `llm.ts` calls the external LLM provider (Anthropic-style tool_use/tool_result protocol).
  - `tools/index.ts` is the registry exporting a `tools[]` array plus `getToolByName`; concrete tools live in sibling files (`calculator.ts`, `datetime.ts`, `shell.ts`).
  - `agent.ts` implements the core `runAgent(userMessage, history, tools, onEvent)` loop bounded by `MAX_ITERATIONS=10`: iteratively call LLM, dispatch `thinking` events, resolve tool calls via the registry, push `tool-result` messages back into history, emit `text`/`done`/`error` events through the callback chain.

Dependency direction is strictly inward: `main.ts` → `agent/*` → `agent/tools/*`; the renderer depends only on the preload API surface. No file-system or OS access leaks into the renderer.