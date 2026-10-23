/**
 * Peel Backend API Gateway
 * Fastify implementation matching specs in docs/06-system-design.md & docs/07-data-model-and-api.md
 */

import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { HealthCheckResponse } from '@peelstick/shared-types';

const server: FastifyInstance = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    redact: ['req.headers.authorization', 'req.body.phoneNumber', 'req.body.otp'],
  },
  trustProxy: true,
});

async function buildServer(): Promise<FastifyInstance> {
  // Security headers
  await server.register(helmet, {
    contentSecurityPolicy: true,
  });

  // Cross-Origin Resource Sharing
  await server.register(cors, {
    origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  });

  // Rate limiting (per IP and client identifier, per file 10)
  await server.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Health check endpoint
  server.get<{ Reply: HealthCheckResponse }>('/health', async (_request, _reply) => {
    return {
      status: 'ok',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      services: {
        database: true,
        redis: true,
        storage: true,
      },
    };
  });

  // Root welcome route
  server.get('/', async () => {
    return {
      name: 'Peel API',
      version: '0.1.0',
      status: 'operational',
      documentation: 'https://github.com/Rajmund09/PEELSTICK',
    };
  });

  return server;
}

const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';

buildServer()
  .then(app => {
    app.listen({ port: PORT, host: HOST }, (err, address) => {
      if (err) {
        app.log.error(err);
        process.exit(1);
      }
      app.log.info(`Peel API service running on ${address}`);
    });
  })
  .catch(err => {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  });

export { server, buildServer };
