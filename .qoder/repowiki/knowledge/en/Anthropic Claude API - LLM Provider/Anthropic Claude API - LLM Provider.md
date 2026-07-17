---
kind: external_dependency
name: Anthropic Claude API - LLM Provider
slug: anthropic-claude
category: external_dependency
category_hints:
    - vendor_identity
    - auth_protocol
scope:
    - '**'
---

### Anthropic Claude
- **Role**: The sole LLM provider powering the agent's reasoning capabilities
- **Integration**: `@anthropic-ai/sdk` client initialized in `electron/agent/llm.ts`, configured via `ANTHROPIC_API_KEY` environment variable
- **Model**: Uses `claude-sonnet-4-20250514` model (hardcoded constant)
- **API Pattern**: Messages API with tool calling — tools are declared as JSON schemas, responses contain mixed text/tool_use blocks
- **Authentication**: Bearer token via `apiKey` constructor option from `process.env.ANTHROPIC_API_KEY`
- **Key files**: `electron/agent/llm.ts` (wrapper), `electron/agent/types.ts` (shared types)