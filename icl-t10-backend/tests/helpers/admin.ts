import { generateSync } from 'otplib';
import type { FastifyInstance } from 'fastify';
import type { Db } from 'mongodb';
import { ensureSeedAdmin } from '../../src/db/seed.js';
import { createAdmin } from '../../src/modules/admin-users/service.js';
import { loadConfig } from '../../src/config.js';
import type { AdminType } from '../../src/plugins/auth.js';

export async function loginAdmin(app: FastifyInstance, email: string, password: string, mfaSecret: string): Promise<string> {
  const l = await app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email, password } });
  const m = await app.inject({ method: 'POST', url: '/api/v1/admin/auth/mfa', payload: { mfaToken: l.json().mfaToken, code: generateSync({ secret: mfaSecret }) } });
  return m.json().accessToken;
}

export const PW = 'Correct-Horse-Battery-9';

export async function seedMain(app: FastifyInstance, db: Db) {
  const cfg = loadConfig({});
  const s = (await ensureSeedAdmin(db, cfg))!;
  return { email: s.email, secret: s.mfaSecret, token: await loginAdmin(app, s.email, cfg.seedAdminPassword, s.mfaSecret) };
}

export async function makeAdmin(app: FastifyInstance, db: Db, adminType: AdminType, email = `${adminType}@icl.local`) {
  const r = await createAdmin(db, loadConfig({}), { email, name: adminType, password: PW, adminType }, { id: 'test', role: 'system' });
  return { id: r.id, email, secret: r.mfaSecret, token: await loginAdmin(app, email, PW, r.mfaSecret) };
}
