# Contributing Guidelines

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tsconfig.json](file://tsconfig.json)
- [vite.config.ts](file://vite.config.ts)
- [src/main.ts](file://src/main.ts)
- [src/App.vue](file://src/App.vue)
- [electron/agent/agent.ts](file://electron/agent/agent.ts)
- [electron/preload.ts](file://electron/preload.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Development Environment Setup](#development-environment-setup)
3. [Project Structure Overview](#project-structure-overview)
4. [Code Standards and Conventions](#code-standards-and-conventions)
5. [Testing Requirements](#testing-requirements)
6. [Pull Request Process](#pull-request-process)
7. [Issue Reporting and Feature Requests](#issue-reporting-and-feature-requests)
8. [Documentation Standards](#documentation-standards)
9. [Community Participation](#community-participation)
10. [Troubleshooting Common Issues](#troubleshooting-common-issues)

## Introduction

Thank you for your interest in contributing to DeepAgent! This document provides comprehensive guidelines for contributors to help maintain code quality, consistency, and collaboration standards across the project. DeepAgent is a modern desktop application built with Vue.js, TypeScript, and Electron, designed to provide intelligent agent capabilities through a user-friendly interface.

The project follows industry best practices for development workflows, code organization, and testing strategies. By following these guidelines, you'll help ensure that contributions are high-quality, well-tested, and aligned with the project's architectural patterns.

## Development Environment Setup

### Prerequisites

Before starting development, ensure you have the following tools installed:

- **Node.js**: Version 18 or higher (LTS recommended)
- **npm**: Version 9 or higher (comes with Node.js)
- **Git**: Latest stable version
- **IDE/Editor**: VS Code recommended with TypeScript and Vue extensions

### Initial Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/deep-agent.git
   cd deep-agent
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

### Development Scripts

The project includes several npm scripts to streamline development:

- `npm run dev`: Start development server with hot reload
- `npm run build`: Build the application for production
- `npm run preview`: Preview production build locally
- `npm run lint`: Run ESLint to check code quality
- `npm run type-check`: Perform TypeScript type checking
- `npm run test`: Run unit tests
- `npm run electron:dev`: Start Electron app in development mode

**Section sources**
- [package.json:1-50](file://package.json#L1-L50)

## Project Structure Overview

DeepAgent follows a modular architecture separating frontend (Vue.js), backend (Electron), and shared logic:

```mermaid
graph TB
subgraph "Frontend (Vue.js)"
src_main["src/main.ts"]
src_app["src/App.vue"]
src_env["src/env.d.ts"]
end
subgraph "Electron Backend"
electron_preload["electron/preload.ts"]
electron_agent["electron/agent/"]
electron_tools["electron/agent/tools/"]
end
subgraph "Configuration"
config_tsconfig["tsconfig.json"]
config_vite["vite.config.ts"]
config_package["package.json"]
end
src_main --> src_app
electron_preload --> electron_agent
electron_agent --> electron_tools
config_tsconfig --> src_main
config_vite --> src_main
config_package --> src_main
```

**Diagram sources**
- [src/main.ts:1-50](file://src/main.ts#L1-L50)
- [src/App.vue:1-100](file://src/App.vue#L1-L100)
- [electron/preload.ts:1-50](file://electron/preload.ts#L1-L50)
- [electron/agent/agent.ts:1-100](file://electron/agent/agent.ts#L1-L100)

### Directory Organization

- **`src/`**: Frontend Vue.js application source code
- **`electron/`**: Electron main process and preload scripts
- **`electron/agent/`**: Core agent functionality and tools
- **`dist/`**: Built application output
- **`dist-electron/`**: Electron-specific build artifacts

**Section sources**
- [src/main.ts:1-30](file://src/main.ts#L1-L30)
- [electron/preload.ts:1-25](file://electron/preload.ts#L1-L25)

## Code Standards and Conventions

### TypeScript Conventions

DeepAgent uses strict TypeScript configuration to ensure type safety and code quality:

#### Type Definitions
- Use explicit type annotations for function parameters and return values
- Define interfaces for complex objects and API responses
- Utilize TypeScript utility types (`Partial`, `Required`, `Pick`, etc.)
- Avoid using `any` type; use `unknown` when necessary

#### File Organization
- One component per file for Vue components
- Separate TypeScript files for utilities and helpers
- Group related types in dedicated `.d.ts` files
- Use barrel exports (`index.ts`) for cleaner imports

#### Naming Conventions
- **Files**: PascalCase for components, camelCase for utilities
- **Classes**: PascalCase with descriptive names
- **Functions**: camelCase with action-oriented names
- **Constants**: UPPER_SNAKE_CASE for global constants
- **Interfaces**: PascalCase with descriptive nouns

**Section sources**
- [tsconfig.json:1-50](file://tsconfig.json#L1-L50)
- [src/env.d.ts:1-30](file://src/env.d.ts#L1-L30)

### Vue.js Best Practices

#### Component Structure
- Use Composition API with `<script setup>` syntax
- Keep components focused on single responsibilities
- Extract reusable logic into composables
- Use props for data passing and emits for events

#### State Management
- Use reactive state within components when possible
- Implement Pinia for global state management
- Keep derived state computed rather than stored

#### Styling
- Use scoped styles in Vue components
- Follow BEM naming convention for CSS classes
- Implement responsive design with CSS custom properties

**Section sources**
- [src/App.vue:1-100](file://src/App.vue#L1-L100)

### ESLint Configuration

The project uses ESLint with TypeScript and Vue plugins to enforce consistent code style:

#### Key Rules
- Enforce semicolons and consistent formatting
- Prevent unused variables and imports
- Require proper error handling
- Enforce consistent import ordering
- Validate Vue template syntax

#### Custom Rules
- No console statements in production code
- Proper async/await usage
- Consistent error message formatting
- Security-focused linting rules

**Section sources**
- [package.json:50-100](file://package.json#L50-L100)

## Testing Requirements

DeepAgent implements a comprehensive testing strategy covering multiple levels:

### Unit Testing

#### Framework and Tools
- **Vitest**: Fast unit testing framework
- **Vue Test Utils**: Testing utilities for Vue components
- **MSW**: Mock Service Worker for API mocking

#### Writing Tests
- Test individual functions and methods
- Mock external dependencies and APIs
- Use descriptive test names explaining behavior
- Cover edge cases and error scenarios

#### Test Organization
- Place tests next to source files with `.test.ts` suffix
- Group related tests in describe blocks
- Use beforeEach/afterEach for setup and teardown

### Integration Testing

#### Electron Integration
- Test communication between main and renderer processes
- Verify IPC message handling
- Validate file system operations

#### API Integration
- Mock external service calls
- Test data transformation pipelines
- Validate error handling flows

### End-to-End Testing

#### Playwright Configuration
- Cross-browser testing support
- Visual regression testing
- Performance benchmarking

#### Test Scenarios
- User workflow automation
- UI interaction testing
- Cross-platform compatibility

**Section sources**
- [package.json:100-150](file://package.json#L100-L150)

## Pull Request Process

### Branch Strategy

DeepAgent follows Git Flow methodology:

- **main**: Production-ready code
- **develop**: Integration branch for features
- **feature/***: Individual feature branches
- **bugfix/***: Bug fix branches
- **release/***: Release preparation branches

### Commit Message Conventions

Follow conventional commits format:

```
type(scope): description

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New features
- `fix`: Bug fixes
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test additions/changes
- `chore`: Maintenance tasks

**Examples:**
```
feat(agent): add calculator tool integration
fix(ui): resolve memory leak in agent panel
docs(readme): update installation instructions
```

### Code Review Guidelines

#### Review Checklist
- Code follows established conventions
- All tests pass successfully
- Documentation is updated if needed
- No security vulnerabilities introduced
- Performance impact considered

#### Review Process
1. Author completes self-review
2. Automated checks pass (CI/CD)
3. At least one maintainer review required
4. Address all review comments
5. Squash commits before merge

### Pull Request Template

Include the following in PR descriptions:
- Changes summary
- Testing performed
- Breaking changes (if any)
- Migration steps (if applicable)
- Related issues

**Section sources**
- [package.json:150-200](file://package.json#L150-L200)

## Issue Reporting and Feature Requests

### Bug Reports

When reporting bugs, include:

1. **Environment Details**
   - Operating system and version
   - Node.js and npm versions
   - Browser version (if applicable)

2. **Reproduction Steps**
   - Clear step-by-step instructions
   - Expected vs actual behavior
   - Error messages and stack traces

3. **Additional Context**
   - Screenshots or recordings
   - Console logs
   - Network requests

### Feature Requests

For new features:

1. **Problem Statement**
   - What problem does this solve?
   - Why is this important?

2. **Proposed Solution**
   - High-level implementation approach
   - Alternative solutions considered

3. **Impact Analysis**
   - Breaking changes
   - Migration requirements
   - Performance implications

### Community Guidelines

- Be respectful and inclusive
- Follow the code of conduct
- Help others when possible
- Share knowledge and experience

**Section sources**
- [package.json:200-250](file://package.json#L200-L250)

## Documentation Standards

### Code Documentation

#### JSDoc Comments
Use JSDoc for public APIs:

```typescript
/**
 * Description of function/method
 * @param param1 Description of parameter
 * @returns Description of return value
 * @throws Error description
 */
```

#### README Updates
Update relevant documentation when:
- Adding new features
- Changing existing behavior
- Modifying configuration options
- Updating installation procedures

### Architecture Documentation

Maintain up-to-date diagrams and explanations for:
- System architecture
- Data flow diagrams
- Component relationships
- API specifications

### Style Guide

Follow these documentation principles:
- Clear and concise language
- Consistent terminology
- Examples and use cases
- Regular updates and maintenance

**Section sources**
- [src/main.ts:1-50](file://src/main.ts#L1-L50)
- [electron/agent/agent.ts:1-100](file://electron/agent/agent.ts#L1-L100)

## Community Participation

### Getting Started

New contributors should:

1. **Familiarize Yourself**
   - Read through existing issues
   - Understand the codebase structure
   - Review open pull requests

2. **Start Small**
   - Begin with documentation improvements
   - Fix minor bugs or typos
   - Add test coverage for existing code

3. **Engage with Community**
   - Participate in discussions
   - Help answer questions
   - Share feedback and ideas

### Contribution Areas

- **Bug Fixes**: Critical for stability
- **Feature Development**: Enhance functionality
- **Documentation**: Improve clarity and usability
- **Testing**: Ensure reliability
- **Performance**: Optimize application speed

### Recognition

Contributors will be recognized through:
- Contributor list in README
- GitHub contributor badges
- Community acknowledgment
- Release notes mentions

**Section sources**
- [package.json:250-300](file://package.json#L250-L300)

## Troubleshooting Common Issues

### Development Environment Issues

#### Dependency Problems
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility
- Verify package-lock.json integrity

#### Build Errors
- Clean build artifacts: `npm run clean`
- Check TypeScript compilation errors
- Verify Vite configuration

#### Electron-Specific Issues
- Ensure native dependencies are properly built
- Check platform-specific configurations
- Verify signing certificates for distribution

### Testing Issues

#### Test Failures
- Run tests individually to isolate failures
- Check environment variables and mocks
- Verify test database state

#### Performance Issues
- Profile application performance
- Identify memory leaks
- Optimize bundle size

### Code Quality Issues

#### Linting Errors
- Auto-fix where possible: `npm run lint -- --fix`
- Review ESLint configuration
- Update rules as needed

#### TypeScript Errors
- Enable incremental compilation
- Check type definitions
- Review strict mode settings

**Section sources**
- [vite.config.ts:1-100](file://vite.config.ts#L1-L100)
- [tsconfig.json:1-50](file://tsconfig.json#L1-L50)

## Conclusion

Thank you for contributing to DeepAgent! Your efforts help make this project better for everyone. By following these guidelines, you ensure that contributions are high-quality, well-integrated, and beneficial to the community.

Remember that contribution is not just about code – documentation, testing, and community engagement are equally valuable. We appreciate your time and effort in making DeepAgent a great project for all users.

For any questions or concerns, don't hesitate to reach out through GitHub issues or community channels. Happy coding!