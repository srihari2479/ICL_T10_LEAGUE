import type { FastifyInstance } from 'fastify';
import { enquirySchema, listQuerySchema, patchEnquirySchema } from './schema.js';
import { createEnquiry, getEnquiry, listEnquiries, updateEnquiry } from './service.js';
import { requireAdmin } from '../../plugins/rbac.js';

export async function enquiryRoutes(app: FastifyInstance) {
  app.post('/enquiries', { config: { rateLimit: { max: 10, timeWindow: '1 hour' } } }, async (req, reply) => {
    const input = enquirySchema.parse(req.body);
    const id = await createEnquiry(app.db, input, req.ip);
    // Confirmation email goes here once an email provider is configured.
    return reply.status(201).send({ id });
  });

  const guard = requireAdmin(app, 'franchise', 'sponsorship', 'support');

  app.get('/admin/enquiries', { preHandler: guard }, async (req) => listEnquiries(app.db, req.principal, listQuerySchema.parse(req.query)));
  app.get('/admin/enquiries/:id', { preHandler: guard }, async (req) => getEnquiry(app.db, req.principal, (req.params as { id: string }).id));
  app.patch('/admin/enquiries/:id', { preHandler: guard }, async (req) => {
    await updateEnquiry(app.db, req.principal, (req.params as { id: string }).id, patchEnquirySchema.parse(req.body));
    return { ok: true };
  });
}
