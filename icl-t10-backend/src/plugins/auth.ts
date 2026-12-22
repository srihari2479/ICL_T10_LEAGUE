import jwt from '@fastify/jwt';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ObjectId } from 'mongodb';
import { unauthorized } from '../shared/errors.js';

export type Role = 'player' | 'franchise' | 'sponsor' | 'fan' | 'admin' | 'main_admin';
export type AdminType = 'player_ops' | 'franchise' | 'sponsorship' | 'auction' | 'tournament' | 'media' | 'finance' | 'support';
export interface Principal { id: string; role: Role; adminType?: AdminType }

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string; role: Role; adminType?: AdminType; typ: 'access' | 'mfa' };
    user: { sub: string; role: Role; adminType?: AdminType; typ: 'access' | 'mfa' };
  }
}
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    principal: Principal;
  }
}

export const ACCESS_TTL = '15m';

export async function registerAuth(app: FastifyInstance): Promise<void> {
  await app.register(jwt, { secret: app.cfg.jwtSecret });
  app.decorateRequest('principal', undefined as unknown as Principal);
  app.decorate('authenticate', async (req: FastifyRequest) => {
    try {
      await req.jwtVerify();
    } catch {
      throw unauthorized();
    }
    if (req.user.typ !== 'access') throw unauthorized();
    if (req.user.role === 'admin' || req.user.role === 'main_admin') {
      // Admin access ends the moment an account is disabled, not when the token expires.
      const a = await app.db.collection('admin_users').findOne({ _id: new ObjectId(req.user.sub) }, { projection: { disabled: 1 } });
      if (!a || a.disabled) throw unauthorized();
    }
    req.principal = { id: req.user.sub, role: req.user.role, adminType: req.user.adminType };
  });
}

export function signAccess(app: FastifyInstance, p: Principal): string {
  return app.jwt.sign({ sub: p.id, role: p.role, adminType: p.adminType, typ: 'access' }, { expiresIn: ACCESS_TTL });
}
