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

const MAX_DOCS = 10;
const col = (db: Db) => db.collection('sponsor_deals');
const publicDoc = (d: any) => ({ id: d.id, kind: d.kind, filename: d.filename, size: d.size, mime: d.mime, uploadedAt: d.uploadedAt });
const view = (d: any) => ({ ...d, documents: (d.documents ?? []).map(publicDoc), paid: (d.payments ?? []).reduce((n: number, p: any) => n + p.amount, 0) });

async function load(db: Db, id: string) {
  if (!ObjectId.isValid(id)) throw notFound();
  const d = await col(db).findOne({ _id: new ObjectId(id) });
  if (!d) throw notFound();
  return d;
}
const wrongStage = (need: string) => new AppError(409, 'WRONG_STAGE', `This deal is not at the ${need} stage`);
function need(d: any, ...stages: string[]) { if (!stages.includes(d.stage)) throw wrongStage(stages.join(' or ').toLowerCase().replace(/_/g, ' ')); }

export async function createDeal(db: Db, p: Principal, enquiryId: string) {
  if (!ObjectId.isValid(enquiryId)) throw notFound('Sponsor enquiry not found');
  const e = await db.collection('enquiries').findOne({ _id: new ObjectId(enquiryId) });
  if (!e || e.type !== 'sponsor') throw notFound('Sponsor enquiry not found');
  if (await col(db).findOne({ enquiryId })) throw new AppError(409, 'EXISTS', 'A deal has already been started for this enquiry');
  const now = new Date();
  const budget = Number(String(e.fields?.budget ?? '').replace(/[^\d.]/g, '')) || 0;
  const doc = {
    enquiryId, brand: String(e.fields?.brand ?? e.name).slice(0, 120),
    contact: { name: e.name, email: e.email, phone: e.phone },
    qualification: { category: String(e.fields?.category ?? ''), budget, conflictChecked: false, conflictNote: '' },
    stage: 'QUALIFYING', documents: [], payments: [], notes: [], createdBy: p.id, createdAt: now, updatedAt: now,
  };
  const r = await col(db).insertOne(doc);
  if (e.status === 'NEW' || e.status === 'CONTACTED') await db.collection('enquiries').updateOne({ _id: e._id }, { $set: { status: 'QUALIFIED', updatedAt: now } });
  await audit(db, { actor: p, action: 'deal.create', entity: 'sponsor_deal', entityId: String(r.insertedId), after: { enquiryId } });
  return view({ ...doc, _id: r.insertedId });
}

export async function listDeals(db: Db, q: { stage?: string; page: number; pageSize: number }) {
  const filter = q.stage ? { stage: q.stage } : {};
  const [rows, total] = await Promise.all([
    col(db).find(filter).sort({ updatedAt: -1 }).skip((q.page - 1) * q.pageSize).limit(q.pageSize).toArray(),
    col(db).countDocuments(filter),
  ]);
  return { items: rows.map(view), total, page: q.page, pageSize: q.pageSize };
}
export async function getDeal(db: Db, id: string) { return view(await load(db, id)); }

export async function patchDeal(db: Db, p: Principal, id: string, patch: any) {
  const d = await load(db, id);
  const set: Record<string, unknown> = { updatedAt: new Date() };
  const details = patch.brand || patch.contact || patch.qualification;
  if (details) {
    if (d.stage === 'ACTIVE' || d.stage === 'LOST' || d.stage === 'AWAITING_APPROVAL') throw new AppError(409, 'LOCKED', 'Details can no longer be changed at this stage');
    if (patch.brand) set.brand = patch.brand;
    for (const [k, v] of Object.entries(patch.contact ?? {})) set[`contact.${k}`] = v;
    for (const [k, v] of Object.entries(patch.qualification ?? {})) set[`qualification.${k}`] = v;
  }
  const update: Record<string, unknown> = { $set: set };
  if (patch.note) update.$push = { notes: { by: p.id, text: patch.note, at: new Date() } };
  await col(db).updateOne({ _id: d._id }, update);
  await audit(db, { actor: p, action: 'deal.update', entity: 'sponsor_deal', entityId: id, before: { contact: d.contact, qualification: d.qualification }, after: { ...patch, note: patch.note ? '(added)' : undefined } });
}

export async function qualify(db: Db, p: Principal, id: string) {
  const d = await load(db, id);
  need(d, 'QUALIFYING');
  const q = d.qualification ?? {};
  if (!q.category || !(q.budget > 0)) throw new AppError(400, 'INCOMPLETE', 'Add the category and a budget first');
  if (!q.conflictChecked) throw new AppError(400, 'INCOMPLETE', 'Confirm the conflict check first');
  if (!d.contact?.name || !d.contact?.email) throw new AppError(400, 'INCOMPLETE', 'Contact name and email are required');
  await col(db).updateOne({ _id: d._id, stage: 'QUALIFYING' }, { $set: { stage: 'PROPOSAL', updatedAt: new Date() } });
  await audit(db, { actor: p, action: 'deal.qualify', entity: 'sponsor_deal', entityId: id });
}

export async function saveProposal(db: Db, p: Principal, id: string, input: { items: { item: string; qty: number; amount: number }[]; validUntil: string }) {
  const d = await load(db, id);
  need(d, 'PROPOSAL');
  const total = input.items.reduce((n, i) => n + i.qty * i.amount, 0);
  await col(db).updateOne({ _id: d._id }, { $set: { proposal: { items: input.items, total, validUntil: input.validUntil, savedAt: new Date() }, updatedAt: new Date() } });
  await audit(db, { actor: p, action: 'deal.proposal.save', entity: 'sponsor_deal', entityId: id, after: { total, lines: input.items.length } });
  return { total };
}

export async function sendProposal(db: Db, cfg: Config, p: Principal, id: string) {
  const d = await load(db, id);
  need(d, 'PROPOSAL');
  if (!d.proposal) throw new AppError(400, 'INCOMPLETE', 'Save the proposal first');
  if (d.proposal.validUntil < new Date().toISOString().slice(0, 10)) throw new AppError(400, 'EXPIRED', 'The proposal validity date has passed');
  if (d.proposal.total < cfg.sponsorApprovalLimit) {
    await col(db).updateOne({ _id: d._id }, { $set: { stage: 'CONTRACT', updatedAt: new Date() } });
    await audit(db, { actor: p, action: 'deal.proposal.send', entity: 'sponsor_deal', entityId: id, after: { total: d.proposal.total, approval: 'not needed' } });
    return { approvalId: null };
  }
  const locked = await col(db).updateOne({ _id: d._id, stage: 'PROPOSAL' }, { $set: { stage: 'AWAITING_APPROVAL', updatedAt: new Date() } });
  if (!locked.modifiedCount) throw wrongStage('proposal');
  try {
    const approvalId = await proposeApproval(db, p, { type: 'sponsor.proposal', entity: 'sponsor_deal', entityId: id, summary: `Proposal for "${d.brand}": ₹${d.proposal.total.toLocaleString('en-IN')}` });
    return { approvalId };
  } catch (e) {
    await col(db).updateOne({ _id: d._id }, { $set: { stage: 'PROPOSAL' } });
    throw e;
  }
}

registerApprovalHandler('sponsor.proposal', {
  async onApprove(db, a) {
    const r = await col(db).updateOne({ _id: new ObjectId(a.entityId), stage: 'AWAITING_APPROVAL' }, { $set: { stage: 'CONTRACT', updatedAt: new Date() } });
    if (!r.modifiedCount) throw new AppError(409, 'NOT_PENDING', 'Deal is not waiting for approval');
  },
  async onClose(db, a) {
    await col(db).updateOne({ _id: new ObjectId(a.entityId), stage: 'AWAITING_APPROVAL' }, { $set: { stage: 'PROPOSAL', updatedAt: new Date() } });
  },
});

export async function addDealDocument(db: Db, cfg: Config, p: Principal, id: string, filename: string, buf: Buffer) {
  const d = await load(db, id);
  need(d, 'CONTRACT');
  if ((d.documents ?? []).length >= MAX_DOCS) throw badRequest('Document limit reached');
  const type = sniffFile(buf);
  if (!type) throw badRequest('Only PDF, JPG or PNG files are allowed', 'BAD_FILE_TYPE');
  const docId = randomUUID();
  const dir = path.resolve(cfg.uploadDir, 'sponsor-deals', id);
  await mkdir(dir, { recursive: true });
  const stored = `${docId}.${type.ext}`;
  await writeFile(path.join(dir, stored), buf);
  const doc = { id: docId, kind: 'contract', filename: path.basename(filename).replace(/[^\w.\- ]/g, '_').slice(0, 100), mime: type.mime, size: buf.length, storedAs: stored, uploadedAt: new Date(), by: p.id };
  await col(db).updateOne({ _id: d._id }, { $push: { documents: doc } as any, $set: { updatedAt: new Date() } });
  await audit(db, { actor: p, action: 'deal.document.add', entity: 'sponsor_deal', entityId: id, after: { docId } });
  return publicDoc(doc);
}

export async function removeDealDocument(db: Db, cfg: Config, p: Principal, id: string, docId: string) {
  const d = await load(db, id);
  const doc = (d.documents ?? []).find((x: any) => x.id === docId);
  if (!doc) throw notFound('Document not found');
  need(d, 'CONTRACT');
  await col(db).updateOne({ _id: d._id }, { $pull: { documents: { id: docId } } as any, $set: { updatedAt: new Date() } });
  await unlink(path.resolve(cfg.uploadDir, 'sponsor-deals', id, doc.storedAs)).catch(() => {});
  await audit(db, { actor: p, action: 'deal.document.remove', entity: 'sponsor_deal', entityId: id, after: { docId } });
}

export async function findDealDocument(db: Db, cfg: Config, p: Principal, id: string, docId: string) {
  const d = await load(db, id);
  const doc = (d.documents ?? []).find((x: any) => x.id === docId);
  if (!doc) throw notFound('Document not found');
  await audit(db, { actor: p, action: 'deal.document.view', entity: 'sponsor_deal', entityId: id, after: { docId } });
  return { mime: doc.mime as string, filename: doc.filename as string, file: path.resolve(cfg.uploadDir, 'sponsor-deals', id, doc.storedAs) };
}

async function nextInvoiceNumber(db: Db): Promise<string> {
  const year = new Date().getFullYear();
  const r = await db.collection('counters').findOneAndUpdate({ _id: `invoice-${year}` as any }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
  return `INV-${year}-${String(r!.seq).padStart(4, '0')}`;
}

export async function createInvoice(db: Db, p: Principal, id: string) {
  const d = await load(db, id);
  need(d, 'CONTRACT');
  if (!(d.documents ?? []).length) throw new AppError(400, 'INCOMPLETE', 'Upload the signed contract first');
  const existing = await db.collection('users').findOne({ identifier: d.contact.email });
  if (existing && existing.role !== 'sponsor') throw new AppError(409, 'CONTACT_EMAIL_IN_USE', 'This email already belongs to a non-sponsor account. Use a different contact email.');
  const number = await nextInvoiceNumber(db);
  const r = await col(db).updateOne({ _id: d._id, stage: 'CONTRACT' }, { $set: { stage: 'INVOICED', invoice: { number, amount: d.proposal.total, issuedAt: new Date() }, updatedAt: new Date() } });
  if (!r.modifiedCount) throw wrongStage('contract');
  await audit(db, { actor: p, action: 'deal.invoice', entity: 'sponsor_deal', entityId: id, after: { number, amount: d.proposal.total } });
  return { number };
}

export async function recordPayment(db: Db, p: Principal, id: string, input: { amount: number; date: string; reference: string }) {
  const d = await load(db, id);
  need(d, 'INVOICED', 'ACTIVE');
  const paid = (d.payments ?? []).reduce((n: number, x: any) => n + x.amount, 0);
  if (paid + input.amount > d.invoice.amount) throw new AppError(400, 'OVERPAID', `Only ₹${(d.invoice.amount - paid).toLocaleString('en-IN')} is still due`);
  if ((d.payments ?? []).some((x: any) => x.reference.toLowerCase() === input.reference.toLowerCase())) throw new AppError(409, 'DUPLICATE_REFERENCE', 'This payment reference is already recorded');
  const now = new Date();
  const payment = { id: randomUUID(), ...input, recordedBy: p.id, recordedAt: now };
  const set: Record<string, unknown> = { updatedAt: now };
  if (d.stage === 'INVOICED') {
    const u = await db.collection('users').findOneAndUpdate(
      { identifier: d.contact.email },
      { $setOnInsert: { identifier: d.contact.email, role: 'sponsor', createdAt: now }, $set: { updatedAt: now } },
      { upsert: true, returnDocument: 'after' },
    );
    if (u!.role !== 'sponsor') throw new AppError(409, 'CONTACT_EMAIL_IN_USE', 'Contact email belongs to a non-sponsor account');
    Object.assign(set, { stage: 'ACTIVE', activatedAt: now, sponsorUserId: String(u!._id) });
  }
  await col(db).updateOne({ _id: d._id }, { $set: set, $push: { payments: payment } as any });
  await audit(db, { actor: p, action: 'deal.payment', entity: 'sponsor_deal', entityId: id, after: { amount: input.amount, reference: input.reference, activated: d.stage === 'INVOICED' } });
}

export async function markLost(db: Db, p: Principal, id: string, reason: string) {
  const d = await load(db, id);
  need(d, 'QUALIFYING', 'PROPOSAL', 'CONTRACT', 'INVOICED');
  if (d.payments?.length) throw new AppError(409, 'HAS_PAYMENTS', 'Payments are recorded, so this deal cannot be marked lost');
  await col(db).updateOne({ _id: d._id }, { $set: { stage: 'LOST', lostReason: reason, updatedAt: new Date() } });
  await db.collection('enquiries').updateOne({ _id: new ObjectId(d.enquiryId) }, { $set: { status: 'CLOSED', updatedAt: new Date() } });
  await audit(db, { actor: p, action: 'deal.lost', entity: 'sponsor_deal', entityId: id, after: { reason } });
}
