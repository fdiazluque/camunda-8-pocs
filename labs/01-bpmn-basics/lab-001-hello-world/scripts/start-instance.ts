import { createCamundaClient, logger, closeCamundaClient } from '@shared/camunda-utils';

/**
 * Script to start a Hello World process instance
 *
 * Creates a test instance with sample data.
 */
async function startInstance() {
  logger.info('🚀 Starting Hello World process instance\n');

  const client = createCamundaClient({
    gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
    useTLS: false,
  });

  try {
    // Define process variables
    const variables = {
      name: process.env.NAME || 'World',
      language: process.env.LANGUAGE || 'en',
    };

    logger.info('Process Variables:', variables);
    logger.info('');

    // Create process instance
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'hello-world-process',
      variables,
    });

    logger.info('✓ Process instance started!\n');

    logger.info('Instance Details:', {
      instanceKey: instance.processInstanceKey,
      processId: instance.bpmnProcessId,
      version: instance.version,
    });

    logger.info('\n📊 Monitor in Camunda Operate:');
    logger.info('   URL: http://localhost:8081');
    logger.info('   Search for instance:', instance.processInstanceKey);
    logger.info('');

    logger.info('💡 Tip: Make sure workers are running (npm run dev)\n');

    logger.info('✅ Instance created successfully');
  } catch (error) {
    logger.error('✗ Failed to start instance!', { error });

    if (error instanceof Error) {
      if (error.message.includes('NOT_FOUND')) {
        logger.error('\n❗ Process not deployed. Run:');
        logger.error('   npm run deploy');
      } else if (error.message.includes('INVALID_ARGUMENT')) {
        logger.error('\n❗ Invalid process variables. Check:');
        logger.error('   1. Variable types match BPMN definition');
        logger.error('   2. Required variables are provided');
      }
    }

    process.exit(1);
  } finally {
    await closeCamundaClient(client);
  }
}

// Run script
startInstance();
