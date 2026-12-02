import { useEffect, useState } from 'react';
import { createReport, listReports, flushReports, withdrawReport } from '../lib/reports.js';
import { TYPE_ICON, TYPE_LABEL, formatDate } from './Records.jsx';
import Icon from '../ui/Icon.jsx';

const EMPTY = {
  receivers: [], description: '', itemIds: [],
  contact: { method: 'call', phone: '', safeTime: 'anytime', visitDate: '', codeWord: '' },
};
const METHODS = ['call', 'sms', 'visit', 'app'];
const today = () => new Date().toISOString().slice(0, 10);

// Report tab (FR-3): she chooses who gets it, what is attached, and how to be contacted safely.
// Step 1 form → step 2 review → send. Nothing leaves the phone before she confirms.
// `preset`: receivers chosen before she arrives here (the home screen's "Report to EWLA").
export default function Report({ s, lang, cryptoKey, decoy, flash, items, preset }) {
  const [form, setForm] = useState(() => (preset ? { ...EMPTY, receivers: preset } : EMPTY));
  const [step, setStep] = useState('form'); // form | review
  const [error, setError] = useState('');
  const [reports, setReports] = useState([]);

  useEffect(() => {
    if (!cryptoKey) return undefined;
    const refresh = () => flushReports(cryptoKey).then(setReports);
    listReports(cryptoKey).then(setReports);
    refresh();
    window.addEventListener('online', refresh);
    return () => window.removeEventListener('online', refresh);
  }, [cryptoKey]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setContact = (patch) => setForm((f) => ({ ...f, contact: { ...f.contact, ...patch } }));
  const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const attached = items.filter((it) => form.itemIds.includes(it.id));

  function review(e) {
    e.preventDefault();
    if (form.receivers.length === 0) return setError(s.chooseReceiver);
    if (form.contact.method !== 'app' && !/^\+?\d{9,13}$/.test(form.contact.phone.replace(/\s/g, ''))) return setError(s.needPhone);
    if (form.contact.method === 'visit' && !form.contact.visitDate) return setError(s.needVisitDate);
    setError('');
    setStep('review');
  }

  async function send() {
    let sent = false;
    if (!decoy) {
      const created = await createReport(cryptoKey, { ...form, items: attached });
      const updated = await flushReports(cryptoKey);
      setReports(updated);
      sent = updated.find((r) => r.id === created.id)?.status === 'sent';
    }
    setForm(EMPTY);
    setStep('form');
    flash(sent ? s.statusSent : s.reportQueued); // honest: "Sent" only if the server really got it
  }

  async function withdraw(id) {
    if (!window.confirm(s.withdrawConfirm)) return;
    await withdrawReport(cryptoKey, id);
    setReports(await listReports(cryptoKey));
  }

  const receiverName = (r) => (r === 'ewla' ? s.ewla : s.policeStation);
  const methodName = { call: s.byCall, sms: s.bySms, visit: s.byVisit, app: s.byApp };

  if (step === 'review') {
    return (
      <section className="card narrow">
        <h2>{s.confirmTitle}</h2>
        <dl className="summary">
          <dt>{s.sendTo}</dt><dd>{form.receivers.map(receiverName).join(', ')}</dd>
          {form.description && <><dt>{s.whatHappened}</dt><dd className="note">{form.description}</dd></>}
          <dt>{s.attachedCount}</dt><dd>{attached.length ? attached.map((it) => `${s[TYPE_LABEL[it.type]]}, ${formatDate(it.capturedAt, lang)}`).join('; ') : '0'}</dd>
          <dt>{s.contactHow}</dt>
          <dd>
            {methodName[form.contact.method]}
            {form.contact.method === 'visit' && `, ${new Date(form.contact.visitDate).toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { dateStyle: 'medium' })}`}
            {form.contact.method !== 'app' && `, ${form.contact.phone}, ${s[form.contact.safeTime]}`}
            {form.contact.codeWord && `, "${form.contact.codeWord}"`}
          </dd>
        </dl>
        <div className="row">
          <button type="button" onClick={() => setStep('form')}>{s.back}</button>
          <button type="button" className="primary" onClick={send}>{s.send}</button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="ewla glass">
        <span className="arch"><Icon name="scale" size={28} /></span>
        <div>
          <h2>{s.ewlaTitle}</h2>
          <p>{s.ewlaText}</p>
          <p className="hint">{s.reportIntro}</p>
        </div>
      </section>
      <form className="form cols" onSubmit={review}>
        <div className="form-col">
        <fieldset className="card">
          <legend>{s.sendTo}</legend>
          {['ewla', 'police'].map((r) => (
            <label key={r} className="check">
              <input type="checkbox" checked={form.receivers.includes(r)} onChange={() => set({ receivers: toggle(form.receivers, r) })} />
              {receiverName(r)}
            </label>
          ))}
        </fieldset>

        <label htmlFor="desc">
          {s.whatHappened}
          <textarea id="desc" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </label>

        <fieldset className="card">
          <legend>{s.attach}</legend>
          {items.length === 0 && <p className="hint">{s.noRecordsToAttach}</p>}
          {items.map((it) => (
            <label key={it.id} className="check">
              <input type="checkbox" checked={form.itemIds.includes(it.id)} onChange={() => set({ itemIds: toggle(form.itemIds, it.id) })} />
              <Icon name={TYPE_ICON[it.type]} size={20} /> {s[TYPE_LABEL[it.type]]}, {formatDate(it.capturedAt, lang)}
            </label>
          ))}
        </fieldset>
        </div>

        <div className="form-col">
        <fieldset className="card">
          <legend>{s.contactHow}</legend>
          {METHODS.map((m) => (
            <label key={m} className="check">
              <input type="radio" name="method" checked={form.contact.method === m} onChange={() => setContact({ method: m })} />
              {methodName[m]}
            </label>
          ))}
          {form.contact.method === 'visit' && (
            <>
              <p className="hint">{s.visitHint}</p>
              <label htmlFor="visitDate">
                {s.visitDay}
                <input id="visitDate" type="date" min={today()} value={form.contact.visitDate} onChange={(e) => setContact({ visitDate: e.target.value })} />
              </label>
            </>
          )}
          {form.contact.method !== 'app' && (
            <>
              <label htmlFor="phone">
                {s.phone}
                <input id="phone" type="tel" inputMode="tel" autoComplete="off" value={form.contact.phone} onChange={(e) => setContact({ phone: e.target.value })} />
              </label>
              <label htmlFor="safeTime">
                {form.contact.method === 'visit' ? s.visitTime : s.safeTime}
                <select id="safeTime" value={form.contact.safeTime} onChange={(e) => setContact({ safeTime: e.target.value })}>
                  {['anytime', 'morning', 'afternoon', 'evening'].map((x) => <option key={x} value={x}>{s[x]}</option>)}
                </select>
              </label>
            </>
          )}
          <label htmlFor="code">
            {s.codeWord}
            <input id="code" autoComplete="off" value={form.contact.codeWord} onChange={(e) => setContact({ codeWord: e.target.value })} />
          </label>
          <p className="hint">{s.codeWordHint}</p>
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary">{s.review}</button>
        </div>
      </form>

      {reports.length > 0 && (
        <section className="my-reports" aria-label={s.myReports}>
          <h2>{s.myReports}</h2>
          <div className="report-grid">
          {reports.map((r) => (
            <article key={r.id} className="card">
              <p><strong>{r.receivers.map(receiverName).join(', ')}</strong></p>
              <p className="hint">{formatDate(r.createdAt, lang)}</p>
              <p className={r.status === 'sent' ? 'status ok' : 'status hint'}>
                <Icon name={r.status === 'sent' ? 'check' : 'wait'} size={18} />
                {r.status === 'sent' ? s.statusSent : s.statusWaiting}
              </p>
              {r.caseCode && <p className="hint">{s.caseCode}: {r.caseCode}</p>}
              <button type="button" className="danger" onClick={() => withdraw(r.id)}>{s.withdraw}</button>
            </article>
          ))}
          </div>
        </section>
      )}
    </>
  );
}
