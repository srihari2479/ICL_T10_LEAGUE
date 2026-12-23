import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain } from './helpers/admin.js';
import { multipart, PNG } from './helpers/player.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let main: { token: string };
let sp: { token: string };
beforeAll(async () => { t = await makeTestApp(); main = await seedMain(t.app, t.db); sp = await makeAdmin(t.app, t.db, 'sponsorship', 'sp@icl.local'); });
afterAll(async () => { await t.close(); });
const h = (token: string) => ({ authorization: `Bearer ${token}` });
const api = (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, token?: string, payload?: unknown) =>
  t.app.inject({ method, url: `/api/v1${url}`, headers: token ? h(token) : undefined, payload: payload as any });
const nextDay = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

async function enquiry(email: string, brand: string) {
  await api('POST', '/enquiries', undefined, { type: 'sponsor', name: 'Asha Rao', email, phone: '9123456789', consent: true, brand, designation: 'CMO', category: 'Beverages', interest: 'Team-Level Sponsorship', objectives: 'Reach', budget: '₹8,00,000' });
  return (await api('GET', `/admin/enquiries?type=sponsor`, sp.token)).json().items.find((e: any) => e.email === email)._id as string;
}
async function qualified(email: string, brand: string) {
  const d = (await api('POST', '/admin/deals', sp.token, { enquiryId: await enquiry(email, brand) })).json();
  await api('PATCH', `/admin/deals/${d._id}`, sp.token, { qualification: { conflictChecked: true } });
  expect((await api('POST', `/admin/deals/${d._id}/qualify`, sp.token)).statusCode).toBe(200);
  return d._id as string;
}

describe('sponsor deals', () => {
  it('small proposal skips approval; contract -> invoice -> payment activates the sponsor login', async () => {
    const dep = await makeAdmin(t.app, t.db, 'finance');
    const e = await enquiry('asha@acme.com', 'Acme Beverages');
    expect((await api('POST', '/admin/deals', dep.token, { enquiryId: e })).statusCode).toBe(403);
    expect((await api('POST', '/admin/deals', sp.token, { enquiryId: 'zzzzzzzzzzzzzzzzzzzzzzzz' })).statusCode).toBe(404);
    const created = await api('POST', '/admin/deals', sp.token, { enquiryId: e });
    expect(created.statusCode).toBe(201);
    const d = created.json();
    expect(d).toMatchObject({ brand: 'Acme Beverages', stage: 'QUALIFYING', qualification: { category: 'Beverages', budget: 800000, conflictChecked: false } });
    expect((await api('POST', '/admin/deals', sp.token, { enquiryId: e })).statusCode).toBe(409);
    expect((await api('GET', `/admin/enquiries/${e}`, sp.token)).json().status).toBe('QUALIFIED');

    expect((await api('POST', `/admin/deals/${d._id}/qualify`, sp.token)).statusCode).toBe(400); // conflict check missing
    expect((await api('PATCH', `/admin/deals/${d._id}`, sp.token, { contact: { phone: '123' } })).statusCode).toBe(400);
    await api('PATCH', `/admin/deals/${d._id}`, sp.token, { qualification: { conflictChecked: true, conflictNote: 'No rival beverage deal' } });
    expect((await api('POST', `/admin/deals/${d._id}/qualify`, sp.token)).statusCode).toBe(200);
    expect((await api('POST', `/admin/deals/${d._id}/qualify`, sp.token)).statusCode).toBe(409);

    expect((await api('POST', `/admin/deals/${d._id}/send-proposal`, sp.token)).statusCode).toBe(400); // none saved
    expect((await api('PUT', `/admin/deals/${d._id}/proposal`, sp.token, { items: [], validUntil: nextDay(10) })).statusCode).toBe(400);
    const saved = await api('PUT', `/admin/deals/${d._id}/proposal`, sp.token, { items: [{ item: 'Jersey branding', qty: 2, amount: 100000 }, { item: 'Social posts', qty: 5, amount: 10000 }], validUntil: nextDay(10) });
    expect(saved.json().total).toBe(250000);
    const sent = await api('POST', `/admin/deals/${d._id}/send-proposal`, sp.token);
    expect(sent.json().approvalId).toBeNull();
    expect((await api('GET', `/admin/deals/${d._id}`, sp.token)).json().stage).toBe('CONTRACT');

    // invoice needs the contract
    expect((await api('POST', `/admin/deals/${d._id}/invoice`, sp.token)).statusCode).toBe(400);
    const m = multipart('contract.png', PNG);
    const up = await t.app.inject({ method: 'POST', url: `/api/v1/admin/deals/${d._id}/documents`, headers: { ...h(sp.token), ...m.headers }, payload: m.payload });
    expect(up.statusCode).toBe(201);
    const bad = multipart('x.txt', Buffer.from('hello'));
    expect((await t.app.inject({ method: 'POST', url: `/api/v1/admin/deals/${d._id}/documents`, headers: { ...h(sp.token), ...bad.headers }, payload: bad.payload })).statusCode).toBe(400);
    expect((await t.app.inject({ method: 'GET', url: `/api/v1/admin/deals/${d._id}/documents/${up.json().id}`, headers: h(sp.token) })).statusCode).toBe(200);
    const inv = await api('POST', `/admin/deals/${d._id}/invoice`, sp.token);
    expect(inv.json().number).toMatch(/^INV-\d{4}-0001$/);
    expect((await api('GET', `/admin/deals/${d._id}`, sp.token)).json()).toMatchObject({ stage: 'INVOICED', invoice: { amount: 250000 } });
    expect((await api('DELETE', `/admin/deals/${d._id}/documents/${up.json().id}`, sp.token)).statusCode).toBe(409); // locked after invoicing

    // payments
    expect((await api('POST', `/admin/deals/${d._id}/payments`, sp.token, { amount: 300000, date: nextDay(0), reference: 'UTR1' })).statusCode).toBe(400); // overpay
    expect((await api('POST', `/admin/deals/${d._id}/payments`, sp.token, { amount: 75000, date: nextDay(0), reference: 'UTR1' })).statusCode).toBe(200);
    const active = (await api('GET', `/admin/deals/${d._id}`, sp.token)).json();
    expect(active).toMatchObject({ stage: 'ACTIVE', paid: 75000 });
    expect((await t.db.collection('users').findOne({ identifier: 'asha@acme.com' }))?.role).toBe('sponsor');
    expect((await api('POST', `/admin/deals/${d._id}/payments`, sp.token, { amount: 1000, date: nextDay(0), reference: 'utr1' })).statusCode).toBe(409); // duplicate ref
    expect((await api('POST', `/admin/deals/${d._id}/payments`, sp.token, { amount: 175000, date: nextDay(0), reference: 'UTR2' })).statusCode).toBe(200);
    expect((await api('GET', `/admin/deals/${d._id}`, sp.token)).json().paid).toBe(250000);
    expect((await api('POST', `/admin/deals/${d._id}/lost`, sp.token, { reason: 'Changed mind' })).statusCode).toBe(409);
  });

  it('a proposal at or above the limit needs main admin approval', async () => {
    const id = await qualified('big@brand.com', 'Big Brand');
    await api('PUT', `/admin/deals/${id}/proposal`, sp.token, { items: [{ item: 'League title sponsor', qty: 1, amount: 900000 }], validUntil: nextDay(5) });
    const sent = (await api('POST', `/admin/deals/${id}/send-proposal`, sp.token)).json();
    expect(sent.approvalId).toBeTruthy();
    expect((await api('GET', `/admin/deals/${id}`, sp.token)).json().stage).toBe('AWAITING_APPROVAL');
    expect((await api('PATCH', `/admin/deals/${id}`, sp.token, { brand: 'Other' })).statusCode).toBe(409);
    expect((await api('POST', `/admin/deals/${id}/send-proposal`, sp.token)).statusCode).toBe(409);
    expect((await api('POST', `/admin/approvals/${sent.approvalId}/approve`, sp.token)).statusCode).toBe(403);
    expect((await api('POST', `/admin/approvals/${sent.approvalId}/reject`, main.token, { reason: 'Discount too deep' })).statusCode).toBe(200);
    expect((await api('GET', `/admin/deals/${id}`, sp.token)).json().stage).toBe('PROPOSAL');
    const again = (await api('POST', `/admin/deals/${id}/send-proposal`, sp.token)).json();
    expect((await api('POST', `/admin/approvals/${again.approvalId}/approve`, main.token)).statusCode).toBe(200);
    expect((await api('GET', `/admin/deals/${id}`, sp.token)).json().stage).toBe('CONTRACT');
  });

  it('expired proposals cannot be sent, and a deal can be marked lost', async () => {
    const id = await qualified('late@brand.com', 'Late Brand');
    await api('PUT', `/admin/deals/${id}/proposal`, sp.token, { items: [{ item: 'Banner', qty: 1, amount: 5000 }], validUntil: '2020-01-01' });
    expect((await api('POST', `/admin/deals/${id}/send-proposal`, sp.token)).statusCode).toBe(400);
    expect((await api('POST', `/admin/deals/${id}/lost`, sp.token, {})).statusCode).toBe(400);
    expect((await api('POST', `/admin/deals/${id}/lost`, sp.token, { reason: 'Budget cut' })).statusCode).toBe(200);
    expect((await api('GET', `/admin/deals/${id}`, sp.token)).json()).toMatchObject({ stage: 'LOST', lostReason: 'Budget cut' });
  });

  it('refuses to invoice when the contact email belongs to a non-sponsor account', async () => {
    await t.db.collection('users').insertOne({ identifier: 'taken@x.com', role: 'player', createdAt: new Date() });
    const id = await qualified('taken@x.com', 'Taken Brand');
    await api('PUT', `/admin/deals/${id}/proposal`, sp.token, { items: [{ item: 'Banner', qty: 1, amount: 5000 }], validUntil: nextDay(5) });
    await api('POST', `/admin/deals/${id}/send-proposal`, sp.token);
    const m = multipart('c.png', PNG);
    await t.app.inject({ method: 'POST', url: `/api/v1/admin/deals/${id}/documents`, headers: { ...h(sp.token), ...m.headers }, payload: m.payload });
    expect((await api('POST', `/admin/deals/${id}/invoice`, sp.token)).statusCode).toBe(409);
    expect((await api('GET', `/admin/deals/${id}`, sp.token)).json().stage).toBe('CONTRACT');
  });
});
