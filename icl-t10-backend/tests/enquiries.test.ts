import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain } from './helpers/admin.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let main: Awaited<ReturnType<typeof seedMain>>;
let fr: Awaited<ReturnType<typeof makeAdmin>>, sp: Awaited<ReturnType<typeof makeAdmin>>, sup: Awaited<ReturnType<typeof makeAdmin>>;
beforeAll(async () => {
  t = await makeTestApp();
  main = await seedMain(t.app, t.db);
  fr = await makeAdmin(t.app, t.db, 'franchise');
  sp = await makeAdmin(t.app, t.db, 'sponsorship');
  sup = await makeAdmin(t.app, t.db, 'support');
});
afterAll(async () => { await t.close(); });

const h = (token: string) => ({ authorization: `Bearer ${token}` });
const post = (payload: object) => t.app.inject({ method: 'POST', url: '/api/v1/enquiries', payload });
const franchise = { type: 'franchise', name: 'Ravi Kumar', email: 'Ravi@Example.com', phone: '+91 98765 43210', consent: true, preferredState: 'Telangana', franchise: 'Deccan Capitals' };

describe('enquiries', () => {
  it('saves a franchise enquiry as NEW with normalised phone and email', async () => {
    const r = await post(franchise);
    expect(r.statusCode).toBe(201);
    const doc = await t.db.collection('enquiries').findOne({});
    expect(doc).toMatchObject({ type: 'franchise', status: 'NEW', phone: '9876543210', email: 'ravi@example.com' });
  });

  it('rejects missing consent and a bad phone number', async () => {
    expect((await post({ ...franchise, consent: false })).statusCode).toBe(400);
    expect((await post({ ...franchise, phone: '12345' })).statusCode).toBe(400);
  });

  it('rejects unknown fields (no junk stored)', async () => {
    expect((await post({ ...franchise, isAdmin: true })).statusCode).toBe(400);
  });

  it('sponsor and contact enquiries land in their own queues', async () => {
    await post({ type: 'sponsor', name: 'Asha', email: 'a@b.com', phone: '9123456780', consent: true, brand: 'Acme', designation: 'CMO', category: 'FMCG', interest: 'Team-Level Sponsorship', objectives: 'Awareness' });
    await post({ type: 'contact', name: 'Ben', email: 'b@b.com', phone: '9123456781', consent: true, category: 'General Enquiries', subject: 'Hi' });
    const s = await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries', headers: h(sp.token) });
    expect(s.json().items.map((i: any) => i.type)).toEqual(['sponsor']);
    const c = await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries', headers: h(sup.token) });
    expect(c.json().items.map((i: any) => i.type)).toEqual(['contact']);
    const f = await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries', headers: h(fr.token) });
    expect(f.json().items.map((i: any) => i.type)).toEqual(['franchise']);
    const all = await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries', headers: h(main.token) });
    expect(all.json().total).toBe(3);
    expect(all.json().items[0].ip).toBeUndefined();
  });

  it('sponsorship admin cannot read the franchise queue or an individual franchise enquiry', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries?type=franchise', headers: h(sp.token) })).statusCode).toBe(403);
    const id = String((await t.db.collection('enquiries').findOne({ type: 'franchise' }))!._id);
    expect((await t.app.inject({ method: 'GET', url: `/api/v1/admin/enquiries/${id}`, headers: h(sp.token) })).statusCode).toBe(403);
    expect((await t.app.inject({ method: 'PATCH', url: `/api/v1/admin/enquiries/${id}`, headers: h(sp.token), payload: { status: 'CLOSED' } })).statusCode).toBe(403);
  });

  it('public users and anonymous callers cannot use admin queues', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries' })).statusCode).toBe(401);
  });

  it('status update works, stores the note, and is audited', async () => {
    const id = String((await t.db.collection('enquiries').findOne({ type: 'franchise' }))!._id);
    const r = await t.app.inject({ method: 'PATCH', url: `/api/v1/admin/enquiries/${id}`, headers: h(fr.token), payload: { status: 'CONTACTED', note: 'Called owner' } });
    expect(r.statusCode).toBe(200);
    const doc = await t.db.collection('enquiries').findOne({ type: 'franchise' });
    expect(doc).toMatchObject({ status: 'CONTACTED' });
    expect(doc!.notes[0].text).toBe('Called owner');
    const log = await t.db.collection('audit_logs').findOne({ action: 'enquiry.update', entityId: id });
    expect(log).toMatchObject({ before: { status: 'NEW' }, after: { status: 'CONTACTED' } });
  });

  it('invalid id is 404 and invalid status is 400', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/enquiries/zzz', headers: h(fr.token) })).statusCode).toBe(404);
    const id = String((await t.db.collection('enquiries').findOne({ type: 'franchise' }))!._id);
    expect((await t.app.inject({ method: 'PATCH', url: `/api/v1/admin/enquiries/${id}`, headers: h(fr.token), payload: { status: 'WON' } })).statusCode).toBe(400);
  });
});
