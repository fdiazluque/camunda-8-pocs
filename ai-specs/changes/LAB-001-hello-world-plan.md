# LAB-001: Hello World - Implementation Plan

## Learning Objectives

By completing this lab, you will learn:
- How to create a basic BPMN 2.0 process diagram
- How to implement a Zeebe job worker in TypeScript
- How to deploy a process to Camunda 8 (Zeebe)
- How to start a process instance
- How to monitor workflow execution in Camunda Operate
- The basic structure of a Camunda 8 project

## Business Scenario

A simple greeting service that takes a person's name as input and generates a personalized greeting message. This represents the most basic workflow pattern: receive input, process it, and produce output.

**Real-world analogy**: Similar to a welcome email service that personalizes messages for new users.

## BPMN Design

### Process Overview
- **Process ID**: `hello-world-process`
- **Process Name**: Hello World Process
- **Start Event**: Process starts with name input
- **End Event**: Process ends with greeting output

### Process Flow

```
[Start] → [Say Hello] → [End]
```

### Tasks

1. **Say Hello** (Service Task)
   - **Task Type**: `say-hello`
   - **Purpose**: Generate a personalized greeting message
   - **Input Variables**:
     - `name` (string, required) - Person's name to greet
     - `language` (string, optional, default: "en") - Language for greeting
   - **Output Variables**:
     - `greeting` (string) - Generated greeting message
     - `timestamp` (string) - ISO timestamp when greeting was created
   - **Business Logic**: Format a greeting message using the provided name
   - **Retries**: 3 (standard for service tasks)

### Gateways
None (simplest possible flow)

### Error Handling

- **VALIDATION_ERROR**: When name is missing or empty
  - **Handling Strategy**: Return BPMN error (no boundary event in this simple lab)
  - **Recovery**: Process ends with error

### Process Variables

#### Input Variables
| Variable | Type | Required | Description | Example |
|----------|------|----------|-------------|---------|
| `name` | string | Yes | Person's name | `"Alice"` |
| `language` | string | No | Greeting language (en/es/fr) | `"en"` |

#### Output Variables
| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `greeting` | string | Personalized greeting | `"Hello, Alice!"` |
| `timestamp` | string | Creation timestamp (ISO) | `"2024-01-15T10:30:00Z"` |

## Technical Implementation

### Directory Structure

```
labs/01-bpmn-basics/lab-001-hello-world/
├── diagram/
│   ├── workflow.bpmn           # BPMN diagram
│   └── README.md               # BPMN documentation
├── src/
│   ├── index.ts                # Main entry point (starts workers)
│   ├── workers/
│   │   └── say-hello-worker.ts # Say Hello worker
│   ├── services/
│   │   └── greeting-service.ts # Greeting business logic
│   └── types/
│       └── greeting.types.ts   # TypeScript type definitions
├── test/
│   ├── unit/
│   │   ├── workers/
│   │   │   └── say-hello-worker.test.ts
│   │   └── services/
│   │       └── greeting-service.test.ts
│   └── integration/
│       └── hello-world-workflow.test.ts
├── deployment/
│   ├── deploy.ts               # Deployment script
│   └── README.md               # Deployment guide
├── scripts/
│   ├── start-instance.ts       # Start test instance
│   └── check-health.ts         # Health check
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md                   # Lab instructions
```

### Workers to Implement

1. **Say Hello Worker** (`say-hello`)
   - **Purpose**: Process greeting requests
   - **Input Types**: `SayHelloInput { name: string; language?: string }`
   - **Output Types**: `SayHelloOutput { greeting: string; timestamp: string }`
   - **Dependencies**: GreetingService
   - **Error Handling**:
     - Validates name is not empty (BPMN error: VALIDATION_ERROR)
     - Throws error for unexpected failures (creates incident)

### Services to Implement

1. **GreetingService**
   - **Purpose**: Generate greeting messages
   - **Methods**:
     - `createGreeting(name: string, language?: string): GreetingResult`
   - **Dependencies**: None (pure business logic)
   - **Supported Languages**:
     - `en` (English): "Hello, {name}!"
     - `es` (Spanish): "¡Hola, {name}!"
     - `fr` (French): "Bonjour, {name}!"
     - Default: English

### External Dependencies

- **@shared/camunda-utils**: Zeebe client, logger, test helpers
- **zeebe-node**: Zeebe Node.js client (inherited from shared)
- **winston**: Logger (inherited from shared)

## Testing Strategy

### Unit Tests

**Worker Tests** (`say-hello-worker.test.ts`):
- [ ] Happy path: Valid name returns greeting
- [ ] Multi-language: Supports en/es/fr languages
- [ ] Default language: Uses English when language not specified
- [ ] Validation: Returns VALIDATION_ERROR for empty name
- [ ] Validation: Returns VALIDATION_ERROR for whitespace-only name
- [ ] Validation: Returns VALIDATION_ERROR for missing name
- [ ] Edge case: Very long name (1000+ characters)
- [ ] Edge case: Name with special characters
- [ ] Output: Includes valid ISO timestamp
- [ ] Technical error: Service throws error (creates incident)

**Service Tests** (`greeting-service.test.ts`):
- [ ] Creates English greeting correctly
- [ ] Creates Spanish greeting correctly
- [ ] Creates French greeting correctly
- [ ] Defaults to English for unknown language
- [ ] Handles names with special characters
- [ ] Trims whitespace from names
- [ ] Returns valid ISO timestamp

### Integration Tests

**Workflow Tests** (`hello-world-workflow.test.ts`):
- [ ] Full workflow: Deploy → Start → Complete → Verify
- [ ] Process completes with valid input
- [ ] Output variables are set correctly
- [ ] Validation error: Empty name
- [ ] Multiple instances: Can run concurrently
- [ ] Different languages: en, es, fr

### Coverage Target

- Branches: 90%+
- Functions: 90%+
- Lines: 90%+
- Statements: 90%+

## Documentation Requirements

- [ ] Lab README with complete instructions
- [ ] BPMN diagram documentation
- [ ] Code comments on worker and service
- [ ] Quick reference guide
- [ ] Example input/output JSON files
- [ ] Troubleshooting section

## Implementation Sequence

### Phase 1: Design (15 min)
1. Create lab directory structure
2. Create BPMN diagram with single service task
3. Document process variables
4. Create BPMN documentation

### Phase 2: Implementation (45 min)
1. **Setup Package** (10 min)
   - Create package.json
   - Create tsconfig.json
   - Create jest.config.js
   - Install dependencies

2. **Implement Service Layer** (15 min) - TDD
   - Write service tests first
   - Implement GreetingService
   - Achieve 90%+ coverage

3. **Implement Worker** (20 min) - TDD
   - Write worker tests first
   - Implement SayHelloWorker
   - Use @shared/camunda-utils
   - Achieve 90%+ coverage

### Phase 3: Testing (30 min)
1. Create integration tests
2. Test all scenarios
3. Verify coverage meets 90%

### Phase 4: Deployment (15 min)
1. Create deployment script
2. Create start-instance script
3. Create health check script
4. Test deployment locally

### Phase 5: Documentation (30 min)
1. Write lab README
2. Add code comments
3. Create quick reference
4. Add example files
5. Write troubleshooting guide

## Estimated Complexity

- **BPMN Complexity**: Simple (1 task, no gateways, no error events)
- **Implementation Complexity**: Simple (1 worker, 1 service, minimal logic)
- **Testing Complexity**: Simple (straightforward test cases)
- **Estimated Total Effort**: 2-3 hours (including documentation)

## Success Criteria

- [ ] BPMN diagram has exactly 3 elements: start event, service task, end event
- [ ] Worker implements correct task type (`say-hello`)
- [ ] Service supports at least 3 languages
- [ ] Test coverage exceeds 90% for all metrics
- [ ] Unit tests all pass
- [ ] Integration tests pass with real Zeebe
- [ ] Process deploys successfully to local Camunda 8
- [ ] Process instance completes end-to-end
- [ ] README provides clear step-by-step instructions
- [ ] Lab can be completed by a beginner in 15-30 minutes

## Notes and Assumptions

- This is the simplest possible Camunda 8 workflow
- No error boundary events (errors end the process)
- No gateways or complex flows
- Focus is on learning the basics, not advanced patterns
- All code must be in English
- Uses shared library for common utilities
- Serves as template for future labs

## Key Learnings for Students

1. **BPMN Basics**: Understand start events, service tasks, and end events
2. **Workers**: Learn how Zeebe workers poll for and execute jobs
3. **Process Variables**: See how data flows through the process
4. **Deployment**: Experience deploying to Zeebe
5. **Monitoring**: Use Operate to visualize execution
6. **Testing**: See both unit and integration testing patterns

## Example Usage

### Starting the Lab

```bash
# Navigate to lab
cd labs/01-bpmn-basics/lab-001-hello-world

# Install dependencies
npm install

# Run tests
npm test

# Deploy workflow
npm run deploy

# Start workers
npm run dev

# (In another terminal) Start instance
npm run start-instance
```

### Expected Output

**Input**:
```json
{
  "name": "Alice",
  "language": "en"
}
```

**Output**:
```json
{
  "name": "Alice",
  "language": "en",
  "greeting": "Hello, Alice!",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Implementation Status

- [ ] Planning Phase
- [ ] Design Phase
- [ ] Implementation Phase
- [ ] Testing Phase
- [ ] Deployment Phase
- [ ] Documentation Phase
