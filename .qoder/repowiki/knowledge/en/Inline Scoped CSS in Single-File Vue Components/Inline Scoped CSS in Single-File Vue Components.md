---
kind: frontend_style
name: Inline Scoped CSS in Single-File Vue Components
category: frontend_style
scope:
    - '**'
source_files:
    - src/App.vue
    - index.html
---

The frontend styling approach is minimal and self-contained: all visual presentation lives as inline `<style>` blocks inside the single Vue component `src/App.vue`. There are no external CSS/SCSS/Less files, no design-token system, no CSS-in-JS library, and no third-party UI framework (Tailwind, Bootstrap, Vuetify, etc.).

Key characteristics:
- **Single-file styles**: The entire chat UI — layout, bubbles, tool-call cards, input area, and dark theme palette — is defined in one `<style>` block at the bottom of `App.vue`.
- **BEM-like class naming**: Classes such as `.app`, `.header`, `.chat`, `.message`, `.bubble`, `.user-bubble`, `.assistant-bubble`, `.tool-card`, `.input-area`, `.input-box`, `.send-btn` form a flat, page-level namespace rather than scoped or component-scoped selectors. Because there is only one component, this is not a problem today but would risk collisions if more components were added.
- **Dark theme with a purple accent**: Backgrounds use deep navy (`#1a1a2e`, `#2a2a3e`) with a violet accent (`#7c3aed`) for primary actions and user bubbles; borders and secondary text use neutral grays (`#333`, `#444`, `#888`). No CSS variables or tokens are used to centralize these values.
- **No responsive strategy**: Layout relies on fixed `max-width: 800px` and flexbox; no media queries or fluid units are present.
- **System font stack**: `system-ui, -apple-system, sans-serif` for body text and `"Fira Code", monospace` for code blocks inside tool cards.
- **Entry point**: `index.html` mounts the Vue app into `#app` and loads `/src/main.ts`; it does not import any global stylesheet.

Conventions developers should follow when extending the UI:
1. Keep styles co-located in the same `.vue` file via `<style>` blocks rather than creating separate CSS files.
2. Avoid adding new top-level classes that could collide with existing ones in `App.vue` unless the component is split out.
3. If the app grows beyond one component, consider switching to scoped styles (`<style scoped>`) or extracting shared tokens into CSS custom properties to keep the dark theme consistent.