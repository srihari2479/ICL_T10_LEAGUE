import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import { ZodError } from 'zod';
import type { Db } from 'mongodb';
import { Config, config as defaultConfig } from './config.js';
import { AppError } from './shared/errors.js';
import { registerAuth } from './plugins/auth.js';
import { authRoutes } from './modules/auth/routes.js';
import { adminUserRoutes } from './modules/admin-users/routes.js';
import { enquiryRoutes } from './modules/enquiries/routes.js';
import { playerRoutes } from './modules/players/routes.js';
import { statsRoutes } from './modules/stats/routes.js';
import { approvalRoutes } from './modules/approvals/routes.js';
import { franchiseRoutes } from './modules/franchises/routes.js';
import { sponsorDealRoutes } from './modules/sponsor-deals/routes.js';

declare module 'fastify' {
  interface FastifyInstance {
    db: Db;
    cfg: Config;
  }
}

export interface BuildOpts {
  db: Db;
  cfg?: Config;
  logger?: boolean;
}

export async function buildApp(opts: BuildOpts): Promise<FastifyInstance> {
  const cfg = opts.cfg ?? defaultConfig;
  const app = Fastify({ logger: opts.logger ?? false, trustProxy: true });
  app.decorate('db', opts.db);
  app.decorate('cfg', cfg);

  await app.register(helmet);
  await app.register(cors, { origin: cfg.corsOrigin, credentials: true, methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] });
  await app.register(cookie);
  await app.register(rateLimit, { global: true, max: 300, timeWindow: '1 minute' });

  await registerAuth(app);

  app.setErrorHandler((err: any, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(400).send({ error: { code: 'VALIDATION', message: 'Invalid input', details: err.issues } });
    }
    if (err instanceof AppError) {
      return reply.status(err.statusCode).send({ error: { code: err.code, message: err.message } });
    }
    const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
    if (status === 500) app.log.error(err);
    return reply.status(status).send({ error: { code: status === 429 ? 'TOO_MANY_REQUESTS' : status === 500 ? 'INTERNAL' : 'ERROR', message: status === 500 ? 'Server error' : err.message } });
  });

  await app.register(
    async (api) => {
      api.get('/health', async () => ({ ok: true }));
      await api.register(authRoutes);
      await api.register(adminUserRoutes);
      await api.register(enquiryRoutes);
      await api.register(playerRoutes);
      await api.register(statsRoutes);
      await api.register(approvalRoutes);
      await api.register(franchiseRoutes);
      await api.register(sponsorDealRoutes);
    },
    { prefix: '/api/v1' },
  );

  return app;
}
