# LAB-001: Hello World

## 🎯 Learning Objectives

By completing this lab, you will learn:
- How to create a basic BPMN 2.0 process diagram
- How to implement a Zeebe job worker in TypeScript
- How to deploy a process to Camunda 8 (Zeebe)
- How to start a process instance
- How to monitor workflow execution in Camunda Operate
- The basic structure of a Camunda 8 project

## 📖 Scenario

A simple greeting service that takes a person's name as input and generates a personalized greeting message in multiple languages. This represents the most basic workflow pattern: receive input, process it, and produce output.

## 🏗️ Architecture

### BPMN Overview

**Process ID**: `hello-world-process`

![BPMN Flow](diagram/workflow.bpmn)

### Process Flow

```
[Start] → [Say Hello] → [End]
```

The workflow consists of:
1. **Start Event**: Process begins with name and language inputs
2. **Say Hello Task**: Service task that generates greeting
3. **End Event**: Process completes with greeting output

### Workers

| Worker | Task Type | Purpose |
|--------|-----------|---------|
| SayHelloWorker | `say-hello` | Generates personalized greeting message |

### Input/Output

**Input Variables**:
- `name` (string, required): Person's name
- `language` (string, optional): Language code (en/es/fr, default: en)

**Output Variables**:
- `greeting` (string): Personalized greeting message
- `timestamp` (string): ISO timestamp of creation

## 🚀 Getting Started

### Prerequisites

- Camunda 8 running locally
- Node.js 20+
- Dependencies installed at project root

### 1. Install Dependencies

```bash
# From the lab directory
npm install
```

### 2. Start Camunda 8

```bash
# From project root
cd ../../..
npm run infra:up

# Verify services are running
npm run infra:ps
```

### 3. Check Health

```bash
# From the lab directory
npm run check-health
```

Expected output:
```
✓ Zeebe: Healthy
✓ Elasticsearch: healthy
✓ Operate: Available
✓ Tasklist: Available
```

### 4. Run Tests

```bash
# Run unit tests
npm run test:unit

# Run integration tests (requires Camunda 8)
npm run test:integration

# Run all tests with coverage
npm run test:coverage
```

Expected: All tests pass, coverage >90%

### 5. Deploy Workflow

```bash
npm run deploy
```

Expected output:
```
✓ Deployment successful!
   Process ID: hello-world-process
   Version: 1
```

### 6. Start Workers

```bash
npm run dev
```

Expected output:
```
Workers started successfully
🚀 LAB-001 is running!
Workers are polling for jobs...
```

### 7. Create Process Instance

In a new terminal:

```bash
npm run start-instance
```

Or with custom values:

```bash
NAME="Alice" LANGUAGE="es" npm run start-instance
```

### 8. Monitor in Operate

1. Open http://localhost:8081
2. Login: `demo` / `demo`
3. Go to "Instances"
4. Find your instance by the instance key
5. View the process flow and variables

## 📚 Code Structure

```
lab-001-hello-world/
├── diagram/
│   ├── workflow.bpmn          # BPMN diagram
│   └── README.md              # BPMN documentation
├── src/
│   ├── index.ts               # Main entry point
│   ├── workers/
│   │   └── say-hello-worker.ts # Say Hello worker
│   ├── services/
│   │   └── greeting-service.ts # Greeting business logic
│   └── types/
│       └── greeting.types.ts   # TypeScript types
├── test/
│   ├── unit/                  # Unit tests
│   │   ├── workers/
│   │   │   └── say-hello-worker.test.ts
│   │   └── services/
│   │       └── greeting-service.test.ts
│   └── integration/           # Integration tests
│       └── hello-world-workflow.test.ts
├── deployment/
│   └── deploy.ts              # Deployment script
├── scripts/
│   ├── start-instance.ts      # Start test instance
│   └── check-health.ts        # Health check
├── examples/                  # Example JSON files
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md                  # This file
```

## 🧪 Testing

### Unit Tests

Test individual components in isolation:

```bash
npm run test:unit
```

Coverage: 90%+

Unit tests verify:
- GreetingService creates correct messages
- SayHelloWorker validates inputs
- Error handling works correctly
- Edge cases are handled

### Integration Tests

Test complete workflow with real Zeebe:

```bash
# Requires Camunda 8 running
npm run test:integration
```

Integration tests verify:
- Process deploys successfully
- Instances complete end-to-end
- Multiple languages work
- Concurrent execution works

## 🔍 Key Concepts

### 1. BPMN Basics

This lab demonstrates the three fundamental BPMN elements:
- **Start Event**: Where processes begin
- **Service Task**: Work performed by external systems (workers)
- **End Event**: Where processes complete

### 2. Zeebe Workers

Workers are external services that:
- Poll Zeebe for jobs of a specific type
- Execute business logic
- Complete jobs with output variables
- Handle errors appropriately

In this lab, the `say-hello` worker:
```typescript
client.createWorker({
  taskType: 'say-hello',
  taskHandler: async (job) => {
    // Validate input
    // Call service
    // Return output
  }
});
```

### 3. Process Variables

Variables flow through the process:
- **Input variables**: `name`, `language`
- **Output variables**: `greeting`, `timestamp`

Variables are accessible in:
- Workers (via `job.variables`)
- BPMN expressions
- Operate UI

### 4. Separation of Concerns

The code follows a clear architecture:
- **Worker Layer**: Handles Zeebe job lifecycle
- **Service Layer**: Contains business logic
- **Types**: Define data structures

This makes code:
- Easy to test
- Easy to maintain
- Framework-agnostic

## 💡 Tips and Best Practices

1. **Always validate inputs**: Check required fields before processing
2. **Use typed interfaces**: TypeScript types prevent errors
3. **Separate business logic**: Keep services independent of Zeebe
4. **Test thoroughly**: Unit + integration tests ensure reliability
5. **Log appropriately**: Use structured logging for debugging

## 🐛 Troubleshooting

### Workers Not Processing Jobs

**Symptoms**: Instance stuck in Operate, workers not logging activity

**Solutions**:
1. Verify workers are running: `npm run dev`
2. Check task type matches BPMN: `say-hello`
3. Verify Zeebe connection: `npm run check-health`
4. Check worker logs for errors

### Tests Failing

**Symptoms**: `npm test` shows failures

**Solutions**:
1. Ensure dependencies installed: `npm install`
2. Check TypeScript compiles: `npm run build`
3. For integration tests, verify Camunda 8 is running: `npm run check-health`
4. Review specific test output for details

### Deployment Fails

**Symptoms**: `npm run deploy` shows error

**Solutions**:
1. Check Camunda 8 is running:
   ```bash
   cd ../../..
   npm run infra:ps
   ```
2. Verify Zeebe is healthy:
   ```bash
   npm run infra:logs
   ```
3. Check BPMN file is valid (open in Camunda Modeler)

### Instance Has Incident

**Symptoms**: Red incident indicator in Operate

**Solutions**:
1. Click incident to see error message
2. Common causes:
   - **VALIDATION_ERROR**: Empty name provided
   - Worker not running: Start with `npm run dev`
   - Worker error: Check worker logs
3. Fix the issue
4. Redeploy if needed: `npm run deploy`
5. Retry incident in Operate

### Cannot Connect to Zeebe

**Symptoms**: `ECONNREFUSED` errors

**Solutions**:
1. Start Camunda 8:
   ```bash
   cd ../../..
   npm run infra:up
   ```
2. Wait 1-2 minutes for services to start
3. Verify health: `npm run check-health`

## 📊 Example Usage

### English Greeting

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

### Spanish Greeting

**Input**:
```json
{
  "name": "Carlos",
  "language": "es"
}
```

**Output**:
```json
{
  "greeting": "¡Hola, Carlos!",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### French Greeting

**Input**:
```json
{
  "name": "Marie",
  "language": "fr"
}
```

**Output**:
```json
{
  "greeting": "Bonjour, Marie!",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 📖 Further Reading

- [BPMN 2.0 Documentation](https://docs.camunda.io/docs/components/modeler/bpmn/)
- [Zeebe Job Workers](https://docs.camunda.io/docs/components/concepts/job-workers/)
- [Process Variables](https://docs.camunda.io/docs/components/concepts/variables/)
- [Camunda Operate Guide](https://docs.camunda.io/docs/components/operate/operate-introduction/)

## 🎓 What's Next?

After completing this lab:
1. Experiment with different languages
2. Try adding more input validation
3. Explore Operate features
4. Move to LAB-002: Sequence Flows

### Next Labs

- **LAB-002**: Sequence Flows - Multiple tasks in order
- **LAB-003**: Exclusive Gateway - Decision points
- **LAB-004**: Parallel Gateway - Concurrent execution

## ✅ Completion Checklist

- [ ] All tests pass
- [ ] Coverage exceeds 90%
- [ ] Process deploys successfully
- [ ] Workers start without errors
- [ ] Instance completes end-to-end
- [ ] Can view execution in Operate
- [ ] Understand BPMN basics
- [ ] Understand worker pattern
- [ ] Understand process variables

---

**Difficulty**: Beginner
**Estimated Time**: 15-30 minutes
**Category**: BPMN Basics

**Congratulations!** You've completed your first Camunda 8 workflow! 🎉
