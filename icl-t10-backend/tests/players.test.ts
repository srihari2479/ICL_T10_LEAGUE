import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain } from './helpers/admin.js';
import { civilianProfile, influencerProfile, makePlayer, multipart, PDF, PNG } from './helpers/player.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let ops: Awaited<ReturnType<typeof makeAdmin>>, sup: Awaited<ReturnType<typeof makeAdmin>>, main: Awaited<ReturnType<typeof seedMain>>;
beforeAll(async () => {
  t = await makeTestApp();
  main = await seedMain(t.app, t.db);
  ops = await makeAdmin(t.app, t.db, 'player_ops');
  sup = await makeAdmin(t.app, t.db, 'support');
});
afterAll(async () => { await t.close(); });

const h = (token: string) => ({ authorization: `Bearer ${token}` });
const put = (token: string, body: object) => t.app.inject({ method: 'PUT', url: '/api/v1/players/me', headers: h(token), payload: body });
const upload = (token: string, kind: string, name: string, buf: Buffer) => {
  const m = multipart(name, buf);
  return t.app.inject({ method: 'POST', url: `/api/v1/players/me/documents?kind=${kind}`, headers: { ...h(token), ...m.headers }, payload: m.payload });
};
const submit = (token: string, consent = true) => t.app.inject({ method: 'POST', url: '/api/v1/players/me/submit', headers: h(token), payload: { consent } });
const setStatus = (token: string, id: string, to: string, reason?: string) =>
  t.app.inject({ method: 'POST', url: `/api/v1/admin/players/${id}/status`, headers: h(token), payload: { to, reason } });

async function submittedInfluencer(identifier: string) {
  const p = await makePlayer(t.app, t.db, identifier);
  await put(p.token, { pathway: 'influencer', profile: influencerProfile });
  await upload(p.token, 'followerProof', 'proof.png', PNG);
  const s = await submit(p.token);
  return { ...p, pid: s.json().id as string };
}

describe('player registration', () => {
  it('requires a player login', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/players/me' })).statusCode).toBe(401);
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/players/me', headers: h(ops.token) })).statusCode).toBe(403);
  });

  it('saves partial drafts and merges later saves', async () => {
    const p = await makePlayer(t.app, t.db, '9000000001');
    expect((await put(p.token, { pathway: 'influencer', profile: { fullName: 'Ravi' } })).statusCode).toBe(200);
    const r = await put(p.token, { pathway: 'influencer', profile: { district: 'Warangal' } });
    expect(r.json().profile).toEqual({ fullName: 'Ravi', district: 'Warangal' });
    expect(r.json().status).toBe('DRAFT');
  });

  it('rejects unknown profile fields and wrong-pathway fields', async () => {
    const p = await makePlayer(t.app, t.db, '9000000002');
    expect((await put(p.token, { pathway: 'civilian', profile: { followers: 5 } })).statusCode).toBe(400);
    expect((await put(p.token, { pathway: 'civilian', profile: { status: 'VERIFIED' } })).statusCode).toBe(400);
  });

  it('submit needs a complete profile, the proof document and consent', async () => {
    const p = await makePlayer(t.app, t.db, '9000000003');
    await put(p.token, { pathway: 'influencer', profile: { fullName: 'Ravi' } });
    expect((await submit(p.token)).statusCode).toBe(400);
    await put(p.token, { pathway: 'influencer', profile: influencerProfile });
    const noDoc = await submit(p.token);
    expect(noDoc.statusCode).toBe(400);
    expect(noDoc.json().error.message).toMatch(/followerProof/);
    await upload(p.token, 'followerProof', 'p.pdf', PDF);
    expect((await submit(p.token, false)).statusCode).toBe(400);
    const ok = await submit(p.token);
    expect(ok.statusCode).toBe(200);
    expect(ok.json().status).toBe('SUBMITTED');
  });

  it('a submitted application can no longer be edited or get new files', async () => {
    const p = await submittedInfluencer('9000000004');
    expect((await put(p.token, { pathway: 'influencer', profile: { fullName: 'Changed' } })).statusCode).toBe(409);
    expect((await upload(p.token, 'photo', 'x.png', PNG)).statusCode).toBe(409);
    expect((await submit(p.token)).statusCode).toBe(409);
  });

  it('upload accepts real pdf/png and rejects fake types and oversize files', async () => {
    const p = await makePlayer(t.app, t.db, '9000000005');
    await put(p.token, { pathway: 'civilian', profile: { fullName: 'Sai' } });
    expect((await upload(p.token, 'idProof', 'id.pdf', PDF)).statusCode).toBe(201);
    const fake = await upload(p.token, 'idProof', 'virus.png', Buffer.from('MZ\x90\x00 not an image'));
    expect(fake.statusCode).toBe(400);
    expect(fake.json().error.code).toBe('BAD_FILE_TYPE');
    const big = await upload(p.token, 'idProof', 'big.png', Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]));
    expect(big.statusCode).toBe(413);
    expect((await upload(p.token, 'bogus', 'id.pdf', PDF)).statusCode).toBe(400);
  });

  it('a player only ever sees their own application and cannot reach admin routes', async () => {
    const a = await submittedInfluencer('9000000006');
    const b = await makePlayer(t.app, t.db, '9000000007');
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/players/me', headers: h(b.token) })).statusCode).toBe(404);
    expect((await t.app.inject({ method: 'GET', url: `/api/v1/admin/players/${a.pid}`, headers: h(b.token) })).statusCode).toBe(403);
  });
});

describe('player review workflow', () => {
  it('only player_ops or main_admin can review; other admin types get 403', async () => {
    const p = await submittedInfluencer('9100000001');
    expect((await setStatus(sup.token, p.pid, 'VERIFIED')).statusCode).toBe(403);
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/players', headers: h(sup.token) })).statusCode).toBe(403);
    expect((await setStatus(main.token, p.pid, 'VERIFIED')).statusCode).toBe(200);
  });

  it('document query round trip: reason required, player re-submits, audited', async () => {
    const p = await submittedInfluencer('9100000002');
    expect((await setStatus(ops.token, p.pid, 'DOCUMENT_QUERY')).statusCode).toBe(400);
    expect((await setStatus(ops.token, p.pid, 'DOCUMENT_QUERY', 'Screenshot unclear')).statusCode).toBe(200);
    const me = await t.app.inject({ method: 'GET', url: '/api/v1/players/me', headers: h(p.token) });
    expect(me.json().status).toBe('DOCUMENT_QUERY');
    expect(me.json().history.at(-1).reason).toBe('Screenshot unclear');
    expect((await upload(p.token, 'followerProof', 'new.png', PNG)).statusCode).toBe(201);
    expect((await submit(p.token)).json().status).toBe('SUBMITTED');
    const log = await t.db.collection('audit_logs').findOne({ action: 'player.status', entityId: p.pid, 'after.status': 'DOCUMENT_QUERY' });
    expect(log).toMatchObject({ before: { status: 'SUBMITTED' }, after: { reason: 'Screenshot unclear' } });
  });

  it('influencer cannot be invited to trial; civilian can, then shortlisted then eligible', async () => {
    const inf = await submittedInfluencer('9100000003');
    await setStatus(ops.token, inf.pid, 'VERIFIED');
    expect((await setStatus(ops.token, inf.pid, 'TRIAL_INVITED')).statusCode).toBe(409);
    expect((await setStatus(ops.token, inf.pid, 'ELIGIBLE')).statusCode).toBe(200);

    const c = await makePlayer(t.app, t.db, '9100000004');
    await put(c.token, { pathway: 'civilian', profile: civilianProfile });
    await upload(c.token, 'idProof', 'id.pdf', PDF);
    const pid = (await submit(c.token)).json().id;
    for (const to of ['VERIFIED', 'TRIAL_INVITED', 'SHORTLISTED', 'ELIGIBLE']) {
      expect((await setStatus(ops.token, pid, to)).statusCode, to).toBe(200);
    }
    expect((await setStatus(ops.token, pid, 'SUBMITTED')).statusCode).toBe(409);
  });

  it('rejected is final', async () => {
    const p = await submittedInfluencer('9100000005');
    expect((await setStatus(ops.token, p.pid, 'REJECTED', 'Not eligible')).statusCode).toBe(200);
    expect((await setStatus(ops.token, p.pid, 'VERIFIED')).statusCode).toBe(409);
  });

  it('list hides drafts, detail hides storage paths, document download is audited', async () => {
    await makePlayer(t.app, t.db, '9100000006').then((d) => put(d.token, { pathway: 'influencer', profile: { fullName: 'Draft Only' } }));
    const list = await t.app.inject({ method: 'GET', url: '/api/v1/admin/players?status=SUBMITTED', headers: h(ops.token) });
    expect(list.statusCode).toBe(200);
    expect(JSON.stringify(list.json())).not.toMatch(/Draft Only/);
    const p = await submittedInfluencer('9100000007');
    const d = await t.app.inject({ method: 'GET', url: `/api/v1/admin/players/${p.pid}`, headers: h(ops.token) });
    expect(JSON.stringify(d.json())).not.toMatch(/storedAs/);
    const doc = d.json().documents[0];
    const dl = await t.app.inject({ method: 'GET', url: `/api/v1/admin/players/${p.pid}/documents/${doc.id}`, headers: h(ops.token) });
    expect(dl.statusCode).toBe(200);
    expect(dl.headers['content-type']).toBe('image/png');
    expect(await t.db.collection('audit_logs').findOne({ action: 'player.document.view', entityId: p.pid })).toBeTruthy();
    expect((await t.app.inject({ method: 'GET', url: `/api/v1/admin/players/${p.pid}/documents/nope`, headers: h(ops.token) })).statusCode).toBe(404);
  });
});
