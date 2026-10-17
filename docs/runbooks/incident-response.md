# Runbook: Incident Response & System Availability

- **Owner:** Platform & Infrastructure Lead
- **Applies to:** Fastify API, PostgreSQL, Redis, Cloudflare R2 / CDN, Worker queues

---

## Severity Levels

| Severity | Definition | Target Response (MTTD) | Target Resolution (MTTR) |
|---|---|---|---|
| **SEV-1 (Critical)** | Core API down, image uploads/downloads failing globally, auth broken, safety scanner offline. | < 15 mins | < 1 hour |
| **SEV-2 (Major)** | Ranking worker failing, notifications stalled, degraded CDN performance in specific regions. | < 30 mins | < 4 hours |
| **SEV-3 (Minor)** | Non-blocking telemetry failure, cosmetic admin dashboard issue. | < 2 hours | Next business day |

---

## Immediate Emergency Actions

### 1. Fastify API Outage / High Error Rates
1. Check Sentry alerts for unhandled exceptions or connection pool exhaustion.
2. Verify PostgreSQL pool metrics:
   ```sql
   SELECT count(*), state FROM pg_stat_activity GROUP BY state;
   ```
3. Check Redis memory and queue depth:
   ```bash
   redis-cli info memory
   redis-cli llen bull:safety-scan:wait
   ```
4. If a recent release caused the regression, execute zero-downtime rollback to the previous Docker image tag immediately.

### 2. Cloudflare R2 / CDN Failure
1. Confirm whether R2 API or edge caching is degraded via Cloudflare Status.
2. If R2 endpoint unreachable, verify bucket permissions, presigned URL expiration tokens, and CORS configuration.
3. Keep mobile clients on local cached WebP assets; the Workshop will continue functioning offline.

### 3. Database Restoration Drill
In case of catastrophic data corruption or accidental table modification:
1. Stop API ingest (`fly scale count 0` or maintenance mode toggle).
2. Restore point-in-time recovery (PITR) backup into an isolated staging instance.
3. Validate schema integrity and foreign keys.
4. Promote restored instance to primary and update connection strings in vault/environment.
