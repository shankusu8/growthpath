/**
 * Password hashing using Node.js built-in crypto.scrypt.
 * Pure JS — zero native dependencies.
 *
 * Produces a scrypt hash in the format: salt$hash (both hex-encoded)
 * scrypt parameters: N=16384, r=8, p=1, keylen=64
 */

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const KEY_LEN = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LEN, SCRYPT_OPTIONS, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}$${derivedKey.toString('hex')}`);
    });
  });
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const [salt, key] = hash.split('$');
  if (!salt || !key) return false;

  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LEN, SCRYPT_OPTIONS, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(timingSafeEqual(derivedKey, Buffer.from(key, 'hex')));
    });
  });
}
