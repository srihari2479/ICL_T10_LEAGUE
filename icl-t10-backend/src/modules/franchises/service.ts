import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ObjectId, type Db } from 'mongodb';
import type { Config } from '../../config.js';
import type { Principal } from '../../plugins/auth.js';
import { audit } from '../../plugins/audit.js';
import { AppError, badRequest, notFound } from '../../shared/errors.js';
import { proposeApproval, registerApprovalHandler } from '../approvals/service.js';
import { sniffFile } from '../players/service.js';
import { checklistKeys } from './schema.js';

const MAX_DOCS = 20;
const publicDoc = (d: any) => ({ id: d.id, kind: d.kind, filename: d.filename, size: d.size, mime: d.mime, uploadedAt: d.uploadedAt });
const view = (f: any) => ({ ...f, documents: (f.documents ?? []).map(publicDoc) });
const col = (db: Db) => db.collection('franchises');

async function load(db: Db, id: string) {
  if (!ObjectId.isValid(id)) throw notFound();
  const f = await col(db).findOne({ _id: new ObjectId(id) });
  if (!f) throw notFound();
  return f;
}
const lockedMsg = 'This franchise is waiting for approval or already active';
const editable = (f: any) => { if (f.status !== 'ONBOARDING') throw new AppError(409, 'LOCKED', lockedMsg); };

export async function createFromEnquiry(db: Db, p: Principal, enquiryId: string) {
  if (!ObjectId.isValid(enquiryId)) throw notFound('Franchise enquiry not found');
  const e = await db.collection('enquiries').findOne({ _id: new ObjectId(enquiryId) });
  if (!e || e.type !== 'franchise') throw notFound('Franchise enquiry not found');
  if (await col(db).findOne({ enquiryId })) throw new AppError(409, 'EXISTS', 'Onboarding has already started for this enquiry');
  const now = new Date();
  const doc = {
    enquiryId,
    name: String(e.fields?.franchise || e.fields?.company || e.name).slice(0, 80),
    state: String(e.fields?.preferredState ?? ''),
    owner: { name: e.name, email: e.email, phone: e.phone },
    checklist: { qualified: false, documents: false, agreement: false, payment: false },
    documents: [], notes: [], status: 'ONBOARDING', createdBy: p.id, createdAt: now, updatedAt: now,
  };
  const r = await col(db).insertOne(doc);
  if (e.status === 'NEW' || e.status === 'CONTACTED') await db.collection('enquiries').updateOne({ _id: e._id }, { $set: { status: 'QUALIFIED', updatedAt: now } });
  await audit(db, { actor: p, action: 'franchise.create', entity: 'franchise', entityId: String(r.insertedId), after: { enquiryId } });
  return view({ ...doc, _id: r.insertedId });
}

export async function listFranchises(db: Db, q: { status?: string; page: number; pageSize: number }) {
  const filter = q.status ? { status: q.status } : {};
  const [rows, total] = await Promise.all([
    col(db).find(filter).sort({ updatedAt: -1 }).skip((q.page - 1) * q.pageSize).limit(q.pageSize).toArray(),
    col(db).countDocuments(filter),
  ]);
  return { items: rows.map(view), total, page: q.page, pageSize: q.pageSize };
}
export async function getFranchise(db: Db, id: string) { return view(await load(db, id)); }

export async function patchFranchise(db: Db, p: Principal, id: string, patch: { name?: string; state?: string; owner?: Record<string, string>; checklist?: Record<string, boolean>; note?: string }) {
  const f = await load(db, id);
  if (patch.note && !patch.name && !patch.state && !patch.owner && !patch.checklist) {
    await col(db).updateOne({ _id: f._id }, { $push: { notes: { by: p.id, text: patch.note, at: new Date() } } as any, $set: { updatedAt: new Date() } });
    return;
  }
  editable(f);
  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.name) set.name = patch.name;
  if (patch.state) set.state = patch.state;
  for (const [k, v] of Object.entries(patch.owner ?? {})) set[`owner.${k}`] = v;
  for (const [k, v] of Object.entries(patch.checklist ?? {})) set[`checklist.${k}`] = v;
  const update: Record<string, unknown> = { $set: set };
  if (patch.note) update.$push = { notes: { by: p.id, text: patch.note, at: new Date() } };
  await col(db).updateOne({ _id: f._id }, update);
  await audit(db, { actor: p, action: 'franchise.update', entity: 'franchise', entityId: id, before: { checklist: f.checklist, owner: f.owner }, after: { ...patch, note: patch.note ? '(added)' : undefined } });
}

export async function addFranchiseDocument(db: Db, cfg: Config, p: Principal, id: string, kind: string, filename: string, buf: Buffer) {
  const f = await load(db, id);
  editable(f);
  if ((f.documents ?? []).length >= MAX_DOCS) throw badRequest('Document limit reached');
  const type = sniffFile(buf);
  if (!type) throw badRequest('Only PDF, JPG or PNG files are allowed', 'BAD_FILE_TYPE');
  const docId = randomUUID();
  const dir = path.resolve(cfg.uploadDir, 'franchises', id);
  await mkdir(dir, { recursive: true });
  const stored = `${docId}.${type.ext}`;
  await writeFile(path.join(dir, stored), buf);
  const doc = { id: docId, kind, filename: path.basename(filename).replace(/[^\w.\- ]/g, '_').slice(0, 100), mime: type.mime, size: buf.length, storedAs: stored, uploadedAt: new Date(), by: p.id };
  await col(db).updateOne({ _id: f._id }, { $push: { documents: doc } as any, $set: { updatedAt: new Date() } });
  await audit(db, { actor: p, action: 'franchise.document.add', entity: 'franchise', entityId: id, after: { docId, kind } });
  return publicDoc(doc);
}

export async function removeFranchiseDocument(db: Db, cfg: Config, p: Principal, id: string, docId: string) {
  const f = await load(db, id);
  const d = (f.documents ?? []).find((x: any) => x.id === docId);
  if (!d) throw notFound('Document not found');
  editable(f);
  await col(db).updateOne({ _id: f._id }, { $pull: { documents: { id: docId } } as any, $set: { updatedAt: new Date() } });
  await unlink(path.resolve(cfg.uploadDir, 'franchises', id, d.storedAs)).catch(() => {});
  await audit(db, { actor: p, action: 'franchise.document.remove', entity: 'franchise', entityId: id, after: { docId, kind: d.kind } });
}

export async function findFranchiseDocument(db: Db, cfg: Config, p: Principal, id: string, docId: string) {
  const f = await load(db, id);
  const d = (f.documents ?? []).find((x: any) => x.id === docId);
  if (!d) throw notFound('Document not found');
  await audit(db, { actor: p, action: 'franchise.document.view', entity: 'franchise', entityId: id, after: { docId, kind: d.kind } });
  return { mime: d.mime as string, filename: d.filename as string, file: path.resolve(cfg.uploadDir, 'franchises', id, d.storedAs) };
}

export async function requestActivation(db: Db, p: Principal, id: string) {
  const f = await load(db, id);
  editable(f);
  const missing = checklistKeys.filter((k) => !f.checklist?.[k]);
  if (missing.length) throw new AppError(400, 'INCOMPLETE', `Complete the checklist first: ${missing.join(', ')}`);
  if (!f.owner?.name || !f.owner?.email) throw new AppError(400, 'INCOMPLETE', 'Owner name and email are required');
  const existing = await db.collection('users').findOne({ identifier: f.owner.email });
  if (existing && existing.role !== 'franchise') throw new AppError(409, 'OWNER_EMAIL_IN_USE', 'This email already belongs to a non-franchise account. Use a different owner email.');
  const locked = await col(db).updateOne({ _id: f._id, status: 'ONBOARDING' }, { $set: { status: 'PENDING_APPROVAL', updatedAt: new Date() } });
  if (!locked.modifiedCount) throw new AppError(409, 'LOCKED', lockedMsg);
  try {
    return await proposeApproval(db, p, { type: 'franchise.activate', entity: 'franchise', entityId: id, summary: `Activate franchise "${f.name}" (${f.owner.email})` });
  } catch (e) {
    await col(db).updateOne({ _id: f._id }, { $set: { status: 'ONBOARDING' } });
    throw e;
  }
}

registerApprovalHandler('franchise.activate', {
  async onApprove(db, a, decider) {
    const f = await load(db, a.entityId);
    if (f.status !== 'PENDING_APPROVAL') throw new AppError(409, 'NOT_PENDING', 'Franchise is not waiting for approval');
    const now = new Date();
    const u = await db.collection('users').findOneAndUpdate(
      { identifier: f.owner.email },
      { $setOnInsert: { identifier: f.owner.email, role: 'franchise', createdAt: now }, $set: { updatedAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    if (u!.role !== 'franchise') throw new AppError(409, 'OWNER_EMAIL_IN_USE', 'Owner email belongs to a non-franchise account');
    await col(db).updateOne({ _id: f._id }, { $set: { status: 'ACTIVE', ownerUserId: String(u!._id), activatedAt: now, activatedBy: decider.id, updatedAt: now } });
    await audit(db, { actor: decider, action: 'franchise.activate', entity: 'franchise', entityId: a.entityId, after: { owner: f.owner.email } });
  },
  async onClose(db, a) {
    await col(db).updateOne({ _id: new ObjectId(a.entityId), status: 'PENDING_APPROVAL' }, { $set: { status: 'ONBOARDING', updatedAt: new Date() } });
  },
});
