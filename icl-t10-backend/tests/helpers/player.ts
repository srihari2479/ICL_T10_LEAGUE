import type { FastifyInstance } from 'fastify';
import type { Db } from 'mongodb';

export async function makePlayer(app: FastifyInstance, db: Db, identifier: string) {
  const r = await db.collection('users').insertOne({ identifier, role: 'player', createdAt: new Date() });
  const id = String(r.insertedId);
  return { id, token: app.jwt.sign({ sub: id, role: 'player', typ: 'access' }) };
}

export function multipart(filename: string, content: Buffer, field = 'file') {
  const boundary = '----iclboundary7MA4YWxkTrZu0gW';
  const head = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`);
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  return { payload: Buffer.concat([head, content, tail]), headers: { 'content-type': `multipart/form-data; boundary=${boundary}` } };
}

export const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200, 1)]);
export const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(200, 2)]);

export const influencerProfile = {
  fullName: 'Ravi Kumar', dob: '1998-04-12', email: 'ravi@example.com', phone: '9876543210', state: 'Telangana', district: 'Hyderabad',
  playingRole: 'all-rounder', battingStyle: 'right-hand', platform: 'youtube', profileUrl: 'https://youtube.com/@ravi', followers: 250000,
};
export const civilianProfile = (() => {
  const { platform, profileUrl, followers, ...rest } = influencerProfile;
  return { ...rest, videoLinks: ['https://youtube.com/watch?v=abc'] };
})();
