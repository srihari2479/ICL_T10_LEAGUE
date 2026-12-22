import { buildApp } from './app.js';
import { config } from './config.js';
import { connectDb } from './db/connect.js';
import { ensureIndexes } from './db/indexes.js';
import { ensureSeedAdmin } from './db/seed.js';

/** Boots the API against the given MongoDB URI. Shared by dev (local mongo) and production. */
export async function start(mongoUri: string) {
  if (config.nodeEnv === 'production' && config.jwtSecret.startsWith('dev-only')) {
    throw new Error('JWT_SECRET must be set in production');
  }
  const { db, client } = await connectDb(mongoUri);
  await ensureIndexes(db);
  const seeded = await ensureSeedAdmin(db, config);
  if (seeded) {
    console.log(`\n[seed] Main admin created: ${seeded.email}`);
    console.log(`[seed] Add this to an authenticator app (shown once): ${seeded.mfaSecret}`);
    console.log(`[seed] ${seeded.otpauthUrl}\n`);
  }
  const app = await buildApp({ db, logger: true });
  await app.listen({ port: config.port, host: '0.0.0.0' });
  const stop = async () => { await app.close(); await client.close(); };
  return { app, stop };
}

// Production entry: `npm start` with MONGO_URI set.
if (import.meta.url === new URL(process.argv[1] ?? '', 'file://').href || process.argv[1]?.endsWith('server.ts')) {
  if (!config.mongoUri) {
    console.error('MONGO_URI is required. For local development use `npm run dev`.');
    process.exit(1);
  }
  start(config.mongoUri).catch((e) => { console.error(e); process.exit(1); });
}
