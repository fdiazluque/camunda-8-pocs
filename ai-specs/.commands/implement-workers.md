# Implement Workers Command

## Description

Implements Zeebe workers and supporting code for a laboratory using Test-Driven Development (TDD).

## Usage

```
/implement-workers LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier with existing plan and BPMN diagram (e.g., LAB-001-hello-world)

## Purpose

This command invokes the **Worker Developer Agent** to implement all workers, services, and business logic required by the BPMN diagram, following strict TDD methodology.

## Prerequisites

- Implementation plan exists: `ai-specs/changes/LAB-XXX-name-plan.md`
- BPMN diagram exists: `labs/[category]/LAB-XXX-name/diagram/workflow.bpmn`
- Design phase is marked complete
- Lab directory structure exists

## Workflow

When this command is invoked:

### 1. Verify Prerequisites

- Check plan and BPMN files exist
- Read task types from BPMN diagram
- Verify lab directory structure
- Check Camunda 8 infrastructure is running (optional)

### 2. Invoke Worker Developer Agent

Call the **worker-developer** agent with context:
- Task types from BPMN diagram
- Requirements from implementation plan
- Variable definitions from BPMN documentation
- Error handling requirements

### 3. Set Up Lab Package

Create or update `package.json`:

```json
{
  "name": "@lab/LAB-XXX-name",
  "version": "1.0.0",
  "description": "[Lab description]",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "test:unit": "jest --testPathPattern=unit",
    "test:integration": "jest --testPathPattern=integration",
    "test:coverage": "jest --coverage",
    "test:watch": "jest --watch",
    "dev": "ts-node src/index.ts",
    "deploy": "ts-node deployment/deploy.ts",
    "start": "ts-node scripts/start-instance.ts",
    "lint": "eslint src test --ext .ts",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\""
  },
  "dependencies": {
    "@shared/camunda-client": "*",
    "@shared/logger": "*",
    "zeebe-node": "^8.3.0"
  },
  "devDependencies": {
    "@types/jest": "^29.5.0",
    "@types/node": "^20.0.0",
    "jest": "^29.5.0",
    "ts-jest": "^29.1.0",
    "typescript": "^5.0.0",
    "ts-node": "^10.9.0"
  }
}
```

Create `tsconfig.json`:

```json
{
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": ".",
    "paths": {
      "@shared/*": ["../../../shared/src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

### 4. Follow TDD Cycle

For each worker, follow strict TDD:

#### Step 1: Write Failing Test

Create `test/unit/workers/[worker-name].test.ts`:

```typescript
import { createWorkerName } from '../../../src/workers/worker-name';
import { ServiceName } from '../../../src/services/service-name';

describe('WorkerName', () => {
  let mockService: jest.Mocked<ServiceName>;
  let mockClient: any;
  let mockJob: any;

  beforeEach(() => {
    mockService = {
      methodName: jest.fn(),
    } as any;

    mockClient = {
      createWorker: jest.fn((config) => ({
        handler: config.taskHandler,
      })),
    };

    mockJob = {
      key: '123456',
      variables: {
        // Input variables from BPMN
      },
      complete: jest.fn(),
      error: jest.fn(),
    };
  });

  describe('Happy Path', () => {
    it('should complete job with valid input', async () => {
      // Arrange
      mockService.methodName.mockResolvedValue({
        // Expected service response
      });

      // Act
      const worker = createWorkerName(mockClient, mockService);
      await worker.handler(mockJob);

      // Assert
      expect(mockService.methodName).toHaveBeenCalledWith(
        // Expected parameters
      );
      expect(mockJob.complete).toHaveBeenCalledWith({
        // Expected output variables
      });
      expect(mockJob.error).not.toHaveBeenCalled();
    });
  });

  describe('Validation', () => {
    it('should return error for invalid input', async () => {
      // Test input validation
    });
  });

  describe('Business Errors', () => {
    it('should return BPMN error for business error', async () => {
      // Test business error handling
    });
  });

  describe('Technical Errors', () => {
    it('should throw error for technical failure', async () => {
      // Test technical error handling (creates incident)
    });
  });
});
```

Run test - it should fail:
```bash
npm test
```

#### Step 2: Implement Minimum Code

##### Create Type Definitions

`src/types/[domain].types.ts`:

```typescript
export interface WorkerNameInput {
  field1: string;
  field2: number;
  field3?: boolean;
}

export interface WorkerNameOutput {
  result: string;
  status: 'success' | 'failed';
}

export interface ServiceRequest {
  // Service layer types
}

export interface ServiceResponse {
  // Service layer types
}
```

##### Create Service Layer

`src/services/service-name.ts`:

```typescript
import { ServiceRequest, ServiceResponse } from '../types/domain.types';

export class ServiceName {
  async methodName(request: ServiceRequest): Promise<ServiceResponse> {
    // Business logic implementation
    // No Zeebe dependencies
    // Easily testable

    return {
      // Response
    };
  }
}
```

##### Create Service Tests

`test/unit/services/service-name.test.ts`:

```typescript
import { ServiceName } from '../../../src/services/service-name';

describe('ServiceName', () => {
  let service: ServiceName;

  beforeEach(() => {
    service = new ServiceName();
  });

  it('should process request successfully', async () => {
    // Arrange
    const request = {
      // Test data
    };

    // Act
    const result = await service.methodName(request);

    // Assert
    expect(result).toEqual({
      // Expected result
    });
  });

  it('should handle edge case', async () => {
    // Test edge cases
  });
});
```

##### Create Worker

`src/workers/worker-name.ts`:

```typescript
import { ZBClient } from 'zeebe-node';
import { ServiceName } from '../services/service-name';
import { WorkerNameInput, WorkerNameOutput } from '../types/domain.types';

export function createWorkerName(
  client: ZBClient,
  service: ServiceName = new ServiceName()
) {
  return client.createWorker<WorkerNameInput, WorkerNameOutput>({
    taskType: 'task-type-from-bpmn',
    taskHandler: async (job) => {
      try {
        // 1. Extract and validate input
        const { field1, field2, field3 } = job.variables;

        if (!field1 || field1.trim() === '') {
          return job.error('VALIDATION_ERROR', 'field1 is required');
        }

        if (field2 <= 0) {
          return job.error('VALIDATION_ERROR', 'field2 must be positive');
        }

        // 2. Call service layer
        const result = await service.methodName({
          field1,
          field2,
          field3: field3 ?? false,
        });

        // 3. Handle business errors
        if (result.status === 'failed') {
          return job.error('BUSINESS_ERROR', result.message, {
            details: result.details,
          });
        }

        // 4. Complete job with output
        return job.complete({
          result: result.data,
          status: 'success',
        });
      } catch (error) {
        // 5. Technical errors create incidents
        console.error(`Worker error for job ${job.key}:`, error);
        throw error;
      }
    },
    timeout: 10000,
    maxJobsToActivate: 5,
    pollInterval: 1000,
  });
}
```

Run tests - they should pass:
```bash
npm test
```

#### Step 3: Refactor

- Extract duplicated logic
- Improve type safety
- Add helper functions if needed
- Ensure all tests still pass

### 5. Create Main Entry Point

`src/index.ts`:

```typescript
import { ZBClient } from 'zeebe-node';
import { createWorker1 } from './workers/worker-1';
import { createWorker2 } from './workers/worker-2';

async function startWorkers() {
  const client = new ZBClient({
    gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
    useTLS: false,
  });

  console.log('Starting workers for LAB-XXX-name...');

  const workers = [
    createWorker1(client),
    createWorker2(client),
  ];

  console.log(`✓ ${workers.length} workers started`);
  console.log('Workers are now polling for jobs...');

  // Graceful shutdown
  const gracefulShutdown = async () => {
    console.log('\nShutting down workers...');
    for (const worker of workers) {
      await worker.close();
    }
    await client.close();
    console.log('✓ Workers stopped');
    process.exit(0);
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
}

startWorkers().catch((error) => {
  console.error('Failed to start workers:', error);
  process.exit(1);
});
```

### 6. Create Integration Tests

`test/integration/workflow.test.ts`:

```typescript
import { ZBClient } from 'zeebe-node';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('LAB-XXX Workflow Integration', () => {
  let client: ZBClient;
  let workers: any[] = [];

  beforeAll(async () => {
    client = new ZBClient({
      gatewayAddress: 'localhost:26500',
      useTLS: false,
    });

    // Deploy process
    const bpmnPath = join(__dirname, '../../diagram/workflow.bpmn');
    await client.deployProcess(bpmnPath);
  });

  afterAll(async () => {
    for (const worker of workers) {
      await worker.close();
    }
    await client.close();
  });

  it('should complete workflow successfully', async () => {
    // Start workers
    // Create process instance
    // Wait for completion
    // Verify results
  });

  it('should handle error path', async () => {
    // Test error scenarios
  });
});
```

### 7. Verify Code Quality

Run all quality checks:

```bash
# Run all tests
npm test

# Check coverage (must be 90%+)
npm run test:coverage

# Build TypeScript
npm run build

# Lint code
npm run lint
```

Verify:
- [ ] All tests pass
- [ ] Coverage exceeds 90% for branches, functions, lines, statements
- [ ] TypeScript compilation succeeds
- [ ] No linting errors
- [ ] No `any` types used
- [ ] All code is in English
- [ ] Worker types match BPMN task types

### 8. Update Implementation Status

Mark implementation phase complete in plan file.

## Output

The command should output:
```
✓ Lab package configured
✓ Worker 1 implemented (task-type-1) - 95% coverage
✓ Worker 2 implemented (task-type-2) - 92% coverage
✓ Service layer implemented - 98% coverage
✓ Integration tests created

Test Summary:
  Total Tests: X passed, 0 failed
  Coverage:
    Branches: 95%
    Functions: 96%
    Lines: 94%
    Statements: 94%

Quality Checks:
  ✓ TypeScript compilation
  ✓ Linting
  ✓ 90%+ coverage achieved

Next Steps:
1. Review implementation
2. Run integration tests with Camunda 8
3. Run /test-workflow LAB-XXX-name for comprehensive testing
```

## Standards to Follow

- `ai-specs/specs/worker-standards.mdc`
- `ai-specs/specs/testing-standards.mdc`
- `ai-specs/specs/camunda-standards.mdc`
- `ai-specs/specs/base-standards.mdc`
- Test-Driven Development (TDD)
- 90%+ test coverage requirement

## Related Commands

- `/design-bpmn` - Previous step
- `/test-workflow` - Next step
- `/deploy-workflow` - Deployment
- `/document-lab` - Documentation

## Best Practices

- Write tests first (TDD)
- Keep workers thin, move logic to services
- Always validate inputs
- Distinguish BPMN errors from technical errors
- Use meaningful variable names
- Follow three-layer architecture
- Achieve high test coverage
- Make code easy to test

## Troubleshooting

**Issue**: Tests not found
- **Solution**: Check test file naming (`*.test.ts`)

**Issue**: Coverage below 90%
- **Solution**: Add tests for uncovered branches

**Issue**: TypeScript errors
- **Solution**: Enable strict mode, fix type issues

**Issue**: Worker types don't match BPMN
- **Solution**: Review BPMN diagram, update task types

## Notes

- Implementation must follow TDD strictly
- No code should be written before tests
- All workers must be thoroughly tested
- Services should be framework-agnostic
- Integration tests verify end-to-end behavior
