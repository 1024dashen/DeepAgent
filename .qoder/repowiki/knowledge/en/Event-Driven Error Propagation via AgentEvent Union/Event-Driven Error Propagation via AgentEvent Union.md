---
kind: error_handling
name: Event-Driven Error Propagation via AgentEvent Union
category: error_handling
scope:
    - '**'
source_files:
    - electron/agent/types.ts
    - electron/agent/agent.ts
    - electron/main.ts
    - electron/preload.ts
    - electron/agent/tools/shell.ts
    - electron/agent/tools/calculator.ts
---

This Electron + Vite + Vue project uses a lightweight, event-driven error handling strategy centered on a discriminated union type `AgentEvent` rather than throwing exceptions across process boundaries. Errors are surfaced to the UI as typed events and never cross the IPC boundary as thrown values.

**Core mechanism**
- The agent loop (`electron/agent/agent.ts`) wraps each LLM call and tool execution in `try/catch`. On failure it emits an `{ type: 'error', message }` event followed by `{ type: 'done' }`, then returns the accumulated conversation history instead of rethrowing.
- Tool implementations (e.g. `shell.ts`, `calculator.ts`) catch their own failures and return human-readable string messages (prefixed with `错误：` or `命令执行失败:`) that get wrapped into a `tool-result` event — they do not throw.
- The Electron main process (`main.ts`) adds a second safety net around `runAgent`; any unhandled exception is converted to an `error` event before sending `done`.
- The preload bridge (`preload.ts`) exposes only `send` / `onEvent` / `offEvent`; it does no error handling itself, so errors always arrive at the renderer as plain objects over `ipcRenderer`.
- The renderer subscribes to `agent:event` and renders whatever `type` payload it receives; there is no central error middleware or global handler.

**Type-level contract**
- `AgentEvent` in `electron/agent/types.ts` is a closed discriminated union:
  - `{ type: 'thinking' }`
  - `{ type: 'text'; text: string }`
  - `{ type: 'tool-call'; name; input }`
  - `{ type: 'tool-result'; name; result }`
  - `{ type: 'error'; message: string }`
  - `{ type: 'done' }`
- Every producer (agent loop, tools, main IPC handler) emits one of these variants; consumers can exhaustively switch on `event.type`.

**Conventions developers should follow**
1. **Never throw across IPC.** Wrap async work in `try/catch` and emit `{ type: 'error', message }` plus `{ type: 'done' }`.
2. **Tools must return strings, not throw.** If a tool fails, resolve its promise with a descriptive message string (as `shell.ts` and `calculator.ts` do); the agent will wrap it in a `tool-result` event.
3. **Always send `done` after an error.** The renderer expects `done` to mark the end of a run; omitting it leaves the UI stuck in a "thinking" state.
4. **Use `err instanceof Error ? err.message : String(err)`** when extracting a message from caught values, matching the pattern used throughout the codebase.
5. **Keep error messages user-facing.** Messages flow directly into the chat UI; avoid raw stack traces or internal diagnostics.