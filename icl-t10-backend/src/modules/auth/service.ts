import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { Db, ObjectId } from 'mongodb';
import { ObjectId as Oid } from 'mongodb';
import type { Config } from '../../config.js';
import { badRequest, tooMany } from '../../shared/errors.js';
import type { Principal, Role } from '../../plugins/auth.js';

const OTP_TTL_MS = 5 * 60_000;
const LOCK_MS = 15 * 60_000;
const RESEND_MS = 30_000;
const MAX_ATTEMPTS = 5;
export const REFRESH_TTL_MS = 30 * 24 * 3600_000;

const sha = (s: string) => createHash('sha256').update(s).digest('hex');

export async function requestOtp(db: Db, cfg: Config, identifier: string, role: Role): Promise<void> {
  const otps = db.collection('otp_codes');
  const now = new Date();
  const existing = await otps.findOne({ identifier });
  if (existing?.lockedUntil && existing.lockedUntil > now) throw tooMany('Too many attempts. Try again later.');
  if (existing && now.getTime() - existing.createdAt.getTime() < RESEND_MS) throw tooMany('Please wait before requesting another code.');
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const codeExpiresAt = new Date(now.getTime() + OTP_TTL_MS);
  await otps.updateOne(
    { identifier },
    {
      $set: { codeHash: sha(code + identifier + cfg.jwtSecret), role, createdAt: now, codeExpiresAt, expiresAt: new Date(now.getTime() + LOCK_MS), attempts: 0 },
      $unset: { lockedUntil: '' },
    },
    { upsert: true },
  );
  if (cfg.nodeEnv !== 'production') console.log(`[OTP] ${identifier} -> ${code} (dev only)`);
  // Production: hand `code` to the SMS/email provider here.
}

export async function verifyOtp(db: Db, cfg: Config, identifier: string, code: string): Promise<Principal> {
  const otps = db.collection('otp_codes');
  const now = new Date();
  const doc = await otps.findOne({ identifier });
  if (!doc) throw badRequest('Invalid or expired code', 'INVALID_OTP');
  if (doc.lockedUntil && doc.lockedUntil > now) throw tooMany('Too many attempts. Try again later.');
  if (doc.codeExpiresAt < now) throw badRequest('Invalid or expired code', 'INVALID_OTP');
  if (doc.codeHash !== sha(code + identifier + cfg.jwtSecret)) {
    const attempts = doc.attempts + 1;
    const set: Record<string, unknown> = { attempts };
    if (attempts >= MAX_ATTEMPTS) {
      const lockedUntil = new Date(now.getTime() + LOCK_MS);
      set.lockedUntil = lockedUntil;
      set.expiresAt = lockedUntil;
    }
    await otps.updateOne({ identifier }, { $set: set });
    throw badRequest('Invalid or expired code', 'INVALID_OTP');
  }
  await otps.deleteOne({ identifier });
  const users = db.collection('users');
  const res = await users.findOneAndUpdate(
    { identifier },
    { $setOnInsert: { identifier, role: doc.role, createdAt: now }, $set: { updatedAt: now, lastLoginAt: now } },
    { upsert: true, returnDocument: 'after' },
  );
  return { id: String(res!._id), role: res!.role as Role };
}

export async function createRefreshToken(db: Db, userId: string, kind: 'user' | 'admin'): Promise<string> {
  const token = randomBytes(32).toString('hex');
  await db.collection('sessions').insertOne({
    tokenHash: sha(token),
    userId: new Oid(userId),
    kind,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return token;
}

/** Rotates the refresh token; returns the principal and the new token, or null if invalid. */
export async function rotateRefreshToken(db: Db, token: string): Promise<{ principal: Principal; token: string } | null> {
  const sessions = db.collection('sessions');
  const s = await sessions.findOneAndDelete({ tokenHash: sha(token), expiresAt: { $gt: new Date() } });
  if (!s) return null;
  const coll = s.kind === 'admin' ? 'admin_users' : 'users';
  const u = await db.collection(coll).findOne({ _id: s.userId as ObjectId });
  if (!u || u.disabled) return null;
  const principal: Principal =
    s.kind === 'admin' ? { id: String(u._id), role: u.isMain ? 'main_admin' : 'admin', adminType: u.isMain ? undefined : u.adminType } : { id: String(u._id), role: u.role };
  return { principal, token: await createRefreshToken(db, String(u._id), s.kind) };
}

export async function revokeRefreshToken(db: Db, token: string): Promise<void> {
  await db.collection('sessions').deleteOne({ tokenHash: sha(token) });
}
