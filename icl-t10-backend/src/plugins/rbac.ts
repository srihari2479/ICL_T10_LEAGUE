import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { AdminType, Role } from './auth.js';
import { forbidden } from '../shared/errors.js';

/** Allows only the listed roles. */
export function requireRole(app: FastifyInstance, ...roles: Role[]) {
  return [
    app.authenticate,
    async (req: FastifyRequest) => {
      if (!roles.includes(req.principal.role)) throw forbidden();
    },
  ];
}

/** Allows main_admin always, and department admins of the listed types. */
export function requireAdmin(app: FastifyInstance, ...types: AdminType[]) {
  return [
    app.authenticate,
    async (req: FastifyRequest) => {
      const p = req.principal;
      if (p.role === 'main_admin') return;
      if (p.role === 'admin' && p.adminType && types.includes(p.adminType)) return;
      throw forbidden();
    },
  ];
}
