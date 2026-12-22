import { ObjectId, type Db } from 'mongodb';
import type { EnquiryInput } from './schema.js';
import type { Principal } from '../../plugins/auth.js';
import { audit } from '../../plugins/audit.js';
import { forbidden, notFound } from '../../shared/errors.js';

export type EnquiryType = EnquiryInput['type'];
export const QUEUE_OWNER: Record<EnquiryType, string> = { franchise: 'franchise', sponsor: 'sponsorship', contact: 'support' };

/** Which enquiry types this admin may see. main_admin sees all. */
export function visibleTypes(p: Principal): EnquiryType[] {
  if (p.role === 'main_admin') return ['franchise', 'sponsor', 'contact'];
  return (Object.keys(QUEUE_OWNER) as EnquiryType[]).filter((t) => QUEUE_OWNER[t] === p.adminType);
}

export async function createEnquiry(db: Db, input: EnquiryInput, ip: string): Promise<string> {
  const { type, name, email, phone, consent: _c, ...fields } = input;
  const now = new Date();
  const r = await db.collection('enquiries').insertOne({ type, name, email, phone, fields, status: 'NEW', notes: [], source: 'website', ip, createdAt: now, updatedAt: now });
  return String(r.insertedId);
}

export async function listEnquiries(db: Db, p: Principal, q: { type?: EnquiryType; status?: string; page: number; pageSize: number }) {
  const allowed = visibleTypes(p);
  if (q.type && !allowed.includes(q.type)) throw forbidden();
  const filter: Record<string, unknown> = { type: q.type ?? { $in: allowed } };
  if (q.status) filter.status = q.status;
  const col = db.collection('enquiries');
  const [items, total] = await Promise.all([
    col.find(filter, { projection: { ip: 0 } }).sort({ createdAt: -1 }).skip((q.page - 1) * q.pageSize).limit(q.pageSize).toArray(),
    col.countDocuments(filter),
  ]);
  return { items, total, page: q.page, pageSize: q.pageSize };
}

async function loadVisible(db: Db, p: Principal, id: string) {
  if (!ObjectId.isValid(id)) throw notFound();
  const e = await db.collection('enquiries').findOne({ _id: new ObjectId(id) }, { projection: { ip: 0 } });
  if (!e) throw notFound();
  if (!visibleTypes(p).includes(e.type)) throw forbidden();
  return e;
}
export const getEnquiry = loadVisible;

export async function updateEnquiry(db: Db, p: Principal, id: string, patch: { status?: string; assignedTo?: string; note?: string }) {
  const e = await loadVisible(db, p, id);
  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.status) set.status = patch.status;
  if (patch.assignedTo !== undefined) set.assignedTo = patch.assignedTo;
  const update: Record<string, unknown> = { $set: set };
  if (patch.note) update.$push = { notes: { by: p.id, text: patch.note, at: new Date() } };
  await db.collection('enquiries').updateOne({ _id: e._id }, update);
  await audit(db, {
    actor: p, action: 'enquiry.update', entity: 'enquiry', entityId: id,
    before: { status: e.status, assignedTo: e.assignedTo },
    after: { status: patch.status ?? e.status, assignedTo: patch.assignedTo ?? e.assignedTo, noteAdded: !!patch.note },
  });
}
