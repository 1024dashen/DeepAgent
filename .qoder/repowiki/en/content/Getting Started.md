# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/agent/tools/calculator.ts](file://electron/agent/tools/calculator.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/tools/datetime.ts](file://electron/agent/tools/datetime.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
- [vite.config.ts](file://vite.config.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Installation Requirements](#installation-requirements)
3. [Development Environment Setup](#development-environment-setup)
4. [Project Structure Overview](#project-structure-overview)
5. [Basic Usage Examples](#basic-usage-examples)
6. [Architecture Explanation](#architecture-explanation)
7. [Troubleshooting Guide](#troubleshooting-guide)
8. [Next Steps](#next-steps)

## Introduction

DeepAgent is an AI-powered desktop application that combines natural language processing with local system operations. Built using Electron and Vue.js, it provides a user-friendly interface for executing commands, performing calculations, managing files, and accessing system information through conversational interactions. The application leverages large language models (LLMs) to understand user intent and execute appropriate actions on the local system.

The project follows a modern architecture pattern with clear separation between the Electron main process (handling AI agent logic and system operations) and the Vue.js frontend (providing the user interface).

## Installation Requirements

Before setting up DeepAgent, ensure your system meets the following requirements:

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 18.04+)
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: At least 500MB free space
- **Internet Connection**: Required for initial setup and LLM API access

### Software Dependencies
- **Node.js**: Version 16.x or higher (LTS recommended)
- **npm**: Version 8.x or higher (comes with Node.js)
- **Git**: For cloning the repository

### Platform-Specific Dependencies

#### Windows
- Visual Studio Build Tools (for native dependencies)
- Python 3.x (optional, for some native modules)

#### macOS
- Xcode Command Line Tools
- Homebrew (recommended for package management)

#### Linux
- Build essentials (gcc, g++, make)
- Python 3.x development headers
- GTK+ development libraries (for some UI components)

**Section sources**
- [package.json:1-50](file://package.json#L1-L50)

## Development Environment Setup

Follow these step-by-step instructions to set up your development environment:

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-repo/deepagent.git
cd deepagent
```

### Step 2: Install Dependencies

```bash
npm install
```

This command will install all required dependencies including Electron, Vue.js, TypeScript, and other necessary packages.

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory with your configuration:

```bash
# LLM API Configuration
LLM_API_KEY=your_api_key_here
LLM_MODEL=gpt-4
LLM_BASE_URL=https://api.openai.com/v1

# Application Settings
APP_NAME=DeepAgent
APP_VERSION=1.0.0
```

### Step 4: Start Development Server

```bash
npm run dev
```

This will start both the Vite development server and Electron application simultaneously.

### Step 5: Build for Production

```bash
npm run build
```

This creates optimized production builds in the `dist` and `dist-electron` directories.

**Section sources**
- [package.json:50-150](file://package.json#L50-L150)
- [vite.config.ts:1-100](file://vite.config.ts#L1-100)

## Project Structure Overview

DeepAgent follows a well-organized architecture that separates concerns between the frontend and backend processes:

```mermaid
graph TB
subgraph "Frontend (Vue.js)"
A[src/main.ts] --> B[src/App.vue]
C[HTML Templates] --> B
D[CSS Styles] --> B
end
subgraph "Electron Main Process"
E[electron/preload.ts] --> F[electron/agent/agent.ts]
F --> G[electron/agent/llm.ts]
F --> H[Tools Directory]
subgraph "AI Tools"
H --> I[calculator.ts]
H --> J[shell.ts]
H --> K[datetime.ts]
H --> L[index.ts]
end
end
subgraph "System Integration"
M[File System]
N[Shell Commands]
O[System APIs]
end
B -. IPC .-> E
E --> F
F --> M
F --> N
F --> O
```

**Diagram sources**
- [src/main.ts:1-50](file://src/main.ts#L1-L50)
- [src/App.vue:1-100](file://src/App.vue#L1-L100)
- [electron/preload.ts:1-100](file://electron/preload.ts#L1-L100)
- [electron/agent/agent.ts:1-100](file://electron/agent/agent.ts#L1-L100)

### Key Directories and Files

#### Frontend (src/)
- **main.ts**: Vue.js application entry point
- **App.vue**: Main application component
- **env.d.ts**: TypeScript environment definitions

#### Electron Backend (electron/)
- **preload.ts**: Secure bridge between main and renderer processes
- **agent/**: Core AI agent implementation
  - **agent.ts**: Main agent logic and orchestration
  - **llm.ts**: Large Language Model integration
  - **types.ts**: TypeScript type definitions
  - **tools/**: Specialized tool implementations

#### Configuration Files
- **package.json**: Project dependencies and scripts
- **tsconfig.json**: TypeScript configuration
- **vite.config.ts**: Build and development configuration

**Section sources**
- [src/main.ts:1-50](file://src/main.ts#L1-L50)
- [electron/agent/agent.ts:1-100](file://electron/agent/agent.ts#L1-L100)
- [electron/preload.ts:1-100](file://electron/preload.ts#L1-L100)

## Basic Usage Examples

DeepAgent supports various natural language commands for different operations:

### Calculator Operations
- "Calculate 25 times 4 plus 10"
- "What is the square root of 144?"
- "Convert 100 degrees Fahrenheit to Celsius"
- "Show me the result of 15 divided by 3"

### Shell Commands
- "List all files in the current directory"
- "Create a new folder called 'projects'"
- "Show me the contents of readme.txt"
- "Delete the temporary file temp.log"

### Date and Time Functions
- "What's the current date and time?"
- "How many days until Christmas?"
- "Show me last week's calendar"
- "Convert UTC time to my local timezone"

### File Operations
- "Search for PDF files in Documents"
- "Copy file.txt to Desktop"
- "Show me recently modified files"
- "Count the number of lines in script.py"

### System Information
- "Check my computer's memory usage"
- "Show me running processes"
- "Display disk space information"
- "Get network connection status"

**Section sources**
- [electron/agent/tools/calculator.ts:1-100](file://electron/agent/tools/calculator.ts#L1-L100)
- [electron/agent/tools/shell.ts:1-100](file://electron/agent/tools/shell.ts#L1-L100)
- [electron/agent/tools/datetime.ts:1-100](file://electron/agent/tools/datetime.ts#L1-L100)

## Architecture Explanation

DeepAgent implements a sophisticated architecture that separates concerns while maintaining secure communication between processes:

### Core Components

#### Agent System
The central agent orchestrates communication between the user interface and various tools. It processes natural language input, determines intent, and executes appropriate actions.

#### Tool Framework
Each tool specializes in specific functionality:
- **Calculator**: Mathematical computations and unit conversions
- **Shell**: File system operations and command execution
- **DateTime**: Date/time manipulation and formatting
- **Index**: Tool registry and discovery mechanism

#### Security Layer
The preload script provides a secure bridge between the renderer process and main process, ensuring proper permission handling and input validation.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "Vue.js Frontend"
participant Preload as "Preload Script"
participant Agent as "Main Agent"
participant Tool as "Tool Executor"
participant System as "System APIs"
User->>UI : Natural Language Input
UI->>Preload : Send Command via IPC
Preload->>Agent : Validate and Forward Request
Agent->>Agent : Parse Intent and Select Tool
Agent->>Tool : Execute Tool Function
Tool->>System : Call System API
System-->>Tool : Return Result
Tool-->>Agent : Process Response
Agent-->>Preload : Format Output
Preload-->>UI : Display Results
UI-->>User : Show Response
```

**Diagram sources**
- [electron/agent/agent.ts:1-200](file://electron/agent/agent.ts#L1-L200)
- [electron/preload.ts:1-150](file://electron/preload.ts#L1-L150)

### Data Flow Patterns

The application follows a unidirectional data flow pattern:
1. **Input Processing**: Natural language commands are parsed and validated
2. **Intent Recognition**: LLM analyzes user intent and selects appropriate tools
3. **Execution Pipeline**: Tools execute system operations securely
4. **Response Formatting**: Results are processed and formatted for display
5. **State Management**: Application state is updated and reflected in UI

**Section sources**
- [electron/agent/agent.ts:1-300](file://electron/agent/agent.ts#L1-L300)
- [electron/agent/types.ts:1-100](file://electron/agent/types.ts#L1-L100)

## Troubleshooting Guide

### Common Installation Issues

#### Node.js Version Compatibility
**Problem**: npm install fails with version errors
**Solution**: Ensure you're using Node.js 16.x or higher
```bash
node --version
npm --version
```

#### Native Module Compilation Errors
**Problem**: Errors during native module compilation
**Solution**: 
- **Windows**: Install Visual Studio Build Tools
- **macOS**: Run `xcode-select --install`
- **Linux**: Install build-essential and python3-dev

#### Permission Denied Errors
**Problem**: Cannot write to node_modules or dist directories
**Solution**: 
- Run terminal as administrator (Windows)
- Use sudo for installation (Linux/macOS)
- Check directory permissions

### Runtime Issues

#### Application Won't Start
**Problem**: Electron app crashes on launch
**Solution**:
1. Clear cache: `rm -rf node_modules/.cache`
2. Reinstall dependencies: `npm ci`
3. Check logs in console output

#### LLM API Connection Failed
**Problem**: Cannot connect to AI service
**Solution**:
1. Verify API key configuration
2. Check internet connectivity
3. Validate API endpoint URL
4. Review rate limiting settings

#### Tool Execution Errors
**Problem**: Specific tools fail to execute
**Solution**:
1. Check system permissions for file operations
2. Verify shell command availability
3. Validate input parameters
4. Review error logs in developer console

### Performance Optimization

#### Slow Response Times
- Enable caching for frequently used operations
- Optimize LLM model selection
- Implement request queuing for bulk operations

#### High Memory Usage
- Monitor memory consumption patterns
- Implement garbage collection triggers
- Optimize data structures and algorithms

**Section sources**
- [package.json:150-250](file://package.json#L150-L250)
- [electron/agent/agent.ts:200-400](file://electron/agent/agent.ts#L200-L400)

## Next Steps

Now that you have DeepAgent running successfully, consider exploring these advanced features:

### Custom Tool Development
Learn how to extend the application by creating custom tools for specific use cases.

### Configuration Management
Explore advanced configuration options for different environments and deployment scenarios.

### Security Best Practices
Understand security implications and implement additional safeguards for production deployments.

### Contributing to the Project
Fork the repository, create feature branches, and contribute improvements to the community.

For more detailed information about specific components, refer to the inline code comments and documentation within each source file.