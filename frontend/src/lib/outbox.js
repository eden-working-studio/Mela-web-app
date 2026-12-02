// Offline send queue: anything sent while offline waits in IndexedDB and
// is retried automatically when the connection returns.
import { addOutbox, getOutbox, deleteOutbox } from './db.js';

export async function send(path, body) {
  await addOutbox({ path, body, queuedAt: new Date().toISOString() });
  return flush();
}

let flushing = false;
export async function flush() {
  if (flushing || !navigator.onLine) return;
  flushing = true;
  try {
    for (const msg of await getOutbox()) {
      try {
        const res = await fetch(msg.path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg.body),
        });
        if (!res.ok) break; // server problem: keep it and retry later
        await deleteOutbox(msg.id);
      } catch {
        break; // still offline
      }
    }
  } finally {
    flushing = false;
  }
}

export function startOutbox() {
  window.addEventListener('online', flush);
  setInterval(flush, 30_000);
  flush();
}
