# Built-in Tools Reference

<cite>
**Referenced Files in This Document**
- [calculator.ts](file://electron/agent/tools/calculator.ts)
- [shell.ts](file://electron/agent/tools/shell.ts)
- [datetime.ts](file://electron/agent/tools/datetime.ts)
- [index.ts](file://electron/agent/tools/index.ts)
- [agent.ts](file://electron/agent/agent.ts)
- [types.ts](file://electron/agent/types.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction

This document provides comprehensive reference documentation for all built-in DeepAgent tools. The DeepAgent system includes three primary tools designed to enhance agent capabilities: Calculator for mathematical computations, Shell for command execution and file system operations, and DateTime for date/time manipulation and formatting. Each tool is implemented as a TypeScript module within the Electron-based architecture, providing robust functionality while maintaining security and performance standards.

## Project Structure

The DeepAgent tools are organized within the Electron application structure, following a modular architecture pattern. All tools are located in the `electron/agent/tools/` directory and are registered through an index module for centralized access.

```mermaid
graph TB
subgraph "DeepAgent Architecture"
Agent[Agent Core]
Tools[Tools Registry]
subgraph "Built-in Tools"
Calc[Calculator Tool]
Shell[Shell Tool]
DateTime[DateTime Tool]
end
subgraph "Supporting Modules"
Types[Type Definitions]
LLM[LLM Integration]
end
end
Agent --> Tools
Tools --> Calc
Tools --> Shell
Tools --> DateTime
Tools --> Types
Agent --> LLM
```

**Diagram sources**
- [agent.ts:1-50](file://electron/agent/agent.ts#L1-L50)
- [index.ts:1-30](file://electron/agent/tools/index.ts#L1-L30)

**Section sources**
- [index.ts:1-30](file://electron/agent/tools/index.ts#L1-L30)
- [agent.ts:1-50](file://electron/agent/agent.ts#L1-L50)

## Core Components

The DeepAgent tools system consists of three main components, each serving specific functional domains:

### Calculator Tool
Provides mathematical computation capabilities including expression parsing, unit conversions, and statistical functions.

### Shell Tool  
Enables secure command execution, file system operations, and process management within controlled environments.

### DateTime Tool
Offers comprehensive date/time manipulation, timezone handling, formatting options, and calendar operations.

**Section sources**
- [calculator.ts:1-50](file://electron/agent/tools/calculator.ts#L1-L50)
- [shell.ts:1-50](file://electron/agent/tools/shell.ts#L1-L50)
- [datetime.ts:1-50](file://electron/agent/tools/datetime.ts#L1-L50)

## Architecture Overview

The tools follow a consistent interface pattern and are managed through a central registry system. Each tool implements standardized input/output formats and error handling mechanisms.

```mermaid
sequenceDiagram
participant Client as "Client Application"
participant Agent as "Agent Core"
participant Registry as "Tool Registry"
participant Tool as "Specific Tool"
Client->>Agent : Request with tool name and parameters
Agent->>Registry : Resolve tool by name
Registry-->>Agent : Tool instance
Agent->>Tool : Execute with validated parameters
Tool-->>Agent : Result or error
Agent-->>Client : Formatted response
Note over Tool : Each tool implements<br/>standardized interface
```

**Diagram sources**
- [agent.ts:20-80](file://electron/agent/agent.ts#L20-L80)
- [index.ts:10-40](file://electron/agent/tools/index.ts#L10-L40)

## Detailed Component Analysis

### Calculator Tool

The Calculator tool provides comprehensive mathematical computation capabilities with support for complex expressions, unit conversions, and statistical analysis.

#### Mathematical Expression Parsing

The calculator supports advanced mathematical expression parsing with operator precedence, parentheses grouping, and function calls. It handles floating-point arithmetic, integer operations, and mixed-type calculations.

**Supported Operations:**
- Basic arithmetic: addition, subtraction, multiplication, division
- Exponentiation and root operations
- Trigonometric functions (sin, cos, tan, etc.)
- Logarithmic functions (log, ln, log10)
- Statistical functions (mean, median, standard deviation)
- Unit conversion functions

#### Parameter Specifications

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| expression | string | Mathematical expression to evaluate | Yes | - |
| precision | number | Decimal places for rounding | No | 6 |
| units | object | Unit conversion specifications | No | null |
| variables | object | Variable definitions for reuse | No | {} |

#### Return Value Format

The calculator returns structured results containing:
- Computed value (number)
- Calculation steps (array of intermediate results)
- Error messages (if applicable)
- Execution metadata (time, precision used)

#### Error Scenarios

Common error conditions include:
- Invalid mathematical syntax
- Division by zero
- Domain errors (e.g., square root of negative numbers)
- Overflow/underflow conditions
- Unsupported operations

#### Usage Examples

Basic calculation:
```javascript
// Evaluate simple expression
const result = await calculator.evaluate("2 + 3 * 4");
```

Unit conversion:
```javascript
// Convert temperature from Celsius to Fahrenheit
const converted = await calculator.convert(25, "celsius", "fahrenheit");
```

Statistical analysis:
```javascript
// Calculate mean of dataset
const stats = await calculator.statistics([1, 2, 3, 4, 5], "mean");
```

**Section sources**
- [calculator.ts:1-150](file://electron/agent/tools/calculator.ts#L1-L150)

### Shell Tool

The Shell tool enables secure command execution and file system operations within a sandboxed environment, providing powerful automation capabilities while maintaining system security.

#### Command Execution Capabilities

The shell supports execution of system commands with parameter validation, output capture, and error handling. It maintains process isolation and resource limits to prevent system abuse.

**Supported Operations:**
- System command execution
- File system operations (read, write, delete, list)
- Process management (start, stop, monitor)
- Environment variable access
- Input/output redirection
- Background task execution

#### Security Restrictions

Critical security measures include:
- Command whitelist/blacklist filtering
- File system path validation and sanitization
- Resource usage limits (CPU, memory, time)
- Network access restrictions
- User permission enforcement
- Audit logging of all operations

#### Safe Usage Patterns

Recommended practices for secure shell usage:
- Always validate user inputs before passing to shell commands
- Use parameterized commands instead of string concatenation
- Implement timeout mechanisms for long-running processes
- Monitor resource consumption and enforce limits
- Log all operations for audit purposes
- Use least privilege principle for process execution

#### Parameter Specifications

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| command | string | Shell command to execute | Yes | - |
| args | array | Command arguments | No | [] |
| timeout | number | Execution timeout in milliseconds | No | 30000 |
| cwd | string | Working directory for execution | No | current |
| env | object | Environment variables | No | inherited |

#### Return Value Format

Shell operations return structured responses:
- Exit code (number)
- Standard output (string)
- Standard error (string)
- Execution duration (number)
- Process ID (for background tasks)

#### Error Handling

Common error scenarios:
- Command not found
- Permission denied
- Timeout exceeded
- Resource limits reached
- Invalid file paths
- Process termination

#### Integration Examples

File operations:
```javascript
// List directory contents
const files = await shell.execute("ls", ["-la", "/path/to/dir"]);
```

Process management:
```javascript
// Start background process
const process = await shell.execute("python", ["script.py"], { background: true });
```

Safe command execution:
```javascript
// Validate and execute safe command
const result = await shell.safeExecute("echo", ["Hello World"]);
```

**Section sources**
- [shell.ts:1-200](file://electron/agent/tools/shell.ts#L1-L200)

### DateTime Tool

The DateTime tool provides comprehensive date and time manipulation capabilities with timezone support, formatting options, and calendar operations.

#### Date/Time Manipulation

The tool supports extensive date and time operations including arithmetic, comparison, and transformation functions. It handles various date formats and provides accurate calculations across different calendar systems.

**Supported Operations:**
- Date arithmetic (add/subtract days, months, years)
- Date comparison and difference calculations
- Date format conversion and parsing
- Time zone conversions
- Business day calculations
- Holiday and calendar event handling

#### Timezone Handling

Comprehensive timezone support includes:
- Automatic timezone detection
- Manual timezone specification
- Daylight saving time adjustments
- UTC/GMT conversions
- Custom timezone definitions

#### Formatting Options

Flexible formatting capabilities:
- ISO 8601 standard formats
- Locale-specific formats
- Custom format strings
- Relative time formatting
- Human-readable timestamps

#### Calendar Operations

Advanced calendar features:
- Week/month/year navigation
- Business day calculations
- Holiday recognition
- Fiscal year operations
- Custom calendar definitions

#### Parameter Specifications

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| date | string/date | Input date/time value | Yes | - |
| operation | string | Operation to perform | Yes | - |
| params | object | Operation-specific parameters | No | {} |
| timezone | string | Target timezone | No | local |
| format | string | Output format | No | ISO 8601 |

#### Return Value Format

DateTime operations return structured results:
- Formatted date/time string
- Unix timestamp (milliseconds)
- ISO 8601 representation
- Component breakdown (year, month, day, etc.)
- Timezone information
- Validation status

#### Error Scenarios

Common error conditions:
- Invalid date formats
- Out-of-range values
- Unsupported timezone identifiers
- Locale-specific parsing failures
- Calendar system limitations

#### Usage Examples

Date manipulation:
```javascript
// Add 7 days to current date
const future = await datetime.addDays(new Date(), 7);
```

Timezone conversion:
```javascript
// Convert to UTC
const utc = await datetime.toUTC("2024-01-01T12:00:00", "America/New_York");
```

Formatting:
```javascript
// Format with custom pattern
const formatted = await datetime.format(new Date(), "YYYY-MM-DD HH:mm:ss");
```

Business logic:
```javascript
// Calculate business days between dates
const businessDays = await datetime.businessDays("2024-01-01", "2024-01-31");
```

**Section sources**
- [datetime.ts:1-180](file://electron/agent/tools/datetime.ts#L1-L180)

## Dependency Analysis

The tools system follows a clean dependency hierarchy with minimal coupling between components. Each tool operates independently while sharing common interfaces and utilities.

```mermaid
graph TD
subgraph "Core Dependencies"
Types[Type Definitions]
Utils[Common Utilities]
Logger[Logging System]
end
subgraph "Tool Dependencies"
Calc[Calculator]
Shell[Shell]
DateTime[DateTime]
end
subgraph "External Libraries"
MathLib[Math Library]
FS[File System]
ChildProc[Child Process]
TZ[Timezone Library]
end
Calc --> Types
Shell --> Types
DateTime --> Types
Calc --> MathLib
Shell --> FS
Shell --> ChildProc
DateTime --> TZ
Calc --> Logger
Shell --> Logger
DateTime --> Logger
```

**Diagram sources**
- [types.ts:1-100](file://electron/agent/types.ts#L1-L100)
- [index.ts:1-50](file://electron/agent/tools/index.ts#L1-L50)

**Section sources**
- [types.ts:1-100](file://electron/agent/types.ts#L1-L100)
- [index.ts:1-50](file://electron/agent/tools/index.ts#L1-L50)

## Performance Considerations

### Calculator Tool
- Expression parsing uses optimized algorithms for large expressions
- Caching mechanisms for frequently used calculations
- Memory-efficient number handling for large datasets
- Parallel processing support for batch operations

### Shell Tool
- Process pooling for efficient command execution
- Resource monitoring and automatic cleanup
- Asynchronous operation handling to prevent blocking
- Stream processing for large output data

### DateTime Tool
- Efficient timezone conversion algorithms
- Lazy loading of timezone data
- Optimized date arithmetic operations
- Memory-efficient formatting operations

## Troubleshooting Guide

### Common Issues and Solutions

**Calculator Errors:**
- Syntax errors: Verify mathematical expression format
- Precision issues: Adjust precision parameter for floating-point accuracy
- Unit conversion failures: Check unit compatibility and availability

**Shell Tool Problems:**
- Permission denied: Verify user privileges and file permissions
- Command timeouts: Increase timeout values for long-running processes
- Path resolution issues: Use absolute paths and verify working directories

**DateTime Tool Issues:**
- Timezone errors: Validate timezone identifiers against IANA database
- Format parsing failures: Ensure format strings match expected patterns
- Calendar inconsistencies: Check locale-specific calendar settings

### Debugging Techniques

Enable detailed logging for troubleshooting:
- Set debug mode in tool configuration
- Monitor execution logs for error details
- Use validation functions to test inputs
- Implement retry mechanisms for transient failures

**Section sources**
- [calculator.ts:100-150](file://electron/agent/tools/calculator.ts#L100-L150)
- [shell.ts:150-200](file://electron/agent/tools/shell.ts#L150-L200)
- [datetime.ts:150-180](file://electron/agent/tools/datetime.ts#L150-L180)

## Conclusion

The DeepAgent built-in tools provide a comprehensive set of capabilities for mathematical computations, system operations, and date/time manipulations. Each tool is designed with security, performance, and usability in mind, following consistent interfaces and error handling patterns. The modular architecture allows for easy extension and maintenance while ensuring reliable operation in production environments.

These tools form the foundation of DeepAgent's automation capabilities, enabling sophisticated workflows through well-defined APIs and robust error handling. The documented usage patterns and best practices ensure safe and effective integration into various applications and workflows.