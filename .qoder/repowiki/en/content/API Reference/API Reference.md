# API Reference

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.js](file://dist-electron/preload.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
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
10. [Appendices](#appendices)

## Introduction
This document provides the public API reference for DeepAgent, focusing on:
- IPC Communication Protocol between Electron main and renderer processes
- Tool Interface Specification for agent tools
- Configuration Options for environment variables, runtime settings, and feature flags
- Event System for asynchronous communication across processes
- Authentication methods, rate limiting, and versioning information where applicable
- Client implementation guidelines and performance optimization tips

The project is an Electron-based application with a TypeScript frontend (Vue), a Node/Electron main process, and an agent subsystem that exposes tool capabilities via typed interfaces.

## Project Structure
DeepAgent organizes code into:
- Electron main and preload layers for secure IPC bridging
- Agent subsystem with typed contracts and tool implementations
- Frontend entry points and configuration

```mermaid
graph TB
subgraph "Renderer"
RMain["src/main.ts"]
RApp["src/App.vue"]
end
subgraph "Electron Main"
MMain["dist-electron/main.js"]
Preload["electron/preload.ts"]
PJS["dist-electron/preload.js"]
end
subgraph "Agent"
AAgent["electron/agent/agent.ts"]
ATypes["electron/agent/types.ts"]
ALLM["electron/agent/llm.ts"]
ToolsIdx["electron/agent/tools/index.ts"]
TCalc["electron/agent/tools/calculator.ts"]
TDate["electron/agent/tools/datetime.ts"]
TShell["electron/agent/tools/shell.ts"]
end
RMain --> RApp
RMain --> PJS
PJS --> MMain
MMain --> AAgent
AAgent --> ATypes
AAgent --> ALLM
AAgent --> ToolsIdx
ToolsIdx --> TCalc
ToolsIdx --> TDate
ToolsIdx --> TShell
```

**Diagram sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [electron/main.js](file://dist-electron/main.js)
- [electron/preload.js](file://dist-electron/preload.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)

## Core Components
- IPC Bridge: The preload script exposes a safe API to the renderer; the main process handles channel routing and security.
- Agent Orchestrator: Coordinates LLM calls and tool execution using typed request/response schemas.
- Tool Registry: Central index exposing available tools with consistent method signatures and validation.
- Configuration: Environment-driven settings and build-time options.

Key responsibilities:
- Renderer-to-main IPC: Secure message passing via preload bridge
- Agent orchestration: Request parsing, tool dispatch, result serialization
- Tool interface: Uniform parameter validation and return formats
- Events: Asynchronous notifications and progress updates

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Architecture Overview
The system follows a layered architecture:
- Renderer layer (Vue app) invokes IPC methods exposed by the preload bridge
- Main process routes messages to the agent orchestrator
- Agent orchestrator validates requests, executes tools, and returns structured responses
- Tools implement domain-specific operations with strict input/output contracts

```mermaid
sequenceDiagram
participant UI as "Renderer (Vue)"
participant Preload as "Preload Bridge"
participant Main as "Electron Main"
participant Agent as "Agent Orchestrator"
participant Tool as "Tool Implementation"
UI->>Preload : "invoke(channel, payload)"
Preload->>Main : "IPC channel + payload"
Main->>Agent : "dispatch(request)"
Agent->>Agent : "validate(request)"
Agent->>Tool : "execute(params)"
Tool-->>Agent : "result or error"
Agent-->>Main : "response envelope"
Main-->>Preload : "IPC response"
Preload-->>UI : "Promise resolve/reject"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Detailed Component Analysis

### IPC Communication Protocol
Overview:
- Channels are defined and handled in the main process and exposed through the preload bridge.
- Requests follow a consistent envelope structure with typed payloads.
- Responses include status, data, and optional metadata.

Message Types:
- Tool invocation: Execute a named tool with parameters
- Health check: Verify connectivity and readiness
- Version query: Retrieve application and protocol versions

Request Envelope:
- id: Unique request identifier
- type: Message type string
- payload: Typed object specific to the message type
- timestamp: ISO timestamp of creation

Response Envelope:
- id: Echoed request id
- type: Response type
- status: "ok", "error", or "partial"
- data: Result payload when successful
- error: Error details when failed
- meta: Optional metadata (e.g., latency, trace id)

Error Handling Patterns:
- Validation errors: Return structured error with field-level details
- Execution errors: Include tool name, error code, and message
- Transport errors: Network or IPC failures with retry hints

Client Guidelines:
- Always set unique ids and timestamps
- Implement retries with exponential backoff for transient errors
- Validate response envelopes before processing data

Protocol Examples:
- Tool invocation request/response
- Health check request/response
- Version query request/response

Security Notes:
- Use the preload bridge exclusively; avoid direct node integration in renderer
- Validate all inputs on the main side
- Limit exposed channels to necessary ones

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Tool Interface Specification
Overview:
- All tools expose a uniform interface with consistent parameter validation and return formats.
- The tool registry centralizes discovery and invocation.

Method Signature:
- execute(params): Promise<Result>
- params: Object validated against schema
- Result: { ok: boolean, data?: any, error?: ErrorDetail }

Parameter Validation:
- Required fields must be present and correctly typed
- Range checks for numeric values
- Format checks for strings (e.g., dates, commands)

Return Value Formats:
- Success: { ok: true, data: ... }
- Failure: { ok: false, error: { code, message, details } }

Available Tools:
- Calculator: Arithmetic operations with numeric inputs
- Datetime: Date/time utilities with timezone handling
- Shell: Command execution with safety constraints

Tool Registration:
- Tools are registered in the index file and discoverable at runtime
- Each tool declares its name, description, and schema

Example Flows:
- Calculator addition: validate numbers, compute sum, return result
- Datetime formatting: parse input, format output, handle invalid dates
- Shell command: sanitize input, execute safely, capture output/errors

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Configuration Options
Environment Variables:
- APP_ENV: Development, staging, production
- LOG_LEVEL: Verbose logging control
- TOOL_TIMEOUT_MS: Global timeout for tool executions
- MAX_RETRIES: Default retry count for IPC calls

Runtime Settings:
- Feature flags toggled via config objects
- Tool enable/disable list
- Rate limiting thresholds per client

Build-Time Options:
- Vite configuration for bundling and asset handling
- TypeScript paths and module resolution

Versioning:
- Application version from package metadata
- Protocol version negotiated during handshake

Configuration Access:
- Read-only access in main process
- Expose minimal subset to renderer via IPC

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)

### Event System
Overview:
- Asynchronous events allow progress updates and background task notifications.
- Events are published from main/agent and subscribed to in the renderer via preload.

Event Types:
- tool.progress: Progress updates during long-running tool execution
- tool.complete: Final result notification
- tool.error: Error event with diagnostic info
- system.health: Periodic health pings

Payload Structures:
- Common fields: eventId, timestamp, source
- Type-specific fields: percent, message, result, errorCode

Subscription Patterns:
- Subscribe/unsubscribe by event name
- Debounce high-frequency progress events
- Handle reconnection and event replay if needed

Lifecycle:
- Initialize event bus after IPC ready
- Clean up subscriptions on unload

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Authentication Methods
Approach:
- Token-based authentication passed in request headers or envelope metadata
- Main process validates tokens before delegating to agent
- Renderer obtains tokens securely via preload

Flow:
- Login flow returns token and expiration
- Attach token to subsequent IPC calls
- Refresh tokens before expiry

Security:
- Tokens stored in memory only
- No persistent storage in renderer

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)

### Rate Limiting
Strategy:
- Per-client request quotas enforced in main process
- Sliding window counters for fairness
- Backpressure signals via response metadata

Implementation:
- Track requests per client id
- Reject or queue beyond limits
- Communicate remaining quota in response meta

**Section sources**
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Versioning Information
Application Version:
- Defined in package metadata
- Exposed via version query endpoint

Protocol Version:
- Negotiated during initial handshake
- Backward compatibility guarantees documented

Upgrade Path:
- Deprecation warnings for older clients
- Graceful fallbacks for unsupported features

**Section sources**
- [package.json](file://package.json)
- [electron/main.js](file://dist-electron/main.js)

## Dependency Analysis
High-level dependencies:
- Renderer depends on preload bridge for IPC
- Main process depends on agent orchestrator and tool registry
- Tools depend on shared types and validation utilities

```mermaid
graph LR
Vue["src/App.vue"] --> MainTS["src/main.ts"]
MainTS --> PreloadJS["dist-electron/preload.js"]
PreloadJS --> MainJS["dist-electron/main.js"]
MainJS --> Agent["electron/agent/agent.ts"]
Agent --> Types["electron/agent/types.ts"]
Agent --> ToolsIdx["electron/agent/tools/index.ts"]
ToolsIdx --> Calc["electron/agent/tools/calculator.ts"]
ToolsIdx --> DateT["electron/agent/tools/datetime.ts"]
ToolsIdx --> Shell["electron/agent/tools/shell.ts"]
```

**Diagram sources**
- [src/App.vue](file://src/App.vue)
- [src/main.ts](file://src/main.ts)
- [electron/preload.js](file://dist-electron/preload.js)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
- [electron/preload.js](file://dist-electron/preload.js)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Performance Considerations
- Batch small requests to reduce IPC overhead
- Debounce frequent progress events
- Use streaming for large outputs where possible
- Cache immutable tool configurations
- Tune timeouts and retries based on workload profiles

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common Issues:
- IPC channel not found: Ensure preload exposes correct channels
- Validation errors: Check parameter schemas and required fields
- Timeouts: Increase TOOL_TIMEOUT_MS or optimize tool logic
- Rate limit exceeded: Adjust quotas or implement backoff

Debugging Tips:
- Enable verbose logging in development
- Inspect request/response envelopes for anomalies
- Monitor event bus for missing subscriptions
- Use health check endpoints to verify service readiness

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

## Conclusion
DeepAgent provides a robust, typed IPC protocol with a clear separation of concerns between renderer, main, and agent layers. The tool interface specification ensures consistency and reliability across diverse operations. By following the client guidelines and performance recommendations, integrators can build responsive and secure applications atop the DeepAgent platform.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API Endpoints Summary
- Tool Invocation
  - Method: IPC invoke
  - Channel: "tool.execute"
  - Request: { id, type, payload: { toolName, params }, timestamp }
  - Response: { id, type, status, data, error, meta }
- Health Check
  - Method: IPC invoke
  - Channel: "system.health"
  - Request: { id, type, payload: {} }
  - Response: { id, type, status, data: { ready, uptime }, meta }
- Version Query
  - Method: IPC invoke
  - Channel: "system.version"
  - Request: { id, type, payload: {} }
  - Response: { id, type, status, data: { app, protocol }, meta }

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Client Implementation Checklist
- Use preload bridge exclusively for IPC
- Generate unique ids and timestamps per request
- Implement retry with exponential backoff
- Subscribe to relevant events and debounce progress updates
- Validate response envelopes before processing
- Handle authentication tokens securely and refresh proactively

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/main.js](file://dist-electron/main.js)