# Tool Development Guide

<cite>
**Referenced Files in This Document**
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [types.ts](file://electron/agent/types.ts)
- [agent.ts](file://electron/agent/agent.ts)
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
This guide explains how to create custom tools for DeepAgent, focusing on the tool interface specification, registration process, and execution lifecycle. It documents existing tool implementations (Calculator, Shell, DateTime), provides concrete examples from the codebase via file references, and covers security considerations, testing strategies, packaging, distribution, and version management. The goal is to enable developers to implement robust, secure, and testable tools that integrate seamlessly with the agent runtime.

## Project Structure
DeepAgent organizes tools under a dedicated directory within the Electron agent layer. Each tool is implemented as a TypeScript module and exported through an index that centralizes discovery and registration. Core types and the agent runtime orchestrate tool invocation and result handling.

```mermaid
graph TB
subgraph "Electron Agent"
A["agent.ts"]
TIndex["tools/index.ts"]
TCalc["tools/calculator.ts"]
TShell["tools/shell.ts"]
TDT["tools/datetime.ts"]
Types["types.ts"]
end
A --> TIndex
TIndex --> TCalc
TIndex --> TShell
TIndex --> TDT
TCalc --> Types
TShell --> Types
TDT --> Types
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [types.ts](file://electron/agent/types.ts)

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [types.ts](file://electron/agent/types.ts)

## Core Components
- Tool Interface Specification: Defines the contract for tool metadata, parameters, validation, execution, and results.
- Registration Mechanism: Centralized registry that discovers and exposes available tools to the agent.
- Execution Lifecycle: Orchestrates parameter validation, permission checks, sandboxing, execution, error handling, and result formatting.
- Existing Tools: Calculator, Shell, and DateTime demonstrate different domains and security profiles.

Key responsibilities:
- Metadata: name, description, version, schema for inputs.
- Validation: strict input checking against schemas.
- Execution: isolated and permissioned operation.
- Result: structured output with success/failure semantics.

**Section sources**
- [types.ts](file://electron/agent/types.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)

## Architecture Overview
The agent loads tools from the tools registry, validates inputs using declared schemas, enforces permissions and sandbox constraints, executes the tool, and returns standardized results. Errors are captured and normalized for consistent downstream handling.

```mermaid
sequenceDiagram
participant Client as "Caller"
participant Agent as "Agent Runtime"
participant Registry as "Tools Registry"
participant Tool as "Tool Implementation"
participant Sandbox as "Sandbox/Permissions"
Client->>Agent : "Invoke tool(name, params)"
Agent->>Registry : "Resolve tool by name"
Registry-->>Agent : "Tool descriptor + handler"
Agent->>Tool : "Validate(params) per schema"
Tool-->>Agent : "Validation result"
Agent->>Sandbox : "Check permissions and sandbox policy"
Sandbox-->>Agent : "Allow/Deny"
Agent->>Tool : "Execute(params)"
Tool-->>Agent : "Result or Error"
Agent-->>Client : "Normalized response"
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [types.ts](file://electron/agent/types.ts)

## Detailed Component Analysis

### Tool Interface Specification
The tool interface defines:
- Identifier and metadata: name, description, version.
- Input schema: typed parameters and validation rules.
- Handler methods: validate and execute.
- Output contract: success payload structure and error representation.

Best practices:
- Use strict schemas to prevent injection and malformed inputs.
- Return explicit error codes and messages for client-side feedback.
- Keep side effects minimal and clearly documented.

Security notes:
- Treat all inputs as untrusted; sanitize and validate before use.
- Enforce least privilege; restrict filesystem/network access where possible.
- Log only non-sensitive diagnostics.

**Section sources**
- [types.ts](file://electron/agent/types.ts)

### Registration Process
Tools are registered centrally so the agent can discover them at runtime. The registry typically:
- Exports a map of tool names to descriptors.
- Provides a loader function to initialize tool instances.
- Supports hot-reloading or dynamic loading if needed.

Guidelines:
- Ensure unique tool names across packages.
- Include versioning to support compatibility checks.
- Provide clear descriptions for UI and documentation generation.

**Section sources**
- [index.ts](file://electron/agent/tools/index.ts)

### Execution Lifecycle
End-to-end flow:
1. Resolve tool by name from registry.
2. Validate inputs against schema.
3. Check permissions and sandbox policies.
4. Execute tool logic.
5. Normalize and return results or errors.

Error handling:
- Convert domain-specific errors into standard error objects.
- Preserve stack traces in development logs; mask sensitive details in production.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)

### Calculator Tool
Purpose: Perform mathematical operations safely and deterministically.

Implementation highlights:
- Parameter validation ensures numeric inputs and supported operators.
- Handles edge cases like division by zero and overflow.
- Returns structured results with computed values and metadata.

Security considerations:
- Avoid eval-like constructs; use safe arithmetic APIs.
- Limit precision and range to prevent resource exhaustion.

Example references:
- Definition and schema: [calculator.ts](file://electron/agent/tools/calculator.ts)
- Registration entry: [index.ts](file://electron/agent/tools/index.ts)

**Section sources**
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [index.ts](file://electron/agent/tools/index.ts)

### Shell Tool
Purpose: Execute system commands within controlled boundaries.

Implementation highlights:
- Strict command allowlists and argument sanitization.
- Resource limits (timeout, memory, CPU).
- Captures stdout/stderr and exit codes.

Security considerations:
- Sandboxing is critical; prefer chroot, containers, or restricted environments.
- Disallow dangerous commands and shell metacharacters.
- Run with minimal privileges and no network access unless explicitly allowed.

Example references:
- Definition and execution logic: [shell.ts](file://electron/agent/tools/shell.ts)
- Registration entry: [index.ts](file://electron/agent/tools/index.ts)

**Section sources**
- [shell.ts](file://electron/agent/tools/shell.ts)
- [index.ts](file://electron/agent/tools/index.ts)

### DateTime Tool
Purpose: Provide time-based utilities such as formatting, parsing, and timezone conversions.

Implementation highlights:
- Validates date strings and formats according to specified patterns.
- Normalizes timezone inputs and handles invalid dates gracefully.
- Returns consistent timestamp representations.

Security considerations:
- Avoid arbitrary code execution via format strings.
- Reject ambiguous or maliciously crafted inputs.

Example references:
- Definition and utility functions: [datetime.ts](file://electron/agent/tools/datetime.ts)
- Registration entry: [index.ts](file://electron/agent/tools/index.ts)

**Section sources**
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [index.ts](file://electron/agent/tools/index.ts)

### Conceptual Overview
The following conceptual diagram illustrates the general lifecycle without mapping to specific files:

```mermaid
flowchart TD
Start(["Start"]) --> Load["Load tool registry"]
Load --> Resolve["Resolve tool by name"]
Resolve --> Validate["Validate inputs"]
Validate --> |Invalid| Err["Return validation error"]
Validate --> |Valid| Perms["Check permissions/sandbox"]
Perms --> |Denied| Deny["Return permission denied"]
Perms --> |Allowed| Exec["Execute tool"]
Exec --> Ok{"Execution OK?"}
Ok --> |No| HandleErr["Normalize error"]
Ok --> |Yes| Format["Format result"]
HandleErr --> End(["End"])
Format --> End
Deny --> End
Err --> End
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Dependency Analysis
The agent depends on the tools registry, which aggregates individual tool modules. Tools may depend on shared types and runtime helpers.

```mermaid
graph LR
Agent["agent.ts"] --> Reg["tools/index.ts"]
Reg --> Calc["tools/calculator.ts"]
Reg --> Shell["tools/shell.ts"]
Reg --> DT["tools/datetime.ts"]
Calc --> Types["types.ts"]
Shell --> Types
DT --> Types
```

**Diagram sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [types.ts](file://electron/agent/types.ts)

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [types.ts](file://electron/agent/types.ts)

## Performance Considerations
- Prefer deterministic algorithms and bounded loops to avoid long-running tasks.
- Cache expensive computations when safe and idempotent.
- Set timeouts and resource caps for external calls (e.g., Shell).
- Stream large outputs instead of buffering entirely in memory.
- Profile tools regularly to identify bottlenecks and optimize I/O paths.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Validation failures: ensure input schemas match expected types and ranges.
- Permission denied: verify tool policy and environment capabilities.
- Timeouts: increase limits cautiously and investigate slow dependencies.
- Non-deterministic results: check for randomness or external state; add seeds or mocks.

Debugging tips:
- Enable verbose logging in development mode.
- Capture structured error payloads for analysis.
- Reproduce with minimal inputs to isolate root causes.

**Section sources**
- [agent.ts](file://electron/agent/agent.ts)
- [index.ts](file://electron/agent/tools/index.ts)

## Conclusion
By adhering to the tool interface specification, registering tools centrally, and following the execution lifecycle, you can build reliable and secure tools for DeepAgent. The existing Calculator, Shell, and DateTime implementations provide practical patterns for validation, error handling, and result formatting. Apply strong security controls, comprehensive tests, and disciplined packaging to maintain quality and safety over time.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Security Considerations for Tool Implementation
- Sandboxing: run tools in isolated processes or containers with strict resource limits.
- Permissions: enforce least privilege; deny default and whitelist required capabilities.
- Input sanitization: validate and sanitize all inputs; reject unsafe characters and patterns.
- Output control: limit size and content type; avoid executing returned data.
- Secrets management: never log secrets; use secure storage and environment variables.

[No sources needed since this section provides general guidance]

### Testing Strategies for Custom Tools
- Unit tests: validate schemas, edge cases, and error paths.
- Integration tests: exercise full lifecycle including registry resolution and sandbox checks.
- Security validation: fuzz inputs, test permission denials, and simulate resource exhaustion.
- Determinism: pin time and random sources; mock external services.

[No sources needed since this section provides general guidance]

### Packaging, Distribution, and Version Management
- Package each tool as a module with clear metadata (name, version, description).
- Publish to a private registry or include as part of the application bundle.
- Maintain backward-compatible schemas; deprecate fields gradually.
- Provide migration guides and changelogs for major updates.
- Pin versions in the agent configuration to ensure reproducibility.

[No sources needed since this section provides general guidance]