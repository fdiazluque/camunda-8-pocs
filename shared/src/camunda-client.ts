import { ZBClient, ICustomHeaders } from 'zeebe-node';
import { logger } from './logger';

/**
 * Configuration options for creating a Camunda 8 client
 */
export interface CamundaClientConfig {
  /**
   * Zeebe gateway address (e.g., 'localhost:26500')
   */
  gatewayAddress?: string;

  /**
   * Whether to use TLS for the connection
   * @default false for local development
   */
  useTLS?: boolean;

  /**
   * OAuth credentials for Camunda Cloud/SaaS
   */
  oAuth?: {
    url: string;
    audience: string;
    clientId: string;
    clientSecret: string;
    cacheOnDisk?: boolean;
  };

  /**
   * Custom headers to include in all requests
   */
  customHeaders?: ICustomHeaders;

  /**
   * Connection retry options
   */
  retry?: boolean;

  /**
   * Maximum number of retries for failed requests
   */
  maxRetries?: number;

  /**
   * Maximum time in milliseconds to wait for retry backoff
   */
  maxRetryTimeout?: number;

  /**
   * Log level for Zeebe client
   * @default 'INFO'
   */
  logLevel?: 'NONE' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
}

/**
 * Default configuration for local development
 */
const DEFAULT_CONFIG: CamundaClientConfig = {
  gatewayAddress: 'localhost:26500',
  useTLS: false,
  retry: true,
  maxRetries: 3,
  maxRetryTimeout: 5000,
  logLevel: 'INFO',
};

/**
 * Creates a configured Zeebe client for Camunda 8
 *
 * @param config - Client configuration options
 * @returns Configured ZBClient instance
 *
 * @example
 * ```typescript
 * // Local development (default)
 * const client = createCamundaClient();
 *
 * // Custom configuration
 * const client = createCamundaClient({
 *   gatewayAddress: 'my-cluster.camunda.io:443',
 *   useTLS: true,
 * });
 *
 * // Camunda Cloud with OAuth
 * const client = createCamundaClient({
 *   oAuth: {
 *     url: 'https://login.cloud.camunda.io/oauth/token',
 *     audience: 'zeebe.camunda.io',
 *     clientId: process.env.ZEEBE_CLIENT_ID,
 *     clientSecret: process.env.ZEEBE_CLIENT_SECRET,
 *   },
 * });
 * ```
 */
export function createCamundaClient(
  config: CamundaClientConfig = {}
): ZBClient {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  logger.info('Creating Camunda 8 client', {
    gatewayAddress: finalConfig.gatewayAddress,
    useTLS: finalConfig.useTLS,
    hasOAuth: !!finalConfig.oAuth,
  });

  try {
    // ZBClient constructor: new ZBClient(gatewayAddress, options)
    const client = new ZBClient(finalConfig.gatewayAddress!, {
      useTLS: finalConfig.useTLS,
      oAuth: finalConfig.oAuth,
      retry: finalConfig.retry,
      maxRetries: finalConfig.maxRetries,
      maxRetryTimeout: finalConfig.maxRetryTimeout,
      loglevel: finalConfig.logLevel as any,
    });

    logger.info('Camunda 8 client created successfully');
    return client;
  } catch (error) {
    logger.error('Failed to create Camunda 8 client', { error });
    throw error;
  }
}

/**
 * Creates a Camunda client from environment variables
 *
 * Reads configuration from:
 * - ZEEBE_ADDRESS or ZEEBE_GATEWAY_ADDRESS
 * - ZEEBE_CLIENT_ID
 * - ZEEBE_CLIENT_SECRET
 * - ZEEBE_AUTHORIZATION_SERVER_URL
 * - ZEEBE_TOKEN_AUDIENCE
 *
 * @returns Configured ZBClient instance
 *
 * @example
 * ```typescript
 * // Set environment variables
 * process.env.ZEEBE_ADDRESS = 'localhost:26500';
 *
 * // Create client from env
 * const client = createCamundaClientFromEnv();
 * ```
 */
export function createCamundaClientFromEnv(): ZBClient {
  const gatewayAddress =
    process.env.ZEEBE_ADDRESS || process.env.ZEEBE_GATEWAY_ADDRESS;

  const config: CamundaClientConfig = {
    gatewayAddress,
    useTLS: process.env.ZEEBE_INSECURE_CONNECTION !== 'true',
  };

  // Configure OAuth if credentials are present
  const clientId = process.env.ZEEBE_CLIENT_ID;
  const clientSecret = process.env.ZEEBE_CLIENT_SECRET;
  const authServerUrl = process.env.ZEEBE_AUTHORIZATION_SERVER_URL;
  const audience = process.env.ZEEBE_TOKEN_AUDIENCE;

  if (clientId && clientSecret && authServerUrl && audience) {
    config.oAuth = {
      url: authServerUrl,
      audience,
      clientId,
      clientSecret,
      cacheOnDisk: true,
    };
  }

  logger.info('Creating Camunda 8 client from environment variables');
  return createCamundaClient(config);
}

/**
 * Checks if Zeebe is accessible and healthy
 *
 * @param client - Zeebe client to check
 * @returns true if Zeebe is healthy, false otherwise
 *
 * @example
 * ```typescript
 * const client = createCamundaClient();
 * const isHealthy = await checkZeebeHealth(client);
 *
 * if (!isHealthy) {
 *   console.error('Zeebe is not healthy');
 *   process.exit(1);
 * }
 * ```
 */
export async function checkZeebeHealth(client: ZBClient): Promise<boolean> {
  try {
    logger.debug('Checking Zeebe health');
    const topology = await client.topology();

    logger.info('Zeebe health check passed', {
      brokers: topology.brokers.length,
      partitions: topology.partitionsCount,
      replicationFactor: topology.replicationFactor,
    });

    return true;
  } catch (error) {
    logger.error('Zeebe health check failed', { error });
    return false;
  }
}

/**
 * Gracefully closes a Zeebe client and all its workers
 *
 * @param client - Zeebe client to close
 *
 * @example
 * ```typescript
 * const client = createCamundaClient();
 *
 * // Use client...
 *
 * // Cleanup
 * await closeCamundaClient(client);
 * ```
 */
export async function closeCamundaClient(client: ZBClient): Promise<void> {
  try {
    logger.info('Closing Camunda 8 client');
    await client.close();
    logger.info('Camunda 8 client closed successfully');
  } catch (error) {
    logger.error('Error closing Camunda 8 client', { error });
    throw error;
  }
}

/**
 * Sets up graceful shutdown handlers for a Zeebe client
 *
 * Handles SIGINT and SIGTERM signals to ensure proper cleanup
 *
 * @param client - Zeebe client to manage
 * @param onShutdown - Optional callback to execute before shutdown
 *
 * @example
 * ```typescript
 * const client = createCamundaClient();
 * const workers = [
 *   client.createWorker({ ... }),
 *   client.createWorker({ ... }),
 * ];
 *
 * setupGracefulShutdown(client, async () => {
 *   console.log('Closing workers...');
 *   for (const worker of workers) {
 *     await worker.close();
 *   }
 * });
 * ```
 */
export function setupGracefulShutdown(
  client: ZBClient,
  onShutdown?: () => Promise<void>
): void {
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully`);

    try {
      if (onShutdown) {
        await onShutdown();
      }

      await closeCamundaClient(client);
      logger.info('Shutdown complete');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown', { error });
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  logger.debug('Graceful shutdown handlers registered');
}
