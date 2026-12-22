import { MongoClient, Db } from 'mongodb';

export async function connectDb(uri: string, dbName = 'icl_t10'): Promise<{ db: Db; client: MongoClient }> {
  const client = new MongoClient(uri);
  await client.connect();
  return { db: client.db(dbName), client };
}
