// Reports to free legal aid (EWLA) and/or police (FR-3.1 to FR-3.8).
// A report is saved ENCRYPTED in the vault first, then sent when there is internet.
// Because it is encrypted with her PIN, it can only be sent while the vault is open:
// every time she unlocks Mela online, waiting reports go out automatically.
// TODO(backend step): upload the evidence files themselves with resumable uploads (FR-3.6).
import { getSecure, setSecure } from './secure.js';
import { postJson } from './api.js';
import { getMeta } from './db.js';
import { send } from './outbox.js';

export const listReports = (key) => getSecure(key, 'reports', []);

export async function createReport(key, { receivers, description, items, contact }) {
  const report = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    receivers, // ['ewla'] | ['police'] | ['ewla', 'police']
    description,
    // Only the evidence she ticked. Metadata now; files are uploaded in the backend step.
    items: items.map(({ blob, ...meta }) => meta),
    contact, // { method: 'call'|'sms'|'visit'|'app', phone, safeTime, visitDate, codeWord }
    status: 'waiting', // waiting → sent
    caseCode: null,
  };
  await setSecure(key, 'reports', [report, ...(await listReports(key))]);
  return report;
}

// Try to send every waiting report. Returns the updated list.
export async function flushReports(key) {
  const reports = await listReports(key);
  if (!navigator.onLine || !reports.some((r) => r.status === 'waiting')) return reports;
  const deviceId = await getMeta('deviceId');
  let changed = false;
  for (const r of reports) {
    if (r.status !== 'waiting') continue;
    try {
      const res = await postJson('/api/reports', { ...r, deviceId });
      r.status = 'sent';
      r.sentAt = new Date().toISOString();
      r.caseCode = res.caseCode || null;
      changed = true;
    } catch {
      break; // no connection or server down: try again later
    }
  }
  if (changed) await setSecure(key, 'reports', reports);
  return reports;
}

export async function withdrawReport(key, id) {
  const reports = await listReports(key);
  await setSecure(key, 'reports', reports.filter((r) => r.id !== id));
  // TODO(backend step): tell the partner and delete the server copy (FR-3.8).
}

// Contact details are asked only AFTER the report is sent (asking first can scare her away).
// Not sent yet: they simply go with the report. Already sent: the update is queued to the server.
export async function updateReportContact(key, id, contact) {
  const reports = await listReports(key);
  const r = reports.find((x) => x.id === id);
  if (!r) return reports;
  r.contact = contact;
  await setSecure(key, 'reports', reports);
  if (r.status === 'sent') send(`/api/reports/${id}/contact`, { contact });
  return reports;
}
