import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

const key = (secret: string) => scryptSync(secret, 'icl-t10-field-key', 32);

export function encryptField(plain: string, secret: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(secret), iv);
  const enc = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString('hex')).join('.');
}

export function decryptField(stored: string, secret: string): string {
  const [iv, tag, enc] = stored.split('.').map((h) => Buffer.from(h, 'hex'));
  const d = createDecipheriv('aes-256-gcm', key(secret), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
}
