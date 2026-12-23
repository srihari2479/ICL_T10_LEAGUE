import { createReadStream } from 'node:fs';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import { requireAdmin } from '../../plugins/rbac.js';
import { badRequest } from '../../shared/errors.js';
import { createSchema, listSchema, lostSchema, patchSchema, paymentSchema, proposalSchema } from './schema.js';
import { addDealDocument, createDeal, createInvoice, findDealDocument, getDeal, listDeals, markLost, patchDeal, qualify, recordPayment, removeDealDocument, saveProposal, sendProposal } from './service.js';

export async function sponsorDealRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 5 } });
  const guard = requireAdmin(app, 'sponsorship');
  const id = (req: { params: unknown }) => (req.params as { id: string }).id;
  const ok = { ok: true };
  app.post('/admin/deals', { preHandler: guard }, async (req, reply) => reply.status(201).send(await createDeal(app.db, req.principal, createSchema.parse(req.body).enquiryId)));
  app.get('/admin/deals', { preHandler: guard }, async (req) => listDeals(app.db, listSchema.parse(req.query)));
  app.get('/admin/deals/:id', { preHandler: guard }, async (req) => getDeal(app.db, id(req)));
  app.patch('/admin/deals/:id', { preHandler: guard }, async (req) => { await patchDeal(app.db, req.principal, id(req), patchSchema.parse(req.body)); return ok; });
  app.post('/admin/deals/:id/qualify', { preHandler: guard }, async (req) => { await qualify(app.db, req.principal, id(req)); return ok; });
  app.put('/admin/deals/:id/proposal', { preHandler: guard }, async (req) => saveProposal(app.db, req.principal, id(req), proposalSchema.parse(req.body)));
  app.post('/admin/deals/:id/send-proposal', { preHandler: guard }, async (req) => sendProposal(app.db, app.cfg, req.principal, id(req)));
  app.post('/admin/deals/:id/documents', { preHandler: guard, config: { rateLimit: { max: 60, timeWindow: '1 hour' } } }, async (req, reply) => {
    const file = await req.file();
    if (!file) throw badRequest('No file received');
    return reply.status(201).send(await addDealDocument(app.db, app.cfg, req.principal, id(req), file.filename, await file.toBuffer()));
  });
  app.delete('/admin/deals/:id/documents/:docId', { preHandler: guard }, async (req, reply) => {
    await removeDealDocument(app.db, app.cfg, req.principal, id(req), (req.params as { docId: string }).docId);
    return reply.status(204).send();
  });
  app.get('/admin/deals/:id/documents/:docId', { preHandler: guard }, async (req, reply) => {
    const f = await findDealDocument(app.db, app.cfg, req.principal, id(req), (req.params as { docId: string }).docId);
    reply.header('content-type', f.mime).header('content-disposition', `inline; filename="${f.filename}"`).header('cache-control', 'private, no-store');
    return reply.send(createReadStream(f.file));
  });
  app.post('/admin/deals/:id/invoice', { preHandler: guard }, async (req) => createInvoice(app.db, req.principal, id(req)));
  app.post('/admin/deals/:id/payments', { preHandler: guard }, async (req) => { await recordPayment(app.db, req.principal, id(req), paymentSchema.parse(req.body)); return ok; });
  app.post('/admin/deals/:id/lost', { preHandler: guard }, async (req) => { await markLost(app.db, req.principal, id(req), lostSchema.parse(req.body).reason); return ok; });
}
