# Architecture Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [index.html](file://index.html)
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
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

## Introduction
This document describes the architecture of DeepAgent, a hybrid Electron-Vue application that orchestrates AI agent capabilities from the Electron main process while rendering an interactive UI in the Vue renderer process. The design emphasizes:
- Context isolation and security boundaries via preload scripts
- Clear IPC communication patterns between renderer and main processes
- A modular tool architecture for extensible agent capabilities
- Separation of concerns between orchestration (main) and presentation (renderer)

The goal is to provide both high-level system context diagrams and code-level insights into how user input flows through the UI, across process boundaries, to agent execution, and back to the UI.

## Project Structure
DeepAgent follows a conventional Electron + Vite + Vue layout:
- electron/: Main process entry points and agent logic
  - dist-electron/main.js: Bundled main process entry
  - electron/preload.ts: Preload script exposing secure APIs to the renderer
  - electron/agent/: Agent orchestration, LLM integration, types, and tools
- src/: Renderer-side Vue app
  - src/main.ts: Vue app bootstrap
  - src/App.vue: Root component
- index.html: Application shell loaded by Electron
- package.json: Dependencies and build configuration
- vite.config.ts: Build configuration for renderer and Electron assets

```mermaid
graph TB
subgraph "Electron App"
M["Main Process<br/>dist-electron/main.js"]
P["Preload Script<br/>electron/preload.ts"]
A["Agent Core<br/>electron/agent/agent.ts"]
T["Tools Registry<br/>electron/agent/tools/index.ts"]
C["Calculator Tool<br/>electron/agent/tools/calculator.ts"]
D["Datetime Tool<br/>electron/agent/tools/datetime.ts"]
S["Shell Tool<br/>electron/agent/tools/shell.ts"]
end
subgraph "Renderer Process"
R["Vue App Entry<br/>src/main.ts"]
V["Root Component<br/>src/App.vue"]
H["HTML Shell<br/>index.html"]
end
H --> R
R --> V
V --> P
P --> M
M --> A
A --> T
T --> C
T --> D
T --> S
```

**Diagram sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
- [index.html](file://index.html)

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [index.html](file://index.html)
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)

## Core Components
- Main process (Electron): Initializes the browser window, manages lifecycle, and hosts the agent orchestration layer. It exposes a minimal, typed API surface to the renderer via IPC channels.
- Preload script: Bridges the secure boundary by exposing only necessary functions to the renderer using contextIsolation. It encapsulates IPC calls and marshals messages safely.
- Renderer process (Vue): Provides the UI and user interactions. It invokes preloaded APIs to request agent actions and renders results.
- Agent core: Orchestrates tool selection and execution based on user requests. It coordinates with LLM components and tool registry.
- Tools registry: Centralizes available tools and dispatches calls to specific implementations (calculator, datetime, shell).
- HTML shell: Loads the renderer bundle and sets up the application root.

Key responsibilities:
- Security boundary enforcement via preload
- IPC message routing and validation
- Agent orchestration and tool invocation
- UI state management and rendering

**Section sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Architecture Overview
The system separates concerns across processes:
- Renderer: User input and UI updates
- Preload: Secure API exposure and IPC marshalling
- Main: Agent orchestration and tool execution
- Tools: Domain-specific capabilities invoked by the agent

```mermaid
sequenceDiagram
participant U as "User"
participant V as "Vue Component<br/>src/App.vue"
participant E as "Preload API<br/>electron/preload.ts"
participant M as "Main Process<br/>dist-electron/main.js"
participant A as "Agent Core<br/>electron/agent/agent.ts"
participant T as "Tools Registry<br/>electron/agent/tools/index.ts"
participant X as "Tool Implementation<br/>tools/*.ts"
U->>V : Interact (e.g., submit prompt)
V->>E : Call exposed function
E->>M : Send IPC request
M->>A : Orchestrate agent task
A->>T : Resolve and invoke tool
T->>X : Execute tool action
X-->>T : Return result
T-->>A : Aggregate results
A-->>M : Final response
M-->>E : IPC reply
E-->>V : Update UI state
```

**Diagram sources**
- [src/App.vue](file://src/App.vue)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### Main Process and IPC Channels
Responsibilities:
- Create and manage BrowserWindow instances
- Register IPC handlers for renderer requests
- Delegate tasks to the agent core
- Serialize/deserialize messages securely

Security considerations:
- Only expose whitelisted IPC channels
- Validate and sanitize inputs before processing
- Avoid granting direct Node.js access to the renderer

```mermaid
flowchart TD
Start(["IPC Handler Entry"]) --> Validate["Validate Request Payload"]
Validate --> Valid{"Valid?"}
Valid --> |No| Reject["Reject with Error"]
Valid --> |Yes| Dispatch["Dispatch to Agent Core"]
Dispatch --> Result["Collect Results"]
Result --> Reply["Send IPC Reply"]
Reject --> End(["Exit"])
Reply --> End
```

**Diagram sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

**Section sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Preload Script and Context Isolation
Responsibilities:
- Expose a minimal, typed API surface to the renderer
- Marshal IPC calls and responses
- Enforce contextIsolation by not exposing Node.js or Electron internals directly

Security model:
- Renderer cannot access sensitive APIs unless explicitly exposed
- All cross-process calls go through the preload bridge
- Input/output are validated and normalized

```mermaid
classDiagram
class PreloadAPI {
+invokeAgent(request) Promise
+registerHandlers() void
+validateRequest(data) boolean
}
class IPCBridge {
+send(channel, payload) void
+on(channel, handler) void
+removeListener(channel, handler) void
}
PreloadAPI --> IPCBridge : "uses"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)

### Agent Core and Tool Registry
Responsibilities:
- Parse user intent and select appropriate tools
- Coordinate multi-step operations if needed
- Aggregate results and return structured responses
- Maintain type safety via shared types

Tool architecture:
- Registry centralizes available tools
- Each tool implements a consistent interface
- New tools can be added without changing orchestration logic

```mermaid
classDiagram
class AgentCore {
+execute(request) Promise
+resolveTool(name) Tool
+aggregateResults(results) any
}
class ToolRegistry {
+register(name, impl) void
+get(name) Tool
+list() string[]
}
class CalculatorTool {
+execute(args) number
}
class DatetimeTool {
+execute(args) string
}
class ShellTool {
+execute(args) string
}
AgentCore --> ToolRegistry : "uses"
ToolRegistry --> CalculatorTool : "implements"
ToolRegistry --> DatetimeTool : "implements"
ToolRegistry --> ShellTool : "implements"
```

**Diagram sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

### Renderer Process (Vue)
Responsibilities:
- Manage UI state and user interactions
- Invoke preloaded APIs to perform agent tasks
- Render results and handle loading/error states

Integration points:
- Calls to preload-exposed functions
- Reactive updates based on agent responses

```mermaid
sequenceDiagram
participant UI as "Vue Component<br/>src/App.vue"
participant Bridge as "Preload API<br/>electron/preload.ts"
UI->>Bridge : Submit request
Bridge-->>UI : Stream progress / final result
UI->>UI : Update reactive state
```

**Diagram sources**
- [src/App.vue](file://src/App.vue)
- [electron/preload.ts](file://electron/preload.ts)

**Section sources**
- [src/App.vue](file://src/App.vue)
- [src/main.ts](file://src/main.ts)

## Dependency Analysis
High-level dependencies:
- Renderer depends on preload for IPC
- Preload depends on main process IPC channels
- Main process depends on agent core and tools
- Tools depend on domain-specific libraries (if any)

```mermaid
graph LR
V["Vue Renderer<br/>src/App.vue"] --> P["Preload<br/>electron/preload.ts"]
P --> M["Main Process<br/>dist-electron/main.js"]
M --> A["Agent Core<br/>electron/agent/agent.ts"]
A --> TR["Tools Registry<br/>electron/agent/tools/index.ts"]
TR --> CT["Calculator<br/>calculator.ts"]
TR --> DT["Datetime<br/>datetime.ts"]
TR --> ST["Shell<br/>shell.ts"]
```

**Diagram sources**
- [src/App.vue](file://src/App.vue)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [src/App.vue](file://src/App.vue)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Performance Considerations
- Minimize IPC payload size; batch operations when possible
- Use streaming or incremental updates for long-running agent tasks
- Debounce rapid UI-triggered requests to avoid flooding IPC channels
- Cache tool outputs where safe and deterministic
- Keep preload thin; offload heavy work to main process
- Profile renderer performance separately from main process workloads

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- IPC channel mismatches: Ensure channel names match between preload and main handlers
- Serialization errors: Validate payloads and use strict types to prevent malformed messages
- Security violations: Confirm contextIsolation is enabled and only whitelisted APIs are exposed
- Tool failures: Implement robust error handling and return structured error objects
- Logging: Centralize logging in main process for agent operations; surface actionable messages to renderer

Operational tips:
- Add explicit error codes and messages for client-side diagnostics
- Log request/response pairs at the IPC boundary for traceability
- Provide retry mechanisms for transient failures

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

## Conclusion
DeepAgent’s architecture cleanly separates UI and orchestration concerns while enforcing strong security boundaries through preload scripts and IPC. The modular tool architecture enables extensibility without impacting the core agent flow. By adhering to these patterns—context isolation, typed IPC, and centralized tool registration—the application remains maintainable, secure, and performant across process boundaries.

[No sources needed since this section summarizes without analyzing specific files]