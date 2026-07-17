# Configuration Options

<cite>
**Referenced Files in This Document**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [package.json](file://package.json)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)
- [src/main.ts](file://src/main.ts)
- [index.html](file://index.html)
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
This document provides comprehensive configuration guidance for DeepAgent, covering environment variables, runtime settings, feature flags, build-time configurations (Vite and TypeScript), and agent-specific options such as LLM provider settings, tool selection parameters, and execution policies. It also explains configuration file formats, default values, validation rules, precedence, hot-reloading capabilities, and runtime updates.

## Project Structure
DeepAgent is a hybrid Electron + Vite application with an Electron main process that hosts the AI agent and tools, and a Vite-based frontend. Configuration spans:
- Build-time configuration (Vite and TypeScript)
- Runtime configuration (environment variables and runtime settings)
- Agent configuration (LLM providers, tools, and execution policies)

```mermaid
graph TB
subgraph "Build-Time"
Vite["vite.config.ts"]
TSNode["tsconfig.node.json"]
TSCore["tsconfig.json"]
end
subgraph "Runtime"
EnvVars["Environment Variables"]
MainTS["src/main.ts"]
IndexHTML["index.html"]
end
subgraph "Electron Agent"
AgentMain["electron/agent/agent.ts"]
LLM["electron/agent/llm.ts"]
ToolsIndex["electron/agent/tools/index.ts"]
Types["electron/agent/types.ts"]
end
Vite --> MainTS
TSNode --> AgentMain
TSCore --> MainTS
EnvVars --> AgentMain
EnvVars --> LLM
AgentMain --> LLM
AgentMain --> ToolsIndex
AgentMain --> Types
MainTS --> IndexHTML
```

**Diagram sources**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.node.json](file://tsconfig.node.json)
- [tsconfig.json](file://tsconfig.json)
- [src/main.ts](file://src/main.ts)
- [index.html](file://index.html)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

**Section sources**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [package.json](file://package.json)
- [src/main.ts](file://src/main.ts)
- [index.html](file://index.html)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Core Components
- Build-time configuration:
  - Vite configuration controls development server behavior, asset handling, and environment variable exposure to the client.
  - TypeScript configs define compilation targets, module resolution, and strictness for both Node and browser contexts.
- Runtime configuration:
  - Environment variables drive LLM provider credentials, model selection, and feature toggles.
  - The Electron agent initializes LLM clients and toolsets based on these variables.
- Agent configuration:
  - LLM provider settings include API keys, base URLs, models, and optional parameters.
  - Tool selection parameters determine which built-in tools are enabled.
  - Execution policies control concurrency, timeouts, retries, and safety constraints.

**Section sources**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Architecture Overview
The following diagram shows how configuration flows from build-time and environment into runtime components.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Vite as "Vite Config"
participant Env as "Environment Variables"
participant Main as "src/main.ts"
participant Agent as "electron/agent/agent.ts"
participant LLM as "electron/agent/llm.ts"
participant Tools as "electron/agent/tools/index.ts"
Dev->>Vite : Configure dev/build options
Dev->>Env : Set provider keys, models, flags
Vite-->>Main : Expose env vars at build time
Main->>Agent : Initialize agent with runtime config
Agent->>LLM : Create LLM client using env settings
Agent->>Tools : Enable selected tools via env flags
LLM-->>Agent : Client ready
Tools-->>Agent : Tool registry ready
Agent-->>Main : Agent initialized
```

**Diagram sources**
- [vite.config.ts](file://vite.config.ts)
- [src/main.ts](file://src/main.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Detailed Component Analysis

### Build-Time Configuration: Vite
- Purpose:
  - Define development server options, proxying, and asset handling.
  - Control which environment variables are exposed to the client bundle.
- Key areas to review:
  - Development server host/port and HMR behavior.
  - Public path and asset output directories.
  - Environment variable prefixing and exposure rules.
- Typical customization scenarios:
  - Local development with custom ports or proxies.
  - Production builds with optimized assets and minification.

**Section sources**
- [vite.config.ts](file://vite.config.ts)

### Build-Time Configuration: TypeScript
- tsconfig.json:
  - Defines compiler options for the browser-facing code.
  - Controls target ECMAScript version, module system, and strictness.
- tsconfig.node.json:
  - Tailored for Node/Electron main process code.
  - Adjusts module resolution and types for Node environments.
- Recommendations:
  - Keep strict mode enabled for better type safety.
  - Ensure consistent module resolution across Node and browser contexts.

**Section sources**
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)

### Runtime Configuration: Environment Variables
- Common categories:
  - LLM provider credentials (API keys, tokens).
  - Provider endpoints (base URLs).
  - Model identifiers and parameters.
  - Feature flags for enabling/disabling tools or behaviors.
- Where they are consumed:
  - Electron agent initialization reads environment variables to configure LLM clients and toolsets.
  - Frontend may read specific variables if explicitly exposed by Vite.

Validation and defaults:
- Validate required keys before initializing LLM clients.
- Provide sensible defaults for non-sensitive settings (e.g., timeouts, concurrency).
- Fail fast on missing critical configuration.

Hot-reloading and runtime updates:
- In development, environment changes typically require a restart unless the app implements dynamic reloading.
- For runtime updates without restart, implement a configuration watcher and reinitialize affected subsystems safely.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [vite.config.ts](file://vite.config.ts)

### Agent-Specific Configuration: LLM Providers
- Settings:
  - Provider selection (e.g., OpenAI-compatible, local models).
  - API key and base URL.
  - Model name and optional parameters (temperature, max tokens).
- Initialization flow:
  - Read environment variables.
  - Validate presence and format.
  - Instantiate the LLM client with configured parameters.
- Error handling:
  - Catch authentication errors and network failures.
  - Surface actionable messages to users.

```mermaid
flowchart TD
Start(["Start"]) --> ReadEnv["Read LLM env vars"]
ReadEnv --> Validate{"All required fields present?"}
Validate --> |No| ErrMissing["Throw validation error"]
Validate --> |Yes| InitClient["Initialize LLM client"]
InitClient --> TestConn["Test connection"]
TestConn --> ConnOK{"Connection OK?"}
ConnOK --> |No| ErrConn["Log and return connection error"]
ConnOK --> |Yes| Ready["LLM client ready"]
ErrMissing --> End(["End"])
ErrConn --> End
Ready --> End
```

**Diagram sources**
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

**Section sources**
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Agent-Specific Configuration: Tool Selection
- Parameters:
  - Boolean flags to enable/disable specific tools (calculator, datetime, shell).
  - Optional per-tool configuration (e.g., allowed commands for shell).
- Registry:
  - Tools are registered through a central index and conditionally loaded based on flags.
- Safety considerations:
  - Restrict dangerous operations by default.
  - Require explicit opt-in for powerful tools.

```mermaid
classDiagram
class Agent {
+initialize()
+enableTool(name, config)
+disableTool(name)
}
class ToolRegistry {
+register(tool)
+getEnabledTools()
}
class CalculatorTool
class DatetimeTool
class ShellTool
Agent --> ToolRegistry : "uses"
ToolRegistry <|-- CalculatorTool : "registers"
ToolRegistry <|-- DatetimeTool : "registers"
ToolRegistry <|-- ShellTool : "registers"
```

**Diagram sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

**Section sources**
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Agent-Specific Configuration: Execution Policies
- Policy dimensions:
  - Concurrency limits (parallel requests).
  - Timeouts (per-request and overall).
  - Retry strategies (max attempts, backoff).
  - Safety constraints (rate limiting, command allowlists).
- Implementation approach:
  - Central policy object consumed by agent orchestration.
  - Validation against minimum/maximum bounds.
  - Fallback defaults when not provided.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Configuration File Formats and Defaults
- Environment files:
  - Use .env for local development; ensure sensitive values are excluded from version control.
  - Prefix variables appropriately if your bundler requires it.
- JSON/YAML configuration:
  - If used, validate schema on load and provide clear error messages.
- Defaults:
  - Non-sensitive settings should have safe defaults.
  - Sensitive settings must be required and validated.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

### Configuration Precedence
Typical precedence order (highest to lowest):
1. Explicit runtime overrides (in-memory configuration).
2. Process environment variables.
3. Environment file (.env).
4. Hardcoded defaults.

Ensure your initialization logic respects this order and logs effective configuration during startup for debugging.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Hot-Reloading and Runtime Updates
- Development:
  - Vite HMR updates the UI without full reload.
  - Electron main process changes typically require restart unless you implement watchers.
- Runtime updates:
  - Implement a configuration watcher for .env or config files.
  - Reinitialize only affected subsystems (e.g., LLM client, tool registry).
  - Gracefully handle partial updates and rollback on failure.

**Section sources**
- [vite.config.ts](file://vite.config.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

### Examples: Common Scenarios
- Local development:
  - Set provider keys locally in .env.
  - Enable debug logging and lower timeouts.
  - Enable all tools for testing.
- Staging:
  - Pin model versions and restrict tool access.
  - Enable retry and rate limiting.
- Production:
  - Enforce strict validation and minimal toolset.
  - Use secure secret management and disable verbose logs.

[No sources needed since this section provides general guidance]

## Dependency Analysis
Configuration dependencies between modules:

```mermaid
graph LR
ViteCfg["vite.config.ts"] --> MainTS["src/main.ts"]
Env["Environment Variables"] --> Agent["electron/agent/agent.ts"]
Env --> LLM["electron/agent/llm.ts"]
Agent --> LLM
Agent --> ToolsIdx["electron/agent/tools/index.ts"]
Agent --> Types["electron/agent/types.ts"]
```

**Diagram sources**
- [vite.config.ts](file://vite.config.ts)
- [src/main.ts](file://src/main.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

**Section sources**
- [vite.config.ts](file://vite.config.ts)
- [src/main.ts](file://src/main.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)
- [electron/agent/types.ts](file://electron/agent/types.ts)

## Performance Considerations
- Avoid unnecessary reinitialization of LLM clients; cache clients per provider.
- Tune concurrency and timeouts according to provider quotas and latency.
- Minimize tool surface area in production to reduce overhead and risk.
- Use efficient serialization for configuration objects passed between processes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Missing environment variables:
  - Validate required keys at startup and log precise missing fields.
- Authentication failures:
  - Check provider base URL and API key formatting.
  - Inspect network connectivity and proxy settings.
- Tool loading issues:
  - Confirm tool flags are set correctly.
  - Verify tool registration and dependency availability.
- Configuration precedence conflicts:
  - Log effective configuration values to identify overrides.

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/tools/index.ts](file://electron/agent/tools/index.ts)

## Conclusion
DeepAgent’s configuration spans build-time (Vite, TypeScript) and runtime (environment variables, agent settings). By validating inputs early, providing safe defaults, and respecting precedence, you can reliably deploy across environments. For dynamic updates, implement watchers and careful reinitialization to maintain stability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Environment Variable Reference
- LLM provider:
  - API key, base URL, model identifier, and optional parameters.
- Feature flags:
  - Tool enablement booleans and policy toggles.
- Runtime policies:
  - Concurrency, timeouts, retries, and safety constraints.

[No sources needed since this section provides general guidance]

### Appendix B: Build-Time Flags
- Vite:
  - Development server options, asset paths, and env var exposure.
- TypeScript:
  - Target, module resolution, and strictness.

**Section sources**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tsconfig.node.json](file://tsconfig.node.json)

### Appendix C: Package Scripts and Entrypoints
- Review package.json scripts for build/dev commands.
- Confirm entry points align with Electron and Vite setups.

**Section sources**
- [package.json](file://package.json)
- [src/main.ts](file://src/main.ts)
- [index.html](file://index.html)