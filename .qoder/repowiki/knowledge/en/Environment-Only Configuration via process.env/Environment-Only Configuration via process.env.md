---
kind: configuration_system
name: Environment-Only Configuration via process.env
category: configuration_system
scope:
    - '**'
source_files:
    - electron/agent/llm.ts
    - vite.config.ts
    - package.json
---

This repository has no dedicated configuration system. Runtime settings are read directly from Node.js environment variables using `process.env`, with a single required secret: `ANTHROPIC_API_KEY` for the Anthropic Claude client (see `electron/agent/llm.ts`). There is no `.env` file, no dotenv loader, no YAML/TOML/JSON config files, and no configuration abstraction layer. Build-time options are defined inline in `vite.config.ts` (Electron entry points, plugin wiring) and `package.json` (scripts, dependencies). Developers must set `ANTHROPIC_API_KEY` in the host environment before running the app; there is no fallback, validation, or defaulting logic.