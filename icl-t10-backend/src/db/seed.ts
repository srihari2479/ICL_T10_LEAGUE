import type { Db } from 'mongodb';
import type { Config } from '../config.js';
import { createAdmin } from '../modules/admin-users/service.js';

/** Creates the first Main Admin if none exists. Returns the MFA secret only when it just created one. */
export async function ensureSeedAdmin(db: Db, cfg: Config): Promise<{ email: string; mfaSecret: string; otpauthUrl: string } | null> {
  if (await db.collection('admin_users').findOne({ isMain: true })) return null;
  const r = await createAdmin(db, cfg, { email: cfg.seedAdminEmail.toLowerCase(), name: 'Main Admin', password: cfg.seedAdminPassword, isMain: true }, { id: 'seed', role: 'system' });
  return { email: cfg.seedAdminEmail, mfaSecret: r.mfaSecret, otpauthUrl: r.otpauthUrl };
}
