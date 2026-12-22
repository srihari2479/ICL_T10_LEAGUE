import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from 'mongodb';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.js';
import { loadConfig } from '../../src/config.js';
import { ensureIndexes } from '../../src/db/indexes.js';

export async function makeTestApp(): Promise<{ app: FastifyInstance; db: import('mongodb').Db; close: () => Promise<void> }> {
  const mongo = await MongoMemoryServer.create();
  const client = new MongoClient(mongo.getUri());
  await client.connect();
  const db = client.db('icl_test');
  await ensureIndexes(db);
  const cfg = { ...loadConfig({}), nodeEnv: 'test', uploadDir: './.data/test-uploads' };
  const app = await buildApp({ db, cfg });
  await app.ready();
  return {
    app,
    db,
    close: async () => {
      await app.close();
      await client.close();
      await mongo.stop();
    },
  };
}
