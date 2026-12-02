// Safe Trip (FR-8). The real timer runs on the SERVER, so the alert still goes out
// if her phone is switched off or taken. The phone only starts, updates and cancels it.
import { getSecure, setSecure } from './secure.js';
import { postJson } from './api.js';
import { getMeta } from './db.js';
import { getLocation } from './location.js';
import { send } from './outbox.js'; // queued: retried until the server gets it

export const getContacts = (key) => getSecure(key, 'contacts', []);
export const saveContacts = (key, list) => setSecure(key, 'contacts', list);
export const getTrip = (key) => getSecure(key, 'trip', null);
const saveTrip = (key, trip) => setSecure(key, 'trip', trip);

// Create the trip locally, then register it with the server.
// trip.serverOk = false means: NOT protected yet (no internet) → the screen says so clearly.
export async function startTrip(key, details) {
  const now = Date.now();
  const trip = {
    id: crypto.randomUUID(),
    ...details, // { mode, plate, colour, vehicleType, place, person, note, contacts, minutes }
    startedAt: new Date(now).toISOString(),
    deadlineAt: new Date(now + details.minutes * 60_000).toISOString(),
    location: await getLocation(4000),
    serverOk: false,
  };
  await saveTrip(key, trip);
  return syncTrip(key, trip);
}

// (Re)send the trip to the server until it is accepted.
export async function syncTrip(key, trip) {
  if (!trip || trip.serverOk) return trip;
  try {
    await postJson('/api/trips', { ...trip, deviceId: await getMeta('deviceId') });
    trip.serverOk = true;
    await saveTrip(key, trip);
  } catch {
    /* still offline: the screen shows "not protected yet" and retries */
  }
  return trip;
}

export async function extendTrip(key, trip, minutes) {
  trip.deadlineAt = new Date(new Date(trip.deadlineAt).getTime() + minutes * 60_000).toISOString();
  await saveTrip(key, trip);
  send(`/api/trips/${trip.id}/extend`, { minutes });
  return { ...trip };
}

// Sent about every 2 minutes while the app is open (FR-4.5). The server keeps the last one.
export async function pingLocation(trip) {
  const location = await getLocation(5000);
  if (location) postJson(`/api/trips/${trip.id}/location`, { location }).catch(() => {});
}

// duress = true: entered the emergency PIN. Looks like a normal cancel, but the server alerts at once.
export async function endTrip(key, trip, { duress = false } = {}) {
  // Queued, so a cancel typed offline still reaches the server. Offline for long? She can also cancel by USSD/SMS (FR-4.10).
  send(`/api/trips/${trip.id}/cancel`, { duress, location: await getLocation(3000), at: new Date().toISOString() });
  await saveTrip(key, null);
}
