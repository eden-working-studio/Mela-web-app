import { useEffect, useState } from 'react';
import { createReport, listReports, flushReports, withdrawReport, updateReportContact } from '../lib/reports.js';
import { TYPE_ICON, TYPE_LABEL, formatDate } from './Records.jsx';
import Icon from '../ui/Icon.jsx';

const EMPTY = { receivers: [], description: '', itemIds: [] };
const NO_CONTACT = { method: 'app', phone: '', safeTime: 'anytime', visitDate: '', codeWord: '' };
const METHODS = ['call', 'sms', 'visit'];
const today = () => new Date().toISOString().slice(0, 10);

// Report tab (FR-3). Kept as short as possible:
//   1. who gets it, what happened (optional), which files → Send
//   2. "Thank you" + OPTIONAL: a phone number and a safe time to call.
// The phone number is asked only after sending, because asking first can scare her away.
// `preset`: receivers chosen before she arrives here (the home screen's "Report to EWLA").
export default function Report({ s, lang, cryptoKey, decoy, flash, items, preset }) {
  const [form, setForm] = useState(() => (preset ? { ...EMPTY, receivers: preset } : EMPTY));
  const [done, setDone] = useState(null); // { id, sent } after sending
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
  const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const receiverName = (r) => (r === 'ewla' ? s.ewla : s.policeStation);

  async function submit(e) {
    e.preventDefault();
    if (form.receivers.length === 0) return setError(s.chooseReceiver);
    setError('');
    let id = null;
    let sent = false;
    if (!decoy) {
      const attached = items.filter((it) => form.itemIds.includes(it.id));
      const created = await createReport(cryptoKey, { ...form, items: attached, contact: NO_CONTACT });
      const updated = await flushReports(cryptoKey);
      setReports(updated);
      id = created.id;
      sent = updated.find((r) => r.id === id)?.status === 'sent';
    }
    setDone({ id, sent, to: form.receivers.map(receiverName).join(', ') });
    setForm(EMPTY);
    return undefined;
  }

  async function withdraw(id) {
    if (!window.confirm(s.withdrawConfirm)) return;
    await withdrawReport(cryptoKey, id);
    setReports(await listReports(cryptoKey));
  }

  if (done) {
    return (
      <ThankYou
        s={s}
        done={done}
        onSave={async (contact) => {
          if (!decoy && done.id) setReports(await updateReportContact(cryptoKey, done.id, contact));
          flash(s.contactSaved);
          setDone(null);
        }}
        onSkip={() => setDone(null)}
      />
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

      <form className="form cols" onSubmit={submit}>
        <div className="form-col">
          <fieldset className="card">
            <legend className="ci-legend"><Icon name="send" size={20} /> {s.sendTo}</legend>
            <div className="pick-list">
              {['ewla', 'police'].map((r) => {
                const on = form.receivers.includes(r);
                return (
                  <button key={r} type="button" className={on ? 'pick on' : 'pick'} aria-pressed={on} onClick={() => set({ receivers: toggle(form.receivers, r) })}>
                    <span className="arch small-arch"><Icon name={r === 'ewla' ? 'scale' : 'police'} size={20} /></span>
                    <span className="row-text"><strong>{receiverName(r)}</strong></span>
                    <span className="tick" aria-hidden="true">{on && <Icon name="check" size={18} />}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label htmlFor="desc">
            {s.whatHappened}
            <textarea id="desc" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </label>
        </div>

        <div className="form-col">
          <fieldset className="card">
            <legend className="ci-legend"><Icon name="records" size={20} /> {s.attach}</legend>
            {items.length === 0 && <p className="hint">{s.noRecordsToAttach}</p>}
            <div className="pick-list">
              {items.map((it) => {
                const on = form.itemIds.includes(it.id);
                return (
                  <button key={it.id} type="button" className={on ? 'pick on' : 'pick'} aria-pressed={on} onClick={() => set({ itemIds: toggle(form.itemIds, it.id) })}>
                    <span className="arch small-arch"><Icon name={TYPE_ICON[it.type]} size={20} /></span>
                    <span className="row-text"><strong>{s[TYPE_LABEL[it.type]]}</strong><span>{formatDate(it.capturedAt, lang)}</span></span>
                    <span className="tick" aria-hidden="true">{on && <Icon name="check" size={18} />}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="primary wide-btn with-icon"><Icon name="send" size={20} /> {s.sendReport}</button>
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

// After sending: thank her, then OFFER (never require) a way for them to reach her.
function ThankYou({ s, done, onSave, onSkip }) {
  const [c, setC] = useState({ ...NO_CONTACT, method: 'call' });
  const [error, setError] = useState('');
  const setContact = (patch) => setC((x) => ({ ...x, ...patch }));
  const methodName = { call: s.byCall, sms: s.bySms, visit: s.byVisit };

  function save(e) {
    e.preventDefault();
    if (!/^\+?\d{9,13}$/.test(c.phone.replace(/\s/g, ''))) return setError(s.checkPhone);
    if (c.method === 'visit' && !c.visitDate) return setError(s.needVisitDate);
    onSave({ ...c, phone: c.phone.replace(/\s/g, '') });
    return undefined;
  }

  return (
    <section className="card thanks narrow">
      <span className="thanks-mark"><Icon name="check" size={34} /></span>
      <h2>{s.thanksTitle}</h2>
      <p className="hint">{(done.sent ? s.thanksSent : s.thanksQueued).replace('{to}', done.to)}</p>

      <form className="form thanks-form" onSubmit={save}>
        <h3>{s.contactAfterTitle}</h3>
        <p className="hint">{s.contactAfterText}</p>
        <div className="segmented three" role="radiogroup" aria-label={s.contactHow}>
          {METHODS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={c.method === m} className={c.method === m ? 'on' : ''} onClick={() => setContact({ method: m })}>{methodName[m]}</button>
          ))}
        </div>
        {c.method === 'visit' && (
          <>
            <p className="hint">{s.visitHint}</p>
            <label htmlFor="visitDate">
              {s.visitDay}
              <input id="visitDate" type="date" min={today()} value={c.visitDate} onChange={(e) => setContact({ visitDate: e.target.value })} />
            </label>
          </>
        )}
        <label htmlFor="phone">
          {s.phone}
          <input id="phone" type="tel" inputMode="tel" autoComplete="off" value={c.phone} onChange={(e) => setContact({ phone: e.target.value })} />
        </label>
        <label htmlFor="safeTime">
          {c.method === 'visit' ? s.visitTime : s.safeTime}
          <select id="safeTime" value={c.safeTime} onChange={(e) => setContact({ safeTime: e.target.value })}>
            {['anytime', 'morning', 'afternoon', 'evening'].map((x) => <option key={x} value={x}>{s[x]}</option>)}
          </select>
        </label>
        <label htmlFor="code">
          {s.codeWord}
          <input id="code" autoComplete="off" value={c.codeWord} onChange={(e) => setContact({ codeWord: e.target.value })} />
        </label>
        <p className="hint">{s.codeWordHint}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button type="button" onClick={onSkip}>{s.skip}</button>
          <button type="submit" className="primary">{s.saveContact}</button>
        </div>
      </form>
    </section>
  );
}
