# DeepAgent

> Minimal AI Agent Framework — Learn agent principles through a real desktop application.

DeepAgent is a lightweight, educational AI agent desktop app built with **Electron + Vue 3 + TypeScript**. It demonstrates core agent concepts — LLM reasoning loops, tool use, event-driven streaming, and multi-turn conversation — in a clean, minimal codebase you can actually read end-to-end.

---

## ✨ Features

- **Agent Reasoning Loop** — ReAct-style think → act → observe cycle powered by any OpenAI-compatible LLM
- **Built-in Tools** — Calculator, DateTime, and Shell tools to demonstrate the tool-use pattern
- **Extensible Tool Registry** — Add custom tools with a simple interface
- **Real-time Event Streaming** — Agent reasoning steps are pushed to the UI as they happen via IPC
- **Multi-turn Conversation** — Persistent chat history maintained across messages
- **Config Persistence** — API key, base URL, and model are saved locally and restored on launch
- **Secure IPC Architecture** — `contextIsolation: true`, no `nodeIntegration`, all communication through a typed preload bridge

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Electron Main Process                 │
│                     (Node.js runtime)                    │
│                                                         │
│  ┌─────────────┐   ┌──────────┐   ┌─────────────────┐  │
│  │ Agent Loop   │──►│ LLM API  │   │ Tool Registry   │  │
│  │ (agent.ts)   │◄──│ (llm.ts) │   │ calculator / dt │  │
│  │              │   └──────────┘   │ shell / custom  │  │
│  └──────┬───────┘                  └─────────────────┘  │
│         │ IPC events                                    │
└─────────┼───────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│               Renderer Process (Chromium)                │
│                                                         │
│          Vue 3 Chat UI  (App.vue)                       │
│          - User input                                   │
│          - Live agent event display                     │
│          - Settings panel (API key, model, base URL)    │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Install & Run

```bash
# Clone the repository
git clone https://github.com/your-username/DeepAgent.git
cd DeepAgent

# Install dependencies
npm install

# Start in development mode (Vite HMR + Electron)
npm run dev
```

### Build for Production

```bash
npm run build
```

The built output will be in `dist/` (renderer) and `dist-electron/` (main process).

---

## ⚙️ Configuration

On first launch, open the **Settings** panel in the app and configure:

| Field        | Description                    | Example                             |
| ------------ | ------------------------------ | ----------------------------------- |
| **API Key**  | Your LLM provider API key      | `sk-...`                            |
| **Base URL** | OpenAI-compatible API endpoint | `https://api.openai.com/v1`         |
| **Model**    | Model identifier               | `gpt-4o`, `claude-3-5-sonnet`, etc. |

Settings are persisted to your system's Electron user data directory and restored automatically.

---

## 🛠️ Built-in Tools

| Tool         | Description                               |
| ------------ | ----------------------------------------- |
| `calculator` | Evaluates mathematical expressions safely |
| `datetime`   | Returns the current date and time         |
| `shell`      | Executes shell commands (with safeguards) |

### Adding a Custom Tool

1. Create a new file in `electron/agent/tools/`
2. Export an object that implements the `Tool` interface (name, description, parameters schema, `execute` function)
3. Register it in `electron/agent/tools/index.ts`

---

## 📁 Project Structure

```
DeepAgent/
├── electron/
│   ├── agent/
│   │   ├── tools/          # Tool implementations
│   │   │   ├── calculator.ts
│   │   │   ├── datetime.ts
│   │   │   ├── shell.ts
│   │   │   └── index.ts    # Tool registry
│   │   ├── agent.ts        # Core agent reasoning loop
│   │   ├── llm.ts          # LLM API client
│   │   └── types.ts        # Shared TypeScript types
│   ├── main.ts             # Electron main process entry
│   └── preload.ts          # Secure IPC bridge
├── src/
│   ├── App.vue             # Vue 3 chat UI
│   └── main.ts             # Vue app entry
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 📚 Key Concepts Demonstrated

| Concept                | Where to Look                            |
| ---------------------- | ---------------------------------------- |
| Agent reasoning loop   | `electron/agent/agent.ts`                |
| Tool-use pattern       | `electron/agent/tools/*.ts`              |
| LLM API integration    | `electron/agent/llm.ts`                  |
| Event-driven streaming | `AgentEvent` type in `types.ts`          |
| Secure IPC             | `preload.ts` + `main.ts`                 |
| Config persistence     | `loadConfig` / `saveConfig` in `main.ts` |

---

## 📄 License

MIT
