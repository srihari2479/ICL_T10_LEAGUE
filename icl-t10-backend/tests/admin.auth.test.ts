import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { generateSync } from 'otplib';
import { makeTestApp } from './helpers/testApp.js';
import { makeAdmin, seedMain, PW } from './helpers/admin.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let main: Awaited<ReturnType<typeof seedMain>>;
beforeAll(async () => { t = await makeTestApp(); main = await seedMain(t.app, t.db); });
afterAll(async () => { await t.close(); });

const auth = (token: string) => ({ authorization: `Bearer ${token}` });

describe('admin auth and rbac', () => {
  it('password step alone gives no access token, and the mfa token cannot be used as an access token', async () => {
    const l = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: main.email, password: 'ChangeMe!12345' } });
    expect(l.statusCode).toBe(200);
    expect(l.json().accessToken).toBeUndefined();
    const me = await t.app.inject({ method: 'GET', url: '/api/v1/me', headers: auth(l.json().mfaToken) });
    expect(me.statusCode).toBe(401);
  });

  it('wrong password and unknown email give the same 401', async () => {
    const a = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: main.email, password: 'nope' } });
    const b = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: 'ghost@icl.local', password: 'nope' } });
    expect(a.statusCode).toBe(401);
    expect(b.body).toBe(a.body);
  });

  it('wrong MFA code is 401', async () => {
    const l = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: main.email, password: 'ChangeMe!12345' } });
    const m = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/mfa', payload: { mfaToken: l.json().mfaToken, code: '000000' } });
    expect(m.statusCode).toBe(401);
  });

  it('main admin creates an admin (audited); a support admin cannot', async () => {
    const c = await t.app.inject({
      method: 'POST', url: '/api/v1/admin/users', headers: auth(main.token),
      payload: { email: 'sup@icl.local', name: 'Support One', password: PW, adminType: 'support' },
    });
    expect(c.statusCode).toBe(201);
    expect(c.json().mfaSecret).toBeTruthy();
    const log = await t.db.collection('audit_logs').findOne({ action: 'admin.create', entityId: c.json().id });
    expect(log).toBeTruthy();

    const sup = await makeAdmin(t.app, t.db, 'support', 'sup2@icl.local');
    const denied = await t.app.inject({ method: 'POST', url: '/api/v1/admin/users', headers: auth(sup.token), payload: { email: 'x@icl.local', name: 'X Y', password: PW, adminType: 'media' } });
    expect(denied.statusCode).toBe(403);
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/users', headers: auth(sup.token) })).statusCode).toBe(403);
  });

  it('a disabled admin can no longer log in', async () => {
    const a = await makeAdmin(t.app, t.db, 'media');
    const p = await t.app.inject({ method: 'PATCH', url: `/api/v1/admin/users/${a.id}`, headers: auth(main.token), payload: { disabled: true } });
    expect(p.statusCode).toBe(200);
    const l = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: a.email, password: PW } });
    expect(l.statusCode).toBe(401);
  });

  it('a disabled admin\'s existing access token stops working immediately', async () => {
    const a = await makeAdmin(t.app, t.db, 'tournament');
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/me', headers: auth(a.token) })).statusCode).toBe(200);
    await t.app.inject({ method: 'PATCH', url: `/api/v1/admin/users/${a.id}`, headers: auth(main.token), payload: { disabled: true } });
    expect((await t.app.inject({ method: 'GET', url: '/api/v1/admin/me', headers: auth(a.token) })).statusCode).toBe(401);
  });

  it('rejects weak passwords and duplicate emails', async () => {
    const weak = await t.app.inject({ method: 'POST', url: '/api/v1/admin/users', headers: auth(main.token), payload: { email: 'w@icl.local', name: 'Weak', password: 'short', adminType: 'media' } });
    expect(weak.statusCode).toBe(400);
    const dup = await t.app.inject({ method: 'POST', url: '/api/v1/admin/users', headers: auth(main.token), payload: { email: 'sup@icl.local', name: 'Dup', password: PW, adminType: 'media' } });
    expect(dup.statusCode).toBe(409);
  });

  it('admin refresh works and the seed does not run twice', async () => {
    const l = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', payload: { email: main.email, password: 'ChangeMe!12345' } });
    const m = await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/mfa', payload: { mfaToken: l.json().mfaToken, code: generateSync({ secret: main.secret }) } });
    const cookie = String(m.headers['set-cookie']).split(';')[0];
    const r = await t.app.inject({ method: 'POST', url: '/api/v1/auth/refresh', headers: { cookie } });
    expect(r.json().user.role).toBe('main_admin');
    const { ensureSeedAdmin } = await import('../src/db/seed.js');
    expect(await ensureSeedAdmin(t.db, t.app.cfg)).toBeNull();
  });
});
