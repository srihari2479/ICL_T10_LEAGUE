import { ObjectId, type Db } from 'mongodb';
import type { Principal } from '../../plugins/auth.js';
import { audit } from '../../plugins/audit.js';
import { AppError, badRequest, forbidden, notFound } from '../../shared/errors.js';

export interface ApprovalDoc {
  _id: ObjectId;
  type: string;
  entity: string;
  entityId: string;
  summary: string;
  payload: Record<string, unknown>;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  requestedBy: string;
  requestedAt: Date;
  decidedBy?: string;
  decidedAt?: Date;
  reason?: string;
}

/** What happens when an approval of a given type is approved or rejected/cancelled. */
export interface ApprovalHandler {
  onApprove(db: Db, a: ApprovalDoc, decider: Principal): Promise<void>;
  onClose?(db: Db, a: ApprovalDoc, outcome: 'REJECTED' | 'CANCELLED'): Promise<void>;
}
const handlers = new Map<string, ApprovalHandler>();
export const registerApprovalHandler = (type: string, h: ApprovalHandler) => { handlers.set(type, h); };

export async function proposeApproval(db: Db, p: Principal, input: { type: string; entity: string; entityId: string; summary: string; payload?: Record<string, unknown> }): Promise<string> {
  if (!handlers.has(input.type)) throw badRequest('Unknown approval type');
  const col = db.collection('approvals');
  if (await col.findOne({ type: input.type, entityId: input.entityId, status: 'PENDING' })) throw new AppError(409, 'ALREADY_PENDING', 'An approval for this is already pending');
  const doc = { ...input, payload: input.payload ?? {}, status: 'PENDING', requestedBy: p.id, requestedAt: new Date() };
  const r = await col.insertOne(doc);
  await audit(db, { actor: p, action: 'approval.propose', entity: 'approval', entityId: String(r.insertedId), after: { type: input.type, entityId: input.entityId } });
  return String(r.insertedId);
}

export async function listApprovals(db: Db, p: Principal, q: { status?: string; type?: string; page: number; pageSize: number }) {
  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status;
  if (q.type) filter.type = q.type;
  if (p.role !== 'main_admin') filter.requestedBy = p.id; // department admins only see their own proposals
  const col = db.collection('approvals');
  const [rows, total] = await Promise.all([
    col.find(filter).sort({ requestedAt: -1 }).skip((q.page - 1) * q.pageSize).limit(q.pageSize).toArray(),
    col.countDocuments(filter),
  ]);
  const ids = [...new Set(rows.flatMap((r) => [r.requestedBy, r.decidedBy].filter(Boolean)))].filter((i) => ObjectId.isValid(i)).map((i) => new ObjectId(i));
  const names = new Map((await db.collection('admin_users').find({ _id: { $in: ids } }).project({ name: 1 }).toArray()).map((a) => [String(a._id), a.name as string]));
  const items = rows.map((r) => ({ ...r, requestedByName: names.get(r.requestedBy), decidedByName: r.decidedBy ? names.get(r.decidedBy) : undefined, canDecide: p.role === 'main_admin' && r.status === 'PENDING' && r.requestedBy !== p.id }));
  return { items, total, page: q.page, pageSize: q.pageSize };
}

async function load(db: Db, id: string): Promise<ApprovalDoc> {
  if (!ObjectId.isValid(id)) throw notFound();
  const a = await db.collection<ApprovalDoc>('approvals').findOne({ _id: new ObjectId(id) });
  if (!a) throw notFound();
  return a;
}

async function claim(db: Db, a: ApprovalDoc, status: ApprovalDoc['status'], by: string, reason?: string): Promise<void> {
  const r = await db.collection('approvals').updateOne({ _id: a._id, status: 'PENDING' }, { $set: { status, decidedBy: by, decidedAt: new Date(), ...(reason ? { reason } : {}) } });
  if (!r.modifiedCount) throw new AppError(409, 'NOT_PENDING', 'This approval has already been decided');
}

export async function approve(db: Db, p: Principal, id: string): Promise<void> {
  const a = await load(db, id);
  if (p.role !== 'main_admin') throw forbidden();
  if (a.requestedBy === p.id) throw forbidden('You cannot approve your own request');
  if (a.status !== 'PENDING') throw new AppError(409, 'NOT_PENDING', 'This approval has already been decided');
  await claim(db, a, 'APPROVED', p.id);
  try {
    await handlers.get(a.type)!.onApprove(db, a, p);
  } catch (e) {
    await db.collection('approvals').updateOne({ _id: a._id }, { $set: { status: 'PENDING' }, $unset: { decidedBy: '', decidedAt: '' } });
    throw e;
  }
  await audit(db, { actor: p, action: 'approval.approve', entity: 'approval', entityId: id, after: { type: a.type, entityId: a.entityId } });
}

export async function reject(db: Db, p: Principal, id: string, reason: string): Promise<void> {
  const a = await load(db, id);
  if (p.role !== 'main_admin') throw forbidden();
  if (a.requestedBy === p.id) throw forbidden('You cannot decide your own request');
  await claim(db, a, 'REJECTED', p.id, reason);
  await handlers.get(a.type)?.onClose?.(db, a, 'REJECTED');
  await audit(db, { actor: p, action: 'approval.reject', entity: 'approval', entityId: id, after: { type: a.type, entityId: a.entityId, reason } });
}

export async function cancel(db: Db, p: Principal, id: string): Promise<void> {
  const a = await load(db, id);
  if (a.requestedBy !== p.id) throw forbidden('Only the requester can cancel');
  await claim(db, a, 'CANCELLED', p.id);
  await handlers.get(a.type)?.onClose?.(db, a, 'CANCELLED');
  await audit(db, { actor: p, action: 'approval.cancel', entity: 'approval', entityId: id, after: { type: a.type, entityId: a.entityId } });
}
