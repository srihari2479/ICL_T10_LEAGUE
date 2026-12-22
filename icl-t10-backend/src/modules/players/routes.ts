import { createReadStream } from 'node:fs';
import type { FastifyInstance } from 'fastify';
import multipart from '@fastify/multipart';
import { adminListSchema, docQuerySchema, draftSchema, statusChangeSchema, submitSchema } from './schema.js';
import { removeDocument, addDocument, adminChangeStatus, adminGet, adminList, findDocument, getMine, saveDraft, submit } from './service.js';
import { requireAdmin, requireRole } from '../../plugins/rbac.js';
import { badRequest } from '../../shared/errors.js';

export async function playerRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 5 } });
  const player = requireRole(app, 'player');

  app.get('/players/me', { preHandler: player }, async (req) => getMine(app.db, req.principal.id));
  app.put('/players/me', { preHandler: player }, async (req) => saveDraft(app.db, req.principal.id, draftSchema.parse(req.body)));
  app.post('/players/me/documents', { preHandler: player, config: { rateLimit: { max: 30, timeWindow: '1 hour' } } }, async (req, reply) => {
    const { kind } = docQuerySchema.parse(req.query);
    const file = await req.file();
    if (!file) throw badRequest('No file received');
    const buf = await file.toBuffer(); // throws 413 when over 5 MB
    const doc = await addDocument(app.db, app.cfg, req.principal.id, kind, file.filename, buf);
    return reply.status(201).send(doc);
  });
  app.delete('/players/me/documents/:docId', { preHandler: player }, async (req, reply) => {
    await removeDocument(app.db, app.cfg, req.principal.id, (req.params as { docId: string }).docId);
    return reply.status(204).send();
  });
  app.post('/players/me/submit', { preHandler: player }, async (req) => {
    submitSchema.parse(req.body);
    return submit(app.db, req.principal.id);
  });

  const ops = requireAdmin(app, 'player_ops');
  app.get('/admin/players', { preHandler: ops }, async (req) => adminList(app.db, adminListSchema.parse(req.query)));
  app.get('/admin/players/:id', { preHandler: ops }, async (req) => adminGet(app.db, (req.params as { id: string }).id));
  app.post('/admin/players/:id/status', { preHandler: ops }, async (req) => {
    const b = statusChangeSchema.parse(req.body);
    await adminChangeStatus(app.db, req.principal, (req.params as { id: string }).id, b.to, b.reason);
    return { ok: true };
  });
  app.get('/admin/players/:id/documents/:docId', { preHandler: ops }, async (req, reply) => {
    const { id, docId } = req.params as { id: string; docId: string };
    const f = await findDocument(app.db, app.cfg, req.principal, id, docId);
    reply.header('content-type', f.mime).header('content-disposition', `inline; filename="${f.filename}"`).header('cache-control', 'private, no-store');
    return reply.send(createReadStream(f.file));
  });
}
