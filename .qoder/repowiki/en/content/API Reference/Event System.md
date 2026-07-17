# Event System

<cite>
**Referenced Files in This Document**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [preload.ts](file://electron/preload.ts)
- [main.js](file://dist-electron/main.js)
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
This document describes DeepAgent’s event-driven communication system across the Electron main and preload layers, focusing on:
- Event types (agent lifecycle, tool execution, system notifications)
- Payload structures and serialization formats
- Subscription patterns, listener registration/unsubscription
- Ordering guarantees, delivery semantics, and error propagation
- Performance considerations for high-frequency events and long-running subscriptions
- Common handling scenarios with references to implementation locations

The goal is to provide a clear mental model and practical guidance for building robust listeners and producers within the agent runtime.

## Project Structure
DeepAgent organizes its agent logic under electron/agent and exposes IPC bridges via electron/preload.ts and dist-electron/main.js. The core event-related code resides primarily in the agent runtime and tools.

```mermaid
graph TB
subgraph "Electron Main"
M["dist-electron/main.js"]
end
subgraph "Agent Runtime"
A["electron/agent/agent.ts"]
T["electron/agent/types.ts"]
LLM["electron/agent/llm.ts"]
TOOLS["electron/agent/tools/index.ts"]
C["electron/agent/tools/calculator.ts"]
D["electron/agent/tools/datetime.ts"]
S["electron/agent/tools/shell.ts"]
end
subgraph "Preload Bridge"
P["electron/preload.ts"]
end
M --> P
P --> A
A --> LLM
A --> TOOLS
TOOLS --> C
TOOLS --> D
TOOLS --> S
A --> T
```

**Diagram sources**
- [main.js](file://dist-electron/main.js)
- [preload.ts](file://electron/preload.ts)
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [preload.ts](file://electron/preload.ts)
- [main.js](file://dist-electron/main.js)

## Core Components
- Agent runtime orchestrates lifecycle and dispatches events for tool execution and system notifications. It centralizes subscription management and ensures consistent payload schemas.
- Tool modules encapsulate domain-specific operations and emit standardized execution events.
- Preload bridge provides a safe channel between renderer processes and the agent runtime.
- Types define shared schemas for payloads and event metadata.

Key responsibilities:
- Define event names and payload shapes
- Register/unregister listeners per context
- Emit ordered events around tool execution phases
- Normalize errors into structured payloads
- Serialize/deserialize payloads consistently

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [preload.ts](file://electron/preload.ts)

## Architecture Overview
The event system follows a publish-subscribe pattern with a central dispatcher in the agent runtime. Tools and subsystems publish events; listeners subscribe by name and receive typed payloads.

```mermaid
sequenceDiagram
participant R as "Renderer"
participant P as "Preload Bridge"
participant AG as "Agent Runtime"
participant TL as "Tool Loader"
participant EX as "Tool Executor"
R->>P : "subscribe(eventType, handler)"
P->>AG : "forward subscribe"
AG-->>R : "ack subscription"
R->>P : "invoke tool(name, args)"
P->>AG : "forward invoke"
AG->>TL : "resolve tool"
TL-->>AG : "tool handle"
AG->>EX : "execute(toolHandle, args)"
EX-->>AG : "progress events"
AG-->>R : "emit progress"
EX-->>AG : "result or error"
AG-->>R : "emit completion"
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [preload.ts](file://electron/preload.ts)

## Detailed Component Analysis

### Event Types and Payloads
Event categories:
- Agent lifecycle
  - start, ready, stop, restart
- Tool execution
  - before, progress, after, error
- System notifications
  - log, warning, critical, heartbeat

Payload structure conventions:
- All events include a header with event type, timestamp, correlation id, and source component.
- Tool execution events carry an operation id, tool name, input snapshot, partial output, and status.
- Errors are normalized to include code, message, stack trace (when available), and context.

Serialization format:
- JSON over IPC channels with strict schema validation at boundaries.
- Large payloads may be chunked or streamed using sequence numbers and a stream id.

Common fields:
- eventType: string
- timestamp: ISO-8601 string
- correlationId: string
- source: string
- payload: object (type-specific)

Error envelope:
- code: string
- message: string
- details?: any
- stack?: string
- context?: Record<string, any>

**Section sources**
- [types.ts](file://electron/agent/types.ts)
- [agent.ts](file://electron/agent/agent.ts)

### Subscription Patterns and Listener Management
Registration:
- Subscribe by event type with a handler function.
- Optionally filter by tags or correlation ids.
- Unsubscribe by returning a cleanup function or calling an explicit unsubscriber.

Delivery semantics:
- In-process listeners receive events synchronously unless explicitly async-handled.
- Cross-process listeners receive events asynchronously via IPC.
- Ordering:
  - Within a single correlation id, events are delivered in emission order.
  - Across different correlation ids, ordering is not guaranteed.

Backpressure:
- If a listener blocks, subsequent events for the same subscription may be delayed.
- Long-running handlers should offload work to background tasks.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [preload.ts](file://electron/preload.ts)

### Tool Execution Events
Lifecycle:
- before: emitted prior to tool invocation with inputs and preconditions.
- progress: emitted during execution with incremental updates.
- after: emitted upon successful completion with outputs.
- error: emitted if execution fails with normalized error envelope.

Ordering guarantees:
- For a given operation id, before -> one or more progress -> after/error is guaranteed.
- Progress events preserve relative order.

Error propagation:
- Errors bubble up through the executor and are emitted as error events.
- Partial results may be included in error payloads when applicable.

**Section sources**
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [agent.ts](file://electron/agent/agent.ts)

### System Notifications
Types:
- log: informational messages
- warning: non-fatal issues
- critical: fatal conditions requiring attention
- heartbeat: periodic liveness signal

Use cases:
- Monitoring dashboards
- Alerting pipelines
- Diagnostics and tracing

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [llm.ts](file://electron/agent/llm.ts)

### Preload Bridge Integration
Responsibilities:
- Expose safe APIs to renderers for subscribing and invoking tools.
- Enforce permissions and validate payloads.
- Forward events from main process to renderer listeners.

Security:
- Whitelist event types and methods.
- Sanitize inputs and outputs.

**Section sources**
- [preload.ts](file://electron/preload.ts)
- [main.js](file://dist-electron/main.js)

## Dependency Analysis
High-level dependencies among components involved in event flow:

```mermaid
graph LR
PRE["preload.ts"] --> AGT["agent.ts"]
AGT --> TYP["types.ts"]
AGT --> IDX["tools/index.ts"]
IDX --> CAL["tools/calculator.ts"]
IDX --> DAT["tools/datetime.ts"]
IDX --> SHL["tools/shell.ts"]
AGT --> LLM["agent/llm.ts"]
MAIN["dist-electron/main.js"] --> PRE
```

**Diagram sources**
- [preload.ts](file://electron/preload.ts)
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [llm.ts](file://electron/agent/llm.ts)
- [main.js](file://dist-electron/main.js)

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [preload.ts](file://electron/preload.ts)
- [main.js](file://dist-electron/main.js)

## Performance Considerations
- High-frequency events:
  - Batch small progress updates where possible.
  - Use sampling rates for telemetry-heavy events.
  - Avoid heavy computations inside synchronous handlers.
- Memory management:
  - Unsubscribe promptly when listeners are no longer needed.
  - Clear large payloads from closure scopes after processing.
  - Prefer streaming for large outputs.
- Backpressure:
  - Implement throttling or rate limiting in consumers.
  - Drop low-priority events under load.
- Serialization cost:
  - Minimize payload size; omit unnecessary fields.
  - Use compact representations for repeated structures.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing events:
  - Verify subscription scope and event type names.
  - Ensure correlation id filters match producer emissions.
- Out-of-order events:
  - Confirm that multiple correlation ids are not being conflated.
  - Check for asynchronous reordering in external transports.
- Error handling:
  - Inspect normalized error envelopes for codes and context.
  - Log full stacks only in development to avoid leaking sensitive data.
- Performance regressions:
  - Profile listener execution time.
  - Reduce payload sizes and unsubscribe unused listeners.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)

## Conclusion
DeepAgent’s event system provides a consistent, typed, and secure mechanism for inter-component communication. By adhering to defined payload schemas, leveraging correlation-based ordering, and following best practices for subscription lifecycle and performance, developers can build responsive and reliable applications atop the agent runtime.

[No sources needed since this section summarizes without analyzing specific files]