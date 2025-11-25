# Test Workflow Command

## Description

Creates comprehensive test suites for a laboratory workflow, ensuring all paths, error scenarios, and edge cases are covered.

## Usage

```
/test-workflow LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier with existing implementation (e.g., LAB-001-hello-world)

## Purpose

This command invokes the **Workflow Tester Agent** to create additional tests beyond unit tests, ensuring comprehensive workflow validation and 90%+ code coverage.

## Prerequisites

- Implementation plan exists
- BPMN diagram exists
- Workers are implemented
- Unit tests exist and pass
- Camunda 8 infrastructure is running (for integration tests)

## Workflow

When this command is invoked:

### 1. Verify Prerequisites

- Check that workers are implemented
- Verify unit tests exist and pass
- Check Camunda 8 is accessible (for integration tests)
- Read BPMN diagram to identify all paths

### 2. Invoke Workflow Tester Agent

Call the **workflow-tester** agent with context:
- BPMN diagram structure
- Worker implementations
- Process variables
- Gateway conditions
- Error scenarios

### 3. Analyze Test Coverage Gaps

Run coverage analysis:

```bash
npm run test:coverage
```

Identify:
- Uncovered branches
- Untested error paths
- Missing edge cases
- Gateway paths not tested
- Error boundaries not validated

### 4. Create Additional Unit Tests

For each coverage gap, create targeted unit tests:

#### Edge Case Tests

```typescript
describe('Edge Cases', () => {
  it('should handle empty string input', async () => {
    mockJob.variables.field = '';
    await worker.handler(mockJob);
    expect(mockJob.error).toHaveBeenCalledWith(
      'VALIDATION_ERROR',
      expect.stringContaining('empty')
    );
  });

  it('should handle maximum boundary value', async () => {
    mockJob.variables.amount = Number.MAX_SAFE_INTEGER;
    // Test handling
  });

  it('should handle minimum boundary value', async () => {
    mockJob.variables.amount = 0;
    // Test handling
  });

  it('should handle null values', async () => {
    mockJob.variables.optional = null;
    // Test handling
  });

  it('should handle undefined values', async () => {
    delete mockJob.variables.optional;
    // Test handling
  });
});
```

#### Concurrent Execution Tests

```typescript
describe('Concurrent Execution', () => {
  it('should handle multiple jobs concurrently', async () => {
    const jobs = [mockJob1, mockJob2, mockJob3];
    const promises = jobs.map(job => worker.handler(job));
    await Promise.all(promises);

    expect(mockJob1.complete).toHaveBeenCalled();
    expect(mockJob2.complete).toHaveBeenCalled();
    expect(mockJob3.complete).toHaveBeenCalled();
  });
});
```

#### Timeout Tests

```typescript
describe('Timeout Handling', () => {
  it('should timeout after configured duration', async () => {
    jest.useFakeTimers();

    mockService.method.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 20000))
    );

    const promise = worker.handler(mockJob);
    jest.advanceTimersByTime(10000);

    await expect(promise).rejects.toThrow('timeout');

    jest.useRealTimers();
  });
});
```

### 5. Create Comprehensive Integration Tests

#### Happy Path Test

```typescript
describe('Happy Path Integration', () => {
  it('should complete full workflow successfully', async () => {
    // Arrange - Deploy and start workers
    const bpmnPath = join(__dirname, '../../diagram/workflow.bpmn');
    await client.deployProcess(bpmnPath);

    const workers = [
      createWorker1(client),
      createWorker2(client),
      createWorker3(client),
    ];

    // Act - Create process instance
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id',
      variables: {
        input1: 'value1',
        input2: 100,
      },
    });

    // Wait for completion
    await waitForProcessCompletion(client, instance.processInstanceKey);

    // Assert - Verify outcome
    const variables = await getProcessVariables(
      client,
      instance.processInstanceKey
    );

    expect(variables.output1).toBe('expected-value');
    expect(variables.status).toBe('completed');

    // Cleanup
    for (const worker of workers) {
      await worker.close();
    }
  });
});
```

#### Gateway Path Tests

```typescript
describe('Gateway Paths', () => {
  it('should follow path A when condition is true', async () => {
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id',
      variables: {
        amount: 50, // Below threshold
      },
    });

    await waitForProcessCompletion(client, instance.processInstanceKey);

    const variables = await getProcessVariables(
      client,
      instance.processInstanceKey
    );

    expect(variables.pathTaken).toBe('path-a');
    expect(variables.autoApproved).toBe(true);
  });

  it('should follow path B when condition is false', async () => {
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id',
      variables: {
        amount: 5000, // Above threshold
      },
    });

    // Should wait for manual approval
    await sleep(2000);

    // Complete approval task
    const tasks = await getActiveTasks(client, instance.processInstanceKey);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].type).toBe('approve-request');

    // Complete the task
    await completeDirect(client, tasks[0].key, { approved: true });

    await waitForProcessCompletion(client, instance.processInstanceKey);

    const variables = await getProcessVariables(
      client,
      instance.processInstanceKey
    );

    expect(variables.pathTaken).toBe('path-b');
    expect(variables.manuallyApproved).toBe(true);
  });
});
```

#### Error Boundary Tests

```typescript
describe('Error Boundary Handling', () => {
  it('should catch BPMN error and follow error path', async () => {
    // Arrange - Worker that returns BPMN error
    const errorWorker = client.createWorker({
      taskType: 'process-payment',
      taskHandler: async (job) => {
        return job.error('PAYMENT_DECLINED', 'Insufficient funds');
      },
    });

    // Act - Start instance
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id',
      variables: { amount: 100 },
    });

    await waitForProcessCompletion(client, instance.processInstanceKey);

    // Assert - Verify error was handled
    const variables = await getProcessVariables(
      client,
      instance.processInstanceKey
    );

    expect(variables.errorHandled).toBe(true);
    expect(variables.errorType).toBe('PAYMENT_DECLINED');

    await errorWorker.close();
  });

  it('should create incident for technical error', async () => {
    // Arrange - Worker that throws error
    const faultyWorker = client.createWorker({
      taskType: 'process-payment',
      taskHandler: async (job) => {
        throw new Error('Database connection failed');
      },
    });

    // Act - Start instance
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id',
      variables: { amount: 100 },
    });

    // Wait for incident
    await sleep(3000);

    // Assert - Verify incident was created
    const incidents = await getProcessIncidents(
      client,
      instance.processInstanceKey
    );

    expect(incidents).toHaveLength(1);
    expect(incidents[0].errorMessage).toContain('Database connection failed');

    await faultyWorker.close();
  });
});
```

#### Parallel Gateway Tests

```typescript
describe('Parallel Execution', () => {
  it('should execute parallel tasks concurrently', async () => {
    const executionOrder: string[] = [];

    // Create workers that track execution
    const worker1 = client.createWorker({
      taskType: 'task-a',
      taskHandler: async (job) => {
        executionOrder.push('task-a-start');
        await sleep(1000);
        executionOrder.push('task-a-end');
        return job.complete({});
      },
    });

    const worker2 = client.createWorker({
      taskType: 'task-b',
      taskHandler: async (job) => {
        executionOrder.push('task-b-start');
        await sleep(1000);
        executionOrder.push('task-b-end');
        return job.complete({});
      },
    });

    const instance = await client.createProcessInstance({
      bpmnProcessId: 'parallel-process',
      variables: {},
    });

    await waitForProcessCompletion(client, instance.processInstanceKey);

    // Verify tasks executed in parallel (both started before any ended)
    const taskAStartIndex = executionOrder.indexOf('task-a-start');
    const taskBStartIndex = executionOrder.indexOf('task-b-start');
    const taskAEndIndex = executionOrder.indexOf('task-a-end');
    const taskBEndIndex = executionOrder.indexOf('task-b-end');

    expect(taskAStartIndex).toBeLessThan(taskAEndIndex);
    expect(taskBStartIndex).toBeLessThan(taskBEndIndex);
    expect(Math.abs(taskAStartIndex - taskBStartIndex)).toBeLessThan(2);

    await worker1.close();
    await worker2.close();
  });
});
```

#### Message Correlation Tests

```typescript
describe('Message Correlation', () => {
  it('should correlate message to correct process instance', async () => {
    // Start multiple instances
    const instance1 = await client.createProcessInstance({
      bpmnProcessId: 'message-process',
      variables: { orderId: 'ORDER-001' },
    });

    const instance2 = await client.createProcessInstance({
      bpmnProcessId: 'message-process',
      variables: { orderId: 'ORDER-002' },
    });

    // Wait for instances to reach message catch event
    await sleep(2000);

    // Send message to specific instance
    await client.publishMessage({
      name: 'payment-received',
      correlationKey: 'ORDER-001',
      variables: { paymentId: 'PAY-123' },
    });

    // Verify only instance1 received the message
    await waitForProcessCompletion(client, instance1.processInstanceKey);

    const vars1 = await getProcessVariables(client, instance1.processInstanceKey);
    expect(vars1.paymentId).toBe('PAY-123');

    // instance2 should still be waiting
    const state2 = await getProcessState(client, instance2.processInstanceKey);
    expect(state2).toBe('ACTIVE');
  });
});
```

### 6. Create Performance Tests (Optional)

```typescript
describe('Performance', () => {
  it('should handle high throughput', async () => {
    const instanceCount = 100;
    const instances = [];

    const start = Date.now();

    // Create many instances
    for (let i = 0; i < instanceCount; i++) {
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'process-id',
        variables: { index: i },
      });
      instances.push(instance);
    }

    // Wait for all to complete
    await Promise.all(
      instances.map(i => waitForProcessCompletion(client, i.processInstanceKey))
    );

    const duration = Date.now() - start;
    const throughput = instanceCount / (duration / 1000);

    console.log(`Processed ${instanceCount} instances in ${duration}ms`);
    console.log(`Throughput: ${throughput.toFixed(2)} instances/sec`);

    expect(duration).toBeLessThan(30000); // Should complete within 30 seconds
  });
});
```

### 7. Run Complete Test Suite

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration
```

### 8. Generate Coverage Report

Analyze coverage report:

```bash
# Generate HTML coverage report
npm run test:coverage

# Open report
open coverage/lcov-report/index.html
```

Verify all metrics are 90%+:
- Branches
- Functions
- Lines
- Statements

### 9. Document Test Scenarios

Create `test/README.md`:

```markdown
# Test Documentation

## Test Coverage

Current coverage: XX%

- Branches: XX%
- Functions: XX%
- Lines: XX%
- Statements: XX%

## Unit Tests

### Worker Tests
- [x] Happy path
- [x] Input validation
- [x] Business errors
- [x] Technical errors
- [x] Edge cases

### Service Tests
- [x] Business logic
- [x] Error handling
- [x] Edge cases

## Integration Tests

### Workflow Paths
- [x] Happy path completion
- [x] Gateway path A
- [x] Gateway path B
- [x] Default path

### Error Handling
- [x] BPMN error boundaries
- [x] Technical error incidents
- [x] Error recovery

### Advanced Scenarios
- [x] Parallel execution
- [x] Message correlation
- [x] Compensation flow

## Running Tests

```bash
# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# With coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Test Data

Test data is defined in `test/fixtures/`:
- `valid-inputs.json` - Valid test inputs
- `invalid-inputs.json` - Invalid inputs for validation
- `error-scenarios.json` - Error test cases
```

## Output

The command should output:
```
✓ Test coverage analysis complete
✓ Additional unit tests created (X tests)
✓ Integration tests created (Y tests)
✓ Edge case tests added
✓ Error path tests added

Test Summary:
  Total Tests: Z passed, 0 failed
  Test Suites: N passed
  Time: Xs

Coverage Report:
  Branches: 94% (target: 90%)
  Functions: 96% (target: 90%)
  Lines: 95% (target: 90%)
  Statements: 95% (target: 90%)

✓ All coverage targets met

Test Documentation:
  Created: test/README.md

Next Steps:
1. Review coverage report
2. Run /deploy-workflow LAB-XXX-name to deploy
3. Verify in Camunda Operate
```

## Standards to Follow

- `ai-specs/specs/testing-standards.mdc`
- `ai-specs/specs/worker-standards.mdc`
- 90%+ coverage requirement
- AAA pattern for all tests

## Related Commands

- `/implement-workers` - Previous step
- `/deploy-workflow` - Next step
- `/document-lab` - Final documentation

## Best Practices

- Test behavior, not implementation
- Use descriptive test names
- Follow AAA pattern
- Test all paths and edge cases
- Make tests independent
- Use realistic test data
- Keep tests maintainable

## Troubleshooting

**Issue**: Coverage below 90%
- **Solution**: Identify uncovered branches, add tests

**Issue**: Integration tests fail
- **Solution**: Verify Camunda 8 is running, check logs

**Issue**: Tests are flaky
- **Solution**: Remove time dependencies, use proper waits

**Issue**: Tests too slow
- **Solution**: Optimize setup/teardown, run unit tests separately

## Notes

- Aim for comprehensive coverage, not just 90%
- Tests serve as documentation
- Integration tests require running infrastructure
- Performance tests are optional but valuable
