import { createReadStream } from 'node:fs';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import { requireAdmin } from '../../plugins/rbac.js';
import { badRequest } from '../../shared/errors.js';
import { createSchema, docQuerySchema, listSchema, patchSchema } from './schema.js';
import { addFranchiseDocument, createFromEnquiry, findFranchiseDocument, getFranchise, listFranchises, patchFranchise, removeFranchiseDocument, requestActivation } from './service.js';

export async function franchiseRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 5 } });
  const guard = requireAdmin(app, 'franchise');
  const id = (req: { params: unknown }) => (req.params as { id: string }).id;
  app.post('/admin/franchises', { preHandler: guard }, async (req, reply) => reply.status(201).send(await createFromEnquiry(app.db, req.principal, createSchema.parse(req.body).enquiryId)));
  app.get('/admin/franchises', { preHandler: guard }, async (req) => listFranchises(app.db, listSchema.parse(req.query)));
  app.get('/admin/franchises/:id', { preHandler: guard }, async (req) => getFranchise(app.db, id(req)));
  app.patch('/admin/franchises/:id', { preHandler: guard }, async (req) => { await patchFranchise(app.db, req.principal, id(req), patchSchema.parse(req.body)); return { ok: true }; });
  app.post('/admin/franchises/:id/documents', { preHandler: guard, config: { rateLimit: { max: 60, timeWindow: '1 hour' } } }, async (req, reply) => {
    const { kind } = docQuerySchema.parse(req.query);
    const file = await req.file();
    if (!file) throw badRequest('No file received');
    return reply.status(201).send(await addFranchiseDocument(app.db, app.cfg, req.principal, id(req), kind, file.filename, await file.toBuffer()));
  });
  app.delete('/admin/franchises/:id/documents/:docId', { preHandler: guard }, async (req, reply) => {
    await removeFranchiseDocument(app.db, app.cfg, req.principal, id(req), (req.params as { docId: string }).docId);
    return reply.status(204).send();
  });
  app.get('/admin/franchises/:id/documents/:docId', { preHandler: guard }, async (req, reply) => {
    const f = await findFranchiseDocument(app.db, app.cfg, req.principal, id(req), (req.params as { docId: string }).docId);
    reply.header('content-type', f.mime).header('content-disposition', `inline; filename="${f.filename}"`).header('cache-control', 'private, no-store');
    return reply.send(createReadStream(f.file));
  });
  app.post('/admin/franchises/:id/request-activation', { preHandler: guard }, async (req) => ({ approvalId: await requestActivation(app.db, req.principal, id(req)) }));
}
