# Debugging and Troubleshooting

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [electron/preload.ts](file://electron/preload.ts)
- [src/main.ts](file://src/main.ts)
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)
- [electron/agent/llm.ts](file://electron/agent/llm.ts)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Development Environment Setup](#development-environment-setup)
3. [Electron DevTools Configuration](#electron-devtools-configuration)
4. [Logging Strategies](#logging-strategies)
5. [IPC Communication Debugging](#ipc-communication-debugging)
6. [Tool Execution Debugging](#tool-execution-debugging)
7. [LLM Integration Debugging](#llm-integration-debugging)
8. [Memory Leak Detection](#memory-leak-detection)
9. [Common Issues and Solutions](#common-issues-and-solutions)
10. [Diagnostic Commands and Tools](#diagnostic-commands-and-tools)
11. [Systematic Problem-Solving Approach](#systematic-problem-solving-approach)
12. [Performance Profiling](#performance-profiling)
13. [Conclusion](#conclusion)

## Introduction

This document provides comprehensive debugging and troubleshooting guidance for DeepAgent development. It covers Electron DevTools usage, logging strategies, IPC communication debugging, tool execution troubleshooting, LLM integration issues, memory leak detection, and systematic problem-solving approaches for complex development scenarios.

## Development Environment Setup

### Prerequisites
- Node.js 18+ installed
- TypeScript compiler configured
- Electron runtime environment
- Chrome DevTools for renderer process debugging

### Development Mode Configuration
The development environment is configured through Vite with Electron integration. Key configuration points include:

- Hot Module Replacement (HMR) for rapid iteration
- Source map generation for debugging
- Environment variable management
- Build optimization settings

**Section sources**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)

## Electron DevTools Configuration

### Main Process Debugging

#### Enabling DevTools in Development
Configure Electron to automatically open DevTools during development:

```typescript
// In main process initialization
if (process.env.NODE_ENV === 'development') {
  mainWindow.webContents.openDevTools();
}
```

#### Remote Debugging Setup
Enable remote debugging for external tools:

```bash
# Start Electron with remote debugging enabled
electron --remote-debugging-port=9222 .
```

#### BrowserWindow DevTools Configuration
Configure DevTools behavior for specific windows:

```typescript
const mainWindow = new BrowserWindow({
  webPreferences: {
    devTools: true,
    nodeIntegration: false,
    contextIsolation: true,
    enableRemoteModule: false
  }
});
```

### Renderer Process Debugging

#### Vue DevTools Integration
Install and configure Vue DevTools for component inspection:

```bash
npm install -D @vue/devtools
```

#### Console Logging in Renderer
Use structured console methods for better debugging:

```typescript
// Development-only logging
if (import.meta.env.DEV) {
  console.log('Debug info:', data);
}
```

### Cross-Process Debugging

#### IPC Event Monitoring
Monitor IPC events using DevTools:

```javascript
// In DevTools console
window.electron.ipcRenderer.on('debug-event', (event, data) => {
  console.log('IPC Event:', event, data);
});
```

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)
- [src/main.ts](file://src/main.ts)

## Logging Strategies

### Structured Logging Implementation

#### Log Level Configuration
Implement hierarchical log levels:

```typescript
enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
  TRACE = 4
}

interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  stack?: string;
}
```

#### Centralized Logger Service
Create a centralized logging service:

```typescript
class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;
  private logBuffer: LogEntry[] = [];

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  error(message: string, context?: Record<string, any>, error?: Error): void {
    const logEntry: LogEntry = {
      timestamp: new Date(),
      level: LogLevel.ERROR,
      message,
      context,
      stack: error?.stack
    };
    this.log(LogLevel.ERROR, message, context);
  }
}
```

#### Environment-Based Logging
Configure logging based on environment:

```typescript
const logger = Logger.getInstance();

if (process.env.NODE_ENV === 'development') {
  logger.setLevel(LogLevel.DEBUG);
  logger.enableConsoleOutput(true);
  logger.enableFileOutput(true);
} else {
  logger.setLevel(LogLevel.WARN);
  logger.enableConsoleOutput(false);
  logger.enableFileOutput(true);
}
```

### Diagnostic Output Formatting

#### JSON Log Format
Standardize log output format:

```typescript
function formatLogEntry(entry: LogEntry): string {
  return JSON.stringify({
    time: entry.timestamp.toISOString(),
    level: LogLevel[entry.level],
    message: entry.message,
    context: entry.context,
    stack: entry.stack
  });
}
```

#### Contextual Information
Include relevant context in logs:

```typescript
logger.debug('Processing request', {
  userId: user.id,
  requestId: generateRequestId(),
  endpoint: '/api/data',
  payloadSize: JSON.stringify(payload).length
});
```

**Section sources**
- [electron/agent/agent.ts](file://electron/agent/agent.ts)

## IPC Communication Debugging

### IPC Event Flow Analysis

#### Event Listener Registration
Monitor IPC event registration and firing:

```typescript
// Main process
ipcMain.handle('get-data', async (event, params) => {
  try {
    const result = await processData(params);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Renderer process
try {
  const response = await window.electron.ipcRenderer.invoke('get-data', params);
  if (response.success) {
    // Handle successful response
  } else {
    // Handle error response
  }
} catch (error) {
  // Handle network or serialization errors
}
```

#### Common IPC Issues

##### Serialization Errors
Handle circular references and unsupported types:

```typescript
function safeSerialize(obj: any): any {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (error) {
    console.error('Serialization failed:', error);
    return { _error: 'Object contains non-serializable data' };
  }
}
```

##### Permission Denied Errors
Configure proper permissions for preload scripts:

```typescript
// preload.ts
contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    invoke: (channel: string, ...args: any[]) => {
      return ipcRenderer.invoke(channel, ...args);
    },
    on: (channel: string, listener: (...args: any[]) => void) => {
      ipcRenderer.on(channel, listener);
    }
  }
});
```

#### IPC Performance Monitoring
Track IPC call performance:

```typescript
class IPCMonitor {
  private calls: Map<string, number[]> = new Map();

  trackCall(channel: string, duration: number): void {
    if (!this.calls.has(channel)) {
      this.calls.set(channel, []);
    }
    this.calls.get(channel)?.push(duration);
    
    if (duration > 1000) { // More than 1 second
      console.warn(`Slow IPC call: ${channel} took ${duration}ms`);
    }
  }
}
```

**Section sources**
- [electron/preload.ts](file://electron/preload.ts)

## Tool Execution Debugging

### Shell Command Execution

#### Command Validation and Sanitization
Implement secure command execution:

```typescript
class ShellExecutor {
  private allowedCommands: Set<string> = new Set([
    'ls', 'cat', 'grep', 'find', 'echo', 'date'
  ]);

  executeCommand(command: string, args: string[]): Promise<string> {
    const sanitizedCommand = this.sanitizeCommand(command);
    
    if (!this.allowedCommands.has(sanitizedCommand)) {
      throw new Error(`Command '${sanitizedCommand}' is not allowed`);
    }

    return exec(`${sanitizedCommand} ${args.join(' ')}`, {
      timeout: 30000,
      maxBuffer: 1024 * 1024
    });
  }

  private sanitizeCommand(command: string): string {
    return command.replace(/[;&|`$(){}]/g, '');
  }
}
```

#### Command Execution Monitoring
Track command execution metrics:

```typescript
interface CommandMetrics {
  command: string;
  startTime: number;
  endTime: number;
  exitCode: number;
  stdoutLength: number;
  stderrLength: number;
  error?: string;
}
```

#### Error Handling and Recovery
Implement robust error handling:

```typescript
async function executeWithRetry(
  command: string, 
  args: string[], 
  retries: number = 3
): Promise<string> {
  let lastError: Error | null = null;

  for (let i = 0; i < retries; i++) {
    try {
      return await shellExecutor.executeCommand(command, args);
    } catch (error) {
      lastError = error as Error;
      await sleep(1000 * Math.pow(2, i)); // Exponential backoff
    }
  }

  throw lastError!;
}
```

**Section sources**
- [electron/agent/tools/shell.ts](file://electron/agent/tools/shell.ts)

## LLM Integration Debugging

### API Call Monitoring

#### Request/Response Logging
Track LLM API interactions:

```typescript
class LLMClient {
  private requestHistory: Array<{
    timestamp: Date;
    model: string;
    prompt: string;
    response?: string;
    error?: string;
    latency: number;
  }> = [];

  async sendMessage(model: string, prompt: string): Promise<string> {
    const startTime = Date.now();
    
    try {
      const response = await this.apiCall(model, prompt);
      const latency = Date.now() - startTime;
      
      this.requestHistory.push({
        timestamp: new Date(),
        model,
        prompt,
        response,
        latency
      });

      return response;
    } catch (error) {
      const latency = Date.now() - startTime;
      this.requestHistory.push({
        timestamp: new Date(),
        model,
        prompt,
        error: error.message,
        latency
      });
      throw error;
    }
  }
}
```

#### Rate Limiting and Retry Logic
Implement intelligent retry mechanisms:

```typescript
class RateLimitedClient {
  private rateLimitQueue: Queue = new Queue();
  private retryConfig: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 30000,
    exponentialBase: 2
  };

  async makeRequest(request: Request): Promise<Response> {
    return this.rateLimitQueue.add(async () => {
      let lastError: Error | null = null;

      for (let attempt = 1; attempt <= this.retryConfig.maxRetries; attempt++) {
        try {
          return await this.executeRequest(request);
        } catch (error) {
          lastError = error as Error;
          
          if (this.isRetryable(error)) {
            const delay = this.calculateDelay(attempt);
            await sleep(delay);
          } else {
            throw error;
          }
        }
      }

      throw lastError!;
    });
  }
}
```

#### Token Usage Tracking
Monitor token consumption:

```typescript
interface TokenUsage {
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: number;
  timestamp: Date;
}
```

**Section sources**
- [electron/agent/llm.ts](file://electron/agent/llm.ts)

## Memory Leak Detection

### Heap Snapshot Analysis

#### Regular Heap Snapshots
Capture heap snapshots during development:

```typescript
class MemoryMonitor {
  private snapshotInterval: NodeJS.Timer | null = null;
  private snapshots: HeapSnapshot[] = [];

  startMonitoring(intervalMs: number = 60000): void {
    this.snapshotInterval = setInterval(() => {
      const snapshot = process.memoryUsage();
      this.snapshots.push({
        timestamp: new Date(),
        rss: snapshot.rss,
        heapTotal: snapshot.heapTotal,
        heapUsed: snapshot.heapUsed,
        external: snapshot.external
      });

      if (snapshot.heapUsed > 500 * 1024 * 1024) { // 500MB threshold
        console.warn('High memory usage detected:', snapshot);
      }
    }, intervalMs);
  }
}
```

#### Object Reference Tracking
Identify potential memory leaks:

```typescript
class ReferenceTracker {
  private trackedObjects: Map<string, WeakRef<any>> = new Map();
  private objectCounts: Map<string, number> = new Map();

  trackObject(id: string, obj: any): void {
    this.trackedObjects.set(id, new WeakRef(obj));
    this.objectCounts.set(id, (this.objectCounts.get(id) || 0) + 1);
  }

  checkLeaks(): void {
    for (const [id, ref] of this.trackedObjects) {
      if (ref.deref() === undefined) {
        this.objectCounts.set(id, (this.objectCounts.get(id) || 0) - 1);
      }
    }

    const leakedObjects = Array.from(this.objectCounts.entries())
      .filter(([_, count]) => count > 100);

    if (leakedObjects.length > 0) {
      console.warn('Potential memory leaks:', leakedObjects);
    }
  }
}
```

### Garbage Collection Diagnostics

#### Manual GC Triggering
Force garbage collection for testing:

```typescript
function triggerGC(): void {
  if (global.gc) {
    global.gc();
    console.log('Garbage collection triggered');
  } else {
    console.warn('Global GC not available. Run with --expose-gc flag');
  }
}
```

#### Memory Pressure Monitoring
Monitor system memory pressure:

```typescript
class MemoryPressureMonitor {
  private pressureThresholds = {
    low: 0.7,
    medium: 0.85,
    high: 0.95
  };

  monitor(): void {
    const memUsage = process.memoryUsage();
    const usedRatio = memUsage.heapUsed / memUsage.heapTotal;

    if (usedRatio > this.pressureThresholds.high) {
      this.handleCriticalPressure(memUsage);
    } else if (usedRatio > this.pressureThresholds.medium) {
      this.handleWarningPressure(memUsage);
    }
  }
}
```

## Common Issues and Solutions

### Permission Issues

#### File System Permissions
Handle permission errors gracefully:

```typescript
async function readFileSecurely(filePath: string): Promise<string> {
  try {
    await fs.access(filePath, fs.constants.R_OK);
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EACCES') {
      throw new Error(`Permission denied: ${filePath}`);
    }
    throw error;
  }
}
```

#### Network Permissions
Configure network access policies:

```typescript
const securityPolicy = {
  allowNetworkAccess: ['https://api.example.com'],
  allowLocalhost: false,
  allowFileAccess: ['/app/data']
};
```

### Shell Command Failures

#### Command Validation
Implement comprehensive command validation:

```typescript
class CommandValidator {
  private dangerousPatterns = /[;&|`$(){}[\]]/g;
  private allowedPaths = ['/tmp', '/var/log'];

  validateCommand(command: string, args: string[]): ValidationResult {
    const violations: string[] = [];

    if (this.dangerousPatterns.test(command)) {
      violations.push('Command contains dangerous characters');
    }

    for (const arg of args) {
      if (arg.includes('../')) {
        violations.push('Path traversal detected');
      }
    }

    return {
      isValid: violations.length === 0,
      violations
    };
  }
}
```

#### Timeout Management
Implement command timeouts:

```typescript
async function executeWithTimeout(
  command: string, 
  timeoutMs: number = 30000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`Command timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    exec(command, (error, stdout, stderr) => {
      clearTimeout(timeout);
      if (error) {
        reject(error);
      } else {
        resolve(stdout);
      }
    });
  });
}
```

### LLM Integration Errors

#### API Authentication Issues
Handle authentication failures:

```typescript
class AuthManager {
  private tokenExpiry: number = 0;
  private refreshTokenPromise: Promise<string> | null = null;

  async getAccessToken(): Promise<string> {
    if (Date.now() < this.tokenExpiry) {
      return this.currentToken;
    }

    if (!this.refreshTokenPromise) {
      this.refreshTokenPromise = this.refreshToken().finally(() => {
        this.refreshTokenPromise = null;
      });
    }

    return this.refreshTokenPromise;
  }
}
```

#### Response Parsing Errors
Implement robust response parsing:

```typescript
function parseLLMResponse(response: any): ParsedResponse {
  try {
    const parsed = typeof response === 'string' 
      ? JSON.parse(response) 
      : response;

    if (!parsed.choices || !Array.isArray(parsed.choices)) {
      throw new Error('Invalid response structure');
    }

    return {
      text: parsed.choices[0]?.message?.content || '',
      tokens: parsed.usage?.total_tokens || 0,
      model: parsed.model || 'unknown'
    };
  } catch (error) {
    throw new Error(`Failed to parse LLM response: ${error.message}`);
  }
}
```

## Diagnostic Commands and Tools

### Development Commands

#### Application Launch with Debugging
```bash
# Start with DevTools
npm run dev

# Start with remote debugging
npm run dev:debug

# Start with memory profiling
npm run dev:profile
```

#### Log Analysis Commands
```bash
# View recent logs
tail -f logs/app.log

# Filter error logs
grep -i "error" logs/app.log

# Search for specific patterns
grep -r "permission denied" logs/
```

### System Diagnostics

#### Process Information
```bash
# Check running processes
ps aux | grep electron

# Monitor memory usage
watch -n 1 "ps -o pid,rss,vsz,cmd -C electron"

# Check file descriptors
lsof -p $(pgrep electron) | wc -l
```

#### Network Diagnostics
```bash
# Monitor network connections
netstat -tulnp | grep electron

# Check DNS resolution
nslookup api.example.com

# Test API connectivity
curl -v https://api.example.com/health
```

## Systematic Problem-Solving Approach

### Issue Classification Framework

#### Severity Levels
- **Critical**: Application crash, data loss, security vulnerability
- **High**: Major functionality broken, significant performance impact
- **Medium**: Minor functionality issues, workarounds available
- **Low**: Cosmetic issues, minor inconveniences

#### Impact Assessment Matrix
| Factor | Low Impact | Medium Impact | High Impact |
|--------|------------|---------------|-------------|
| Users Affected | Individual | Small group | All users |
| Data Loss | None | Partial | Complete |
| Recovery Time | Minutes | Hours | Days |
| Workaround Available | Yes | Limited | No |

### Debugging Workflow

#### Step-by-Step Investigation
1. **Reproduce the Issue**: Create consistent reproduction steps
2. **Gather Information**: Collect logs, error messages, system state
3. **Isolate Variables**: Identify which components are involved
4. **Analyze Root Cause**: Use debugging tools to find the source
5. **Implement Fix**: Apply targeted solution
6. **Verify Resolution**: Test fix thoroughly
7. **Document Findings**: Record solution for future reference

#### Common Debugging Patterns

##### Binary Search Approach
```typescript
// Narrow down issue by commenting out sections
async function debugIssue() {
  // Comment out section A
  // await sectionA();
  
  // Comment out section B  
  // await sectionB();
  
  // Comment out section C
  // await sectionC();
  
  // Test incrementally to isolate the problem
}
```

##### State Inspection Pattern
```typescript
class StateInspector {
  private currentState: AppState;
  private stateHistory: AppState[] = [];

  inspectState(): void {
    this.stateHistory.push({...this.currentState});
    
    if (this.stateHistory.length > 10) {
      this.stateHistory.shift();
    }
    
    console.log('Current state:', this.currentState);
    console.log('State changes:', this.analyzeStateChanges());
  }
}
```

## Performance Profiling

### CPU Profiling

#### Node.js Profiling
```bash
# Generate CPU profile
node --prof app.js

# Analyze profile
node --prof-process isolate-*.log > processed.txt

# Visualize with SpeedScope
speedscope processed.txt
```

#### Electron-Specific Profiling
```javascript
// Enable performance monitoring
const { performance } = require('perf_hooks');

function measurePerformance(name, fn) {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  
  console.log(`${name}: ${(end - start).toFixed(2)}ms`);
  return result;
}
```

### Memory Profiling

#### Heap Dump Analysis
```bash
# Generate heap dump
node --heapsnapshot-signal=SIGUSR2 app.js

# Send signal to generate dump
kill -SIGUSR2 <pid>

# Analyze with Chrome DevTools
chrome --inspect app.js
```

#### Allocation Timeline
```javascript
// Track memory allocations
const { registerInstrumentations } = require('@opentelemetry/api');

registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation(),
    new FsInstrumentation()
  ]
});
```

## Conclusion

Effective debugging and troubleshooting in DeepAgent development requires a systematic approach combining proper tooling, logging strategies, and diagnostic techniques. By implementing structured logging, utilizing Electron DevTools effectively, and following systematic problem-solving methodologies, developers can quickly identify and resolve issues while maintaining application stability and performance.

Key takeaways:
- Implement comprehensive logging with appropriate log levels
- Use Electron DevTools for both main and renderer process debugging
- Monitor IPC communication for performance and reliability
- Validate and sanitize all external inputs
- Implement proper error handling and recovery mechanisms
- Use profiling tools to identify performance bottlenecks
- Follow systematic debugging workflows for complex issues