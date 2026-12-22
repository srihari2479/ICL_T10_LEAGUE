import type { FastifyInstance } from 'fastify';
import { ObjectId } from 'mongodb';
import { requireAdmin } from '../../plugins/rbac.js';
import { visibleTypes } from '../enquiries/service.js';
import { notFound } from '../../shared/errors.js';

export async function statsRoutes(app: FastifyInstance) {
  const anyAdmin = requireAdmin(app, 'player_ops', 'franchise', 'sponsorship', 'support', 'auction', 'tournament', 'media', 'finance');

  /** Who is signed in, for the console header and sidebar. */
  app.get('/admin/me', { preHandler: anyAdmin }, async (req) => {
    const a = await app.db.collection('admin_users').findOne({ _id: new ObjectId(req.principal.id) });
    if (!a) throw notFound();
    return { id: String(a._id), email: a.email, name: a.name, role: req.principal.role, adminType: req.principal.adminType };
  });

  /** Counts for the overview cards. Only includes what this admin may see. */
  app.get('/admin/stats', { preHandler: anyAdmin }, async (req) => {
    const p = req.principal;
    const out: { enquiries: Record<string, Record<string, number>>; players?: Record<string, number> } = { enquiries: {} };
    const types = visibleTypes(p);
    if (types.length) {
      const rows = await app.db.collection('enquiries').aggregate([{ $match: { type: { $in: types } } }, { $group: { _id: { type: '$type', status: '$status' }, n: { $sum: 1 } } }]).toArray();
      for (const t of types) out.enquiries[t] = {};
      for (const r of rows) out.enquiries[r._id.type][r._id.status] = r.n;
    }
    if (p.role === 'main_admin' || p.adminType === 'player_ops') {
      const rows = await app.db.collection('players').aggregate([{ $match: { status: { $ne: 'DRAFT' } } }, { $group: { _id: '$status', n: { $sum: 1 } } }]).toArray();
      out.players = Object.fromEntries(rows.map((r) => [r._id, r.n]));
    }
    return out;
  });
}
