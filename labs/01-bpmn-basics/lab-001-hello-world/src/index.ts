import {
  createCamundaClient,
  setupGracefulShutdown,
  logger,
} from '@shared/camunda-utils';
import { createSayHelloWorker } from './workers/say-hello-worker';

/**
 * Main entry point for LAB-001: Hello World
 *
 * Starts the Zeebe workers and handles graceful shutdown.
 */
async function main() {
  logger.info('Starting LAB-001: Hello World workers');

  try {
    // Create Zeebe client
    const client = createCamundaClient({
      gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
      useTLS: false,
    });

    logger.info('Connected to Zeebe gateway');

    // Create workers
    const sayHelloWorker = createSayHelloWorker(client);

    logger.info('Workers started successfully', {
      workers: ['say-hello'],
    });

    logger.info('🚀 LAB-001 is running!');
    logger.info('Workers are polling for jobs...');
    logger.info('Press Ctrl+C to stop');

    // Setup graceful shutdown
    setupGracefulShutdown(client, async () => {
      logger.info('Closing workers...');
      await sayHelloWorker.close();
      logger.info('Workers closed');
    });
  } catch (error) {
    logger.error('Failed to start workers', { error });
    process.exit(1);
  }
}

// Run main function
main();
