# Hello World Process - BPMN Diagram

## Process Overview

**Process ID**: `hello-world-process`
**Process Name**: Hello World Process

The simplest possible Camunda 8 workflow demonstrating basic BPMN concepts: a start event, a service task, and an end event.

## Process Flow

```
[Start] → [Say Hello] → [End]
```

This linear flow represents the most basic pattern in BPMN:
1. Process starts
2. Work is performed
3. Process ends

## Process Variables

### Input Variables

| Variable | Type | Required | Description | Example |
|----------|------|----------|-------------|---------|
| `name` | string | Yes | Person's name to greet | `"Alice"` |
| `language` | string | No | Greeting language code | `"en"` (default) |

### Output Variables

| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `greeting` | string | Personalized greeting message | `"Hello, Alice!"` |
| `timestamp` | string | ISO timestamp when greeting was created | `"2024-01-15T10:30:00.000Z"` |

### Internal Variables

No additional internal variables are used in this simple process.

## BPMN Elements

### Start Event: Start
- **Type**: None Start Event
- **Description**: The process begins when an instance is created
- **Trigger**: Manual (via API or Operate)
- **Variables**: Receives `name` and optional `language`

### Service Task: Say Hello

**Task Type**: `say-hello`

**Purpose**: Generates a personalized greeting message based on the input name and language.

**Input Variables**:
- `name` (string, required): The person's name
- `language` (string, optional): Language code (en, es, fr)

**Output Variables**:
- `greeting` (string): The formatted greeting message
- `timestamp` (string): ISO timestamp of greeting creation

**Worker**: `SayHelloWorker` (see `src/workers/say-hello-worker.ts`)

**Business Logic**:
1. Validates that name is not empty
2. Determines greeting template based on language:
   - `en` (English): "Hello, {name}!"
   - `es` (Spanish): "¡Hola, {name}!"
   - `fr` (French): "Bonjour, {name}!"
   - Default: English
3. Formats greeting with provided name
4. Generates ISO timestamp
5. Returns greeting and timestamp

**Error Events**:
- `VALIDATION_ERROR`: Thrown when name is empty or missing
  - No boundary event in this simple example
  - Process ends with error

**Retries**: 3 (standard configuration)

**Timeout**: 10 seconds

### End Event: End
- **Type**: None End Event
- **Description**: Process completes successfully
- **Outcome**: Process instance is marked as completed
- **Final State**: Variables include input and output data

## Error Handling

### BPMN Errors

| Error Code | Thrown By | Cause | Outcome |
|------------|-----------|-------|---------|
| `VALIDATION_ERROR` | Say Hello Task | Empty or missing name | Process ends with error |

**Note**: This simple example does not use error boundary events. The process terminates when a BPMN error occurs.

### Technical Errors (Incidents)

If the worker throws an uncaught exception:
- Zeebe creates an **incident**
- The job will be retried 3 times
- After retries exhausted, incident remains
- Incident must be resolved manually in Operate

Common causes:
- Worker not running
- Service unavailable
- Unexpected runtime error

## Workflow Paths

### Happy Path (Success)
```
Start
  ↓ (name="Alice", language="en")
Say Hello
  ↓ (greeting="Hello, Alice!", timestamp="2024-...")
End
```

**Result**: Process completes with greeting in variables

### Error Path (Validation Failure)
```
Start
  ↓ (name="", language="en")
Say Hello
  ↓ VALIDATION_ERROR: "Name cannot be empty"
End (Error)
```

**Result**: Process ends with BPMN error

## Testing Scenarios

### 1. Happy Path - English Greeting
**Input**:
```json
{
  "name": "Alice",
  "language": "en"
}
```

**Expected Output**:
```json
{
  "name": "Alice",
  "language": "en",
  "greeting": "Hello, Alice!",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Spanish Greeting
**Input**:
```json
{
  "name": "Carlos",
  "language": "es"
}
```

**Expected Output**:
```json
{
  "greeting": "¡Hola, Carlos!",
  "timestamp": "..."
}
```

### 3. French Greeting
**Input**:
```json
{
  "name": "Marie",
  "language": "fr"
}
```

**Expected Output**:
```json
{
  "greeting": "Bonjour, Marie!",
  "timestamp": "..."
}
```

### 4. Default Language
**Input**:
```json
{
  "name": "Bob"
}
```

**Expected Output**:
```json
{
  "greeting": "Hello, Bob!",
  "timestamp": "..."
}
```

### 5. Validation Error - Empty Name
**Input**:
```json
{
  "name": "",
  "language": "en"
}
```

**Expected**: BPMN error `VALIDATION_ERROR`

### 6. Validation Error - Missing Name
**Input**:
```json
{
  "language": "en"
}
```

**Expected**: BPMN error `VALIDATION_ERROR`

## BPMN Best Practices Demonstrated

1. **Clear Naming**: Task name is a verb phrase ("Say Hello")
2. **Event Naming**: Events use noun phrases ("Start", "End")
3. **Task Type Convention**: kebab-case (`say-hello`)
4. **Variable Documentation**: All variables clearly documented
5. **Linear Flow**: Left-to-right layout for readability

## Opening in Camunda Modeler

To view or edit this diagram:

1. Download [Camunda Modeler](https://camunda.com/download/modeler/)
2. Open `workflow.bpmn` in Modeler
3. View the visual representation
4. See task configurations in the properties panel

## Deployment

Deploy this process using:

```bash
npm run deploy
```

The process will be deployed with:
- Process ID: `hello-world-process`
- Version: Increments with each deployment
- Resource Name: `workflow.bpmn`

## Monitoring

Monitor execution in Camunda Operate:
1. Open http://localhost:8081
2. Login with demo/demo
3. Go to "Processes" → "hello-world-process"
4. View running and completed instances
5. Inspect variable values

## Next Steps

After understanding this simple flow, you can:
- Add more service tasks
- Introduce gateways for conditional logic
- Add error boundary events
- Implement parallel execution
- Add user tasks

See subsequent labs for these advanced patterns.
