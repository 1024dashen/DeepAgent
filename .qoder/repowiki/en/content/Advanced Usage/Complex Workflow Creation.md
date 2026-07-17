# Complex Workflow Creation

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/preload.ts](file://electron/preload.ts)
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
This document explains how to build complex workflows in DeepAgent with a focus on multi-step command processing, conditional logic, and state management across workflow execution. It also covers error recovery strategies, retry mechanisms, graceful degradation, chaining multiple tools, asynchronous operations, context management, parallel execution, dependency resolution, and composition patterns. The guidance is grounded in the repository’s Electron-based agent architecture and tooling surface.

## Project Structure
DeepAgent is an Electron application that exposes an agent runtime and a set of tools for automation. The key areas relevant to workflow orchestration are:
- Agent runtime and types
- LLM integration layer
- Tool registry and individual tool implementations
- Electron preload bridge for secure IPC between renderer and main process
- Built artifacts for distribution

```mermaid
graph TB
subgraph "Electron App"
Main["Main Process<br/>dist-electron/main.js"]
Preload["Preload Bridge<br/>electron/preload.ts"]
end
subgraph "Agent Runtime"
Agent["Agent Core<br/>electron/agent/agent.ts"]
Types["Types & Contracts<br/>electron/agent/types.ts"]
LLM["LLM Integration<br/>electron/agent/llm.ts"]
end
subgraph "Tools"
ToolsIndex["Tool Registry<br/>electron/agent/tools/index.ts"]
Calc["Calculator Tool<br/>electron/agent/tools/calculator.ts"]
DateTime["DateTime Tool<br/>electron/agent/tools/datetime.ts"]
Shell["Shell Tool<br/>electron/agent/tools/shell.ts"]
end
Main --> Preload
Preload --> Agent
Agent --> LLM
Agent --> ToolsIndex
ToolsIndex --> Calc
ToolsIndex --> DateTime
ToolsIndex --> Shell
```

**Diagram sources**
- [dist-electron/main.js](file://dist-electron/main.js)
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [package.json](file://package.json)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

## Core Components
- Agent Core: Orchestrates workflow steps, manages state, coordinates tool calls, and integrates with the LLM for planning and decision-making.
- Types: Defines shared contracts for commands, tool results, errors, and workflow context.
- LLM Integration: Provides language model capabilities used by the agent for reasoning and step generation.
- Tool Registry: Centralizes available tools and their invocation interfaces.
- Individual Tools: Concrete implementations for calculator, datetime, and shell operations.
- Preload Bridge: Exposes safe APIs from the main process to the renderer via IPC.

Key responsibilities:
- Multi-step command processing: Parse high-level intents into ordered steps.
- Conditional logic: Branch based on tool outputs or external conditions.
- State management: Persist and propagate context across steps.
- Error handling and retries: Implement robust recovery and fallbacks.
- Asynchronous orchestration: Execute independent tasks concurrently where safe.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/preload.ts](file://electron/preload.ts)

## Architecture Overview
The workflow engine runs in the Electron main process (or via preload), invoking tools through a typed interface. The LLM can assist in planning and branching decisions. The preload bridge ensures secure communication with the renderer UI.

```mermaid
sequenceDiagram
participant Renderer as "Renderer UI"
participant Preload as "Preload Bridge"
participant Agent as "Agent Core"
participant LLM as "LLM Integration"
participant Tools as "Tool Registry"
participant ToolA as "Calculator"
participant ToolB as "DateTime"
participant ToolC as "Shell"
Renderer->>Preload : "Start workflow request"
Preload->>Agent : "Invoke workflow"
Agent->>LLM : "Plan steps / decide branches"
LLM-->>Agent : "Step plan"
Agent->>Tools : "Resolve tool by name"
Tools-->>Agent : "Tool handle"
Agent->>ToolA : "Execute step A"
ToolA-->>Agent : "Result A"
Agent->>ToolB : "Execute step B (conditional)"
ToolB-->>Agent : "Result B"
Agent->>ToolC : "Execute step C (parallel if safe)"
ToolC-->>Agent : "Result C"
Agent-->>Preload : "Workflow result + state"
Preload-->>Renderer : "Final response"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Detailed Component Analysis

### Agent Core and Workflow Orchestration
Responsibilities:
- Maintain workflow state and context across steps.
- Execute sequential and parallel steps safely.
- Apply conditional logic based on previous results.
- Integrate with LLM for dynamic planning and branching.
- Provide hooks for retries and fallbacks.

Recommended patterns:
- Step graph: Represent workflows as nodes and edges; execute topologically.
- Context object: Carry inputs, intermediate results, and metadata.
- Policy-driven retries: Configure max attempts, backoff, and failure thresholds.
- Graceful degradation: Fallback to cached data or simplified paths when dependencies fail.

```mermaid
flowchart TD
Start(["Start Workflow"]) --> Plan["Plan Steps (optional LLM)"]
Plan --> InitState["Initialize Context"]
InitState --> Loop{"Next Step?"}
Loop --> |Yes| Resolve["Resolve Tool"]
Resolve --> Exec["Execute Step"]
Exec --> Cond{"Conditional Logic"}
Cond --> |Branch A| NextA["Next Step A"]
Cond --> |Branch B| NextB["Next Step B"]
NextA --> Loop
NextB --> Loop
Loop --> |No| Finalize["Finalize Results"]
Finalize --> End(["End Workflow"])
```

**Diagram sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Tool Registry and Tool Abstractions
Responsibilities:
- Register and resolve tools by name.
- Enforce consistent input/output schemas.
- Provide uniform error reporting and logging.
- Support async execution and cancellation.

Best practices:
- Validate inputs early and return structured errors.
- Keep side effects minimal and idempotent where possible.
- Return rich results including metadata for downstream steps.

```mermaid
classDiagram
class ToolRegistry {
+register(name, handler)
+resolve(name)
+invoke(name, args)
}
class CalculatorTool {
+execute(args)
}
class DateTimeTool {
+execute(args)
}
class ShellTool {
+execute(args)
}
ToolRegistry --> CalculatorTool : "resolves"
ToolRegistry --> DateTimeTool : "resolves"
ToolRegistry --> ShellTool : "resolves"
```

**Diagram sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

### LLM Integration for Planning and Branching
Responsibilities:
- Generate step plans from natural language requests.
- Suggest conditional branches based on context.
- Provide structured outputs consumable by the agent.

Usage patterns:
- Use LLM output to construct a step graph.
- Cache plans when appropriate to reduce latency.
- Validate LLM suggestions before execution.

```mermaid
sequenceDiagram
participant Agent as "Agent Core"
participant LLM as "LLM Integration"
Agent->>LLM : "Request plan for intent"
LLM-->>Agent : "Structured plan"
Agent->>Agent : "Validate and convert to steps"
```

**Diagram sources**
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

**Section sources**
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Electron Preload Bridge for Secure IPC
Responsibilities:
- Expose safe methods to the renderer process.
- Serialize arguments and results securely.
- Route calls to the agent core in the main process.

Design considerations:
- Minimize exposed surface area.
- Enforce permissions and validate payloads.
- Handle timeouts and transport errors gracefully.

```mermaid
sequenceDiagram
participant Renderer as "Renderer"
participant Preload as "Preload Bridge"
participant Main as "Main Process"
Renderer->>Preload : "Call API"
Preload->>Main : "IPC invoke"
Main-->>Preload : "Response"
Preload-->>Renderer : "Return result"
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

### Practical Examples

#### Chaining Multiple Tools Together
Pattern:
- Use the first tool’s output as input for the next tool.
- Wrap each step with validation and error handling.
- Record intermediate results in the workflow context.

Implementation references:
- Tool registration and invocation: [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- Calculator usage: [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- DateTime usage: [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- Shell usage: [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

#### Handling Asynchronous Operations
Guidance:
- Prefer Promise-based flows.
- Use concurrency limits to avoid resource exhaustion.
- Implement timeouts and cancellation tokens.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)
- Tool execution: [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

#### Managing Workflow Context
Guidance:
- Initialize a context object at workflow start.
- Append results and metadata after each step.
- Serialize context for persistence and debugging.

References:
- Types and contracts: [electron/agent/types.ts](file://electron/agent/types.ts)
- Agent state management: [electron/agent/agent.ts](file://electron/agent/agent.ts)

#### Advanced Orchestration Patterns

Parallel Execution:
- Identify independent steps and run them concurrently.
- Aggregate results and handle partial failures.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)

Dependency Resolution:
- Build a directed acyclic graph of steps.
- Execute in topological order.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)

Workflow Composition:
- Compose smaller workflows into larger ones.
- Reuse common subgraphs and templates.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)

#### Conditional Logic Implementation
Guidance:
- Evaluate conditions using previous step outputs.
- Choose branches deterministically or via LLM suggestion.
- Log branch decisions for auditability.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)
- Types and contracts: [electron/agent/types.ts](file://electron/agent/types.ts)

#### Error Recovery Strategies, Retry Mechanisms, and Graceful Degradation
Strategies:
- Retry with exponential backoff for transient errors.
- Define maximum attempts and circuit breakers.
- Fallback to cached results or simplified operations.
- Capture detailed diagnostics for failed steps.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)
- Tool error contracts: [electron/agent/types.ts](file://electron/agent/types.ts)

#### Edge Cases and Unexpected Failures
Recommendations:
- Validate all external inputs and tool responses.
- Guard against malformed data and unexpected states.
- Ensure idempotency for destructive operations.
- Provide user-visible status and progress indicators.

References:
- Agent orchestration: [electron/agent/agent.ts](file://electron/agent/agent.ts)
- Tool implementations: [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts), [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts), [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## Dependency Analysis
High-level dependencies among components:

```mermaid
graph LR
Preload["Preload Bridge<br/>electron/preload.ts"] --> Agent["Agent Core<br/>electron/agent/agent.ts"]
Agent --> Types["Types<br/>electron/agent/types.ts"]
Agent --> LLM["LLM Integration<br/>electron/agent/llm.ts"]
Agent --> ToolsIndex["Tool Registry<br/>electron/agent/tools/index.ts"]
ToolsIndex --> Calc["Calculator<br/>electron/agent/tools/calculator.ts"]
ToolsIndex --> DateTime["DateTime<br/>electron/agent/tools/datetime.ts"]
ToolsIndex --> Shell["Shell<br/>electron/agent/tools/shell.ts"]
Main["Main Process<br/>dist-electron/main.js"] --> Preload
```

**Diagram sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [dist-electron/main.js](file://dist-electron/main.js)

## Performance Considerations
- Limit concurrency to prevent resource contention.
- Cache expensive computations and LLM outputs when safe.
- Stream large results incrementally.
- Profile tool execution times and optimize hot paths.
- Avoid unnecessary serialization overhead in IPC.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- Tool invocation failures: Check input validation and error contracts.
- Timeouts: Increase limits or implement retries/backoff.
- Partial failures in parallel steps: Aggregate errors and continue with safe branches.
- IPC errors: Verify preload exposure and payload shapes.
- LLM planning inconsistencies: Add validation and deterministic fallbacks.

Diagnostic tips:
- Log step transitions and context snapshots.
- Capture tool inputs, outputs, and durations.
- Surface actionable messages to the UI.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [electron/preload.ts](file://electron/preload.ts)

## Conclusion
By leveraging the agent core, typed contracts, and a well-structured tool registry, you can design robust, composable workflows in DeepAgent. Adopt clear patterns for multi-step processing, conditional branching, state management, and error recovery. Use parallelism judiciously, enforce strong validation, and provide graceful degradation to ensure reliability under varying conditions.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Example Workflows

#### Data Preparation Pipeline
- Fetch current date/time.
- Compute derived values using the calculator.
- Write results via shell commands.
- Handle failures with retries and fallbacks.

References:
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

#### Report Generation with Branching
- If data exists, generate report directly.
- Else, fetch data, transform, then generate report.
- Parallelize independent transformations.

References:
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)