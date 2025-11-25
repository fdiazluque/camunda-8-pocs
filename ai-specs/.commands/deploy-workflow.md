# Deploy Workflow Command

## Description

Deploys the laboratory workflow to Camunda 8 (Zeebe) and verifies the deployment.

## Usage

```
/deploy-workflow LAB-XXX-name
```

## Parameters

- `LAB-XXX-name`: Lab identifier with completed implementation (e.g., LAB-001-hello-world)

## Purpose

This command invokes the **Infrastructure Engineer Agent** to deploy the BPMN diagram to Zeebe, create deployment scripts, and verify the deployment is successful.

## Prerequisites

- BPMN diagram exists and is valid
- Workers are implemented and tested
- All tests pass
- Camunda 8 infrastructure is running
- Test coverage meets 90% requirement

## Workflow

When this command is invoked:

### 1. Verify Prerequisites

Check that all requirements are met:

```bash
# Verify Camunda 8 is running
docker-compose -f infrastructure/docker-compose.yml ps

# Verify tests pass
cd labs/[category]/LAB-XXX-name
npm test

# Verify build succeeds
npm run build
```

### 2. Invoke Infrastructure Engineer Agent

Call the **infrastructure-engineer** agent with context:
- BPMN diagram path
- Process ID from diagram
- Lab directory structure
- Zeebe connection details

### 3. Create Deployment Script

Create `deployment/deploy.ts`:

```typescript
import { ZBClient } from 'zeebe-node';
import { join } from 'path';
import { readFileSync } from 'fs';

interface DeploymentConfig {
  gatewayAddress: string;
  useTLS: boolean;
  bpmnPath: string;
}

async function deployWorkflow(config: DeploymentConfig) {
  const client = new ZBClient({
    gatewayAddress: config.gatewayAddress,
    useTLS: config.useTLS,
  });

  try {
    console.log('🚀 Deploying workflow...');
    console.log(`   Gateway: ${config.gatewayAddress}`);
    console.log(`   BPMN: ${config.bpmnPath}\n`);

    // Verify BPMN file exists
    const bpmnContent = readFileSync(config.bpmnPath, 'utf8');
    const bpmnSize = (bpmnContent.length / 1024).toFixed(2);
    console.log(`   BPMN file size: ${bpmnSize} KB`);

    // Deploy to Zeebe
    const deployment = await client.deployProcess(config.bpmnPath);

    console.log('\n✓ Deployment successful!\n');

    // Display deployment details
    for (const process of deployment.processes) {
      console.log('Process Details:');
      console.log(`   Process ID: ${process.bpmnProcessId}`);
      console.log(`   Version: ${process.version}`);
      console.log(`   Process Definition Key: ${process.processDefinitionKey}`);
      console.log(`   Resource Name: ${process.resourceName}`);
    }

    console.log('\n📊 View in Camunda Operate:');
    console.log('   http://localhost:8081');
    console.log('   Username: demo');
    console.log('   Password: demo\n');

    return deployment;
  } catch (error) {
    console.error('\n✗ Deployment failed!');

    if (error instanceof Error) {
      console.error(`   Error: ${error.message}`);

      // Provide helpful troubleshooting
      if (error.message.includes('ECONNREFUSED')) {
        console.error('\n❗ Zeebe is not accessible. Make sure:');
        console.error('   1. Camunda 8 is running: npm run infra:up');
        console.error('   2. Zeebe is healthy: docker-compose logs zeebe');
      } else if (error.message.includes('BPMN')) {
        console.error('\n❗ BPMN validation failed. Check:');
        console.error('   1. BPMN file is valid BPMN 2.0');
        console.error('   2. All task types are defined');
        console.error('   3. All flows are connected');
      }
    }

    throw error;
  } finally {
    await client.close();
  }
}

// Main execution
const config: DeploymentConfig = {
  gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
  useTLS: false,
  bpmnPath: join(__dirname, '../diagram/workflow.bpmn'),
};

deployWorkflow(config)
  .then(() => {
    console.log('✅ Deployment complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Deployment failed');
    console.error(error);
    process.exit(1);
  });
```

### 4. Create Start Instance Script

Create `scripts/start-instance.ts`:

```typescript
import { ZBClient } from 'zeebe-node';

interface ProcessVariables {
  [key: string]: any;
}

async function startInstance() {
  const client = new ZBClient({
    gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
    useTLS: false,
  });

  try {
    console.log('🚀 Starting process instance...\n');

    // Define process variables (customize per lab)
    const variables: ProcessVariables = {
      // Add lab-specific variables
      exampleVar: 'value',
      timestamp: new Date().toISOString(),
    };

    console.log('Process Variables:');
    console.log(JSON.stringify(variables, null, 2));
    console.log('');

    // Create process instance
    const instance = await client.createProcessInstance({
      bpmnProcessId: 'process-id-from-bpmn',
      variables,
    });

    console.log('✓ Process instance started!\n');
    console.log('Instance Details:');
    console.log(`   Instance Key: ${instance.processInstanceKey}`);
    console.log(`   Process ID: ${instance.bpmnProcessId}`);
    console.log(`   Version: ${instance.version}`);

    console.log('\n📊 Monitor in Camunda Operate:');
    console.log('   http://localhost:8081');
    console.log(`   Search for instance: ${instance.processInstanceKey}\n`);

    return instance;
  } catch (error) {
    console.error('\n✗ Failed to start instance!');

    if (error instanceof Error) {
      console.error(`   Error: ${error.message}`);

      if (error.message.includes('NOT_FOUND')) {
        console.error('\n❗ Process not deployed. Run:');
        console.error('   npm run deploy');
      } else if (error.message.includes('INVALID_ARGUMENT')) {
        console.error('\n❗ Invalid process variables. Check:');
        console.error('   1. Variable types match BPMN definition');
        console.error('   2. Required variables are provided');
      }
    }

    throw error;
  } finally {
    await client.close();
  }
}

startInstance()
  .then(() => {
    console.log('✅ Process instance created');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Failed to create instance');
    console.error(error);
    process.exit(1);
  });
```

### 5. Add Deployment Scripts to package.json

Update lab's `package.json`:

```json
{
  "scripts": {
    "deploy": "ts-node deployment/deploy.ts",
    "start-instance": "ts-node scripts/start-instance.ts",
    "dev": "ts-node src/index.ts",
    "check-health": "ts-node scripts/check-health.ts"
  }
}
```

### 6. Create Health Check Script

Create `scripts/check-health.ts`:

```typescript
import { ZBClient } from 'zeebe-node';

async function checkHealth() {
  console.log('🏥 Checking Camunda 8 health...\n');

  let allHealthy = true;

  // Check Zeebe
  try {
    const client = new ZBClient({
      gatewayAddress: process.env.ZEEBE_ADDRESS || 'localhost:26500',
      useTLS: false,
    });

    const topology = await client.topology();
    console.log('✓ Zeebe: Healthy');
    console.log(`   Brokers: ${topology.brokers.length}`);
    console.log(`   Partitions: ${topology.partitionsCount}`);
    console.log(`   Replication Factor: ${topology.replicationFactor}\n`);

    await client.close();
  } catch (error) {
    console.error('✗ Zeebe: Unhealthy');
    console.error(`   ${error.message}\n`);
    allHealthy = false;
  }

  // Check Elasticsearch
  try {
    const esResponse = await fetch('http://localhost:9200/_cluster/health');
    const esHealth = await esResponse.json();
    console.log(`✓ Elasticsearch: ${esHealth.status}`);
    console.log(`   Nodes: ${esHealth.number_of_nodes}`);
    console.log(`   Active Shards: ${esHealth.active_shards}\n`);
  } catch (error) {
    console.error('✗ Elasticsearch: Unhealthy\n');
    allHealthy = false;
  }

  // Check Operate
  try {
    const operateResponse = await fetch('http://localhost:8081');
    if (operateResponse.ok) {
      console.log('✓ Operate: Available');
      console.log('   http://localhost:8081\n');
    }
  } catch (error) {
    console.error('✗ Operate: Unavailable\n');
    allHealthy = false;
  }

  // Check Tasklist
  try {
    const tasklistResponse = await fetch('http://localhost:8082');
    if (tasklistResponse.ok) {
      console.log('✓ Tasklist: Available');
      console.log('   http://localhost:8082\n');
    }
  } catch (error) {
    console.error('✗ Tasklist: Unavailable\n');
    allHealthy = false;
  }

  if (allHealthy) {
    console.log('✅ All services healthy');
    process.exit(0);
  } else {
    console.log('❌ Some services are unhealthy');
    console.log('\nTo start services:');
    console.log('   npm run infra:up');
    process.exit(1);
  }
}

checkHealth();
```

### 7. Execute Deployment

Run the deployment:

```bash
# Check infrastructure health
npm run check-health

# Deploy workflow
npm run deploy

# Start a test instance
npm run start-instance

# Start workers (in separate terminal)
npm run dev
```

### 8. Verify in Camunda Operate

Open Camunda Operate and verify:

1. Navigate to http://localhost:8081
2. Login with demo/demo
3. Go to "Processes" section
4. Verify process is deployed with correct:
   - Process ID
   - Version number
   - BPMN diagram visualization
5. Check "Instances" section
6. Verify test instance:
   - Instance is running or completed
   - Variables are correct
   - All tasks executed successfully
   - No incidents

### 9. Create Deployment Documentation

Create or update `deployment/README.md`:

```markdown
# Deployment Guide

## Prerequisites

- Camunda 8 running locally
- Node.js 20+
- Lab dependencies installed

## Quick Deploy

```bash
# 1. Check health
npm run check-health

# 2. Deploy workflow
npm run deploy

# 3. Start workers
npm run dev

# 4. (In another terminal) Start instance
npm run start-instance
```

## Verify Deployment

1. Open Camunda Operate: http://localhost:8081
2. Login: demo/demo
3. Navigate to "Processes"
4. Find: [process-id]
5. Verify: Version, BPMN diagram

## Monitor Execution

1. Go to "Instances" in Operate
2. Find your instance by key
3. View:
   - Process flow
   - Variable values
   - Active/completed tasks
   - Any incidents

## Troubleshooting

### Deployment Fails

```bash
# Check Zeebe logs
docker-compose -f infrastructure/docker-compose.yml logs zeebe

# Verify connectivity
curl http://localhost:26500/ready
```

### Instance Stuck

1. Check Operate for incidents
2. Verify workers are running
3. Check worker logs
4. Resolve incident if needed

### Workers Not Picking Up Jobs

- Verify task types match BPMN
- Check worker is connected
- Verify Zeebe is accessible
- Check worker logs for errors

## Environment Variables

```env
ZEEBE_ADDRESS=localhost:26500
ZEEBE_INSECURE_CONNECTION=true
```

## Production Deployment

For production, use:
- Camunda 8 SaaS or Self-managed with proper configuration
- TLS enabled
- Authentication configured
- High availability setup
- Monitoring and alerting
```

### 10. Update Implementation Status

Mark deployment phase complete in plan file.

## Output

The command should output:
```
🏥 Health Check
✓ Zeebe: Healthy
✓ Elasticsearch: healthy
✓ Operate: Available
✓ Tasklist: Available

🚀 Deploying Workflow
✓ BPMN validated
✓ Deployed to Zeebe

Process Details:
   Process ID: [process-id]
   Version: 1
   Process Definition Key: [key]

📊 Verification in Operate:
   URL: http://localhost:8081
   Status: Deployed successfully

🧪 Test Instance Created:
   Instance Key: [key]
   Status: Running

📝 Documentation Created:
   deployment/deploy.ts
   deployment/README.md
   scripts/start-instance.ts
   scripts/check-health.ts

Next Steps:
1. Open Operate: http://localhost:8081
2. Monitor test instance
3. Run /document-lab LAB-XXX-name to complete documentation
```

## Standards to Follow

- `ai-specs/specs/camunda-standards.mdc`
- `infrastructure/README.md`
- Camunda 8 deployment best practices

## Related Commands

- `/test-workflow` - Previous step
- `/document-lab` - Next and final step
- `/plan-lab` - View original plan

## Best Practices

- Always verify health before deploying
- Test deployment with instance creation
- Monitor in Operate
- Document deployment process
- Provide troubleshooting guidance
- Use environment variables for configuration

## Troubleshooting

**Issue**: Connection refused
- **Solution**: Start Camunda 8: `npm run infra:up`

**Issue**: BPMN validation failed
- **Solution**: Validate BPMN file, check syntax

**Issue**: Process not found
- **Solution**: Verify deployment succeeded, check process ID

**Issue**: Workers not activating jobs
- **Solution**: Verify task types match BPMN, check worker logs

## Notes

- Deployment creates a new version if process already exists
- Each deployment increments version number
- Old versions remain accessible
- Test thoroughly before sharing lab
