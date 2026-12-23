import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAdmin } from '../../plugins/rbac.js';
import { approve, cancel, listApprovals, reject } from './service.js';

const listSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  type: z.string().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const reasonSchema = z.object({ reason: z.string().trim().min(3).max(500) });

export async function approvalRoutes(app: FastifyInstance) {
  const guard = requireAdmin(app, 'player_ops', 'franchise', 'sponsorship', 'auction', 'tournament', 'media', 'finance', 'support');
  const id = (req: { params: unknown }) => (req.params as { id: string }).id;
  app.get('/admin/approvals', { preHandler: guard }, async (req) => listApprovals(app.db, req.principal, listSchema.parse(req.query)));
  app.post('/admin/approvals/:id/approve', { preHandler: guard }, async (req) => { await approve(app.db, req.principal, id(req)); return { ok: true }; });
  app.post('/admin/approvals/:id/reject', { preHandler: guard }, async (req) => { await reject(app.db, req.principal, id(req), reasonSchema.parse(req.body).reason); return { ok: true }; });
  app.post('/admin/approvals/:id/cancel', { preHandler: guard }, async (req) => { await cancel(app.db, req.principal, id(req)); return { ok: true }; });
}
