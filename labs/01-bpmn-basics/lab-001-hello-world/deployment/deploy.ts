import { createCamundaClient, logger, closeCamundaClient } from '@shared/camunda-utils';
import { join } from 'path';
import { existsSync } from 'fs';

/**
 * Deployment script for LAB-001: Hello World
 *
 * Deploys the Hello World workflow to Zeebe.
 */
async function deploy() {
  const bpmnPath = join(__dirname, '../diagram/workflow.bpmn');

  // Verify BPMN file exists
  if (!existsSync(bpmnPath)) {
    logger.error('BPMN file not found', { path: bpmnPath });
    process.exit(1);
  }

  logger.info('🚀 Deploying LAB-001: Hello World');
  logger.info('BPMN file:', { path: bpmnPath });

  const client = createCamundaClient({
    gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
    useTLS: false,
  });

  try {
    logger.info('Deploying to Zeebe...');

    // Deploy the process
    const deployment = await client.deployProcess(bpmnPath);

    logger.info('✓ Deployment successful!\n');

    // Display deployment details
    for (const process of deployment.processes) {
      logger.info('Process Details:', {
        processId: process.bpmnProcessId,
        version: process.version,
        processDefinitionKey: process.processDefinitionKey,
        resourceName: process.resourceName,
      });
    }

    logger.info('\n📊 View in Camunda Operate:');
    logger.info('   URL: http://localhost:8081');
    logger.info('   Username: demo');
    logger.info('   Password: demo\n');

    logger.info('✅ Deployment complete');
  } catch (error) {
    logger.error('✗ Deployment failed!', { error });

    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        logger.error('\n❗ Zeebe is not accessible. Make sure:');
        logger.error('   1. Camunda 8 is running: npm run infra:up');
        logger.error('   2. Zeebe is healthy: docker-compose logs zeebe');
      } else if (error.message.includes('BPMN')) {
        logger.error('\n❗ BPMN validation failed. Check:');
        logger.error('   1. BPMN file is valid BPMN 2.0');
        logger.error('   2. All task types are defined');
        logger.error('   3. All flows are connected');
      }
    }

    process.exit(1);
  } finally {
    await closeCamundaClient(client);
  }
}

// Run deployment
deploy();
