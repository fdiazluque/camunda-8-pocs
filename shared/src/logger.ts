import winston from 'winston';

/**
 * Log levels in order of severity
 */
export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

/**
 * Logger configuration options
 */
export interface LoggerConfig {
  /**
   * Minimum log level to output
   * @default 'info'
   */
  level?: LogLevel;

  /**
   * Whether to include timestamps
   * @default true
   */
  timestamp?: boolean;

  /**
   * Whether to colorize console output
   * @default true for development
   */
  colorize?: boolean;

  /**
   * Service name to include in logs
   */
  service?: string;

  /**
   * Whether to output in JSON format
   * @default false
   */
  json?: boolean;
}

/**
 * Creates a Winston logger instance with custom configuration
 *
 * @param config - Logger configuration options
 * @returns Configured Winston logger
 */
function createLogger(config: LoggerConfig = {}): winston.Logger {
  const {
    level = process.env.LOG_LEVEL || 'info',
    timestamp = true,
    colorize = process.env.NODE_ENV !== 'production',
    service = 'camunda-poc',
    json = false,
  } = config;

  const formats: winston.Logform.Format[] = [];

  // Add timestamp
  if (timestamp) {
    formats.push(winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }));
  }

  // Add errors format
  formats.push(winston.format.errors({ stack: true }));

  // Add JSON or pretty print format
  if (json) {
    formats.push(winston.format.json());
  } else {
    // Pretty print for development
    if (colorize) {
      formats.push(winston.format.colorize({ all: true }));
    }

    formats.push(
      winston.format.printf(({ timestamp, level, message, service, ...meta }) => {
        const ts = timestamp ? `[${timestamp}]` : '';
        const svc = service ? `[${service}]` : '';
        const metaStr = Object.keys(meta).length > 0 ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `${ts} ${svc} ${level}: ${message}${metaStr}`;
      })
    );
  }

  return winston.createLogger({
    level,
    defaultMeta: { service },
    format: winston.format.combine(...formats),
    transports: [
      new winston.transports.Console({
        handleExceptions: true,
        handleRejections: true,
      }),
    ],
  });
}

/**
 * Default logger instance
 */
export const logger = createLogger();

/**
 * Creates a child logger with additional context
 *
 * @param context - Additional context to include in all log messages
 * @returns Child logger with context
 *
 * @example
 * ```typescript
 * const workerLogger = createChildLogger({ worker: 'process-payment' });
 * workerLogger.info('Processing job', { jobKey: '12345' });
 * // Output: [timestamp] [service] [worker: process-payment] info: Processing job
 * //         { "jobKey": "12345" }
 * ```
 */
export function createChildLogger(context: Record<string, any>): winston.Logger {
  return logger.child(context);
}

/**
 * Creates a logger for a specific worker
 *
 * @param workerName - Name of the worker
 * @returns Logger with worker context
 *
 * @example
 * ```typescript
 * const workerLogger = createWorkerLogger('process-payment');
 * workerLogger.info('Job activated', { jobKey: '12345' });
 * ```
 */
export function createWorkerLogger(workerName: string): winston.Logger {
  return createChildLogger({ worker: workerName });
}

/**
 * Logs worker job activation
 *
 * @param workerName - Name of the worker
 * @param jobKey - Job key
 * @param variables - Job variables (optional)
 *
 * @example
 * ```typescript
 * logJobActivated('process-payment', '12345', { amount: 100 });
 * ```
 */
export function logJobActivated(
  workerName: string,
  jobKey: string,
  variables?: Record<string, any>
): void {
  const workerLogger = createWorkerLogger(workerName);
  workerLogger.info('Job activated', { jobKey, variables });
}

/**
 * Logs worker job completion
 *
 * @param workerName - Name of the worker
 * @param jobKey - Job key
 * @param output - Output variables (optional)
 *
 * @example
 * ```typescript
 * logJobCompleted('process-payment', '12345', { paymentId: 'PAY-123' });
 * ```
 */
export function logJobCompleted(
  workerName: string,
  jobKey: string,
  output?: Record<string, any>
): void {
  const workerLogger = createWorkerLogger(workerName);
  workerLogger.info('Job completed', { jobKey, output });
}

/**
 * Logs worker BPMN error
 *
 * @param workerName - Name of the worker
 * @param jobKey - Job key
 * @param errorCode - BPMN error code
 * @param errorMessage - Error message
 * @param variables - Error variables (optional)
 *
 * @example
 * ```typescript
 * logJobError('process-payment', '12345', 'PAYMENT_DECLINED', 'Insufficient funds');
 * ```
 */
export function logJobError(
  workerName: string,
  jobKey: string,
  errorCode: string,
  errorMessage: string,
  variables?: Record<string, any>
): void {
  const workerLogger = createWorkerLogger(workerName);
  workerLogger.warn('Job BPMN error', {
    jobKey,
    errorCode,
    errorMessage,
    variables,
  });
}

/**
 * Logs worker job failure (technical error)
 *
 * @param workerName - Name of the worker
 * @param jobKey - Job key
 * @param error - Error object
 *
 * @example
 * ```typescript
 * try {
 *   // Worker logic
 * } catch (error) {
 *   logJobFailure('process-payment', '12345', error);
 *   throw error;
 * }
 * ```
 */
export function logJobFailure(
  workerName: string,
  jobKey: string,
  error: Error
): void {
  const workerLogger = createWorkerLogger(workerName);
  workerLogger.error('Job failed', {
    jobKey,
    error: error.message,
    stack: error.stack,
  });
}

/**
 * Logs process instance creation
 *
 * @param processId - BPMN process ID
 * @param instanceKey - Process instance key
 * @param variables - Process variables (optional)
 *
 * @example
 * ```typescript
 * logProcessInstanceCreated('order-process', '67890', { orderId: 'ORD-001' });
 * ```
 */
export function logProcessInstanceCreated(
  processId: string,
  instanceKey: string,
  variables?: Record<string, any>
): void {
  logger.info('Process instance created', {
    processId,
    instanceKey,
    variables,
  });
}

/**
 * Logs process deployment
 *
 * @param processId - BPMN process ID
 * @param version - Process version
 * @param key - Process definition key
 *
 * @example
 * ```typescript
 * logProcessDeployed('order-process', 1, '2251799813685249');
 * ```
 */
export function logProcessDeployed(
  processId: string,
  version: number,
  key: string
): void {
  logger.info('Process deployed', {
    processId,
    version,
    processDefinitionKey: key,
  });
}

/**
 * Configures the global logger
 *
 * @param config - Logger configuration
 *
 * @example
 * ```typescript
 * // Set log level to debug
 * configureLogger({ level: 'debug' });
 *
 * // Enable JSON logging for production
 * configureLogger({ level: 'info', json: true, colorize: false });
 * ```
 */
export function configureLogger(config: LoggerConfig): void {
  const newLogger = createLogger(config);

  // Replace the transports on the existing logger
  logger.clear();
  newLogger.transports.forEach((transport) => {
    logger.add(transport);
  });

  // Update level and default meta
  logger.level = config.level || 'info';
  if (config.service) {
    logger.defaultMeta = { service: config.service };
  }
}

/**
 * Silences the logger (useful for tests)
 *
 * @example
 * ```typescript
 * beforeAll(() => {
 *   silenceLogger();
 * });
 * ```
 */
export function silenceLogger(): void {
  logger.silent = true;
}

/**
 * Restores logger output
 *
 * @example
 * ```typescript
 * afterAll(() => {
 *   restoreLogger();
 * });
 * ```
 */
export function restoreLogger(): void {
  logger.silent = false;
}
