// PIN setup and checking. Normal PIN → real vault key. Duress PIN → decoy + silent alert.
import { deriveKey, encryptBytes, keyOpens, randomBytes } from './crypto.js';
import { getMeta, setMeta } from './db.js';

const CHECK = new TextEncoder().encode('ok');
const MAX_FAILS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

export async function isSetUp() {
  return Boolean(await getMeta('salt'));
}

export async function setupPins(pin, duressPin) {
  const salt = randomBytes(16);
  const key = await deriveKey(pin, salt);
  await setMeta('salt', salt);
  await setMeta('check', await encryptBytes(key, CHECK));
  if (duressPin) {
    const dKey = await deriveKey(duressPin, salt);
    await setMeta('duressCheck', await encryptBytes(dKey, CHECK));
  }
  await setMeta('fails', { count: 0, until: 0 });
  return key;
}

// Development (`npm run dev`) has no lockout, so wrong PINs while testing never block the team.
// The real app (`npm run build`) keeps it: 5 wrong PINs → hidden entry blocked for 5 minutes.
const LOCKOUT_ON = !import.meta.env?.DEV;

export async function isLockedOut() {
  if (!LOCKOUT_ON) return false;
  const f = (await getMeta('fails')) || { count: 0, until: 0 };
  return Date.now() < f.until;
}

// Returns { mode: 'vault', key } | { mode: 'duress' } | { mode: 'wrong' } | { mode: 'locked' }
export async function checkPin(pin) {
  if (await isLockedOut()) return { mode: 'locked' };
  const salt = await getMeta('salt');
  const key = await deriveKey(pin, salt);
  if (await keyOpens(key, await getMeta('check'))) {
    await setMeta('fails', { count: 0, until: 0 });
    return { mode: 'vault', key };
  }
  const duressCheck = await getMeta('duressCheck');
  if (duressCheck && (await keyOpens(key, duressCheck))) return { mode: 'duress' };

  const f = (await getMeta('fails')) || { count: 0, until: 0 };
  const count = f.count + 1;
  await setMeta('fails', count >= MAX_FAILS ? { count: 0, until: Date.now() + LOCKOUT_MS } : { count, until: 0 });
  return { mode: 'wrong' };
}

export const validPin = (p) => /^\d{4,6}$/.test(p);
