# Camunda 8 POCs - Learning Project

A structured project for learning and practicing Camunda 8 through progressive laboratories (POCs), following AI-driven specification-based development methodology.

## 🎯 Project Goals

- **Learn Camunda 8**: From BPMN basics to advanced patterns
- **Practice Workflows**: Hands-on implementation of real-world scenarios
- **AI-Assisted Development**: Leverage AI agents for consistent, high-quality code
- **Progressive Learning**: Start simple, advance to complex patterns

## 🏗️ Project Structure

```
camunda-8-pocs/
├── ai-specs/              # AI development specifications
│   ├── specs/            # Development standards
│   ├── .agents/          # AI agent definitions
│   ├── .commands/        # Workflow commands
│   └── changes/          # Lab implementation plans
├── infrastructure/        # Docker Compose for Camunda 8
├── labs/                 # Laboratory implementations
│   ├── 01-bpmn-basics/
│   ├── 02-service-tasks/
│   ├── 03-human-tasks/
│   └── 04-advanced-patterns/
├── shared/               # Shared utilities
└── docs/                 # Documentation
```

## 🚀 Quick Start

### Prerequisites

- **Node.js 20+**
- **Docker & Docker Compose**
- **Camunda Desktop Modeler** (optional but recommended)

### 1. Clone and Setup

```bash
# Navigate to project
cd camunda-8-pocs

# Install dependencies
npm install

# Copy environment file
cp infrastructure/.env.example infrastructure/.env
```

### 2. Start Camunda 8

```bash
# Start all services
npm run infra:up

# Verify services are running
docker-compose -f infrastructure/docker-compose.yml ps
```

### 3. Access UIs

- **Operate**: http://localhost:8081 (monitor workflows)
- **Tasklist**: http://localhost:8082 (human tasks)
- **Zeebe Gateway**: localhost:26500 (worker connection)

Default credentials: `demo` / `demo`

### 4. Run Your First Lab

```bash
cd labs/01-bpmn-basics/lab-001-hello-world
npm install
npm test
npm run deploy
```

## 📚 Learning Path

### Phase 1: BPMN Basics (Days 1-2)
- LAB-001: Hello World - Your first workflow
- LAB-002: Sequence Flows - Task ordering
- LAB-003: Exclusive Gateway - Decision points
- LAB-004: Parallel Gateway - Concurrent execution

### Phase 2: Service Tasks (Days 2-3)
- LAB-010: REST API Calls - External integrations
- LAB-011: Data Transformation - Variable manipulation
- LAB-012: Error Handling - BPMN errors and retry logic

### Phase 3: Human Tasks (Days 3-4)
- LAB-020: User Forms - Task interaction
- LAB-021: Task Assignment - Routing strategies
- LAB-022: Approval Workflows - Multi-step approvals

### Phase 4: Advanced Patterns (Days 4+)
- LAB-030: Multi-Instance - Parallel processing
- LAB-031: Event Subprocesses - Advanced error handling
- LAB-032: Message Correlation - Event-driven workflows
- LAB-033: Saga Pattern - Distributed transactions

## 🤖 AI-Assisted Development

This project uses AI agents to maintain code quality and consistency.

### Creating a New Lab

```bash
# Plan the lab
/plan-lab LAB-XXX-name

# Design BPMN
/design-bpmn LAB-XXX-name

# Implement workers
/implement-workers LAB-XXX-name

# Test workflow
/test-workflow LAB-XXX-name

# Document lab
/document-lab LAB-XXX-name
```

### Development Standards

All code follows strict standards:
- ✅ **TDD**: Test-Driven Development
- ✅ **Type Safety**: TypeScript strict mode
- ✅ **90%+ Coverage**: Comprehensive testing
- ✅ **English Only**: All code and documentation
- ✅ **Clean Architecture**: Clear separation of concerns

See [ai-specs/specs/](./ai-specs/specs/) for complete standards.

## 🛠️ Development Commands

### Infrastructure

```bash
npm run infra:up        # Start Camunda 8 services
npm run infra:down      # Stop services
npm run infra:logs      # View logs
```

### Testing

```bash
npm test                # Run all tests
npm run test:coverage   # Run with coverage report
```

### Labs

Each lab is self-contained with its own:
- BPMN diagram
- Worker implementations
- Unit and integration tests
- Documentation

## 📖 Documentation

- **[Getting Started](./docs/getting-started.md)**: Detailed setup guide
- **[Architecture](./docs/architecture.md)**: Project structure explanation
- **[Camunda 8 Overview](./docs/camunda-8-overview.md)**: Camunda 8 concepts
- **[Standards](./ai-specs/specs/)**: Development standards and best practices

## 🔧 Technology Stack

- **Camunda 8**: Workflow engine (Zeebe, Operate, Tasklist)
- **Node.js/TypeScript**: Worker implementation
- **Docker Compose**: Local infrastructure
- **Jest**: Testing framework
- **npm Workspaces**: Monorepo management

## 📁 Lab Structure

Each lab follows this structure:

```
lab-XXX-name/
├── README.md               # Lab instructions
├── diagram/
│   ├── workflow.bpmn      # BPMN diagram
│   └── workflow.png       # Visual reference
├── src/
│   ├── workers/           # Worker implementations
│   ├── services/          # Business logic
│   └── types/             # TypeScript types
├── test/
│   ├── unit/              # Unit tests
│   └── integration/       # Integration tests
└── deployment/
    └── deploy.ts          # Deployment script
```

## 🎓 Learning Resources

- [Camunda 8 Documentation](https://docs.camunda.io/)
- [Camunda Academy](https://academy.camunda.com/)
- [BPMN 2.0 Specification](https://www.omg.org/spec/BPMN/2.0/)
- [Zeebe Node.js Client](https://github.com/camunda/camunda-8-js-sdk)

## 🤝 Contributing

This is a personal learning project, but feel free to:
- Report issues
- Suggest improvements
- Share your own labs

## 📄 License

MIT License - Feel free to use for learning and practice.

## 🙏 Acknowledgments

- Methodology inspired by [ai-specs](https://github.com/ai-specs/ai-specs)
- Built for Camunda 8 Self-Managed
- Developed with AI-assisted coding practices

---

**Happy Learning! 🚀**

For questions or issues, check the [troubleshooting guide](./docs/troubleshooting.md) or open an issue.
