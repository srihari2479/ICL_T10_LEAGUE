import { ObjectId, type Db } from 'mongodb';
import { generateSecret, generateURI, verifySync } from 'otplib';
import type { Config } from '../../config.js';
import { hashPassword, verifyPassword } from '../../shared/password.js';
import { decryptField, encryptField } from '../../shared/crypto.js';
import { AppError, badRequest, notFound, unauthorized } from '../../shared/errors.js';
import type { AdminType, Principal } from '../../plugins/auth.js';
import { audit } from '../../plugins/audit.js';

export const toPrincipal = (a: { _id: ObjectId; isMain?: boolean; adminType?: AdminType }): Principal =>
  a.isMain ? { id: String(a._id), role: 'main_admin' } : { id: String(a._id), role: 'admin', adminType: a.adminType };

export async function checkPassword(db: Db, email: string, password: string) {
  const a = await db.collection('admin_users').findOne({ email });
  const ok = verifyPassword(password, a?.passwordHash);
  if (!a || !ok || a.disabled) throw unauthorized('Invalid email or password');
  return a;
}

export async function checkMfa(db: Db, cfg: Config, adminId: string, code: string) {
  const a = await db.collection('admin_users').findOne({ _id: new ObjectId(adminId) });
  if (!a || a.disabled) throw unauthorized();
  const secret = decryptField(a.mfaSecretEnc, cfg.jwtSecret);
  if (!verifySync({ secret, token: code }).valid) throw unauthorized('Invalid code');
  return a;
}

export async function createAdmin(
  db: Db,
  cfg: Config,
  input: { email: string; name: string; password: string; adminType?: AdminType; isMain?: boolean },
  actor: Principal | { id: string; role: 'system' },
) {
  const secret = generateSecret();
  const now = new Date();
  try {
    const r = await db.collection('admin_users').insertOne({
      email: input.email,
      name: input.name,
      passwordHash: hashPassword(input.password),
      mfaSecretEnc: encryptField(secret, cfg.jwtSecret),
      adminType: input.adminType,
      isMain: !!input.isMain,
      disabled: false,
      createdAt: now,
      updatedAt: now,
    });
    await audit(db, { actor, action: 'admin.create', entity: 'admin_user', entityId: String(r.insertedId), after: { email: input.email, adminType: input.adminType, isMain: !!input.isMain } });
    return { id: String(r.insertedId), mfaSecret: secret, otpauthUrl: generateURI({ issuer: 'ICL T10', label: input.email, secret }) };
  } catch (e: any) {
    if (e?.code === 11000) throw new AppError(409, 'CONFLICT', 'An admin with this email already exists');
    throw e;
  }
}

export async function patchAdmin(db: Db, id: string, patch: { disabled?: boolean; adminType?: AdminType }, actor: Principal) {
  if (!ObjectId.isValid(id)) throw notFound();
  const col = db.collection('admin_users');
  const before = await col.findOne({ _id: new ObjectId(id) });
  if (!before) throw notFound();
  if (before.isMain && (patch.disabled || patch.adminType)) throw badRequest('The main admin cannot be changed here');
  await col.updateOne({ _id: before._id }, { $set: { ...patch, updatedAt: new Date() } });
  if (patch.disabled) await db.collection('sessions').deleteMany({ userId: before._id, kind: 'admin' });
  await audit(db, { actor, action: 'admin.update', entity: 'admin_user', entityId: id, before: { disabled: before.disabled, adminType: before.adminType }, after: patch });
}

export const publicAdmin = (a: any) => ({ id: String(a._id), email: a.email, name: a.name, adminType: a.adminType, isMain: a.isMain, disabled: a.disabled, createdAt: a.createdAt });
