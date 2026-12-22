import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain } from './helpers/admin.js';
import { influencerProfile, makePlayer, multipart, PNG } from './helpers/player.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
beforeAll(async () => { t = await makeTestApp(); });
afterAll(async () => { await t.close(); });
const h = (token: string) => ({ authorization: `Bearer ${token}` });

describe('admin me, stats and document removal', () => {
  it('admin/me and stats are scoped to the admin type', async () => {
    const main = await seedMain(t.app, t.db);
    const sp = await makeAdmin(t.app, t.db, 'sponsorship');
    const ops = await makeAdmin(t.app, t.db, 'player_ops');
    await t.app.inject({ method: 'POST', url: '/api/v1/enquiries', payload: { type: 'sponsor', name: 'Asha', email: 'a@b.com', phone: '9123456780', consent: true, brand: 'Acme', designation: 'CMO', category: 'FMCG', interest: 'Other', objectives: 'Reach' } });
    const me = await t.app.inject({ method: 'GET', url: '/api/v1/admin/me', headers: h(sp.token) });
    expect(me.json()).toMatchObject({ role: 'admin', adminType: 'sponsorship', email: 'sponsorship@icl.local' });
    const s = (await t.app.inject({ method: 'GET', url: '/api/v1/admin/stats', headers: h(sp.token) })).json();
    expect(s.enquiries).toEqual({ sponsor: { NEW: 1 } });
    expect(s.players).toBeUndefined();
    const o = (await t.app.inject({ method: 'GET', url: '/api/v1/admin/stats', headers: h(ops.token) })).json();
    expect(o.enquiries).toEqual({});
    expect(o.players).toEqual({});
    const m = (await t.app.inject({ method: 'GET', url: '/api/v1/admin/stats', headers: h(main.token) })).json();
    expect(Object.keys(m.enquiries).sort()).toEqual(['contact', 'franchise', 'sponsor']);
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/stats' })).statusCode).toBe(401);
  });

  it('a player can remove an uploaded document while editable, not after submit', async () => {
    const p = await makePlayer(t.app, t.db, '9200000001');
    await t.app.inject({ method: 'PUT', url: '/api/v1/players/me', headers: h(p.token), payload: { pathway: 'influencer', profile: influencerProfile } });
    const m = multipart('a.png', PNG);
    const up = await t.app.inject({ method: 'POST', url: '/api/v1/players/me/documents?kind=followerProof', headers: { ...h(p.token), ...m.headers }, payload: m.payload });
    const id = up.json().id;
    expect((await t.app.inject({ method: 'DELETE', url: `/api/v1/players/me/documents/${id}`, headers: h(p.token) })).statusCode).toBe(204);
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/players/me', headers: h(p.token) })).json().documents).toEqual([]);
    expect((await t.app.inject({ method: 'DELETE', url: `/api/v1/players/me/documents/${id}`, headers: h(p.token) })).statusCode).toBe(404);
    const up2 = await t.app.inject({ method: 'POST', url: '/api/v1/players/me/documents?kind=followerProof', headers: { ...h(p.token), ...m.headers }, payload: m.payload });
    await t.app.inject({ method: 'POST', url: '/api/v1/players/me/submit', headers: h(p.token), payload: { consent: true } });
    expect((await t.app.inject({ method: 'DELETE', url: `/api/v1/players/me/documents/${up2.json().id}`, headers: h(p.token) })).statusCode).toBe(409);
  });

  it('/me returns the identifier for public users', async () => {
    const p = await makePlayer(t.app, t.db, '9200000002');
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/me', headers: h(p.token) })).json().identifier).toBe('9200000002');
  });
});
