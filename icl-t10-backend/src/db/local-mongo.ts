import { MongoMemoryServer } from 'mongodb-memory-server';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

/** Starts a real mongod that stores data under .data/mongo so it survives restarts. */
export async function startLocalMongo(port = 27018): Promise<{ uri: string; stop: () => Promise<void> }> {
  const dbPath = path.resolve('.data/mongo');
  mkdirSync(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({
    instance: { port, dbPath, storageEngine: 'wiredTiger' },
  });
  return { uri: server.getUri(), stop: async () => void (await server.stop({ doCleanup: false })) };
}
