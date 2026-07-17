---
kind: dependency_management
name: npm-based dependency management with lockfile and mirror registry
category: dependency_management
scope:
    - '**'
source_files:
    - package.json
    - package-lock.json
---

This Electron + Vite project uses npm as its package manager. All third-party dependencies are declared in a single root `package.json` (no workspaces, no monorepo structure). The dependency tree is pinned by a committed `package-lock.json` (lockfileVersion 3), which records exact resolved versions and integrity hashes for every transitive dependency, ensuring reproducible installs across machines.

**Registry / mirror**: The lockfile shows all `resolved` URLs point at `https://registry.npmmirror.com`, indicating the project is configured to use the Chinese npm mirror (npmmirror) instead of the default `registry.npmjs.org`. This is typically set via a global or project-level `.npmrc` file that is not present in this snapshot; the effect is visible only through the lockfile entries.

**Dependency categories**:
- Runtime dependency: `@anthropic-ai/sdk` (Claude API client).
- DevDependencies cover the full build stack: Vue 3, TypeScript, Vite, Electron, and the `vite-plugin-electron` / `vite-plugin-electron-renderer` plugins that wire the renderer and main processes together.

**No vendoring**: There is no `vendor/` directory and no bundling of third-party source into the repo — `node_modules` is the standard npm install target and is gitignored (implied by its presence alongside a lockfile).

**Build entrypoint**: The `main` field in `package.json` points at `dist-electron/main.js`, the output produced by the Vite + vite-plugin-electron pipeline, so runtime resolution depends on the built artifacts rather than raw TypeScript sources.