# Plan Lab Command

## Description

Creates a detailed implementation plan for a new Camunda 8 laboratory.

## Usage

```
/plan-lab LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier in format LAB-NNN-descriptive-name (e.g., LAB-001-hello-world)

## Purpose

This command creates a comprehensive implementation plan before starting any coding. It follows the "Plan → Implement" workflow methodology to ensure:
- Clear understanding of requirements
- Proper task breakdown
- Coordinated execution across agents
- Documentation of decisions

## Workflow

When this command is invoked, follow these steps:

### 1. Validate Lab ID

- Verify lab ID follows format: `LAB-NNN-name` (e.g., LAB-001-hello-world)
- Check lab doesn't already exist in `labs/` directory
- Determine the appropriate category:
  - `01-bpmn-basics` for LAB-001 to LAB-009
  - `02-service-tasks` for LAB-010 to LAB-019
  - `03-human-tasks` for LAB-020 to LAB-029
  - `04-advanced-patterns` for LAB-030+

### 2. Gather Requirements

Ask the user for lab details:
- Learning objectives: What should students learn?
- Business scenario: What process will be implemented?
- BPMN elements: Which BPMN elements will be used?
- External integrations: Any API calls or external systems?
- Complexity level: Beginner, Intermediate, or Advanced?

### 3. Create Implementation Plan

Create a detailed plan document in `ai-specs/changes/LAB-XXX-name-plan.md` with:

```markdown
# LAB-XXX: [Lab Name] - Implementation Plan

## Learning Objectives

- Objective 1
- Objective 2
- Objective 3

## Business Scenario

[Description of the real-world process to be implemented]

## BPMN Design

### Process Overview
- Process ID: `[process-id]`
- Start Event: [description]
- End Events: [list]

### Tasks
1. **[Task Name]** (Service Task)
   - Task Type: `[task-type]`
   - Input Variables: `[list]`
   - Output Variables: `[list]`
   - Business Logic: [description]

2. **[Task Name]** (User Task / Other)
   - [details]

### Gateways
- **[Gateway Name]** (Exclusive/Parallel/etc.)
  - Condition: [description]
  - Paths: [list]

### Error Handling
- Error 1: [code] - [description] - [handling strategy]
- Error 2: [code] - [description] - [handling strategy]

## Technical Implementation

### Directory Structure
```
labs/[category]/LAB-XXX-name/
├── diagram/
├── src/
│   ├── workers/
│   ├── services/
│   └── types/
├── test/
│   ├── unit/
│   └── integration/
└── deployment/
```

### Workers to Implement

1. **[Worker Name]** (`[task-type]`)
   - Purpose: [description]
   - Input: [types]
   - Output: [types]
   - Dependencies: [services/APIs]
   - Error Handling: [strategy]

### Services to Implement

1. **[Service Name]**
   - Purpose: [description]
   - Methods: [list]
   - Dependencies: [external APIs, etc.]

### External Dependencies

- API 1: [description, endpoint, auth]
- Library 1: [npm package, version, purpose]

## Testing Strategy

### Unit Tests
- [ ] Worker: [worker-name]
  - Happy path
  - Validation errors
  - Business errors
  - Technical errors
- [ ] Service: [service-name]
  - [test scenarios]

### Integration Tests
- [ ] Full workflow completion
- [ ] Error boundary handling
- [ ] Gateway paths
- [ ] [other scenarios]

## Documentation Requirements

- [ ] Lab README with instructions
- [ ] BPMN diagram with annotations
- [ ] API documentation (if applicable)
- [ ] Troubleshooting guide

## Implementation Sequence

1. **Design Phase** (use `/design-bpmn`)
   - Create BPMN diagram
   - Document process variables
   - Define error events

2. **Implementation Phase** (use `/implement-workers`)
   - Create project structure
   - Implement services (TDD)
   - Implement workers (TDD)
   - Achieve 90%+ coverage

3. **Testing Phase** (use `/test-workflow`)
   - Write integration tests
   - Test all paths
   - Test error scenarios

4. **Deployment Phase** (use `/deploy-workflow`)
   - Create deployment script
   - Test deployment
   - Verify in Operate

5. **Documentation Phase** (use `/document-lab`)
   - Write README
   - Add code comments
   - Create visual aids

## Estimated Complexity

- BPMN Complexity: [Simple/Medium/Complex]
- Implementation Complexity: [Simple/Medium/Complex]
- Testing Complexity: [Simple/Medium/Complex]
- Estimated Total Effort: [X hours/days]

## Success Criteria

- [ ] BPMN diagram is clear and follows standards
- [ ] All workers implement correct task types
- [ ] Test coverage exceeds 90%
- [ ] Integration tests pass
- [ ] Process deploys successfully
- [ ] Documentation is complete
- [ ] Lab runs end-to-end without errors

## Notes and Assumptions

[Any additional notes, assumptions, or considerations]
```

### 4. Review and Confirm

Present the plan to the user and ask for:
- Approval to proceed
- Any modifications needed
- Clarifications on requirements

### 5. Save Plan

Save the plan document to `ai-specs/changes/LAB-XXX-name-plan.md` for reference throughout implementation.

## Example

```bash
/plan-lab LAB-001-hello-world
```

Creates a plan for a simple "Hello World" workflow that:
- Demonstrates basic BPMN structure
- Implements a single service task
- Introduces Zeebe worker concept
- Provides first hands-on experience

## Output

The command should output:
```
✓ Plan created: ai-specs/changes/LAB-001-hello-world-plan.md

Next Steps:
1. Review the plan above
2. Provide feedback or approval
3. Run /design-bpmn LAB-001-hello-world to start implementation
```

## Standards to Follow

- English-only in all documentation
- Follow structure defined in base-standards.mdc
- Reference camunda-standards.mdc for technical patterns
- Align with learning progression (simple → complex)

## Related Commands

- `/design-bpmn` - Next step after planning
- `/implement-workers` - Implementation phase
- `/test-workflow` - Testing phase
- `/deploy-workflow` - Deployment phase
- `/document-lab` - Documentation phase

## Notes

- Planning is mandatory before implementation
- Plans should be detailed enough for another developer to implement
- Plans document decisions for future reference
- Plans help coordinate work across multiple agents
