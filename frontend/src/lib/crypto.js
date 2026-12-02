// Encryption for the vault, using only the browser's built-in Web Crypto API.
// The PIN is never stored. We store a small "check" value encrypted with the
// PIN-derived key; if it decrypts, the PIN is right.

const enc = new TextEncoder();
const dec = new TextDecoder();
const ITERATIONS = 200_000; // PBKDF2 rounds: slow enough to resist guessing, ~0.3 s on a low-end phone

export function randomBytes(n) {
  return crypto.getRandomValues(new Uint8Array(n));
}

export async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptBytes(key, bytes) {
  const iv = randomBytes(12);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { iv, data };
}

export async function decryptBytes(key, { iv, data }) {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
}

export const encryptJson = (key, obj) => encryptBytes(key, enc.encode(JSON.stringify(obj)));
export const decryptJson = async (key, box) => JSON.parse(dec.decode(await decryptBytes(key, box)));

// Returns true if `key` can open the check box (i.e. the PIN was right).
export async function keyOpens(key, box) {
  try {
    await decryptBytes(key, box);
    return true;
  } catch {
    return false;
  }
}

export async function sha256Hex(arrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
