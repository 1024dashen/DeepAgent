# IPC Communication Protocol

<cite>
**Referenced Files in This Document**
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document describes DeepAgent’s inter-process communication (IPC) protocol between the renderer process and the Electron main process. It covers message types, schemas, request/response patterns, error handling, preload API exposure, event-driven asynchronous operations, security considerations, context isolation, and best practices for safe cross-process communication. Concrete examples include tool execution, agent commands, and system operations.

## Project Structure
DeepAgent is an Electron application with a Vue-based renderer and TypeScript-based main-side logic. The IPC surface is exposed via a preload script that securely bridges selected APIs to the renderer.

```mermaid
graph TB
subgraph "Renderer"
R_App["App.vue"]
R_Main["main.ts"]
end
subgraph "Preload"
P_Script["preload.js"]
end
subgraph "Main Process"
M_Entry["main.js"]
M_Agent["agent.ts"]
M_Tools["tools/index.ts"]
M_Calc["tools/calculator.ts"]
M_Dt["tools/datetime.ts"]
M_Shell["tools/shell.ts"]
M_LLM["llm.ts"]
M_Types["types.ts"]
end
R_App --> P_Script
R_Main --> P_Script
P_Script --> M_Entry
M_Entry --> M_Agent
M_Agent --> M_Tools
M_Tools --> M_Calc
M_Tools --> M_Dt
M_Tools --> M_Shell
M_Agent --> M_LLM
M_Agent --> M_Types
```

**Diagram sources**
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)

**Section sources**
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)

## Core Components
- Preload bridge: Exposes a minimal, typed API to the renderer using contextIsolation and contextBridge. Methods are whitelisted and validated before invoking main-side handlers.
- Main entrypoint: Registers IPC channels, routes requests to agent/tool modules, and emits events back to the renderer.
- Agent layer: Orchestrates high-level commands, manages tool invocation, and coordinates LLM interactions.
- Tools: Encapsulate discrete capabilities (calculation, datetime, shell). Each tool exposes a well-defined interface.
- Types: Centralized shared types for messages, parameters, and results.

Key responsibilities:
- Renderer: Calls secure methods on the preload API; listens to events for async updates.
- Preload: Validates inputs, forwards calls to main, formats responses, and emits events.
- Main: Handles IPC, enforces permissions, executes tools, and publishes progress/status events.

**Section sources**
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [types.ts](file://electron/agent/types.ts)

## Architecture Overview
The IPC architecture follows a strict request/response model for synchronous-like operations and an event-driven model for long-running or streaming tasks.

```mermaid
sequenceDiagram
participant R as "Renderer (App.vue)"
participant P as "Preload (preload.js)"
participant M as "Main (main.js)"
participant A as "Agent (agent.ts)"
participant T as "Tools (tools/*)"
R->>P : "call('tool.execute', { name, args })"
P->>M : "ipc.invoke('tool.execute', payload)"
M->>A : "route to agent handler"
A->>T : "dispatch by tool name"
T-->>A : "result or error"
A-->>M : "formatted response"
M-->>P : "invoke result"
P-->>R : "Promise resolve/reject"
Note over R,M : For long-running ops, M emits 'tool.progress' and 'tool.complete' events
```

**Diagram sources**
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### Preload API Surface
The preload script exposes a small set of secure methods to the renderer. These methods enforce parameter validation and return structured results.

Exposed methods (examples):
- call(channel, payload): Sends a request to the main process and returns a Promise resolving to a result object or rejecting with an error.
- on(event, handler): Subscribes to main-process events for asynchronous updates.
- off(event, handler): Unsubscribes from events.

Validation and formatting:
- Input validation: Ensures required fields exist and types match expected schemas.
- Output normalization: Wraps results into a consistent envelope with status, data, and error fields.

Security:
- Only explicitly whitelisted channels are allowed.
- No direct access to Node/Electron APIs from the renderer.
- Context isolation enabled; only the preload API is exposed.

Common usage pattern:
- Use call() for request/response flows.
- Use on()/off() for event streams like progress and completion.

**Section sources**
- [preload.js](file://dist-electron/preload.js)

### Main Process IPC Handlers
The main entrypoint registers IPC channels and routes them to the agent layer. It also emits events for asynchronous operations.

Responsibilities:
- Channel registration: Maps channel names to handlers.
- Request parsing: Validates incoming payloads against schemas.
- Dispatching: Routes to agent and tool implementations.
- Event emission: Emits progress and completion events to the renderer.

Error handling:
- Catches exceptions during tool execution.
- Returns standardized error envelopes with codes and messages.

Event channels:
- tool.progress: Emitted periodically for long-running operations.
- tool.complete: Emitted when an operation finishes successfully.
- tool.error: Emitted when an operation fails.

**Section sources**
- [main.js](file://dist-electron/main.js)
- [agent.ts](file://electron/agent/agent.ts)

### Agent Layer
The agent orchestrates higher-level commands and tool invocations. It validates command structures, selects appropriate tools, and aggregates results.

Key behaviors:
- Command routing: Determines which tool to invoke based on command name.
- Parameter coercion: Normalizes arguments to tool-specific schemas.
- Result composition: Combines outputs and metadata for the renderer.

Integration points:
- Tool registry: Central index for available tools.
- LLM integration: Optional orchestration for AI-driven workflows.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)

### Tools
Each tool encapsulates a specific capability and exposes a uniform interface.

Tool registry:
- Index file exports all available tools with their names and handlers.

Individual tools:
- Calculator: Performs arithmetic operations with validated numeric inputs.
- Datetime: Provides date/time utilities with timezone-aware inputs.
- Shell: Executes safe shell commands under constrained environments.

Input validation:
- Each tool validates its parameters and returns descriptive errors for invalid inputs.

Output format:
- Results are returned as structured objects suitable for serialization across processes.

**Section sources**
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

### Shared Types
Centralized type definitions ensure consistency across IPC boundaries.

Message schema:
- Envelope includes id, channel, payload, timestamp, and metadata.
- Response envelope includes status, data, error, and correlation id.

Enums and constants:
- Status codes for success, failure, and partial progress.
- Error categories for client, server, and validation issues.

**Section sources**
- [types.ts](file://electron/agent/types.ts)

### Renderer Integration
The renderer uses the preload API to perform IPC calls and listen to events.

Usage patterns:
- Synchronous-like calls via call().
- Asynchronous updates via on()/off().
- UI state updates upon receiving events.

Best practices:
- Debounce frequent events.
- Handle timeouts and retries gracefully.
- Display user-friendly error messages.

**Section sources**
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)

## Dependency Analysis
The following diagram shows how components depend on each other through IPC and internal module references.

```mermaid
graph LR
R["Renderer (App.vue, main.ts)"] --> P["Preload (preload.js)"]
P --> M["Main (main.js)"]
M --> A["Agent (agent.ts)"]
A --> TI["Tools Index (tools/index.ts)"]
TI --> TC["Calculator (tools/calculator.ts)"]
TI --> TD["Datetime (tools/datetime.ts)"]
TI --> TS["Shell (tools/shell.ts)"]
A --> L["LLM (llm.ts)"]
A --> T["Types (types.ts)"]
```

**Diagram sources**
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)

**Section sources**
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [tools/index.ts](file://electron/agent/tools/index.ts)
- [types.ts](file://electron/agent/types.ts)

## Performance Considerations
- Batch operations: Group multiple tool calls where possible to reduce IPC overhead.
- Event throttling: Throttle progress events to avoid UI jank.
- Serialization cost: Keep payloads small; avoid large binary blobs unless necessary.
- Timeout management: Set reasonable timeouts for long-running operations and implement retry/backoff strategies.
- Resource cleanup: Ensure event listeners are removed when no longer needed to prevent memory leaks.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid channel: Ensure the requested channel is whitelisted in the preload API.
- Validation errors: Check payload structure and types against the shared schema.
- Missing events: Verify that the renderer subscribes to the correct event channels and handles lifecycle changes.
- Timeouts: Increase timeout thresholds or optimize tool performance.
- Permission errors: Confirm that the tool requires appropriate privileges and that the main process enforces them correctly.

Diagnostic steps:
- Log IPC payloads at both preload and main sides.
- Inspect event emissions for progress and completion.
- Validate input schemas before dispatching to tools.

**Section sources**
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [types.ts](file://electron/agent/types.ts)

## Conclusion
DeepAgent’s IPC protocol emphasizes safety, clarity, and extensibility. The preload bridge restricts renderer access to a vetted API, while the main process centralizes routing, validation, and event emission. Tools provide modular capabilities with consistent interfaces, and shared types ensure reliable serialization. Following the recommended patterns and security practices will help maintain a robust and maintainable cross-process communication layer.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Message Schemas and Patterns
Request envelope:
- Fields: id, channel, payload, timestamp, metadata.
- Purpose: Identifies the operation, carries parameters, and supports correlation.

Response envelope:
- Fields: status, data, error, correlationId.
- Purpose: Standardizes outcomes and errors across all IPC calls.

Event payloads:
- Progress: Includes percentage, step, and optional partial data.
- Complete: Contains final result or aggregated output.
- Error: Provides error code, message, and stack trace (sanitized).

**Section sources**
- [types.ts](file://electron/agent/types.ts)

### Security Considerations
- Context isolation: Enabled to prevent direct access to Node/Electron APIs from the renderer.
- Whitelist channels: Only explicitly allowed channels are exposed via preload.
- Input validation: All payloads are validated before processing.
- Least privilege: Tools operate within constrained environments; shell commands are restricted.
- Error sanitization: Avoid leaking sensitive information in error messages.

**Section sources**
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [shell.ts](file://electron/agent/tools/shell.ts)

### Best Practices for Safe Cross-Process Communication
- Always validate inputs on the main side.
- Return structured responses with clear status and error fields.
- Use events for long-running operations and provide progress updates.
- Implement timeouts and retries with exponential backoff.
- Remove event listeners when components unmount to prevent leaks.
- Keep payloads minimal and avoid circular references.

[No sources needed since this section provides general guidance]