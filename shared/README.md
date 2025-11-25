# Shared Utilities

Common utilities and helpers for Camunda 8 POC laboratories.

## Overview

This package provides reusable components for all labs:
- **Camunda Client**: Configured Zeebe client creation and management
- **Logger**: Structured logging with Winston
- **Test Helpers**: Utilities for testing workers and workflows
- **Type Definitions**: Shared TypeScript types

## Installation

This is a workspace package referenced by all labs:

```json
{
  "dependencies": {
    "@shared/camunda-utils": "*"
  }
}
```

## Usage

### Camunda Client

Create and configure Zeebe clients:

```typescript
import { createCamundaClient, setupGracefulShutdown } from '@shared/camunda-utils';

// Local development (default)
const client = createCamundaClient();

// Custom configuration
const client = createCamundaClient({
  gatewayAddress: 'my-cluster.camunda.io:443',
  useTLS: true,
});

// From environment variables
const client = createCamundaClientFromEnv();

// Setup graceful shutdown
setupGracefulShutdown(client, async () => {
  console.log('Cleaning up workers...');
  // Close workers
});
```

### Logger

Structured logging for workers and services:

```typescript
import {
  logger,
  createWorkerLogger,
  logJobActivated,
  logJobCompleted,
} from '@shared/camunda-utils';

// General logging
logger.info('Application started');
logger.error('Error occurred', { error });

// Worker logging
const workerLogger = createWorkerLogger('process-payment');
workerLogger.info('Processing job', { jobKey: '123' });

// Convenience functions
logJobActivated('process-payment', '123', { amount: 100 });
logJobCompleted('process-payment', '123', { paymentId: 'PAY-123' });
```

### Test Helpers

Utilities for testing workers and workflows:

```typescript
import {
  createMockJob,
  createMockZBClient,
  expectWorkerToComplete,
  expectWorkerToError,
  waitForProcessCompletion,
} from '@shared/camunda-utils';

describe('PaymentWorker', () => {
  it('should complete job with valid input', async () => {
    // Create mock job
    const mockJob = createMockJob({
      amount: 100,
      currency: 'USD',
    });

    // Test worker
    await worker.handler(mockJob);

    expect(mockJob.complete).toHaveBeenCalledWith({
      paymentId: 'PAY-123',
    });
  });

  it('should return error for invalid input', async () => {
    await expectWorkerToError(
      worker.handler,
      { amount: -10, currency: 'USD' },
      'VALIDATION_ERROR',
      'Amount must be positive'
    );
  });
});

// Integration tests
describe('Payment Workflow', () => {
  it('should complete workflow', async () => {
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'payment-process',
      variables: { amount: 100 },
    });

    const completed = await waitForProcessCompletion(
      client,
      instance.processInstanceKey
    );

    expect(completed).toBe(true);
  });
});
```

### Type Definitions

Shared TypeScript types for type safety:

```typescript
import {
  type WorkerJob,
  type ServiceResult,
  isSuccess,
  isFailure,
} from '@shared/camunda-utils';

// Worker implementation with types
export function createPaymentWorker(
  client: ZBClient,
  service: PaymentService
) {
  return client.createWorker<PaymentInput, PaymentOutput>({
    taskType: 'process-payment',
    taskHandler: async (job: WorkerJob<PaymentInput>) => {
      const result = await service.process(job.variables);

      if (isSuccess(result)) {
        return job.complete(result.data);
      } else {
        return job.error('PAYMENT_FAILED', result.error.message);
      }
    },
  });
}
```

## API Reference

### Camunda Client

#### `createCamundaClient(config?: CamundaClientConfig): ZBClient`

Creates a configured Zeebe client.

**Options:**
- `gatewayAddress`: Zeebe gateway address (default: 'localhost:26500')
- `useTLS`: Use TLS connection (default: false)
- `oAuth`: OAuth configuration for Camunda Cloud
- `retry`: Enable retries (default: true)
- `maxRetries`: Maximum retry attempts (default: 3)
- `logLevel`: Log verbosity (default: 'INFO')

#### `createCamundaClientFromEnv(): ZBClient`

Creates client from environment variables.

**Environment Variables:**
- `ZEEBE_ADDRESS` or `ZEEBE_GATEWAY_ADDRESS`
- `ZEEBE_CLIENT_ID`
- `ZEEBE_CLIENT_SECRET`
- `ZEEBE_AUTHORIZATION_SERVER_URL`
- `ZEEBE_TOKEN_AUDIENCE`
- `ZEEBE_INSECURE_CONNECTION`

#### `checkZeebeHealth(client: ZBClient): Promise<boolean>`

Checks if Zeebe is accessible and healthy.

#### `setupGracefulShutdown(client: ZBClient, onShutdown?: () => Promise<void>): void`

Sets up graceful shutdown handlers (SIGINT, SIGTERM).

### Logger

#### `logger`

Default Winston logger instance.

**Methods:**
- `logger.info(message, meta?)`
- `logger.warn(message, meta?)`
- `logger.error(message, meta?)`
- `logger.debug(message, meta?)`

#### `createWorkerLogger(workerName: string): Logger`

Creates a logger with worker context.

#### `logJobActivated(workerName, jobKey, variables?): void`

Logs job activation.

#### `logJobCompleted(workerName, jobKey, output?): void`

Logs job completion.

#### `logJobError(workerName, jobKey, errorCode, errorMessage, variables?): void`

Logs BPMN error.

#### `logJobFailure(workerName, jobKey, error): void`

Logs job failure (incident).

#### `configureLogger(config: LoggerConfig): void`

Reconfigures the global logger.

#### `silenceLogger(): void` / `restoreLogger(): void`

Silence/restore logger (useful for tests).

### Test Helpers

#### `createMockJob<TVariables, TOutput>(variables, options?): MockJob`

Creates a mock Zeebe job for testing.

#### `createMockZBClient(): MockZBClient`

Creates a mock Zeebe client for testing.

#### `waitForCondition(condition, timeout?, interval?): Promise<boolean>`

Waits for a condition to be true.

#### `waitForProcessCompletion(client, instanceKey, timeout?): Promise<boolean>`

Waits for a process instance to complete.

#### `expectWorkerToComplete(handler, variables, expectedOutput): Promise<void>`

Asserts worker completes with expected output.

#### `expectWorkerToError(handler, variables, errorCode, errorMessage?): Promise<void>`

Asserts worker returns BPMN error.

#### `expectWorkerToThrow(handler, variables, errorMessage?): Promise<void>`

Asserts worker throws error (incident).

#### `sleep(ms: number): Promise<void>`

Sleeps for specified milliseconds.

#### `retryWithBackoff(operation, maxRetries?, initialDelay?): Promise<T>`

Retries an operation with exponential backoff.

### Type Definitions

See [camunda-types.ts](./src/camunda-types.ts) for complete type definitions.

**Key Types:**
- `WorkerJob<TVariables>`: Zeebe job interface
- `ServiceResult<T, E>`: Success/failure result type
- `ValidationResult`: Validation result with errors
- `ProcessInstance`: Process instance information
- `BpmnError`: BPMN error definition

**Type Guards:**
- `isSuccess(result)`: Checks if ServiceResult is successful
- `isFailure(result)`: Checks if ServiceResult failed

## Development

### Build

```bash
npm run build
```

### Test

```bash
npm test
npm run test:coverage
```

### Lint

```bash
npm run lint
```

## Examples

### Complete Worker Example

```typescript
import {
  createCamundaClient,
  createWorkerLogger,
  logJobActivated,
  logJobCompleted,
  logJobError,
  type WorkerJob,
} from '@shared/camunda-utils';

interface PaymentInput {
  amount: number;
  currency: string;
}

interface PaymentOutput {
  paymentId: string;
  status: 'approved' | 'declined';
}

const client = createCamundaClient();
const logger = createWorkerLogger('process-payment');

client.createWorker<PaymentInput, PaymentOutput>({
  taskType: 'process-payment',
  taskHandler: async (job: WorkerJob<PaymentInput>) => {
    logJobActivated('process-payment', job.key, job.variables);

    try {
      const { amount, currency } = job.variables;

      if (amount <= 0) {
        logJobError('process-payment', job.key, 'INVALID_AMOUNT', 'Amount must be positive');
        return job.error('INVALID_AMOUNT', 'Amount must be positive');
      }

      // Process payment
      const paymentId = await processPayment(amount, currency);

      const output: PaymentOutput = {
        paymentId,
        status: 'approved',
      };

      logJobCompleted('process-payment', job.key, output);
      return job.complete(output);
    } catch (error) {
      logger.error('Payment processing failed', { error });
      throw error;
    }
  },
});
```

### Complete Test Example

```typescript
import {
  createMockJob,
  expectWorkerToComplete,
  expectWorkerToError,
} from '@shared/camunda-utils';

describe('PaymentWorker', () => {
  it('should complete with valid payment', async () => {
    await expectWorkerToComplete(
      paymentWorker.taskHandler,
      { amount: 100, currency: 'USD' },
      { paymentId: 'PAY-123', status: 'approved' }
    );
  });

  it('should return error for invalid amount', async () => {
    await expectWorkerToError(
      paymentWorker.taskHandler,
      { amount: -10, currency: 'USD' },
      'INVALID_AMOUNT'
    );
  });
});
```

## License

MIT
