# Process Communication Patterns

<cite>
**Referenced Files in This Document**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [dist-electron/preload.js](file://dist-electron/preload.js)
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
This document explains DeepAgent’s inter-process communication (IPC) patterns between the Electron main process and the Vue.js renderer process via the preload script. It focuses on:
- The typed IPC channels defined in types.ts and how they enforce type safety across process boundaries
- Asynchronous communication patterns for agent requests, tool execution, and response handling
- Practical examples of sending commands from the frontend, processing them in the main process, and returning results
- Error handling strategies, message serialization, and performance considerations for high-frequency communications
- Guidelines for extending the IPC system with new message types and channels

## Project Structure
DeepAgent organizes IPC-related code under electron/, with a clear separation between:
- Preload bridge exposing safe APIs to the renderer
- Agent runtime and tools in the main process
- Shared TypeScript types ensuring consistent contracts

```mermaid
graph TB
subgraph "Renderer (Vue)"
RMain["src/main.ts"]
end
subgraph "Preload"
PBridge["electron/preload.ts"]
end
subgraph "Electron Main"
MMain["dist-electron/main.js"]
ATypes["electron/agent/types.ts"]
AAgent["electron/agent/agent.ts"]
ToolsIdx["electron/agent/tools/index.ts"]
ToolCalc["electron/agent/tools/calculator.ts"]
ToolDT["electron/agent/tools/datetime.ts"]
ToolShell["electron/agent/tools/shell.ts"]
end
RMain --> |"window.electron.*"| PBridge
PBridge --> |"ipcRenderer.invoke/handle"| MMain
MMain --> |"internal calls"| AAgent
AAgent --> |"tool dispatch"| ToolsIdx
ToolsIdx --> ToolCalc
ToolsIdx --> ToolDT
ToolsIdx --> ToolShell
ATypes -. shared types .-> PBridge
ATypes -. shared types .-> MMain
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

## Core Components
- Typed IPC contract: Centralized channel names and payload/result shapes are defined in types.ts. These types are consumed by both preload and main to ensure compile-time checks and consistent runtime behavior.
- Preload bridge: Exposes a small, typed API surface to the renderer via window.electron.* methods. Internally uses ipcRenderer.invoke for request-response and ipcRenderer.on for streaming or event-like messages.
- Main process agent: Registers handlers for incoming channels, orchestrates agent logic, and delegates to tool implementations. Returns structured responses that match the shared types.
- Tools registry: A central index aggregates available tools and routes invocations based on command metadata.

Key responsibilities:
- Type safety: All payloads and results conform to union types and discriminated fields.
- Async flow: Renderer invokes a channel; main processes and returns a Promise-based result.
- Extensibility: New channels and tools can be added by updating types and registering handlers.

**Section sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Architecture Overview
The IPC architecture follows a strict contract enforced by shared types:
- Renderer sends typed requests through the preload bridge
- Preload forwards requests over ipcRenderer to main
- Main validates against types, executes agent/tool logic, and returns typed results
- Renderer consumes results with full type inference

```mermaid
sequenceDiagram
participant V as "Vue Renderer"
participant P as "Preload Bridge"
participant M as "Main Process"
participant T as "Tools Registry"
V->>P : "invoke(channel, payload)"
P->>M : "ipcRenderer.invoke(channel, payload)"
M->>M : "validate payload vs types"
M->>T : "dispatch(tool/command)"
T-->>M : "result"
M-->>P : "typed response"
P-->>V : "Promise resolves with result"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Detailed Component Analysis

### Typed IPC Channels and Contracts
- Channel definitions: Centralized string constants for all IPC channels.
- Payloads and results: Discriminated unions keyed by command or action fields to enable precise typing per channel.
- Cross-process guarantees: Both preload and main import these types so mismatches fail at compile time.

Practical implications:
- Adding a new command requires updating the union type and adding a handler in main.
- Renderer code receives fully inferred types when calling the preload API.

**Section sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Preload Bridge
Responsibilities:
- Expose a minimal, typed API to the renderer (e.g., invoke for request/response).
- Forward calls to ipcRenderer with correct channel names and payloads.
- Optionally listen for events using ipcRenderer.on for streaming updates.

Best practices:
- Keep the surface area small and strongly typed.
- Avoid exposing raw ipcRenderer directly to the renderer.

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)

### Main Process Agent and Handlers
Responsibilities:
- Register handlers for each IPC channel.
- Validate incoming payloads against shared types.
- Orchestrate agent workflows and delegate to tools.
- Return structured responses matching the expected result types.

Error handling:
- Wrap tool invocations in try/catch and return standardized error envelopes.
- Preserve original error context while sanitizing sensitive details.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Tools Registry and Implementations
Registry:
- Aggregates available tools and routes invocations based on command metadata.
- Provides a single entry point for the agent to execute tools.

Tool implementations:
- Calculator: Numeric operations with validated inputs.
- Datetime: Time formatting and calculations.
- Shell: Safe shell command execution with constraints.

Each tool should:
- Accept typed parameters.
- Return typed results or errors.
- Be idempotent where possible and avoid side effects unless necessary.

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

### Renderer Integration
The renderer imports the preload-exposed API and uses it to send commands. Because types are shared, the IDE provides autocomplete and compile-time checks for channels and payloads.

Typical flow:
- Import typed API from preload
- Call an invoke method with a channel and payload
- Await the typed result
- Handle success and error branches

**Section sources**
- [src/main.ts](file://src/main.ts)
- [electron/preload.ts](file://electron/preload.ts)

## Dependency Analysis
The following diagram shows how modules depend on each other and where shared types anchor the contract.

```mermaid
graph LR
Types["types.ts"] --> Preload["preload.ts"]
Types --> Agent["agent.ts"]
Agent --> ToolsIdx["tools/index.ts"]
ToolsIdx --> Calc["tools/calculator.ts"]
ToolsIdx --> DT["tools/datetime.ts"]
ToolsIdx --> Shell["tools/shell.ts"]
Preload --> MainJS["dist-electron/main.js"]
MainJS --> Agent
```

**Diagram sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

**Section sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

## Performance Considerations
- Prefer invoke for request-response flows to leverage Promise-based semantics and backpressure.
- For high-frequency telemetry or logs, consider batching messages in the renderer before sending to reduce IPC overhead.
- Serialize only necessary fields; avoid large object graphs.
- Use discriminated unions to minimize branching cost in handlers.
- Debounce user-triggered actions in the renderer to prevent flooding the main process.
- Consider streaming updates via events for long-running tasks instead of polling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Channel mismatch: Ensure the channel name used in the renderer matches the one registered in main.
- Type drift: If a handler fails due to unexpected payload shape, update the shared types and regenerate the build.
- Serialization errors: Avoid non-serializable values (functions, symbols) in payloads.
- Unhandled exceptions: Wrap tool calls in try/catch and return standardized error objects.
- Missing handler: Verify that main registers a handler for every channel exposed by preload.

Validation checklist:
- Confirm preload exposes only intended APIs.
- Ensure all channels have corresponding handlers in main.
- Run type checks across the entire project to catch mismatches early.

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

## Conclusion
DeepAgent’s IPC design centers on a strong contract enforced by shared TypeScript types, a thin preload bridge, and a modular main process with a tools registry. This approach yields type-safe cross-process communication, predictable async flows, and easy extensibility. By adhering to the guidelines here—especially around validation, error envelopes, and batching—you can maintain robustness and performance as the application grows.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Extending the IPC System
To add a new command:
1. Define the channel name and payload/result types in types.ts.
2. Add a handler in the main process agent that validates input and returns a typed result.
3. If needed, implement a new tool and register it in the tools registry.
4. Expose a convenience method in the preload bridge if desired.
5. Update renderer usage to call the new API with full type inference.

```mermaid
flowchart TD
Start(["Start"]) --> DefineTypes["Define channel + payload/result in types.ts"]
DefineTypes --> RegisterHandler["Register handler in main agent"]
RegisterHandler --> ImplementTool{"New tool needed?"}
ImplementTool --> |Yes| CreateTool["Implement tool and register in index"]
ImplementTool --> |No| SkipTool["Skip"]
CreateTool --> UpdatePreload["Optionally expose API in preload"]
SkipTool --> UpdatePreload
UpdatePreload --> UpdateRenderer["Update renderer usage"]
UpdateRenderer --> End(["Done"])
```

**Diagram sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/preload.ts](file://electron/preload.ts)

### Practical Examples

#### Example 1: Calculator Command Flow
- Renderer calls the preload API with a calculator command and numeric arguments.
- Preload forwards the invoke to main.
- Main validates inputs, dispatches to the calculator tool, and returns a typed result.
- Renderer awaits the result and updates UI.

```mermaid
sequenceDiagram
participant R as "Renderer"
participant P as "Preload"
participant M as "Main"
participant C as "Calculator Tool"
R->>P : "invoke('calc', { op, operands })"
P->>M : "ipcRenderer.invoke('calc', payload)"
M->>C : "execute(op, operands)"
C-->>M : "number result"
M-->>P : "typed response"
P-->>R : "Promise resolves"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)

#### Example 2: Datetime Formatting
- Renderer requests formatted date/time via a dedicated channel.
- Main validates the format and timezone, then returns the formatted string.

```mermaid
sequenceDiagram
participant R as "Renderer"
participant P as "Preload"
participant M as "Main"
participant D as "Datetime Tool"
R->>P : "invoke('datetime', { format, tz })"
P->>M : "ipcRenderer.invoke('datetime', payload)"
M->>D : "formatDate(format, tz)"
D-->>M : "string result"
M-->>P : "typed response"
P-->>R : "Promise resolves"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)

#### Example 3: Shell Command Execution
- Renderer requests a shell operation with constrained parameters.
- Main validates allowed commands and arguments, executes safely, and returns output or error.

```mermaid
sequenceDiagram
participant R as "Renderer"
participant P as "Preload"
participant M as "Main"
participant S as "Shell Tool"
R->>P : "invoke('shell', { cmd, args })"
P->>M : "ipcRenderer.invoke('shell', payload)"
M->>S : "run(cmd, args)"
S-->>M : "{ stdout, stderr }"
M-->>P : "typed response"
P-->>R : "Promise resolves"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)