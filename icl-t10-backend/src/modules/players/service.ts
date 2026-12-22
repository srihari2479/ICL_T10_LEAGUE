import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ObjectId, type Db } from 'mongodb';
import type { Config } from '../../config.js';
import type { Principal } from '../../plugins/auth.js';
import { audit } from '../../plugins/audit.js';
import { AppError, badRequest, notFound } from '../../shared/errors.js';
import { ADMIN_FORBIDDEN_TARGETS, PLAYER_EDITABLE, canTransition, type Pathway, type PlayerStatus } from './status.js';
import { civilianProfile, influencerProfile } from './schema.js';

const MAX_DOCS = 10;
const SNIFF: { mime: string; ext: string; magic: number[] }[] = [
  { mime: 'application/pdf', ext: 'pdf', magic: [0x25, 0x50, 0x44, 0x46] },
  { mime: 'image/jpeg', ext: 'jpg', magic: [0xff, 0xd8, 0xff] },
  { mime: 'image/png', ext: 'png', magic: [0x89, 0x50, 0x4e, 0x47] },
];
export const sniffFile = (buf: Buffer) => SNIFF.find((s) => s.magic.every((b, i) => buf[i] === b));

const REQUIRED_DOC: Record<Pathway, string> = { influencer: 'followerProof', civilian: 'idProof' };

const publicDoc = (d: any) => ({ id: d.id, kind: d.kind, filename: d.filename, size: d.size, mime: d.mime, uploadedAt: d.uploadedAt });

export function playerView(p: any) {
  return {
    id: String(p._id),
    pathway: p.pathway,
    status: p.status,
    profile: p.profile,
    documents: (p.documents ?? []).map(publicDoc),
    history: (p.statusHistory ?? []).map((h: any) => ({ to: h.to, reason: h.reason, at: h.at })),
    submittedAt: p.submittedAt,
    updatedAt: p.updatedAt,
  };
}

const mine = (db: Db, userId: string) => db.collection('players').findOne({ userId: new ObjectId(userId) });
const editableOrThrow = (p: any) => {
  if (p && !PLAYER_EDITABLE.includes(p.status)) throw new AppError(409, 'LOCKED', 'Your application can no longer be edited');
};

export async function getMine(db: Db, userId: string) {
  const p = await mine(db, userId);
  if (!p) throw notFound('No application yet');
  return playerView(p);
}

export async function saveDraft(db: Db, userId: string, input: { pathway: Pathway; profile: Record<string, unknown> }) {
  const existing = await mine(db, userId);
  editableOrThrow(existing);
  const now = new Date();
  const profile = { ...(existing?.profile ?? {}), ...input.profile };
  await db.collection('players').updateOne(
    { userId: new ObjectId(userId) },
    { $set: { pathway: input.pathway, profile, updatedAt: now }, $setOnInsert: { userId: new ObjectId(userId), status: 'DRAFT', documents: [], statusHistory: [], createdAt: now } },
    { upsert: true },
  );
  return playerView((await mine(db, userId))!);
}

export async function addDocument(db: Db, cfg: Config, userId: string, kind: string, filename: string, buf: Buffer) {
  const p = await mine(db, userId);
  if (!p) throw badRequest('Save your profile before uploading documents');
  editableOrThrow(p);
  if ((p.documents ?? []).length >= MAX_DOCS) throw badRequest('Document limit reached');
  const type = sniffFile(buf);
  if (!type) throw badRequest('Only PDF, JPG or PNG files are allowed', 'BAD_FILE_TYPE');
  const id = randomUUID();
  const dir = path.resolve(cfg.uploadDir, 'players', userId);
  await mkdir(dir, { recursive: true });
  const stored = `${id}.${type.ext}`;
  await writeFile(path.join(dir, stored), buf);
  const safeName = path.basename(filename).replace(/[^\w.\- ]/g, '_').slice(0, 100);
  const doc = { id, kind, filename: safeName, mime: type.mime, size: buf.length, storedAs: stored, uploadedAt: new Date() };
  await db.collection('players').updateOne({ _id: p._id }, { $push: { documents: doc } as any, $set: { updatedAt: new Date() } });
  return publicDoc(doc);
}

export async function removeDocument(db: Db, cfg: Config, userId: string, docId: string) {
  const p = await mine(db, userId);
  const d = p?.documents?.find((x: any) => x.id === docId);
  if (!p || !d) throw notFound('Document not found');
  editableOrThrow(p);
  await db.collection('players').updateOne({ _id: p._id }, { $pull: { documents: { id: docId } } as any, $set: { updatedAt: new Date() } });
  await unlink(path.resolve(cfg.uploadDir, 'players', userId, d.storedAs)).catch(() => {});
}

export async function submit(db: Db, userId: string) {
  const p = await mine(db, userId);
  if (!p) throw badRequest('Complete your profile first');
  if (!PLAYER_EDITABLE.includes(p.status)) throw new AppError(409, 'LOCKED', 'Application already submitted');
  const schema = p.pathway === 'influencer' ? influencerProfile : civilianProfile;
  const parsed = schema.safeParse(p.profile ?? {});
  if (!parsed.success) throw new AppError(400, 'INCOMPLETE', `Missing or invalid: ${[...new Set(parsed.error.issues.map((i) => i.path.join('.') || 'profile'))].join(', ')}`);
  const need = REQUIRED_DOC[p.pathway as Pathway];
  if (!(p.documents ?? []).some((d: any) => d.kind === need)) throw new AppError(400, 'INCOMPLETE', `Missing document: ${need}`);
  const now = new Date();
  await db.collection('players').updateOne(
    { _id: p._id },
    { $set: { status: 'SUBMITTED', submittedAt: now, updatedAt: now }, $push: { statusHistory: { from: p.status, to: 'SUBMITTED', by: userId, at: now } } as any },
  );
  return playerView((await mine(db, userId))!);
}

export async function adminList(db: Db, q: { status?: string; pathway?: string; page: number; pageSize: number }) {
  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status; else filter.status = { $ne: 'DRAFT' };
  if (q.pathway) filter.pathway = q.pathway;
  const col = db.collection('players');
  const [rows, total] = await Promise.all([
    col.find(filter).sort({ submittedAt: -1, updatedAt: -1 }).skip((q.page - 1) * q.pageSize).limit(q.pageSize).toArray(),
    col.countDocuments(filter),
  ]);
  const items = rows.map((p) => ({ id: String(p._id), pathway: p.pathway, status: p.status, name: p.profile?.fullName, phone: p.profile?.phone, state: p.profile?.state, district: p.profile?.district, submittedAt: p.submittedAt, updatedAt: p.updatedAt }));
  return { items, total, page: q.page, pageSize: q.pageSize };
}

export async function adminGet(db: Db, id: string) {
  if (!ObjectId.isValid(id)) throw notFound();
  const p = await db.collection('players').findOne({ _id: new ObjectId(id) });
  if (!p || p.status === 'DRAFT') throw notFound();
  return { ...playerView(p), history: (p.statusHistory ?? []).map((h: any) => ({ from: h.from, to: h.to, reason: h.reason, by: h.by, at: h.at })) };
}

export async function adminChangeStatus(db: Db, actor: Principal, id: string, to: PlayerStatus, reason?: string) {
  if (!ObjectId.isValid(id)) throw notFound();
  const p = await db.collection('players').findOne({ _id: new ObjectId(id) });
  if (!p || p.status === 'DRAFT') throw notFound();
  if (ADMIN_FORBIDDEN_TARGETS.includes(to) || !canTransition(p.status, to, p.pathway)) {
    throw new AppError(409, 'BAD_TRANSITION', `Cannot move from ${p.status} to ${to}${p.pathway ? ` for ${p.pathway} players` : ''}`);
  }
  if ((to === 'DOCUMENT_QUERY' || to === 'REJECTED') && !reason) throw badRequest('A reason is required');
  const now = new Date();
  // Guard on the old status so two admins cannot both apply a transition.
  const r = await db.collection('players').updateOne(
    { _id: p._id, status: p.status },
    { $set: { status: to, updatedAt: now }, $push: { statusHistory: { from: p.status, to, reason, by: actor.id, at: now } } as any },
  );
  if (!r.matchedCount) throw new AppError(409, 'CONFLICT', 'Status changed by someone else, reload and retry');
  await audit(db, { actor, action: 'player.status', entity: 'player', entityId: id, before: { status: p.status }, after: { status: to, reason } });
}

export async function findDocument(db: Db, cfg: Config, actor: Principal, playerId: string, docId: string) {
  if (!ObjectId.isValid(playerId)) throw notFound();
  const p = await db.collection('players').findOne({ _id: new ObjectId(playerId) });
  const d = p?.documents?.find((x: any) => x.id === docId);
  if (!p || !d || p.status === 'DRAFT') throw notFound();
  await audit(db, { actor, action: 'player.document.view', entity: 'player', entityId: playerId, after: { docId, kind: d.kind } });
  return { mime: d.mime as string, filename: d.filename as string, file: path.resolve(cfg.uploadDir, 'players', String(p.userId), d.storedAs) };
}
