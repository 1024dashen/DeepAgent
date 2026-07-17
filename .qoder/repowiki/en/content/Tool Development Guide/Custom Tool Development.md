# Custom Tool Development

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [vite.config.ts](file://vite.config.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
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
This guide explains how to develop custom tools for DeepAgent, focusing on the Electron-based tooling layer. You will learn the end-to-end workflow from project setup and TypeScript configuration to building and deploying tools. It also covers implementation patterns for parameter validation, error handling, logging, and result formatting, with examples for complex tools that perform asynchronous operations and integrate with external APIs. Finally, it provides best practices for code organization, testing strategies, and performance optimization tailored to tool development.

## Project Structure
DeepAgent organizes tools under the Electron agent module. The relevant structure for tool development is:
- electron/agent/tools: Contains individual tool implementations and an index aggregator
- electron/agent/types.ts: Shared types used by tools and the agent runtime
- electron/agent/agent.ts: Agent orchestration that discovers and executes tools
- Root build and TS configs: package.json, tsconfig.json, tsconfig.node.json, vite.config.ts

```mermaid
graph TB
subgraph "Electron Agent"
A["agent.ts"]
T["types.ts"]
subgraph "Tools"
I["tools/index.ts"]
C["tools/calculator.ts"]
D["tools/datetime.ts"]
S["tools/shell.ts"]
end
end
A --> I
I --> C
I --> D
I --> S
A --> T
I --> T
```

**Diagram sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [package.json](file://package.json)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [vite.config.ts](file://vite.config.ts)

## Core Components
- Tool registry (index): Aggregates all available tools and exposes them to the agent runtime.
- Tool implementations: calculator, datetime, shell demonstrate different capabilities and patterns.
- Shared types: Define common interfaces for tool metadata, parameters, results, and errors.
- Agent runtime: Discovers tools via the registry and invokes them with validated inputs.

Key responsibilities:
- Tools expose a consistent interface for invocation, including parameter schemas and result shapes.
- The registry centralizes tool discovery and registration.
- The agent orchestrates execution and handles lifecycle concerns such as timeouts and error propagation.

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

## Architecture Overview
The tooling architecture follows a registry-driven pattern:
- Each tool implements a standard interface defined in shared types.
- The registry aggregates tools and exposes a uniform API.
- The agent loads the registry and calls tools based on user requests or LLM decisions.

```mermaid
sequenceDiagram
participant User as "Caller"
participant Agent as "Agent Runtime"
participant Registry as "Tool Registry"
participant Tool as "Specific Tool"
User->>Agent : "Invoke tool(name, params)"
Agent->>Registry : "Lookup tool by name"
Registry-->>Agent : "Tool handler"
Agent->>Tool : "Execute(params)"
Tool-->>Agent : "Result or Error"
Agent-->>User : "Normalized response"
```

**Diagram sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Detailed Component Analysis

### Tool Registry (tools/index.ts)
Purpose:
- Centralizes tool definitions and exports a unified registry object.
- Provides a stable contract for the agent to discover and execute tools.

Implementation patterns:
- Export a map or array of tool descriptors.
- Each descriptor includes metadata (name, description, version) and an executor function.
- Use shared types for consistency across tools.

Best practices:
- Keep the registry small and focused; avoid heavy logic here.
- Ensure deterministic ordering if order matters for tests or documentation.
- Guard against duplicate names and provide clear error messages.

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Calculator Tool (tools/calculator.ts)
Purpose:
- Demonstrates synchronous computation with typed parameters and structured results.

Implementation patterns:
- Validate input parameters before computation.
- Return normalized results using shared types.
- Handle edge cases (e.g., division by zero) with explicit errors.

Complexity considerations:
- Time complexity depends on operation count; keep arithmetic operations O(1).
- Avoid unnecessary allocations; reuse intermediate values where safe.

**Section sources**
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Datetime Tool (tools/datetime.ts)
Purpose:
- Shows date/time parsing, formatting, and timezone-aware operations.

Implementation patterns:
- Normalize inputs to canonical formats early.
- Provide robust error messages for invalid dates or timezones.
- Cache expensive computations if applicable (e.g., locale data).

Error handling:
- Convert library-specific errors into standardized tool errors.
- Include context (input values) in error payloads for debugging.

**Section sources**
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Shell Tool (tools/shell.ts)
Purpose:
- Illustrates integration with system-level capabilities and async execution.

Implementation patterns:
- Enforce strict command allowlists and parameter sanitization.
- Run commands asynchronously with timeouts and cancellation support.
- Stream or chunk large outputs to prevent memory spikes.

Security considerations:
- Restrict environment variables and working directories.
- Log only sanitized output; never echo secrets.
- Fail fast on malformed or dangerous commands.

**Section sources**
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Shared Types (types.ts)
Purpose:
- Defines core interfaces for tool metadata, parameters, results, and errors.

Key elements:
- ToolDescriptor: name, description, version, executor signature.
- ToolParams: schema or constraints for input validation.
- ToolResult: success payload with optional diagnostics.
- ToolError: standardized error shape with message, code, and context.

Usage:
- All tools must conform to these types to be compatible with the registry and agent.

**Section sources**
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Agent Runtime (agent.ts)
Purpose:
- Loads the registry, validates requests, and executes tools safely.

Responsibilities:
- Resolve tool by name and invoke with validated parameters.
- Wrap executions with timeouts, retries, and error normalization.
- Emit logs and telemetry for observability.

Integration points:
- Depends on the registry for tool availability.
- Uses shared types for consistent contracts.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Dependency Analysis
High-level dependencies among components:
- agent.ts depends on tools/index.ts and types.ts
- tools/index.ts depends on types.ts and individual tool modules
- Individual tools depend on types.ts and any third-party libraries they use

```mermaid
graph LR
Agent["agent.ts"] --> Registry["tools/index.ts"]
Registry --> Types["types.ts"]
Registry --> Calc["tools/calculator.ts"]
Registry --> DateTime["tools/datetime.ts"]
Registry --> Shell["tools/shell.ts"]
Calc --> Types
DateTime --> Types
Shell --> Types
```

**Diagram sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Performance Considerations
- Prefer synchronous operations when possible for simple tools (e.g., calculator).
- For async tools (e.g., shell), implement timeouts and backpressure to avoid resource exhaustion.
- Minimize allocations inside hot paths; reuse buffers and objects where safe.
- Cache immutable data (e.g., lookup tables) at module scope.
- Batch operations when integrating with external APIs to reduce network overhead.
- Profile critical paths using built-in profiling tools and adjust accordingly.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Tool not found: Verify the tool is registered in the registry and exported correctly.
- Parameter validation failures: Ensure tool parameters match the expected schema and types.
- Async timeouts: Increase timeout thresholds or optimize slow operations.
- External API errors: Implement retries with exponential backoff and circuit breakers.
- Logging noise: Filter sensitive data and enable structured logging for easier analysis.

Operational tips:
- Add health checks for tools that rely on external services.
- Use correlation IDs to trace requests across tool boundaries.
- Capture stack traces and contextual info in ToolError payloads.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Conclusion
By following the registry-driven pattern, adhering to shared types, and applying robust validation, error handling, and logging, you can build reliable and maintainable tools for DeepAgent. Use the provided examples as templates for both simple and complex scenarios, and apply the performance and troubleshooting recommendations to ensure production readiness.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Build and Configuration
- TypeScript configuration:
  - tsconfig.json: Base compiler options and path mappings.
  - tsconfig.node.json: Node/Electron-specific settings for tooling.
- Vite configuration:
  - vite.config.ts: Bundling and dev server settings for Electron assets.
- Package scripts:
  - package.json: Scripts for building, running, and packaging the app and tools.

Recommended workflow:
- Develop tools locally with incremental builds.
- Run unit tests per tool module.
- Build the full bundle and validate tool registration at startup.
- Package and distribute artifacts according to your deployment strategy.

**Section sources**
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [vite.config.ts](file://vite.config.ts)
- [package.json](file://package.json)

### Implementation Patterns Reference

#### Parameter Validation Flow
```mermaid
flowchart TD
Start(["Receive Params"]) --> Parse["Parse and coerce inputs"]
Parse --> Validate{"Schema Valid?"}
Validate --> |No| Err["Return ToolError with details"]
Validate --> |Yes| Execute["Run tool logic"]
Execute --> Result["Format ToolResult"]
Result --> End(["Return"])
Err --> End
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

#### Async Tool Execution Flow
```mermaid
sequenceDiagram
participant Caller as "Caller"
participant Agent as "Agent Runtime"
participant Tool as "Async Tool"
participant Ext as "External Service"
Caller->>Agent : "Invoke(asyncTool, params)"
Agent->>Tool : "Execute(params)"
Tool->>Ext : "HTTP request"
Ext-->>Tool : "Response"
Tool-->>Agent : "Normalized result"
Agent-->>Caller : "Final response"
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

### Testing Strategies
- Unit tests:
  - Validate parameter coercion and error paths.
  - Mock external dependencies for deterministic outcomes.
- Integration tests:
  - Exercise the registry and agent invocation flow.
  - Simulate timeouts and partial failures.
- Property-based tests:
  - Generate random valid/invalid inputs to stress validators.
- Performance tests:
  - Measure latency and memory usage under load.

[No sources needed since this section provides general guidance]

### Example Scenarios

#### Complex Tool with Multiple Parameters
- Define a rich parameter schema with required/optional fields and constraints.
- Implement cross-field validation and return detailed errors.
- Format results consistently with diagnostics and metadata.

[No sources needed since this section provides general guidance]

#### External API Integration
- Use typed HTTP clients and configure timeouts and retries.
- Serialize responses into ToolResult and handle non-2xx statuses as ToolError.
- Cache responses when appropriate and invalidate caches on changes.

[No sources needed since this section provides general guidance]