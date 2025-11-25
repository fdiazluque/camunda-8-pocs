# Camunda 8 Infrastructure

This directory contains the Docker Compose configuration for running Camunda 8 locally.

## Services

The stack includes:

- **Zeebe** (Port 26500): Workflow engine
- **Operate** (Port 8081): Process monitoring UI
- **Tasklist** (Port 8082): User task management UI
- **Elasticsearch** (Port 9200): Data storage

## Quick Start

### 1. Start Services

```bash
docker-compose up -d
```

### 2. Verify Services

Check that all services are running:

```bash
docker-compose ps
```

You should see 4 services running:
- camunda-zeebe
- camunda-operate
- camunda-tasklist
- camunda-elasticsearch

### 3. Access UIs

- **Operate**: http://localhost:8081
- **Tasklist**: http://localhost:8082
- **Elasticsearch**: http://localhost:9200

Default credentials for Operate and Tasklist:
- Username: `demo`
- Password: `demo`

### 4. Test Connection

Test Zeebe connection from your application:

```typescript
import { ZBClient } from 'zeebe-node';

const client = new ZBClient({
  gatewayAddress: 'localhost:26500',
  useTLS: false,
});

// Test deployment
await client.deployProcess('./path/to/workflow.bpmn');
```

## Managing Services

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f zeebe
docker-compose logs -f operate
```

### Stop Services

```bash
# Stop but keep data
docker-compose stop

# Stop and remove containers (keeps volumes)
docker-compose down

# Stop and remove everything including data
docker-compose down -v
```

### Restart Services

```bash
docker-compose restart
```

## Troubleshooting

### Services Not Starting

1. Check Docker is running:
   ```bash
   docker ps
   ```

2. Check ports are not in use:
   ```bash
   lsof -i :26500  # Zeebe
   lsof -i :8081   # Operate
   lsof -i :8082   # Tasklist
   lsof -i :9200   # Elasticsearch
   ```

3. Check service logs:
   ```bash
   docker-compose logs zeebe
   ```

### Elasticsearch Issues

If Elasticsearch fails to start:

1. Increase Docker memory (at least 4GB recommended)
2. Check Elasticsearch logs:
   ```bash
   docker-compose logs elasticsearch
   ```

### Operate/Tasklist Not Loading

Wait 1-2 minutes for Elasticsearch to be ready. Check health:

```bash
curl http://localhost:9200/_cluster/health
```

### Reset Everything

To completely reset and start fresh:

```bash
docker-compose down -v
docker-compose up -d
```

## Data Persistence

Data is persisted in Docker volumes:
- `zeebe-data`: Workflow state and history
- `elasticsearch-data`: Process data and metrics

To back up data:

```bash
docker run --rm -v zeebe-data:/data -v $(pwd):/backup ubuntu tar czf /backup/zeebe-backup.tar.gz /data
```

## Performance Tuning

### For Development

Current configuration is optimized for development:
- Single node Elasticsearch
- Minimal resource allocation
- No TLS/authentication

### For Production

See Camunda 8 Self-managed documentation for production configuration:
https://docs.camunda.io/docs/self-managed/setup/overview/

## Desktop Modeler Connection

To connect Camunda Desktop Modeler:

1. Open Desktop Modeler
2. Go to Settings → Deployment
3. Configure:
   - Cluster URL: `http://localhost:26500`
   - Authentication: None
4. Test connection

## Environment Variables

Copy `.env.example` to `.env` and adjust if needed:

```bash
cp .env.example .env
```

Default values work for local development.

## Ports Reference

| Service | Port | Purpose |
|---------|------|---------|
| Zeebe | 26500 | gRPC API |
| Zeebe | 9600 | Monitoring |
| Operate | 8081 | Web UI |
| Tasklist | 8082 | Web UI |
| Elasticsearch | 9200 | HTTP API |
| Elasticsearch | 9300 | Transport |
