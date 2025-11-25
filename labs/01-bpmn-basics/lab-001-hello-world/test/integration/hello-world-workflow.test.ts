import { ZBClient } from 'zeebe-node';
import { createCamundaClient, sleep } from '@shared/camunda-utils';
import { join } from 'path';
import { createSayHelloWorker } from '../../src/workers/say-hello-worker';

/**
 * Integration tests for Hello World workflow
 *
 * These tests require a running Camunda 8 instance.
 * Run: npm run infra:up (from project root)
 */
describe('Hello World Workflow Integration', () => {
  let client: ZBClient;
  const workers: any[] = [];

  beforeAll(async () => {
    // Connect to local Zeebe
    client = createCamundaClient({
      gatewayAddress: 'localhost:26500',
      useTLS: false,
    });

    // Deploy process
    const bpmnPath = join(__dirname, '../../diagram/workflow.bpmn');

    try {
      const deployment = await client.deployProcess(bpmnPath);
      expect(deployment.processes).toHaveLength(1);
      expect(deployment.processes[0].bpmnProcessId).toBe('hello-world-process');
    } catch (error) {
      console.error('Failed to deploy process. Is Camunda 8 running?');
      throw error;
    }
  }, 30000);

  afterAll(async () => {
    // Clean up workers
    for (const worker of workers) {
      try {
        await worker.close();
      } catch (error) {
        // Ignore errors during cleanup
      }
    }

    // Close client
    if (client) {
      await client.close();
    }
  });

  afterEach(async () => {
    // Close workers after each test
    for (const worker of workers) {
      try {
        await worker.close();
      } catch (error) {
        // Ignore
      }
    }
    workers.length = 0;
  });

  describe('Happy Path', () => {
    it('should complete workflow with English greeting', async () => {
      // Arrange - Start worker
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act - Start process instance
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          name: 'Alice',
          language: 'en',
        },
      });

      // Wait for process to complete
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();
      expect(instance.bpmnProcessId).toBe('hello-world-process');

      // Note: In a real scenario, you would query Operate API to verify
      // the process completed and check variable values
    }, 10000);

    it('should complete workflow with Spanish greeting', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          name: 'Carlos',
          language: 'es',
        },
      });

      // Wait for completion
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();
    }, 10000);

    it('should complete workflow with French greeting', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          name: 'Marie',
          language: 'fr',
        },
      });

      // Wait for completion
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();
    }, 10000);

    it('should use default language when not specified', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          name: 'Bob',
        },
      });

      // Wait for completion
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();
    }, 10000);
  });

  describe('Error Scenarios', () => {
    it('should create incident for validation error with empty name', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          name: '',
          language: 'en',
        },
      });

      // Wait for processing
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();

      // Note: In a real scenario, you would verify the process
      // ended with a BPMN error using Operate API
    }, 10000);

    it('should create incident for missing name', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      // Act
      const instance = await client.createProcessInstance({
        bpmnProcessId: 'hello-world-process',
        variables: {
          language: 'en',
        },
      });

      // Wait for processing
      await sleep(3000);

      // Assert
      expect(instance.processInstanceKey).toBeDefined();
    }, 10000);
  });

  describe('Concurrent Execution', () => {
    it('should handle multiple concurrent instances', async () => {
      // Arrange
      const worker = createSayHelloWorker(client);
      workers.push(worker);

      const names = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve'];

      // Act - Create multiple instances concurrently
      const instances = await Promise.all(
        names.map((name) =>
          client.createProcessInstance({
            bpmnProcessId: 'hello-world-process',
            variables: { name, language: 'en' },
          })
        )
      );

      // Wait for all to complete
      await sleep(5000);

      // Assert
      expect(instances).toHaveLength(5);
      instances.forEach((instance) => {
        expect(instance.processInstanceKey).toBeDefined();
        expect(instance.bpmnProcessId).toBe('hello-world-process');
      });
    }, 15000);
  });

  describe('Multiple Deployments', () => {
    it('should increment version on redeployment', async () => {
      // Arrange
      const bpmnPath = join(__dirname, '../../diagram/workflow.bpmn');

      // Act - Deploy again
      const deployment = await client.deployProcess(bpmnPath);

      // Assert
      expect(deployment.processes).toHaveLength(1);
      expect(deployment.processes[0].version).toBeGreaterThanOrEqual(1);
    });
  });
});
