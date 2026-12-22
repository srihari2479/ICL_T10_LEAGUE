import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { makeTestApp } from './helpers/testApp.js';

let t: Awaited<ReturnType<typeof makeTestApp>>;
beforeAll(async () => { t = await makeTestApp(); });
afterAll(async () => { await t.close(); });

describe('health and db', () => {
  it('GET /api/v1/health returns ok', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });
  it('ensureIndexes is idempotent and creates the unique users index', async () => {
    const { ensureIndexes } = await import('../src/db/indexes.js');
    await ensureIndexes(t.db);
    const idx = await t.db.collection('users').indexes();
    expect(idx.some((i) => i.key.identifier === 1 && i.unique)).toBe(true);
  });
});
