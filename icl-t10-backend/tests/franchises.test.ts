import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain } from './helpers/admin.js';
import { multipart, PNG } from './helpers/player.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let mainTok: { token: string };
beforeAll(async () => { t = await makeTestApp(); mainTok = await seedMain(t.app, t.db); });
afterAll(async () => { await t.close(); });
const h = (token: string) => ({ authorization: `Bearer ${token}` });
const api = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', url: string, token?: string, payload?: unknown) =>
  t.app.inject({ method, url: `/api/v1${url}`, headers: token ? h(token) : undefined, payload: payload as any });


describe('maker-checker and franchise onboarding', () => {
  it('runs the full path: enquiry -> checklist -> approval -> active owner login', async () => {
    const main = mainTok;
    const main2 = await makeAdmin(t.app, t.db, 'franchise', 'fr@icl.local');
    await api('POST', '/enquiries', undefined, { type: 'franchise', name: 'Ravi Kumar', email: 'ravi@kumar.com', phone: '9876543210', consent: true, company: 'Kumar Sports', preferredState: 'Telangana', franchise: 'Deccan Capitals', note: '' });
    const enq = (await api('GET', '/admin/enquiries?type=franchise', main2.token)).json().items[0];

    // permissions
    const sp = await makeAdmin(t.app, t.db, 'sponsorship');
    expect((await api('POST', '/admin/franchises', sp.token, { enquiryId: enq._id })).statusCode).toBe(403);
    expect((await api('POST', '/admin/franchises', main2.token, { enquiryId: 'zzzzzzzzzzzzzzzzzzzzzzzz' })).statusCode).toBe(404);

    const created = await api('POST', '/admin/franchises', main2.token, { enquiryId: enq._id });
    expect(created.statusCode).toBe(201);
    const f = created.json();
    expect(f).toMatchObject({ name: 'Deccan Capitals', state: 'Telangana', status: 'ONBOARDING', owner: { email: 'ravi@kumar.com' } });
    expect((await api('POST', '/admin/franchises', main2.token, { enquiryId: enq._id })).statusCode).toBe(409);
    expect((await api('GET', '/admin/enquiries/' + enq._id, main2.token)).json().status).toBe('QUALIFIED');

    // cannot request activation until checklist is complete
    const early = await api('POST', `/admin/franchises/${f._id}/request-activation`, main2.token);
    expect(early.statusCode).toBe(400);
    expect(early.json().code ?? early.json().error?.code).toBeDefined();

    // document upload + bad type
    const m = multipart('agreement.png', PNG);
    const up = await t.app.inject({ method: 'POST', url: `/api/v1/admin/franchises/${f._id}/documents?kind=agreement`, headers: { ...h(main2.token), ...m.headers }, payload: m.payload });
    expect(up.statusCode).toBe(201);
    const bad = multipart('x.txt', Buffer.from('hello'));
    expect((await t.app.inject({ method: 'POST', url: `/api/v1/admin/franchises/${f._id}/documents?kind=agreement`, headers: { ...h(main2.token), ...bad.headers }, payload: bad.payload })).statusCode).toBe(400);
    const view = await t.app.inject({ method: 'GET', url: `/api/v1/admin/franchises/${f._id}/documents/${up.json().id}`, headers: h(main2.token) });
    expect(view.statusCode).toBe(200);
    expect(view.headers['content-type']).toBe('image/png');

    for (const k of ['qualified', 'documents', 'agreement', 'payment']) expect((await api('PATCH', `/admin/franchises/${f._id}`, main2.token, { checklist: { [k]: true } })).statusCode).toBe(200);
    expect((await api('PATCH', `/admin/franchises/${f._id}`, main2.token, { owner: { phone: '123' } })).statusCode).toBe(400);

    const req = await api('POST', `/admin/franchises/${f._id}/request-activation`, main2.token);
    expect(req.statusCode).toBe(200);
    const approvalId = req.json().approvalId;
    expect((await api('GET', `/admin/franchises/${f._id}`, main2.token)).json().status).toBe('PENDING_APPROVAL');
    // locked while pending
    expect((await api('PATCH', `/admin/franchises/${f._id}`, main2.token, { name: 'Other' })).statusCode).toBe(409);
    expect((await api('POST', `/admin/franchises/${f._id}/request-activation`, main2.token)).statusCode).toBe(409);

    // the requester cannot approve; department admins cannot approve
    expect((await api('POST', `/admin/approvals/${approvalId}/approve`, main2.token)).statusCode).toBe(403);
    // franchise admin sees own proposal only, with canDecide false
    const mine = (await api('GET', '/admin/approvals?status=PENDING', main2.token)).json();
    expect(mine.items).toHaveLength(1);
    expect(mine.items[0].canDecide).toBe(false);
    expect((await api('GET', '/admin/approvals', sp.token)).json().items).toHaveLength(0);

    // main admin sees it and can decide
    const pending = (await api('GET', '/admin/approvals?status=PENDING', main.token)).json();
    expect(pending.items[0]).toMatchObject({ type: 'franchise.activate', canDecide: true, requestedByName: 'franchise' });

    // reject needs a reason, returns franchise to onboarding
    expect((await api('POST', `/admin/approvals/${approvalId}/reject`, main.token, {})).statusCode).toBe(400);
    expect((await api('POST', `/admin/approvals/${approvalId}/reject`, main.token, { reason: 'Agreement unsigned' })).statusCode).toBe(200);
    expect((await api('GET', `/admin/franchises/${f._id}`, main2.token)).json().status).toBe('ONBOARDING');
    expect((await api('POST', `/admin/approvals/${approvalId}/approve`, main.token)).statusCode).toBe(409);

    // re-request, then cancel by requester, then request again and approve
    const r2 = (await api('POST', `/admin/franchises/${f._id}/request-activation`, main2.token)).json().approvalId;
    expect((await api('POST', `/admin/approvals/${r2}/cancel`, main.token)).statusCode).toBe(403);
    expect((await api('POST', `/admin/approvals/${r2}/cancel`, main2.token)).statusCode).toBe(200);
    expect((await api('GET', `/admin/franchises/${f._id}`, main2.token)).json().status).toBe('ONBOARDING');
    const r3 = (await api('POST', `/admin/franchises/${f._id}/request-activation`, main2.token)).json().approvalId;
    expect((await api('POST', `/admin/approvals/${r3}/approve`, sp.token)).statusCode).toBe(403);
    expect((await api('POST', `/admin/approvals/${r3}/approve`, main.token)).statusCode).toBe(200);

    const done = (await api('GET', `/admin/franchises/${f._id}`, main2.token)).json();
    expect(done.status).toBe('ACTIVE');
    expect(done.ownerUserId).toBeTruthy();
    const user = await t.db.collection('users').findOne({ identifier: 'ravi@kumar.com' });
    expect(user?.role).toBe('franchise');
    // active franchise is frozen except notes
    expect((await api('PATCH', `/admin/franchises/${f._id}`, main2.token, { name: 'Xy' })).statusCode).toBe(409);
    expect((await api('PATCH', `/admin/franchises/${f._id}`, main2.token, { note: 'Kick-off call done' })).statusCode).toBe(200);

    const log = await t.db.collection('audit_logs').find({ action: { $in: ['franchise.create', 'approval.propose', 'approval.reject', 'approval.cancel', 'approval.approve', 'franchise.activate'] } }).toArray();
    expect(new Set(log.map((l) => l.action)).size).toBe(6);
  });

  it('a different main admin must decide when a main admin proposes', async () => {
    const main = mainTok;
    await api('POST', '/enquiries', undefined, { type: 'franchise', name: 'Sita Rao', email: 'sita@rao.com', phone: '9876543211', consent: true, company: 'Rao', preferredState: 'Andhra Pradesh', franchise: 'Vizag Strikers', note: '' });
    const enq = (await api('GET', '/admin/enquiries?type=franchise&status=NEW', main.token)).json().items[0];
    const f = (await api('POST', '/admin/franchises', main.token, { enquiryId: enq._id })).json();
    await api('PATCH', `/admin/franchises/${f._id}`, main.token, { checklist: { qualified: true, documents: true, agreement: true, payment: true } });
    const ap = (await api('POST', `/admin/franchises/${f._id}/request-activation`, main.token)).json().approvalId;
    expect((await api('POST', `/admin/approvals/${ap}/approve`, main.token)).statusCode).toBe(403);
    expect((await api('POST', `/admin/approvals/${ap}/reject`, main.token, { reason: 'self reject' })).statusCode).toBe(403);
  });

  it('refuses activation when the owner email belongs to a non-franchise account', async () => {
    const main = mainTok;
    const fr = await makeAdmin(t.app, t.db, 'franchise', 'fr2@icl.local');
    await t.db.collection('users').insertOne({ identifier: 'player@x.com', role: 'player', createdAt: new Date() });
    await api('POST', '/enquiries', undefined, { type: 'franchise', name: 'Player Person', email: 'player@x.com', phone: '9876543212', consent: true, company: 'P', preferredState: 'Telangana', franchise: 'Nizamabad Lions', note: '' });
    const enq = (await api('GET', '/admin/enquiries?type=franchise&status=NEW', main.token)).json().items[0];
    const f = (await api('POST', '/admin/franchises', fr.token, { enquiryId: enq._id })).json();
    await api('PATCH', `/admin/franchises/${f._id}`, fr.token, { checklist: { qualified: true, documents: true, agreement: true, payment: true } });
    const r = await api('POST', `/admin/franchises/${f._id}/request-activation`, fr.token);
    expect(r.statusCode).toBe(409);
    expect((await api('GET', `/admin/franchises/${f._id}`, fr.token)).json().status).toBe('ONBOARDING');
  });
});
