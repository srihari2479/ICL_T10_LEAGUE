import type { Db } from 'mongodb';
import type { Principal } from './auth.js';

export interface AuditEntry {
  actor: Principal | { id: string; role: 'system' };
  action: string;
  entity: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
}

/** Append-only record of who did what. Call for every sensitive action. */
export async function audit(db: Db, e: AuditEntry): Promise<void> {
  await db.collection('audit_logs').insertOne({
    actorId: e.actor.id,
    actorRole: e.actor.role,
    actorAdminType: 'adminType' in e.actor ? e.actor.adminType : undefined,
    action: e.action,
    entity: e.entity,
    entityId: e.entityId,
    before: e.before,
    after: e.after,
    at: new Date(),
  });
}
