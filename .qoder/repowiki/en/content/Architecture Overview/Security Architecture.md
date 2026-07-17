# Security Architecture

<cite>
**Referenced Files in This Document**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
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
This document explains DeepAgent’s security architecture with a focus on context isolation, the preload bridge, and sandboxing for sensitive operations such as shell execution and file system access. It details how the renderer process is prevented from directly accessing Node.js APIs, how only validated and whitelisted APIs are exposed to the frontend, and how input validation and error handling maintain strong security boundaries between processes. The guide also provides patterns for implementing new secure features safely.

## Project Structure
DeepAgent organizes its Electron application into:
- A main process entry that bootstraps the app and loads the renderer.
- A preload script that establishes a secure bridge exposing a minimal API surface to the renderer.
- An agent module containing tools (shell, calculator, datetime) used by the backend logic.
- Bundled outputs under dist-electron for runtime consumption.

```mermaid
graph TB
subgraph "Renderer"
UI["Frontend UI"]
end
subgraph "Preload Bridge"
Preload["preload.ts"]
end
subgraph "Main Process"
Main["main.js"]
end
subgraph "Agent Tools"
Shell["tools/shell.ts"]
Calc["tools/calculator.ts"]
DateTime["tools/datetime.ts"]
Index["tools/index.ts"]
end
UI --> Preload
Preload --> Main
Main --> Index
Index --> Shell
Index --> Calc
Index --> DateTime
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Core Components
- Context Isolation and Secure Bridge: The preload script runs in an isolated context and exposes a carefully curated API to the renderer via a restricted global object. Direct Node.js or Electron internals are not accessible from the renderer.
- Main Process Boundary: The main process owns privileged capabilities (e.g., spawning child processes, filesystem access). It validates all requests received from the renderer through the preload bridge before performing any action.
- Tool Abstraction Layer: Sensitive operations are encapsulated in tool modules (e.g., shell command execution), which enforce strict input validation and parameterization.

Key responsibilities:
- Preload: Validate incoming calls, sanitize inputs, and forward safe requests to the main process.
- Main: Execute privileged operations behind a strict allowlist and return structured results or errors.
- Tools: Implement domain-specific logic with robust validation and error handling.

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Architecture Overview
The security boundary separates the untrusted renderer from the trusted main process. The preload script acts as a thin, auditable bridge that only exposes whitelisted methods. All sensitive operations are performed in the main process using validated inputs.

```mermaid
sequenceDiagram
participant R as "Renderer"
participant P as "Preload Bridge"
participant M as "Main Process"
participant T as "Tool (Shell)"
R->>P : Call "executeCommand(args)"
P->>P : Validate args schema
P->>M : Forward validated request
M->>T : Invoke tool with sanitized params
T-->>M : Result or Error
M-->>P : Structured response
P-->>R : Safe result or error message
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### Preload Script: Secure Bridge
Responsibilities:
- Expose a minimal API surface to the renderer.
- Enforce input validation and sanitization before forwarding to the main process.
- Map errors to safe messages without leaking internal details.

Security considerations:
- Do not import Node.js/Electron internals in the renderer.
- Use explicit allowlists for method names and parameters.
- Reject malformed or unexpected payloads early.

```mermaid
flowchart TD
Start(["Call from Renderer"]) --> CheckMethod["Check if method is allowed"]
CheckMethod --> |No| Deny["Reject call"]
CheckMethod --> |Yes| Validate["Validate and sanitize arguments"]
Validate --> Valid{"Valid?"}
Valid --> |No| ReturnError["Return safe error"]
Valid --> |Yes| Forward["Forward to Main Process"]
Forward --> HandleResult["Handle result/error"]
HandleResult --> End(["Return to Renderer"])
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)

### Main Process: Privileged Operations
Responsibilities:
- Own all privileged capabilities (child processes, filesystem, network).
- Validate requests from the preload bridge.
- Dispatch to appropriate tools and return structured responses.

Security considerations:
- Maintain an allowlist of executable commands or actions.
- Avoid passing raw user input to system shells; use parameterized APIs where possible.
- Log security-relevant events without sensitive data.

```mermaid
classDiagram
class MainProcess {
+handleRequest(request)
+dispatchToTool(name, params)
+mapError(error)
}
class PreloadBridge {
+exposedAPIs
+validateAndForward(request)
}
class ToolIndex {
+getTool(name)
}
class ShellTool {
+execute(params)
}
MainProcess --> PreloadBridge : "receives validated requests"
MainProcess --> ToolIndex : "resolves tool"
ToolIndex --> ShellTool : "delegates"
```

**Diagram sources**
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

### Tool: Shell Command Execution
Responsibilities:
- Provide a controlled interface for executing commands.
- Enforce strict input validation and allowlisting.
- Return deterministic, safe results.

Input validation strategy:
- Whitelist allowed commands or patterns.
- Reject dangerous characters or flags.
- Limit output size and timeout execution.

```mermaid
flowchart TD
Entry(["Shell.execute(params)"]) --> Parse["Parse and normalize params"]
Parse --> AllowList{"Command allowed?"}
AllowList --> |No| Err1["Return 'not allowed'"]
AllowList --> |Yes| Sanitize["Sanitize arguments"]
Sanitize --> Exec["Execute with restrictions"]
Exec --> Timeout{"Timed out?"}
Timeout --> |Yes| Err2["Return 'timeout'"]
Timeout --> |No| Output["Capture output"]
Output --> Size{"Within size limit?"}
Size --> |No| Err3["Return 'too large'"]
Size --> |Yes| Ok["Return success"]
```

**Diagram sources**
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

### Tool: Calculator
Responsibilities:
- Perform arithmetic or formula evaluation in a constrained environment.
- Prevent arbitrary code execution by restricting supported operations.

Security considerations:
- Use a math-only parser or limited expression evaluator.
- Disallow function calls and side effects.

**Section sources**
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)

### Tool: Datetime
Responsibilities:
- Provide time formatting, parsing, and calculations.
- Ensure timezone handling is explicit and safe.

Security considerations:
- Validate date strings strictly.
- Avoid relying on locale-dependent behavior without normalization.

**Section sources**
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)

### Tool Index: Registry and Discovery
Responsibilities:
- Centralize tool registration and lookup.
- Enforce that only registered tools can be invoked.

Security considerations:
- Keep the registry small and auditable.
- Fail closed when a requested tool is missing.

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Dependency Analysis
The following diagram shows how components depend on each other across the security boundary.

```mermaid
graph LR
Preload["preload.ts"] --> Main["main.js"]
Main --> ToolsIndex["tools/index.ts"]
ToolsIndex --> Shell["tools/shell.ts"]
ToolsIndex --> Calc["tools/calculator.ts"]
ToolsIndex --> DateTime["tools/datetime.ts"]
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Performance Considerations
- Minimize IPC overhead by batching requests where feasible.
- Enforce timeouts and size limits on tool outputs to prevent resource exhaustion.
- Cache immutable results (e.g., current time formatting options) at the main process level when appropriate.
- Avoid heavy computations in the renderer; delegate to tools in the main process.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and mitigations:
- Validation failures: Ensure the preload layer returns clear, non-leaking error messages to the renderer while logging detailed diagnostics in the main process.
- Unauthorized method calls: Verify the allowlist in the preload bridge and main process handler.
- Shell execution errors: Confirm command allowlisting and argument sanitization; check for timeouts and output size limits.
- Unexpected dependencies: Audit imports in the preload script to ensure no Node.js/Electron internals leak into the renderer.

Operational checks:
- Confirm that the renderer cannot require or import Node.js modules.
- Validate that all exposed APIs are explicitly defined in the preload bridge.
- Review logs for rejected requests and near-misses to refine allowlists.

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Conclusion
DeepAgent enforces a strong security boundary by isolating the renderer, routing all privileged operations through a minimal preload bridge, and centralizing sensitive logic in validated tool modules. By maintaining strict allowlists, enforcing input validation, and returning safe error messages, the application mitigates common Electron risks such as direct Node.js access, command injection, and information leakage. New features should follow the same pattern: expose only necessary APIs in the preload, validate rigorously in the main process, and implement sensitive logic within dedicated tools.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Guidelines for Implementing New Secure Features
- Define a clear API contract in the preload bridge with explicit parameter schemas.
- Implement server-side (main process) validation even if client-side checks exist.
- Prefer parameterized APIs over string concatenation for system interactions.
- Apply least privilege: grant only the minimum permissions required.
- Add timeouts, rate limits, and output size caps for external-facing tools.
- Log security events without sensitive payloads; redact secrets and paths.
- Write tests for both valid and invalid inputs to harden against edge cases.

[No sources needed since this section provides general guidance]