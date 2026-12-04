// Reports to free legal aid (EWLA) and/or police (FR-3.1 to FR-3.8).
// A report is saved ENCRYPTED in the vault first, then sent when there is internet.
// Because it is encrypted with her PIN, it can only be sent while Mela is open: waiting reports
// go out when she unlocks Mela, when the internet comes back, and from the Report tab.
// Selected evidence bytes are uploaded only after metadata is accepted. Each item remains encrypted
// in the phone vault; the server stores a separate submitted copy for the selected recipients.
import { getSecure, setSecure } from './secure.js';
import { postJson } from './api.js';
import { deviceId } from './device.js';
import { loadAll, verify } from './evidence.js';

export const listReports = (key) => getSecure(key, 'reports', []);

// Every change to the list goes through this one queue, so two changes at the same time
// (a new report while older ones are being sent) can never overwrite each other.
let queue = Promise.resolve();
function change(key, fn) {
  const run = queue.then(async () => {
    const reports = await listReports(key);
    const result = await fn(reports);
    await setSecure(key, 'reports', reports);
    return result === undefined ? reports : result;
  });
  queue = run.catch(() => {});
  return run;
}

export async function createReport(key, { receivers, description, items, contact, alertId = null }) {
  const report = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    receivers, // ['ewla'] | ['police'] | ['ewla', 'police']
    description,
    // Keep only metadata in the report record. File bytes stay in their encrypted evidence rows
    // until the survivor explicitly selected the item for this report.
    items: items.map(({ blob, ...meta }) => meta),
    contact, // { method: 'call'|'sms'|'visit'|'app', phone, safeTime, visitDate, codeWord }
    status: 'waiting', // waiting → sent
    caseCode: null,
    alertId, // SOS recording: the id of its SOS alert, so the dashboard can show them together
  };
  await change(key, (reports) => { reports.unshift(report); });
  return report;
}

// Try to send every waiting report, and contact details added after sending.
// The network calls happen OUTSIDE the queue (they can take 10 s on 2G); the results are then
// written back by id, so anything she did in the meantime is kept. Returns the updated list.
// Only one send at a time (no report is sent twice). A call made while one is running waits
// for it and then runs again, so a report created in the meantime is not left behind.
let flushing = null;
export function flushReports(key) {
  if (flushing) return flushing.catch(() => {}).then(() => flushReports(key));
  flushing = doFlush(key).finally(() => { flushing = null; });
  return flushing;
}

async function doFlush(key) {
  const reports = await listReports(key);
  const todo = reports.filter((r) => r.status === 'waiting' || r.status === 'uploading' || r.contactPending || r.filesPending);
  if (!navigator.onLine || !todo.length) return reports;
  const device = await deviceId();
  const done = new Map(); // id → changes to apply
  for (const r of todo) {
    try {
      if (r.status === 'waiting') {
        const { contactPending, ...body } = r;
        const res = await postJson('/api/reports', { ...body, deviceId: device });
        // Save server acceptance before attempting large uploads. This makes a retry resume at
        // the file phase instead of creating a second report when a weak connection drops.
        Object.assign(r, { status: 'uploading', caseCode: res.caseCode || null, filesPending: true, contactPending: false });
        await change(key, (list) => { const saved = list.find((x) => x.id === r.id); if (saved) Object.assign(saved, r); });
      }
      if (r.filesPending) {
        const localItems = await loadAll(key);
        for (const meta of r.items || []) {
          const item = localItems.find((x) => x.id === meta.id);
          if (!item || !(await verify(item))) throw new Error('Selected evidence is unavailable or changed');
          const bytes = item.blob ? await item.blob.arrayBuffer() : new TextEncoder().encode(item.note || '').buffer;
          const response = await fetch(`/api/reports/${encodeURIComponent(r.id)}/files/${encodeURIComponent(item.id)}`, {
            method: 'POST', headers: { 'Content-Type': item.mime || 'application/octet-stream' },
            body: bytes, cache: 'no-store',
          });
          if (!response.ok) throw new Error(`Evidence upload failed: ${response.status}`);
        }
        // Only now is the complete report (metadata and every selected file) accepted. Until
        // this point the UI continues to show an on-phone/pending state, never a false success.
        done.set(r.id, { status: 'sent', sentAt: new Date().toISOString(), filesPending: false, contactPending: false });
      }
      if (r.contactPending) {
        await postJson(`/api/reports/${r.id}/contact`, { contact: r.contact });
        done.set(r.id, { contactPending: false });
      }
    } catch {
      // Keep this report queued and continue: one failed upload must not block other reports.
      continue;
    }
  }
  if (!done.size) return reports;
  return change(key, (list) => {
    for (const r of list) if (done.has(r.id)) Object.assign(r, done.get(r.id));
  });
}

export function withdrawReport(key, id) {
  // This currently removes the private local history only. Server-side withdrawal needs a
  // separately designed API because deleting a submitted legal record may have consequences.
  return change(key, (reports) => {
    const i = reports.findIndex((r) => r.id === id);
    if (i >= 0) reports.splice(i, 1);
  });
}

// Contact details are asked only AFTER the report is sent (asking first can scare her away).
// They stay inside the encrypted report (never in the plain outbox) and are sent by flushReports.
export async function updateReportContact(key, id, contact) {
  await change(key, (reports) => {
    const r = reports.find((x) => x.id === id);
    if (!r) return;
    r.contact = contact;
    if (r.status !== 'waiting') r.contactPending = true;
  });
  return flushReports(key);
}
