import { createCamundaClient, logger, closeCamundaClient } from '@shared/camunda-utils';

/**
 * Elasticsearch health response type
 */
interface ElasticsearchHealth {
  status: string;
  number_of_nodes: number;
  active_shards: number;
}

/**
 * Health check script for Camunda 8 services
 *
 * Verifies all required services are running and accessible.
 */
async function checkHealth() {
  logger.info('🏥 Checking Camunda 8 health...\n');

  let allHealthy = true;

  // Check Zeebe
  try {
    const client = createCamundaClient({
      gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
      useTLS: false,
    });

    const topology = await client.topology();

    logger.info('✓ Zeebe: Healthy');
    logger.info(`   Brokers: ${topology.brokers.length}`);
    logger.info(`   Partitions: ${topology.partitionsCount}`);
    logger.info(`   Replication Factor: ${topology.replicationFactor}`);
    logger.info(`   Gateway Version: ${topology.gatewayVersion}\n`);

    await closeCamundaClient(client);
  } catch (error) {
    logger.error('✗ Zeebe: Unhealthy');
    logger.error(`   ${error instanceof Error ? error.message : error}\n`);
    allHealthy = false;
  }

  // Check Elasticsearch
  try {
    const esResponse = await fetch('http://localhost:9200/_cluster/health');
    const esHealth = await esResponse.json() as ElasticsearchHealth;

    logger.info(`✓ Elasticsearch: ${esHealth.status}`);
    logger.info(`   Nodes: ${esHealth.number_of_nodes}`);
    logger.info(`   Active Shards: ${esHealth.active_shards}\n`);
  } catch (error) {
    logger.error('✗ Elasticsearch: Unhealthy\n');
    allHealthy = false;
  }

  // Check Operate
  try {
    const operateResponse = await fetch('http://localhost:8081');
    if (operateResponse.ok || operateResponse.status === 401) {
      logger.info('✓ Operate: Available');
      logger.info('   http://localhost:8081\n');
    } else {
      throw new Error(`HTTP ${operateResponse.status}`);
    }
  } catch (error) {
    logger.error('✗ Operate: Unavailable\n');
    allHealthy = false;
  }

  // Check Tasklist
  try {
    const tasklistResponse = await fetch('http://localhost:8082');
    if (tasklistResponse.ok || tasklistResponse.status === 401) {
      logger.info('✓ Tasklist: Available');
      logger.info('   http://localhost:8082\n');
    } else {
      throw new Error(`HTTP ${tasklistResponse.status}`);
    }
  } catch (error) {
    logger.error('✗ Tasklist: Unavailable\n');
    allHealthy = false;
  }

  // Summary
  if (allHealthy) {
    logger.info('✅ All services healthy\n');
    process.exit(0);
  } else {
    logger.error('❌ Some services are unhealthy\n');
    logger.error('To start services:');
    logger.error('   cd ../../../');
    logger.error('   npm run infra:up\n');
    process.exit(1);
  }
}

// Run health check
checkHealth();
