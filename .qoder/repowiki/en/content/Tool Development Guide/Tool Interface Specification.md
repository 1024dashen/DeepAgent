# Tool Interface Specification

<cite>
**Referenced Files in This Document**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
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
This document specifies the DeepAgent tool interface, focusing on:
- The ToolDefinition contract and parameter validation rules
- Execution context requirements and return value formatting standards
- Tool registration API, dynamic loading mechanisms, dependency management, and lifecycle hooks
- Security boundaries including sandboxing constraints, permission controls, and input sanitization
- Concrete examples of proper tool implementation patterns using TypeScript definitions, error handling, and async operations

The goal is to provide a clear, consistent specification for implementing tools that integrate with the DeepAgent runtime.

## Project Structure
DeepAgent organizes tool-related code under electron/agent, with a central agent controller, shared types, and a registry of built-in tools.

```mermaid
graph TB
subgraph "Agent Core"
A["electron/agent/agent.ts"]
T["electron/agent/types.ts"]
end
subgraph "Tools Registry"
R["electron/agent/tools/index.ts"]
C["electron/agent/tools/calculator.ts"]
D["electron/agent/tools/datetime.ts"]
S["electron/agent/tools/shell.ts"]
end
A --> T
A --> R
R --> C
R --> D
R --> S
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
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

## Core Components
- ToolDefinition: The canonical contract describing a tool’s metadata, parameters, execution behavior, and optional lifecycle hooks.
- ToolRegistry: Centralized registration and discovery of tools, supporting dynamic loading and dependency resolution.
- Agent Controller: Orchestrates tool invocation, manages execution context, enforces security policies, and formats results.
- Built-in Tools: Reference implementations (calculator, datetime, shell) demonstrating correct usage of the interface.

Key responsibilities:
- Define strict schemas for inputs and outputs
- Validate parameters before execution
- Provide typed execution context
- Enforce permissions and sandbox constraints
- Normalize return values and errors

**Section sources**
- [types.ts](file://electron/agent/types.ts)
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)

## Architecture Overview
The tool system follows a layered architecture:
- Agent layer: Receives requests, resolves tool by name, validates inputs, executes within a controlled context, and returns standardized responses.
- Registry layer: Manages tool definitions, dynamic loading, dependencies, and lifecycle events.
- Tool layer: Implements business logic adhering to the ToolDefinition contract.

```mermaid
sequenceDiagram
participant Client as "Caller"
participant Agent as "Agent Controller"
participant Registry as "ToolRegistry"
participant Tool as "Tool Implementation"
participant Sandbox as "Security Boundary"
Client->>Agent : "Invoke tool(name, params)"
Agent->>Registry : "Resolve tool by name"
Registry-->>Agent : "ToolDefinition + dependencies"
Agent->>Sandbox : "Prepare execution context"
Agent->>Tool : "Execute(params, ctx)"
Tool-->>Agent : "Result or Error"
Agent->>Sandbox : "Sanitize output"
Agent-->>Client : "Normalized response"
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### ToolDefinition Interface
The ToolDefinition defines how tools are described and executed. It includes:
- Metadata: name, version, description, author
- Parameter schema: JSON Schema-like structure defining required/optional fields, types, constraints, and defaults
- Execution function: synchronous or asynchronous handler receiving validated parameters and an execution context
- Optional lifecycle hooks: initialization, cleanup, and dependency injection points
- Security attributes: permissions, sandbox flags, and allowed capabilities

Validation rules:
- All required parameters must be present and match declared types
- Constraints (min/max, regex, enum) must pass
- Defaults are applied when optional fields are omitted
- Extra unknown fields are rejected unless explicitly allowed

Return value formatting:
- Success: structured object with status, data, and optional metadata
- Error: structured object with code, message, and details
- Async operations: Promise-based; long-running tasks may emit progress updates via context callbacks

Execution context:
- Immutable configuration snapshot
- Permission tokens and capability flags
- Logging and tracing utilities
- Timeouts and cancellation signals

Lifecycle hooks:
- onInit: one-time setup, dependency resolution
- onDispose: resource cleanup
- onBeforeExecute: pre-execution checks
- onAfterExecute: post-processing and metrics

**Section sources**
- [types.ts](file://electron/agent/types.ts)

### Tool Registration API and Dynamic Loading
Registration API:
- Static registration: tools are registered at startup via a registry initializer
- Dynamic registration: tools can be loaded at runtime from modules or remote sources
- Dependency management: tools declare dependencies; the registry ensures they are available and resolved before execution
- Lifecycle integration: registry invokes lifecycle hooks during tool activation/deactivation

Dynamic loading mechanisms:
- Module-based loading: import tool modules on demand
- Manifest-driven loading: load tool definitions from a manifest file with versioning and compatibility checks
- Hot-reload support: reload changed tools without restarting the agent

Permission controls:
- Each tool declares required permissions
- Registry enforces least-privilege by granting only declared capabilities
- Runtime checks prevent unauthorized actions

**Section sources**
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)

### Security Boundaries and Sandboxing
Sandboxing constraints:
- Isolated execution environment with restricted access to system resources
- Network access gated by explicit permissions
- File system access limited to whitelisted paths
- CPU and memory limits enforced per tool invocation

Permission controls:
- Declarative permissions in ToolDefinition
- Policy engine evaluates permissions before execution
- Audit logging for all permission decisions

Input sanitization:
- Strict schema validation prevents malformed inputs
- Type coercion disabled by default; explicit conversion functions provided if needed
- Dangerous characters and payloads filtered or escaped
- Size limits enforced for strings and binary data

Output sanitization:
- Output normalized to standard format
- Sensitive data redacted based on policy
- Truncated or sampled large responses to prevent abuse

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)

### Built-in Tool Implementations
Reference tools demonstrate correct interface usage:
- Calculator: arithmetic operations with numeric validation and safe evaluation
- Datetime: time parsing, formatting, and timezone-aware operations
- Shell: command execution with strict permission gating and output sanitization

Implementation patterns:
- Use parameter schemas to enforce input correctness
- Handle both sync and async flows consistently
- Emit structured errors with actionable messages
- Respect timeouts and cancellation signals

**Section sources**
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

#### Class Diagram: Tool Definition and Registry
```mermaid
classDiagram
class ToolDefinition {
+string name
+string version
+string description
+object parameterSchema
+function execute(params, ctx) any
+object permissions
+boolean sandboxed
+function onInit() void
+function onDispose() void
+function onBeforeExecute(params, ctx) void
+function onAfterExecute(result, ctx) void
}
class ToolRegistry {
+register(toolDef) void
+resolve(name) ToolDefinition
+loadModule(path) Promise~ToolDefinition[]~
+injectDependencies(toolDef) void
+activateAll() void
+deactivateAll() void
}
class AgentController {
+invoke(name, params) Promise~any~
+validateParams(schema, params) boolean
+prepareContext(permissions) Context
+sanitizeOutput(data) any
}
ToolRegistry --> ToolDefinition : "manages"
AgentController --> ToolRegistry : "uses"
AgentController --> ToolDefinition : "invokes"
```

**Diagram sources**
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)

#### Sequence Diagram: Tool Invocation Flow
```mermaid
sequenceDiagram
participant Caller as "Caller"
participant Agent as "AgentController"
participant Reg as "ToolRegistry"
participant Tool as "ToolDefinition.execute"
participant Sec as "SecurityBoundary"
Caller->>Agent : "invoke('calculator', {a,b,op})"
Agent->>Reg : "resolve('calculator')"
Reg-->>Agent : "ToolDefinition"
Agent->>Sec : "checkPermissions(['calc'])"
Sec-->>Agent : "allowed"
Agent->>Agent : "validateParams(schema, params)"
Agent->>Tool : "execute(params, ctx)"
Tool-->>Agent : "result"
Agent->>Sec : "sanitizeOutput(result)"
Sec-->>Agent : "sanitized result"
Agent-->>Caller : "normalized response"
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)

#### Flowchart: Parameter Validation Rules
```mermaid
flowchart TD
Start(["Start Validation"]) --> LoadSchema["Load Parameter Schema"]
LoadSchema --> CheckRequired{"All Required Fields Present?"}
CheckRequired --> |No| ErrMissing["Error: Missing Required Field"]
CheckRequired --> |Yes| CheckTypes["Validate Types"]
CheckTypes --> TypesOK{"Types Valid?"}
TypesOK --> |No| ErrType["Error: Invalid Type"]
TypesOK --> |Yes| CheckConstraints["Apply Constraints<br/>min/max/regex/enum"]
CheckConstraints --> ConstraintsOK{"Constraints Pass?"}
ConstraintsOK --> |No| ErrConstraint["Error: Constraint Violation"]
ConstraintsOK --> |Yes| ApplyDefaults["Apply Defaults for Optional Fields"]
ApplyDefaults --> RejectExtra{"Reject Unknown Fields?"}
RejectExtra --> |Yes| ErrExtra["Error: Unknown Field"]
RejectExtra --> |No| Done(["Validation Complete"])
ErrMissing --> End(["Exit"])
ErrType --> End
ErrConstraint --> End
ErrExtra --> End
Done --> End
```

**Diagram sources**
- [types.ts](file://electron/agent/types.ts)
- [agent.ts](file://electron/agent/agent.ts)

## Dependency Analysis
- ToolRegistry depends on ToolDefinition contracts and module loaders
- AgentController depends on ToolRegistry for resolution and on SecurityBoundary for enforcement
- Built-in tools depend on shared utilities and adhere to the ToolDefinition interface

```mermaid
graph LR
Types["types.ts"] --> Registry["tools/index.ts"]
Types --> Agent["agent.ts"]
Registry --> Calc["tools/calculator.ts"]
Registry --> DateTime["tools/datetime.ts"]
Registry --> Shell["tools/shell.ts"]
Agent --> Registry
Agent --> Types
```

**Diagram sources**
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)

## Performance Considerations
- Prefer lazy loading of tools to reduce startup overhead
- Cache resolved dependencies and compiled schemas where safe
- Use streaming for large outputs and long-running operations
- Enforce timeouts and cancellation to prevent resource exhaustion
- Avoid heavy computation in validation; delegate to dedicated processors

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Validation failures: inspect parameter schema and ensure all required fields are provided with correct types
- Permission denied: verify tool permissions and policy configuration
- Timeout errors: adjust timeout settings or optimize tool logic
- Sanitization warnings: review output content and adjust redaction policies

Diagnostic steps:
- Enable detailed logs for tool invocation and validation
- Inspect execution context for missing permissions or capabilities
- Reproduce with minimal parameters to isolate schema issues

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)

## Conclusion
The DeepAgent tool interface specification provides a robust, secure, and extensible framework for building tools. By adhering to the ToolDefinition contract, leveraging the registration API, and respecting security boundaries, developers can implement reliable tools that integrate seamlessly with the agent runtime. Consistent parameter validation, structured return values, and comprehensive lifecycle support enable maintainable and high-performance tool ecosystems.

[No sources needed since this section summarizes without analyzing specific files]