---
kind: logging_system
name: No dedicated logging system
category: logging_system
scope:
    - '**'
---

This repository does not implement a structured logging system. There is no logger framework (e.g., winston, pino, bunyan), no log-level configuration, and no centralized logging utility. The codebase contains zero calls to `console.log`, `debug()`, or any logging function across the Electron main process (`electron/main.ts`), the Agent runtime (`electron/agent/agent.ts`), the Vue renderer (`src/main.ts`), and all tool implementations. Errors are surfaced exclusively through the IPC event channel (`onEvent({ type: 'error', message })`) rather than being written to stdout/stderr or persisted to disk. The only related dependency is the `debug` npm package, which appears in `package-lock.json` as a transitive dependency of other packages but is not imported or used anywhere in this project's source.