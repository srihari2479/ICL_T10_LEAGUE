import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
let logs: string[] = [];
beforeAll(async () => {
  t = await makeTestApp();
  vi.spyOn(console, 'log').mockImplementation((m: string) => { logs.push(String(m)); });
});
afterAll(async () => { vi.restoreAllMocks(); await t.close(); });

const lastCode = (id: string) => [...logs].reverse().map((l) => l.match(new RegExp(`\\[OTP\\] ${id} -> (\\d{6})`))).find(Boolean)![1];
const request = (identifier: string, role = 'player') => t.app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { identifier, role } });
const verify = (identifier: string, code: string) => t.app.inject({ method: 'POST', url: '/api/v1/auth/otp/verify', payload: { identifier, code } });

describe('OTP auth', () => {
  it('correct code logs in, creates the user and never leaks the code', async () => {
    const r = await request('9876543210');
    expect(r.statusCode).toBe(202);
    expect(r.body).not.toMatch(/\d{6}/);
    const v = await verify('9876543210', lastCode('9876543210'));
    expect(v.statusCode).toBe(200);
    expect(v.json().user.role).toBe('player');
    expect(v.json().accessToken).toBeTruthy();
    expect(v.headers['set-cookie']).toMatch(/refresh=.*HttpOnly/i);
    const me = await t.app.inject({ method: 'GET', url: '/api/v1/me', headers: { authorization: `Bearer ${v.json().accessToken}` } });
    expect(me.json().user.id).toBe(v.json().user.id);
  });

  it('wrong code is 400', async () => {
    await request('a@x.com', 'sponsor');
    expect((await verify('a@x.com', '000000')).statusCode).toBe(400);
  });

  it('five wrong attempts lock the identifier (429), even for the right code', async () => {
    await request('b@x.com', 'fan');
    const good = lastCode('b@x.com');
    const wrong = good === '111111' ? '222222' : '111111';
    for (let i = 0; i < 5; i++) expect((await verify('b@x.com', wrong)).statusCode).toBe(400);
    expect((await verify('b@x.com', good)).statusCode).toBe(429);
    expect((await request('b@x.com')).statusCode).toBe(429);
  });

  it('expired code is rejected', async () => {
    await request('c@x.com');
    await t.db.collection('otp_codes').updateOne({ identifier: 'c@x.com' }, { $set: { codeExpiresAt: new Date(Date.now() - 1000) } });
    expect((await verify('c@x.com', lastCode('c@x.com'))).statusCode).toBe(400);
  });

  it('requesting twice in a row is rate limited', async () => {
    await request('d@x.com');
    expect((await request('d@x.com')).statusCode).toBe(429);
  });

  it('refresh rotates the token and logout revokes it', async () => {
    await request('e@x.com');
    const v = await verify('e@x.com', lastCode('e@x.com'));
    const cookie = String(v.headers['set-cookie']).split(';')[0];
    const r1 = await t.app.inject({ method: 'POST', url: '/api/v1/auth/refresh', headers: { cookie } });
    expect(r1.statusCode).toBe(200);
    expect((await t.app.inject({ method: 'POST', url: '/api/v1/auth/refresh', headers: { cookie } })).statusCode).toBe(401);
    const cookie2 = String(r1.headers['set-cookie']).split(';')[0];
    await t.app.inject({ method: 'POST', url: '/api/v1/auth/logout', headers: { cookie: cookie2 } });
    expect((await t.app.inject({ method: 'POST', url: '/api/v1/auth/refresh', headers: { cookie: cookie2 } })).statusCode).toBe(401);
  });

  it('rejects an invalid identifier', async () => {
    expect((await request('not-valid')).statusCode).toBe(400);
  });
});
