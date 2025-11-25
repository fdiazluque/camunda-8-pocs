/**
 * Shared utilities for Camunda 8 POC labs
 *
 * This package provides common utilities, types, and helpers
 * for working with Camunda 8 and Zeebe.
 */

// Camunda client utilities
export {
  createCamundaClient,
  createCamundaClientFromEnv,
  checkZeebeHealth,
  closeCamundaClient,
  setupGracefulShutdown,
  type CamundaClientConfig,
} from './camunda-client';

// Logger utilities
export {
  logger,
  createChildLogger,
  createWorkerLogger,
  logJobActivated,
  logJobCompleted,
  logJobError,
  logJobFailure,
  logProcessInstanceCreated,
  logProcessDeployed,
  configureLogger,
  silenceLogger,
  restoreLogger,
  type LogLevel,
  type LoggerConfig,
} from './logger';

// Test helpers
export {
  createMockJob,
  createMockZBClient,
  waitForCondition,
  sleep,
  waitForProcessState,
  waitForProcessCompletion,
  retryWithBackoff,
  expectWorkerToComplete,
  expectWorkerToError,
  expectWorkerToThrow,
  spyOnConsole,
  type MockJob,
  type MockZBClient,
} from './test-helpers';

// Type definitions
export {
  type WorkerConfig,
  type WorkerTaskHandler,
  type WorkerJob,
  type WorkerJobResult,
  type ProcessDeployment,
  type ProcessMetadata,
  type ProcessInstance,
  type ProcessInstanceState,
  type MessagePublicationOptions,
  type BpmnError,
  type ValidationResult,
  type ValidationError,
  type ServiceResult,
  type AsyncServiceResult,
  type BaseProcessVariables,
  type Incident,
  type ZeebeTopology,
  type ZeebeBroker,
  type ZeebePartition,
  type WorkerMetrics,
  isSuccess,
  isFailure,
} from './camunda-types';
