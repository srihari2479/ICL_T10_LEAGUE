import type { FastifyInstance, FastifyReply } from 'fastify';
import { ObjectId } from 'mongodb';
import { otpRequestSchema, otpVerifySchema } from './schema.js';
import { createRefreshToken, REFRESH_TTL_MS, requestOtp, revokeRefreshToken, rotateRefreshToken, verifyOtp } from './service.js';
import { signAccess } from '../../plugins/auth.js';
import { unauthorized } from '../../shared/errors.js';

export function setRefreshCookie(app: FastifyInstance, reply: FastifyReply, token: string) {
  reply.setCookie('refresh', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: app.cfg.nodeEnv === 'production',
    path: '/api/v1/auth',
    maxAge: REFRESH_TTL_MS / 1000,
  });
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/otp/request', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req, reply) => {
    const b = otpRequestSchema.parse(req.body);
    await requestOtp(app.db, app.cfg, b.identifier, b.role);
    return reply.status(202).send({ ok: true });
  });

  app.post('/auth/otp/verify', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
    const b = otpVerifySchema.parse(req.body);
    const principal = await verifyOtp(app.db, app.cfg, b.identifier, b.code);
    setRefreshCookie(app, reply, await createRefreshToken(app.db, principal.id, 'user'));
    return { accessToken: signAccess(app, principal), user: principal };
  });

  app.post('/auth/refresh', async (req, reply) => {
    const token = req.cookies.refresh;
    if (!token) throw unauthorized();
    const r = await rotateRefreshToken(app.db, token);
    if (!r) throw unauthorized();
    setRefreshCookie(app, reply, r.token);
    return { accessToken: signAccess(app, r.principal), user: r.principal };
  });

  app.post('/auth/logout', async (req, reply) => {
    if (req.cookies.refresh) await revokeRefreshToken(app.db, req.cookies.refresh);
    reply.clearCookie('refresh', { path: '/api/v1/auth' });
    return { ok: true };
  });

  app.get('/me', { preHandler: app.authenticate }, async (req) => {
    const u = req.principal.role === 'admin' || req.principal.role === 'main_admin' ? null : await app.db.collection('users').findOne({ _id: new ObjectId(req.principal.id) });
    return { user: req.principal, identifier: u?.identifier };
  });
}
