import type { FastifyInstance } from 'fastify';
import { ObjectId } from 'mongodb';
import { createAdminSchema, loginSchema, mfaSchema, patchAdminSchema } from './schema.js';
import { checkMfa, checkPassword, createAdmin, patchAdmin, publicAdmin, toPrincipal } from './service.js';
import { signAccess } from '../../plugins/auth.js';
import { requireRole } from '../../plugins/rbac.js';
import { createRefreshToken } from '../auth/service.js';
import { setRefreshCookie } from '../auth/routes.js';
import { audit } from '../../plugins/audit.js';
import { unauthorized } from '../../shared/errors.js';

export async function adminUserRoutes(app: FastifyInstance) {
  app.post('/admin/auth/login', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req) => {
    const b = loginSchema.parse(req.body);
    const a = await checkPassword(app.db, b.email, b.password);
    const p = toPrincipal(a as any);
    return { mfaToken: app.jwt.sign({ sub: p.id, role: p.role, adminType: p.adminType, typ: 'mfa' }, { expiresIn: '5m' }) };
  });

  app.post('/admin/auth/mfa', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req, reply) => {
    const b = mfaSchema.parse(req.body);
    let claims;
    try {
      claims = app.jwt.verify<{ sub: string; typ: string }>(b.mfaToken);
    } catch {
      throw unauthorized();
    }
    if (claims.typ !== 'mfa') throw unauthorized();
    const a = await checkMfa(app.db, app.cfg, claims.sub, b.code);
    const p = toPrincipal(a as any);
    setRefreshCookie(app, reply, await createRefreshToken(app.db, p.id, 'admin'));
    await audit(app.db, { actor: p, action: 'admin.login', entity: 'admin_user', entityId: p.id });
    return { accessToken: signAccess(app, p), user: p };
  });

  const main = requireRole(app, 'main_admin');

  app.post('/admin/users', { preHandler: main }, async (req, reply) => {
    const b = createAdminSchema.parse(req.body);
    const r = await createAdmin(app.db, app.cfg, b, req.principal);
    return reply.status(201).send(r); // mfaSecret is shown only this once
  });

  app.get('/admin/users', { preHandler: main }, async () => ({
    items: (await app.db.collection('admin_users').find().sort({ createdAt: 1 }).toArray()).map(publicAdmin),
  }));

  app.patch('/admin/users/:id', { preHandler: main }, async (req) => {
    const { id } = req.params as { id: string };
    await patchAdmin(app.db, id, patchAdminSchema.parse(req.body), req.principal);
    return { ok: true };
  });

  app.get('/admin/audit', { preHandler: main }, async (req) => {
    const { limit = '50' } = req.query as { limit?: string };
    const items = await app.db.collection('audit_logs').find().sort({ at: -1 }).limit(Math.min(Number(limit) || 50, 200)).toArray();
    const ids = [...new Set(items.map((i) => i.actorId).filter((x) => ObjectId.isValid(x)))].map((x) => new ObjectId(x));
    const names = new Map((await app.db.collection('admin_users').find({ _id: { $in: ids } }).toArray()).map((a) => [String(a._id), a.name as string]));
    return { items: items.map((i) => ({ ...i, actorName: names.get(i.actorId) ?? (i.actorRole === 'system' ? 'System' : undefined) })) };
  });
}
