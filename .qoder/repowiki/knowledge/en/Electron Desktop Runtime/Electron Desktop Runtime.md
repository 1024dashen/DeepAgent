---
kind: external_dependency
name: Electron Desktop Runtime
slug: electron
category: external_dependency
category_hints:
    - framework_behavior
scope:
    - '**'
---

### Electron Framework
- **Role**: Desktop application runtime providing Node.js access for agent execution while rendering Vue UI in Chromium
- **Architecture**: Main process (`electron/main.ts`) runs agent loop and tools; Renderer process (`src/App.vue`) provides chat UI
- **Security Model**: Uses `contextIsolation: true` and `nodeIntegration: false` with preload script bridge (`electron/preload.ts`) exposing limited IPC API
- **IPC Channels**: `agent:send` (renderer → main) and `agent:event` (main → renderer) for real-time agent status updates
- **Build Integration**: `vite-plugin-electron` compiles both main and preload entries to `dist-electron/` directory