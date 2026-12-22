import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${scryptSync(pw, salt, 64).toString('hex')}`;
}

export function verifyPassword(pw: string, stored: string | undefined): boolean {
  // Always do the same work so unknown accounts are not distinguishable by timing.
  const [, saltHex, hashHex] = (stored ?? 'scrypt$00$00').split('$');
  const expected = Buffer.from(hashHex ?? '00', 'hex');
  const actual = scryptSync(pw, Buffer.from(saltHex ?? '00', 'hex'), expected.length || 64);
  return !!stored && actual.length === expected.length && timingSafeEqual(actual, expected);
}
