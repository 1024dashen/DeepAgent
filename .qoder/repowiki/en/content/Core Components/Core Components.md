# Core Components

<cite>
**Referenced Files in This Document**
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)
- [env.d.ts](file://src/env.d.ts)
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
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
This document explains DeepAgent’s core components with a focus on:
- Agent Orchestrator: command parsing, intent recognition, and workflow coordination
- LLM Integration layer: model communication, prompt engineering, and response processing
- Tool Registry: dynamic loading and registration of pluggable capabilities
- Vue.js Frontend: reactive state management, component composition, and user interaction handling

It includes implementation details, configuration options, usage patterns, initialization examples, event handling, inter-component communication, lifecycle management, and error propagation strategies.

## Project Structure
DeepAgent is an Electron + Vue 3 application. The backend orchestration and tooling live under electron/, while the frontend lives under src/. Build artifacts are emitted to dist-electron/ and dist/.

```mermaid
graph TB
subgraph "Electron Main"
M["dist-electron/main.js"]
P["dist-electron/preload.js"]
end
subgraph "Agent Runtime (TypeScript)"
A["electron/agent/agent.ts"]
L["electron/agent/llm.ts"]
T["electron/agent/types.ts"]
R["electron/agent/tools/index.ts"]
C["electron/agent/tools/calculator.ts"]
D["electron/agent/tools/datetime.ts"]
S["electron/agent/tools/shell.ts"]
end
subgraph "Vue Frontend"
VMain["src/main.ts"]
VApp["src/App.vue"]
VEnv["src/env.d.ts"]
end
M --> P
P --> A
A --> L
A --> R
R --> C
R --> D
R --> S
VMain --> VApp
VApp --> P
```

**Diagram sources**
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [main.ts](file://src/main.ts)
- [App.vue](file://src/App.vue)
- [env.d.ts](file://src/env.d.ts)

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [main.js](file://dist-electron/main.js)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [main.ts](file://src/main.ts)
- [App.vue](file://src/App.vue)
- [env.d.ts](file://src/env.d.ts)

## Core Components
- Agent Orchestrator: Parses commands, recognizes intents, coordinates workflows, and invokes tools via the registry.
- LLM Integration: Encapsulates model calls, prompt construction, streaming or batch responses, and error handling.
- Tool Registry: Central registry for discovering, loading, and invoking tools dynamically.
- Vue Frontend: Provides UI, manages reactive state, and communicates with the agent through preload IPC.

Key responsibilities and interactions:
- Orchestrator depends on LLM and Tool Registry.
- Tools implement a common interface defined by types.
- Frontend uses Vue reactivity and emits events to orchestrate flows.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)

## Architecture Overview
The system follows a layered architecture:
- Presentation Layer: Vue app renders UI and captures user input.
- IPC Bridge: Preload exposes safe APIs to the renderer process.
- Orchestration Layer: Agent orchestrates prompts, tool selection, and execution.
- Capability Layer: Tool Registry provides pluggable tools.
- Model Layer: LLM integration abstracts provider-specific calls.

```mermaid
sequenceDiagram
participant FE as "Vue App (App.vue)"
participant IPC as "Preload API"
participant AG as "Agent Orchestrator (agent.ts)"
participant REG as "Tool Registry (tools/index.ts)"
participant LLM as "LLM Integration (llm.ts)"
participant TOOLS as "Tools (calculator/datetime/shell)"
FE->>IPC : "userInput(text)"
IPC->>AG : "dispatch(userInput)"
AG->>AG : "parseCommand() / recognizeIntent()"
alt "Needs external capability"
AG->>REG : "resolve(name)"
REG-->>AG : "tool instance"
AG->>TOOLS : "invoke(params)"
TOOLS-->>AG : "result"
else "Model-driven step"
AG->>LLM : "generate(prompt, context)"
LLM-->>AG : "response"
end
AG-->>IPC : "workflowResult"
IPC-->>FE : "emit('update', result)"
FE->>FE : "reactive state update"
```

**Diagram sources**
- [App.vue](file://src/App.vue)
- [preload.js](file://dist-electron/preload.js)
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### Agent Orchestrator
Responsibilities:
- Command parsing and normalization
- Intent recognition and routing
- Workflow orchestration across LLM and tools
- Error propagation and logging

Typical flow:
- Receive user input from IPC
- Parse into structured command
- Recognize intent (e.g., calculation, time query, shell action, free-form)
- Route to LLM or specific tool(s)
- Compose final response and emit back to frontend

Lifecycle:
- Initialize with configuration (model settings, tool registry)
- Start listening for IPC messages
- Graceful shutdown on process exit

Error handling:
- Wrap tool invocations and LLM calls in try/catch
- Normalize errors into typed results
- Emit actionable feedback to the UI

Usage pattern:
- Create orchestrator instance
- Register tools via registry
- Bind IPC handlers
- Dispatch user inputs

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)

#### Orchestrator Class Diagram
```mermaid
classDiagram
class AgentOrchestrator {
+initialize(config)
+dispatch(input)
-parseCommand(text)
-recognizeIntent(parsed)
-routeToLLM(context)
-routeToTools(intent, params)
+onError(error)
}
class ToolRegistry {
+register(tool)
+resolve(name)
+list()
}
class LLMIntegration {
+generate(prompt, context)
+stream(prompt, context)
+configure(options)
}
AgentOrchestrator --> ToolRegistry : "uses"
AgentOrchestrator --> LLMIntegration : "uses"
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [llm.ts](file://electron/agent/llm.ts)

### LLM Integration Layer
Responsibilities:
- Configure model endpoints and parameters
- Construct prompts and context
- Call provider APIs (streaming or batch)
- Parse and normalize responses
- Handle retries and timeouts

Configuration options:
- Provider URL and keys
- Model name and temperature
- Max tokens and timeout
- Streaming toggle

Prompt engineering:
- System prompt assembly
- Context injection (history, tool schemas)
- Structured output formatting

Response processing:
- Stream chunk aggregation
- JSON extraction when needed
- Error classification (network vs. content)

Usage pattern:
- Initialize with config
- Call generate/stream with prompt and context
- Consume response stream or final payload

**Section sources**
- [llm.ts](file://electron/agent/llm.ts)
- [types.ts](file://electron/agent/types.ts)

#### LLM Integration Sequence
```mermaid
sequenceDiagram
participant AG as "Agent Orchestrator"
participant L as "LLM Integration"
participant PR as "Provider API"
AG->>L : "generate(prompt, context)"
L->>PR : "HTTP request with headers/body"
PR-->>L : "response stream or body"
L->>L : "parse and normalize"
L-->>AG : "structured result"
```

**Diagram sources**
- [llm.ts](file://electron/agent/llm.ts)

### Tool Registry System
Responsibilities:
- Discover and register tools at runtime
- Provide schema and parameter validation
- Execute tool functions safely
- Expose tool metadata for UI hints

Dynamic loading:
- Import modules by name or path
- Auto-register exported tool definitions
- Support hot-reloading during development

Tool contract:
- Name and description
- Parameter schema
- Execution function returning results or errors

Examples:
- Calculator: arithmetic operations
- Datetime: current time and formatting
- Shell: execute commands securely

Registration pattern:
- Export tool definition objects
- Aggregate in index and register with registry

**Section sources**
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [types.ts](file://electron/agent/types.ts)

#### Tool Registry Flowchart
```mermaid
flowchart TD
Start(["Start"]) --> LoadIndex["Load tools/index.ts"]
LoadIndex --> Iterate["Iterate registered tools"]
Iterate --> Validate{"Valid schema?"}
Validate --> |No| ReportErr["Report registration error"]
Validate --> |Yes| AddReg["Add to registry"]
AddReg --> Next["Next tool"]
Next --> Iterate
Iterate --> Done(["Ready"])
```

**Diagram sources**
- [index.ts](file://electron/agent/tools/index.ts)

### Vue.js Frontend Architecture
Responsibilities:
- Render UI and capture user input
- Manage reactive state for conversation history and results
- Emit events to orchestrate actions
- Display tool outputs and errors

Reactive state:
- Use reactive refs/objects for input, history, status
- Update state on IPC events

Component composition:
- Root App component composes input, chat view, and status panels
- Subcomponents encapsulate tool outputs and logs

User interaction handling:
- Submit handler parses text and dispatches to agent
- Event listeners update UI reactively

Initialization:
- Bootstrap Vue app
- Connect to preload IPC bridge
- Set up global error boundaries

Lifecycle:
- On mount, initialize agent connection
- On unmount, clean up listeners

Error propagation:
- Catch network and parse errors
- Show user-friendly messages
- Log detailed diagnostics

**Section sources**
- [App.vue](file://src/App.vue)
- [main.ts](file://src/main.ts)
- [env.d.ts](file://src/env.d.ts)
- [preload.js](file://dist-electron/preload.js)

#### Frontend Interaction Sequence
```mermaid
sequenceDiagram
participant U as "User"
participant V as "Vue App (App.vue)"
participant P as "Preload IPC"
participant E as "Electron Main"
U->>V : "Type message and submit"
V->>P : "call('dispatch', text)"
P->>E : "IPC invoke"
E-->>P : "IPC return (result)"
P-->>V : "callback(result)"
V->>V : "update reactive state"
```

**Diagram sources**
- [App.vue](file://src/App.vue)
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)

## Dependency Analysis
High-level dependencies:
- Orchestrator depends on LLM Integration and Tool Registry
- Tool Registry aggregates concrete tool modules
- Frontend depends on Preload IPC and Vue runtime
- Electron main bootstraps preload and bridges to agent

```mermaid
graph LR
FE["Frontend (App.vue)"] --> PRE["Preload (preload.js)"]
PRE --> MAIN["Electron Main (main.js)"]
MAIN --> AG["Agent (agent.ts)"]
AG --> LLM["LLM (llm.ts)"]
AG --> REG["Registry (tools/index.ts)"]
REG --> CALC["Calculator (calculator.ts)"]
REG --> DT["Datetime (datetime.ts)"]
REG --> SH["Shell (shell.ts)"]
```

**Diagram sources**
- [App.vue](file://src/App.vue)
- [preload.js](file://dist-electron/preload.js)
- [main.js](file://dist-electron/main.js)
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)

## Performance Considerations
- Prefer streaming LLM responses to reduce perceived latency
- Batch tool calls when possible and cache frequent results
- Debounce rapid UI updates; coalesce IPC messages
- Limit context size in prompts to control token usage
- Use lazy loading for heavy tools if applicable

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- IPC failures: verify preload wiring and channel names
- LLM errors: check provider credentials, rate limits, and timeouts
- Tool execution errors: validate parameters against schemas and log stack traces
- State desynchronization: ensure single source of truth and idempotent updates

Diagnostic steps:
- Enable verbose logging in orchestrator and LLM layers
- Inspect tool registry list and schemas
- Capture full payloads around IPC boundaries

Recovery patterns:
- Retry with exponential backoff for transient network errors
- Fallback to cached results for non-critical queries
- Reset agent state on unrecoverable errors

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [index.ts](file://electron/agent/tools/index.ts)

## Conclusion
DeepAgent combines a robust Agent Orchestrator, flexible LLM Integration, and a pluggable Tool Registry with a responsive Vue.js Frontend. By following the initialization, event handling, and lifecycle patterns described here, you can extend capabilities, integrate new models, and build rich interactive experiences.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Configuration Options
- LLM Integration
  - Provider endpoint and authentication
  - Model name, temperature, max tokens, timeout
  - Streaming enabled/disabled
- Tool Registry
  - Module paths or names for dynamic loading
  - Validation strictness for parameters
- Frontend
  - IPC channel names and event prefixes
  - Logging verbosity

[No sources needed since this section provides general guidance]

### Usage Patterns and Examples
- Initialize Orchestrator
  - Create instance with config
  - Register tools via registry
  - Bind IPC handlers and start listening
- Invoke a Tool
  - Resolve tool by name
  - Validate parameters using schema
  - Execute and handle success/error
- Call LLM
  - Build prompt with context
  - Choose streaming or batch mode
  - Process normalized response
- Frontend Interaction
  - Bind submit handler to dispatch
  - Listen for IPC events and update reactive state
  - Display errors and retry options

[No sources needed since this section provides general guidance]