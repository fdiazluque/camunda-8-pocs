/**
 * Common types for Camunda 8 / Zeebe workflows
 */

/**
 * Worker configuration options
 */
export interface WorkerConfig<TVariables = any, TOutput = any> {
  /**
   * Task type to subscribe to (matches BPMN service task type)
   */
  taskType: string;

  /**
   * Task handler function
   */
  taskHandler: WorkerTaskHandler<TVariables, TOutput>;

  /**
   * Maximum time worker has to complete job (milliseconds)
   * @default 10000
   */
  timeout?: number;

  /**
   * Maximum number of jobs to activate at once
   * @default 5
   */
  maxJobsToActivate?: number;

  /**
   * Polling interval in milliseconds
   * @default 1000
   */
  pollInterval?: number;

  /**
   * Number of retries for failed jobs
   * @default 3
   */
  retries?: number;
}

/**
 * Worker task handler function type
 */
export type WorkerTaskHandler<TVariables = any, TOutput = any> = (
  job: WorkerJob<TVariables>
) => Promise<WorkerJobResult<TOutput>>;

/**
 * Worker job interface
 */
export interface WorkerJob<TVariables = any> {
  /**
   * Unique job key
   */
  key: string;

  /**
   * Task type
   */
  type: string;

  /**
   * Process instance key
   */
  processInstanceKey: string;

  /**
   * BPMN process ID
   */
  bpmnProcessId: string;

  /**
   * Process definition version
   */
  processDefinitionVersion: number;

  /**
   * Element ID from BPMN
   */
  elementId: string;

  /**
   * Element instance key
   */
  elementInstanceKey: string;

  /**
   * Worker name
   */
  worker: string;

  /**
   * Job retries remaining
   */
  retries: number;

  /**
   * Job deadline
   */
  deadline: string;

  /**
   * Process variables
   */
  variables: TVariables;

  /**
   * Custom headers from BPMN
   */
  customHeaders: Record<string, string>;

  /**
   * Complete the job successfully
   */
  complete(output?: any): Promise<void>;

  /**
   * Return a BPMN error (caught by error boundary events)
   */
  error(errorCode: string, errorMessage?: string, variables?: any): Promise<void>;

  /**
   * Fail the job (decrements retries, may create incident)
   */
  fail(errorMessage: string): Promise<void>;

  /**
   * Forward the job to another worker
   */
  forward(): Promise<void>;
}

/**
 * Worker job result
 */
export type WorkerJobResult<TOutput = any> =
  | { type: 'complete'; output: TOutput }
  | { type: 'error'; code: string; message: string; variables?: any }
  | { type: 'fail'; message: string }
  | { type: 'forward' };

/**
 * Process deployment result
 */
export interface ProcessDeployment {
  /**
   * Deployment key
   */
  key: string;

  /**
   * Deployed processes
   */
  processes: ProcessMetadata[];

  /**
   * Deployed decision requirements
   */
  decisionRequirements: any[];

  /**
   * Deployed decisions
   */
  decisions: any[];

  /**
   * Deployed forms
   */
  forms: any[];
}

/**
 * Process metadata
 */
export interface ProcessMetadata {
  /**
   * BPMN process ID
   */
  bpmnProcessId: string;

  /**
   * Process version
   */
  version: number;

  /**
   * Process definition key
   */
  processDefinitionKey: string;

  /**
   * Resource name (BPMN file name)
   */
  resourceName: string;

  /**
   * Checksum
   */
  checksum?: string;
}

/**
 * Process instance creation result
 */
export interface ProcessInstance {
  /**
   * Process instance key
   */
  processInstanceKey: string;

  /**
   * BPMN process ID
   */
  bpmnProcessId: string;

  /**
   * Process version
   */
  version: number;

  /**
   * Process definition key
   */
  processDefinitionKey: string;
}

/**
 * Process instance state
 */
export type ProcessInstanceState =
  | 'ACTIVE'
  | 'COMPLETED'
  | 'TERMINATED'
  | 'INCIDENT';

/**
 * Message publication options
 */
export interface MessagePublicationOptions {
  /**
   * Message name (from BPMN)
   */
  name: string;

  /**
   * Correlation key to match process instance
   */
  correlationKey: string;

  /**
   * Message variables
   */
  variables?: Record<string, any>;

  /**
   * Time to live in milliseconds
   * @default 60000
   */
  timeToLive?: number;

  /**
   * Message ID for deduplication
   */
  messageId?: string;
}

/**
 * BPMN error definition
 */
export interface BpmnError {
  /**
   * Error code (matches BPMN error definition)
   */
  code: string;

  /**
   * Human-readable error message
   */
  message: string;

  /**
   * Additional error variables
   */
  variables?: Record<string, any>;
}

/**
 * Validation result
 */
export interface ValidationResult {
  /**
   * Whether validation passed
   */
  valid: boolean;

  /**
   * Validation errors
   */
  errors: ValidationError[];
}

/**
 * Validation error
 */
export interface ValidationError {
  /**
   * Field name that failed validation
   */
  field: string;

  /**
   * Error message
   */
  message: string;

  /**
   * Error code
   */
  code: string;

  /**
   * Invalid value
   */
  value?: any;
}

/**
 * Service result with success/failure indicator
 */
export type ServiceResult<T = any, E = any> =
  | { success: true; data: T }
  | { success: false; error: E };

/**
 * Async service result
 */
export type AsyncServiceResult<T = any, E = any> = Promise<ServiceResult<T, E>>;

/**
 * Common process variables
 */
export interface BaseProcessVariables {
  /**
   * Correlation ID for tracing
   */
  correlationId?: string;

  /**
   * Business key
   */
  businessKey?: string;

  /**
   * Tenant ID
   */
  tenantId?: string;

  /**
   * User ID who initiated the process
   */
  initiatedBy?: string;

  /**
   * Process start timestamp
   */
  startedAt?: string;
}

/**
 * Incident information
 */
export interface Incident {
  /**
   * Incident key
   */
  key: string;

  /**
   * Process instance key
   */
  processInstanceKey: string;

  /**
   * Process definition key
   */
  processDefinitionKey: string;

  /**
   * Element ID where incident occurred
   */
  elementId: string;

  /**
   * Element instance key
   */
  elementInstanceKey: string;

  /**
   * Job key (if job-related)
   */
  jobKey?: string;

  /**
   * Incident type
   */
  type: string;

  /**
   * Error message
   */
  errorMessage: string;

  /**
   * Creation timestamp
   */
  createdAt: string;
}

/**
 * Zeebe topology information
 */
export interface ZeebeTopology {
  /**
   * List of brokers
   */
  brokers: ZeebeBroker[];

  /**
   * Cluster size
   */
  clusterSize: number;

  /**
   * Total number of partitions
   */
  partitionsCount: number;

  /**
   * Replication factor
   */
  replicationFactor: number;

  /**
   * Gateway version
   */
  gatewayVersion: string;
}

/**
 * Zeebe broker information
 */
export interface ZeebeBroker {
  /**
   * Broker node ID
   */
  nodeId: number;

  /**
   * Broker host
   */
  host: string;

  /**
   * Broker port
   */
  port: number;

  /**
   * Partitions on this broker
   */
  partitions: ZeebePartition[];

  /**
   * Broker version
   */
  version: string;
}

/**
 * Zeebe partition information
 */
export interface ZeebePartition {
  /**
   * Partition ID
   */
  partitionId: number;

  /**
   * Partition role (LEADER, FOLLOWER, INACTIVE)
   */
  role: 'LEADER' | 'FOLLOWER' | 'INACTIVE';

  /**
   * Health status
   */
  health: 'HEALTHY' | 'UNHEALTHY' | 'DEAD';
}

/**
 * Worker metrics
 */
export interface WorkerMetrics {
  /**
   * Worker name/task type
   */
  workerName: string;

  /**
   * Total jobs activated
   */
  jobsActivated: number;

  /**
   * Total jobs completed
   */
  jobsCompleted: number;

  /**
   * Total jobs failed
   */
  jobsFailed: number;

  /**
   * Total BPMN errors returned
   */
  bpmnErrors: number;

  /**
   * Average job processing time (ms)
   */
  avgProcessingTime: number;

  /**
   * Last activity timestamp
   */
  lastActivityAt: string;
}

/**
 * Type guard to check if a result is successful
 */
export function isSuccess<T, E>(
  result: ServiceResult<T, E>
): result is { success: true; data: T } {
  return result.success === true;
}

/**
 * Type guard to check if a result is a failure
 */
export function isFailure<T, E>(
  result: ServiceResult<T, E>
): result is { success: false; error: E } {
  return result.success === false;
}
