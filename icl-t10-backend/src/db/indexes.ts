import type { Db } from 'mongodb';

export async function ensureIndexes(db: Db): Promise<void> {
  await db.collection('users').createIndex({ identifier: 1 }, { unique: true });
  await db.collection('otp_codes').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection('otp_codes').createIndex({ identifier: 1 }, { unique: true });
  await db.collection('enquiries').createIndex({ type: 1, status: 1, createdAt: -1 });
  await db.collection('players').createIndex({ userId: 1 }, { unique: true });
  await db.collection('players').createIndex({ status: 1, updatedAt: -1 });
  await db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection('admin_users').createIndex({ email: 1 }, { unique: true });
  await db.collection('franchises').createIndex({ enquiryId: 1 }, { unique: true });
  await db.collection('franchises').createIndex({ status: 1, updatedAt: -1 });
  await db.collection('approvals').createIndex({ status: 1, requestedAt: -1 });
  await db.collection('sponsor_deals').createIndex({ enquiryId: 1 }, { unique: true });
  await db.collection('sponsor_deals').createIndex({ stage: 1, updatedAt: -1 });
  await db.collection('audit_logs').createIndex({ at: -1 });
}
