# Local Infrastructure Setup

Provides local development backing services:
- **PostgreSQL 16:** Relational database with automatic migration ingestion
- **Redis 7:** Worker queues (BullMQ), rate limits, caching
- **MinIO:** S3/R2-compatible object storage emulator

## Starting Services

```bash
cd infra/docker
docker compose up -d
```
