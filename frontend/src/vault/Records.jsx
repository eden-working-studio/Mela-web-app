import { useEffect, useState } from 'react';
import { makeItem, keep, verify, remove } from '../lib/evidence.js';
import { PhotoCapture, MediaCapture, NoteCapture } from './Capture.jsx';
import Icon from '../ui/Icon.jsx';
import useWide from '../ui/useWide.js';

// Evidence type → icon name and label key.
export const TYPE_ICON = { photo: 'camera', audio: 'mic', video: 'video', note: 'note' };
export const TYPE_LABEL = { photo: 'photo', audio: 'voice', video: 'video', note: 'note' };

const CAPTURE = [
  { kind: 'photo', icon: 'camera', label: 'photo' },
  { kind: 'audio', icon: 'mic', label: 'voice' },
  { kind: 'video', icon: 'video', label: 'video' },
  { kind: 'note', icon: 'note', label: 'note' },
];

const locale = (lang) => (lang === 'en' ? 'en-GB' : lang);
export const formatDate = (iso, lang) => new Date(iso).toLocaleString(locale(lang), { dateStyle: 'medium', timeStyle: 'short' });
const formatTime = (iso, lang) => new Date(iso).toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit' });

// "Today" / "Yesterday" / "12 Nov 2026"
function dayLabel(iso, lang, s) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return s.today;
  if (d.toDateString() === yesterday.toDateString()) return s.yesterday;
  return d.toLocaleDateString(locale(lang), { dateStyle: 'medium' });
}

// Records tab: capture evidence, "Keep this?", and the kept items grouped by day (FR-2).
export default function Records({ s, lang, cryptoKey, decoy, flash, items, setItems, useLocation }) {
  const [pending, setPending] = useState(null); // just captured, not yet kept
  const [capture, setCapture] = useState(null); // 'photo' | 'audio' | 'video' | 'note'
  const [open, setOpen] = useState(null); // expanded item id
  const wide = useWide(); // PC: list on the left, the chosen record on the right

  async function captured(kind, payload) {
    setCapture(null);
    const item = kind === 'note'
      ? await makeItem({ type: 'note', note: payload, withLocation: useLocation })
      : await makeItem({ type: kind, blob: payload, withLocation: useLocation });
    setPending(item);
  }

  async function keepPending() {
    if (!decoy) {
      await keep(cryptoKey, pending);
      setItems((xs) => [pending, ...xs]);
    }
    setPending(null);
    flash(s.saved);
  }

  async function del(id) {
    if (!decoy) await remove(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
    setOpen(null);
  }

  if (capture === 'photo') return <PhotoCapture s={s} onDone={(b) => captured('photo', b)} onCancel={() => setCapture(null)} />;
  if (capture === 'audio' || capture === 'video') return <MediaCapture kind={capture} s={s} onDone={(b) => captured(capture, b)} onCancel={() => setCapture(null)} />;
  if (capture === 'note') return <NoteCapture s={s} onDone={(txt) => captured('note', txt)} onCancel={() => setCapture(null)} />;

  // Group kept items by day, newest first.
  const groups = [];
  for (const it of items) {
    const label = dayLabel(it.capturedAt, lang, s);
    const g = groups.at(-1);
    if (g && g.label === label) g.items.push(it);
    else groups.push({ label, items: [it] });
  }

  // On a wide screen one record is always shown in the side pane (the newest by default).
  const shown = wide ? items.find((x) => x.id === open) ?? items[0] : null;
  const isOpen = (id) => (wide ? shown?.id === id : open === id);

  return (
    <div className={wide && items.length > 0 ? 'records-wide' : undefined}>
      <div className="records-main">
      <section className="capture-bar" aria-label={s.vaultTitle}>
        {CAPTURE.map((c) => (
          <button key={c.kind} type="button" className="capture" onClick={() => setCapture(c.kind)}>
            <span className="arch"><Icon name={c.icon} size={28} /></span>
            {s[c.label]}
          </button>
        ))}
      </section>

      {pending && (
        <section className="keep" aria-live="polite">
          <p className="keep-q">{s.keepQuestion}</p>
          <ItemBody item={pending} s={s} lang={lang} />
          <div className="row">
            <button type="button" onClick={() => setPending(null)}>{s.discard}</button>
            <button type="button" className="primary" onClick={keepPending}>{s.keep}</button>
          </div>
        </section>
      )}

      {items.length === 0 && !pending && (
        <div className="empty">
          <span className="arch big-arch"><Icon name="lock" size={30} /></span>
          <p>{s.noItems}</p>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.label} className="day">
          <h2 className="day-label">{g.label}</h2>
          <ul className="list">
            {g.items.map((it) => (
              <li key={it.id} className={isOpen(it.id) ? 'open' : ''}>
                <button
                  type="button"
                  className="list-row"
                  onClick={() => setOpen(wide ? it.id : open === it.id ? null : it.id)}
                  aria-expanded={wide ? undefined : open === it.id}
                  aria-current={wide && isOpen(it.id) ? 'true' : undefined}
                >
                  <span className="arch small-arch"><Icon name={TYPE_ICON[it.type]} size={20} /></span>
                  <span className="row-text">
                    <strong>{s[TYPE_LABEL[it.type]]}</strong>
                    <span>{formatTime(it.capturedAt, lang)}</span>
                  </span>
                  <Icon name="chevron" size={20} className="chev" />
                </button>
                {!wide && open === it.id && (
                  <div className="row-detail">
                    <ItemBody item={it} s={s} lang={lang} showSeal />
                    <button type="button" className="danger with-icon" onClick={() => del(it.id)}>
                      <Icon name="trash" size={18} /> {s.delete}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>

      {shown && (
        <aside className="detail-pane" aria-label={s[TYPE_LABEL[shown.type]]}>
          <h2>{s[TYPE_LABEL[shown.type]]}</h2>
          <ItemBody key={shown.id} item={shown} s={s} lang={lang} showSeal />
          <button type="button" className="danger with-icon" onClick={() => del(shown.id)}>
            <Icon name="trash" size={18} /> {s.delete}
          </button>
        </aside>
      )}
    </div>
  );
}

function ItemBody({ item, s, lang, showSeal }) {
  const [url, setUrl] = useState(null);
  const [sealOk, setSealOk] = useState(null);

  useEffect(() => {
    if (!item.blob) return undefined;
    const u = URL.createObjectURL(item.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [item.blob]);

  useEffect(() => {
    if (showSeal) verify(item).then(setSealOk);
  }, [item, showSeal]);

  return (
    <div className="item-body">
      {item.type === 'photo' && url && <img src={url} alt="" />}
      {item.type === 'audio' && url && <audio src={url} controls />}
      {item.type === 'video' && url && <video src={url} controls playsInline />}
      {item.type === 'note' && <p className="note">{item.note}</p>}
      <dl className="facts">
        <div><dt><Icon name="clock" size={18} /></dt><dd>{formatDate(item.capturedAt, lang)} ({item.timeZone})</dd></div>
        <div>
          <dt><Icon name="pin" size={18} /></dt>
          <dd>{item.location ? `${item.location.lat.toFixed(5)}, ${item.location.lng.toFixed(5)} (±${item.location.accuracy} m)` : s.noLocation}</dd>
        </div>
        <div>
          <dt><Icon name="shield" size={18} /></dt>
          <dd>
            {showSeal && sealOk !== null && <span className={sealOk ? 'ok' : 'error'}>{sealOk ? s.sealOk : s.sealBad}</span>}
            <span className="hash">SHA-256 {item.sha256.slice(0, 16)}…</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
