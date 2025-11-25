# Design BPMN Command

## Description

Creates the BPMN diagram for a laboratory using Camunda 8 best practices.

## Usage

```
/design-bpmn LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier matching an existing plan (e.g., LAB-001-hello-world)

## Purpose

This command invokes the **BPMN Designer Agent** to create a production-ready BPMN 2.0 diagram based on the lab's implementation plan.

## Prerequisites

- Implementation plan must exist: `ai-specs/changes/LAB-XXX-name-plan.md`
- Lab directory structure must be created
- User has approved the implementation plan

## Workflow

When this command is invoked:

### 1. Verify Prerequisites

- Check that plan file exists
- Verify lab directory exists or create it:
  ```
  labs/[category]/LAB-XXX-name/
  ├── diagram/
  ├── src/
  ├── test/
  └── deployment/
  ```
- Read the implementation plan

### 2. Invoke BPMN Designer Agent

Call the **bpmn-designer** agent with context:
- Lab requirements from plan
- BPMN elements to include
- Process variables
- Error handling requirements
- Gateway conditions

### 3. Create BPMN Diagram

The BPMN Designer Agent will create:

#### diagram/workflow.bpmn
BPMN 2.0 XML file with:
- Valid BPMN 2.0 structure
- Camunda 8 namespace and extensions
- Proper element IDs (kebab-case)
- Task type configurations
- Input/output mappings
- Error definitions
- Gateway conditions

Example structure:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                   xmlns:zeebe="http://camunda.org/schema/zeebe/1.0"
                   id="Definitions_1"
                   targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="hello-world-process" name="Hello World Process" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="Start">
      <bpmn:outgoing>Flow_1</bpmn:outgoing>
    </bpmn:startEvent>

    <bpmn:serviceTask id="Task_SayHello" name="Say Hello">
      <bpmn:extensionElements>
        <zeebe:taskDefinition type="say-hello" />
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_1</bpmn:incoming>
      <bpmn:outgoing>Flow_2</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:endEvent id="EndEvent_1" name="End">
      <bpmn:incoming>Flow_2</bpmn:incoming>
    </bpmn:endEvent>

    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="Task_SayHello" />
    <bpmn:sequenceFlow id="Flow_2" sourceRef="Task_SayHello" targetRef="EndEvent_1" />
  </bpmn:process>
</bpmn:definitions>
```

### 4. Create BPMN Documentation

Create `diagram/README.md`:

```markdown
# [Lab Name] - BPMN Diagram

## Process Overview

**Process ID**: `[process-id]`

[Brief description of the business process]

## Process Variables

### Input Variables

| Variable | Type | Required | Description | Example |
|----------|------|----------|-------------|---------|
| `var1` | string | Yes | Description | `"value"` |
| `var2` | number | Yes | Description | `100` |

### Output Variables

| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `result` | string | Description | `"success"` |

### Internal Variables

| Variable | Type | Scope | Description |
|----------|------|-------|-------------|
| `temp` | number | Task | Temporary calculation |

## BPMN Elements

### Start Event: [Name]
- Type: None/Message/Timer
- Description: [when the process starts]

### Service Tasks

#### [Task Name] (`[task-type]`)
- **Purpose**: [what this task does]
- **Input Variables**: `var1`, `var2`
- **Output Variables**: `result`
- **Worker**: [worker file reference]
- **Error Events**:
  - `ERROR_CODE_1`: [handling description]
  - `ERROR_CODE_2`: [handling description]

### User Tasks

#### [Task Name]
- **Purpose**: [what user needs to do]
- **Form**: [form schema reference]
- **Candidate Groups**: [list]
- **Assignment**: [strategy]

### Gateways

#### [Gateway Name] (Exclusive/Parallel/etc.)
- **Type**: Exclusive Gateway
- **Question**: [decision question]
- **Conditions**:
  - Path A: `[condition expression]` → [description]
  - Path B: `[condition expression]` → [description]
  - Default: → [description]

### End Events

#### [End Event Name]
- **Type**: None/Error/Message
- **Outcome**: [what this ending means]

## Error Handling

### BPMN Errors

| Error Code | Thrown By | Caught By | Recovery Action |
|------------|-----------|-----------|-----------------|
| `ERROR_1` | Task A | Boundary Event | [action] |
| `ERROR_2` | Task B | Event Subprocess | [action] |

### Technical Errors (Incidents)

Tasks with retry configuration:
- **[Task Name]**: 3 retries with backoff

## Workflow Paths

### Happy Path
```
Start → Task A → Task B → End
```

### Alternative Path 1
```
Start → Task A → Gateway [condition] → Task C → End
```

### Error Path
```
Task A → [ERROR_1] → Error Handler → Compensate → End
```

## Testing Scenarios

1. **Happy Path**: [description]
   - Input: [example data]
   - Expected: [expected outcome]

2. **Error Scenario 1**: [description]
   - Input: [example data]
   - Expected: [expected error handling]

3. **Gateway Path A**: [description]
   - Input: [example data]
   - Expected: [expected path]

## Visual Reference

![BPMN Diagram](./workflow.png)

## Notes

[Any additional notes about the process design]
```

### 5. Validate Diagram

Perform validation checks:
- [ ] Valid BPMN 2.0 XML
- [ ] All elements have English names
- [ ] Task types are kebab-case
- [ ] All flows are connected
- [ ] No orphaned elements
- [ ] Error events defined
- [ ] Process has at least one end event
- [ ] Gateways have proper conditions
- [ ] Variables are documented

### 6. Generate Visual Reference (Optional)

If Camunda Modeler or conversion tools are available:
- Generate `diagram/workflow.png` from BPMN
- Include visual in documentation

### 7. Update Implementation Plan

Update the plan file to mark design phase as complete:
```markdown
## Implementation Status

- [x] Planning Phase
- [x] Design Phase
- [ ] Implementation Phase
- [ ] Testing Phase
- [ ] Deployment Phase
- [ ] Documentation Phase
```

## Output

The command should output:
```
✓ BPMN diagram created: labs/[category]/LAB-XXX-name/diagram/workflow.bpmn
✓ Documentation created: labs/[category]/LAB-XXX-name/diagram/README.md

BPMN Summary:
  Process ID: [process-id]
  Tasks: X service tasks, Y user tasks
  Gateways: Z gateways
  Error Events: N error events

Task Types to Implement:
  - task-type-1
  - task-type-2
  - task-type-3

Next Steps:
1. Review the BPMN diagram
2. Open in Camunda Modeler (optional)
3. Run /implement-workers LAB-XXX-name to implement workers
```

## Standards to Follow

- `ai-specs/specs/bpmn-modeling-standards.mdc`
- `ai-specs/specs/camunda-standards.mdc`
- BPMN 2.0 specification
- Camunda 8 naming conventions

## Related Commands

- `/plan-lab` - Previous step (creates the plan)
- `/implement-workers` - Next step (implements workers)
- `/test-workflow` - Testing the workflow
- `/deploy-workflow` - Deploying to Zeebe

## Best Practices

- Keep diagrams simple and readable
- Use clear, descriptive names in English
- Document all process variables
- Plan for error scenarios upfront
- Follow left-to-right flow layout
- Use consistent naming conventions
- Test BPMN validity before proceeding

## Troubleshooting

**Issue**: Invalid BPMN XML
- **Solution**: Validate against BPMN 2.0 XSD schema

**Issue**: Task types don't match workers
- **Solution**: Review implementation plan, ensure consistency

**Issue**: Missing error handling
- **Solution**: Add boundary events for expected errors

## Notes

- BPMN design should be reviewed before implementation
- Changes to BPMN may require plan updates
- Keep BPMN documentation in sync with diagram
- Use Camunda Modeler for visual editing if needed
