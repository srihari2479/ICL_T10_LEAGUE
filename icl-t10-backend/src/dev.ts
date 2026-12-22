import { config } from './config.js';
import { startLocalMongo } from './db/local-mongo.js';
import { start } from './server.js';

// Local development: a real MongoDB that keeps its data in .data/mongo between runs.
const mongo = config.mongoUri ? null : await startLocalMongo();
const uri = config.mongoUri || mongo!.uri;
console.log(`[dev] MongoDB: ${uri}`);
const { stop } = await start(uri);
const shutdown = async () => { await stop(); await mongo?.stop(); process.exit(0); };
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
