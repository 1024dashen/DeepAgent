---
kind: build_system
name: Vite + Electron Build Pipeline
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - vite.config.ts
---

This project uses a minimal Vite-based build system that compiles both the Vue renderer and the Electron main/preload processes into a single dist-electron/ output directory. There are no Makefiles, shell scripts, Dockerfiles, or CI pipelines present in the repository — the entire build is driven by npm scripts backed by Vite and the vite-plugin-electron ecosystem.

Build toolchain:
- Vite 5 (vite.config.ts) orchestrates all compilation.
- vite-plugin-electron bundles the Electron main process (electron/main.ts) and preload script (electron/preload.ts) alongside the Vue renderer.
- vite-plugin-electron-renderer enables Node.js module usage (e.g. @anthropic-ai/sdk) inside the renderer process.
- TypeScript (tsconfig.json, tsconfig.node.json) provides type checking; TypeScript files are compiled on-the-fly by Vite's esbuild backend.
- Vue 3 with @vitejs/plugin-vue handles SFC compilation.

Entry points and outputs:
- Renderer entry: src/main.ts -> bundled into dist-electron/.
- Electron main entry: electron/main.ts -> dist-electron/main.js.
- Preload entry: electron/preload.ts -> dist-electron/preload.js.
- The package main field points at dist-electron/main.js, which is what Electron launches directly.

Scripts:
- npm run dev runs vite in development mode; the plugin auto-launches Electron and hot-reloads when either the renderer or preload changes.
- npm run build runs vite build to produce production artifacts under dist-electron/.

Conventions and constraints:
- All source code lives under src/ (renderer) and electron/ (main + preload); there is no separate bundler configuration per process — one Vite config drives everything.
- No cross-platform packaging (no electron-builder, electron-forge, or similar) is configured; the repo only produces JS bundles, not distributable installers.
- No CI, release automation, or version bumping logic exists in this branch.
- Dependencies are pinned via package-lock.json; no vendoring strategy beyond standard node_modules.