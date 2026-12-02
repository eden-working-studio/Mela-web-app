import { useEffect, useState } from 'react';
import { makeItem, keep, verify, remove } from '../lib/evidence.js';
import { checkPin } from '../lib/pin.js';
import { getMeta } from '../lib/db.js';
import { getLocation } from '../lib/location.js';
import { send } from '../lib/outbox.js';
import { PhotoCapture, MediaCapture, NoteCapture } from './Capture.jsx';
import Icon from '../ui/Icon.jsx';
import Logo from '../ui/Logo.jsx';
import { SosButton } from '../ui/SosButton.jsx';

// Evidence type → icon name and label key.
export const TYPE_ICON = { photo: 'camera', audio: 'mic', video: 'video', note: 'note' };
export const TYPE_LABEL = { photo: 'photo', audio: 'voice', video: 'video', note: 'note' };

const CAPTURE = [
  { kind: 'photo', icon: 'camera', label: 'photo' },
  { kind: 'audio', icon: 'mic', label: 'voice' },
  { kind: 'video', icon: 'video', label: 'video' },
  { kind: 'note', icon: 'note', label: 'note' },
];
const FILTERS = [
  { id: 'all', label: 'filterAll' },
  { id: 'photo', label: 'filterPhotos' },
  { id: 'video', label: 'filterVideos' },
  { id: 'audio', label: 'filterVoice' },
  { id: 'note', label: 'filterNotes' },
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

// A temporary address for a decrypted file, freed again when it is no longer shown.
function useObjectUrl(blob) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!blob) return undefined;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => { URL.revokeObjectURL(u); setUrl(null); };
  }, [blob]);
  return url;
}

// Records tab (FR-2): capture evidence, "Keep this?", and a gallery of kept files.
// Files stay hidden (logo tiles) until she types her PIN again; then all open until she leaves.
// This is also the home screen: SOS first, then free legal help, then capture and files.
export default function Records({ s, lang, cryptoKey, decoy, flash, items, setItems, useLocation, unlocked, onUnlock, onBusy, onSos, onReport }) {
  const [pending, setPending] = useState(null); // just captured, not yet kept
  const [capture, setCapture] = useState(null); // 'photo' | 'audio' | 'video' | 'note'
  const [filter, setFilter] = useState('all');
  const [asking, setAsking] = useState(null); // id she tapped while files were locked
  const [viewing, setViewing] = useState(null); // id open in the viewer

  // While the camera or microphone is on, the 3-minute PIN check waits (it would interrupt the recording).
  useEffect(() => {
    onBusy?.(Boolean(capture));
    return () => onBusy?.(false);
  }, [capture, onBusy]);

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
    if (!window.confirm(s.deleteConfirm)) return;
    if (!decoy) await remove(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
    setViewing(null);
  }

  if (capture === 'photo') return <PhotoCapture s={s} onDone={(b) => captured('photo', b)} onCancel={() => setCapture(null)} />;
  if (capture === 'audio' || capture === 'video') return <MediaCapture kind={capture} s={s} onDone={(b) => captured(capture, b)} onCancel={() => setCapture(null)} />;
  if (capture === 'note') return <NoteCapture s={s} onDone={(txt) => captured('note', txt)} onCancel={() => setCapture(null)} />;

  const count = (type) => (type === 'all' ? items.length : items.filter((x) => x.type === type).length);
  const shown = filter === 'all' ? items : items.filter((x) => x.type === filter);

  // Group by day, newest first.
  const groups = [];
  for (const it of shown) {
    const label = dayLabel(it.capturedAt, lang, s);
    const g = groups.at(-1);
    if (g && g.label === label) g.items.push(it);
    else groups.push({ label, items: [it] });
  }

  const open = (id) => (unlocked ? setViewing(id) : setAsking(id));

  return (
    <>
      <SosButton s={s} onTrigger={onSos} />

      <section className="legal-card glass">
        <span className="arch"><Icon name="scale" size={28} /></span>
        <div>
          <h2>{s.homeReportTitle}</h2>
          <p className="hint">{s.homeReportText}</p>
          <button type="button" className="primary with-icon" onClick={onReport}><Icon name="send" size={18} /> {s.homeReportBtn}</button>
        </div>
      </section>

      <section className="capture-panel" aria-label={s.captureTitle}>
        <p className="capture-title">{s.captureTitle}</p>
        <div className="capture-grid">
          {CAPTURE.map((c) => (
            <button key={c.kind} type="button" className="cap" onClick={() => setCapture(c.kind)}>
              <span className="cap-arch"><Icon name={c.icon} size={30} /></span>
              <span className="cap-label">{s[c.label]}</span>
            </button>
          ))}
        </div>
      </section>

      {pending && (
        <section className="keep glass" aria-live="polite">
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
          <Logo size={72} />
          <p>{s.noItems}</p>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="files-head">
            <h2>{s.myFiles}</h2>
            <span className={unlocked ? 'lock-state open' : 'lock-state'}>
              <Icon name="lock" size={16} /> {unlocked ? s.filesOpen : s.filesHidden}
            </span>
          </div>
          <div className="filters" role="radiogroup" aria-label={s.myFiles}>
            {FILTERS.filter((f) => f.id === 'all' || count(f.id) > 0).map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={filter === f.id}
                className={filter === f.id ? 'filter on' : 'filter'}
                onClick={() => setFilter(f.id)}
              >
                {s[f.label]} <span className="count">{count(f.id)}</span>
              </button>
            ))}
          </div>

          {groups.map((g) => (
            <section key={g.label} className="day">
              <h3 className="day-label">{g.label}</h3>
              <ul className="gallery">
                {g.items.map((it) => (
                  <li key={it.id}>
                    <button
                      type="button"
                      className={`tile ${it.type}${unlocked ? ' unlocked' : ''}`}
                      onClick={() => open(it.id)}
                      aria-label={`${s[TYPE_LABEL[it.type]]}, ${formatDate(it.capturedAt, lang)}`}
                    >
                      {unlocked ? <TileFace item={it} /> : <span className="tile-lock"><Logo size={44} /></span>}
                      <span className="tile-meta">
                        <Icon name={TYPE_ICON[it.type]} size={15} />
                        {formatTime(it.capturedAt, lang)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}

      {asking && (
        <PinSheet
          s={s}
          onCancel={() => setAsking(null)}
          onOk={() => { onUnlock(); setViewing(asking); setAsking(null); }}
        />
      )}

      {viewing && (
        <Viewer
          s={s}
          lang={lang}
          items={shown}
          id={viewing}
          onMove={setViewing}
          onClose={() => setViewing(null)}
          onDelete={del}
        />
      )}
    </>
  );
}

// What an opened tile shows: the picture, a video frame, or an icon / the first words.
function TileFace({ item }) {
  const url = useObjectUrl(item.type === 'photo' || item.type === 'video' ? item.blob : null);
  if (item.type === 'photo') return url ? <img className="tile-media" src={url} alt="" /> : null;
  if (item.type === 'video') {
    return (
      <>
        {url && <video className="tile-media" src={`${url}#t=0.1`} muted playsInline preload="metadata" />}
        <span className="tile-play"><Icon name="video" size={20} /></span>
      </>
    );
  }
  if (item.type === 'note') return <span className="tile-note">{item.note}</span>;
  return <span className="tile-voice"><Icon name="mic" size={32} /></span>;
}

// Asks for the PIN before any file is shown. The emergency PIN sends the silent alert
// and looks exactly like a wrong PIN, so nobody watching learns anything.
function PinSheet({ s, onCancel, onOk }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const res = await checkPin(pin);
    setPin('');
    if (res.mode === 'vault') return onOk();
    if (res.mode === 'duress') {
      const location = await getLocation(3000);
      send('/api/alerts', { source: 'duress_pin_files', deviceId: await getMeta('deviceId'), location, at: new Date().toISOString() });
    }
    setError(s.wrongPin);
  }

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="pin-title">
      <form className="sheet glass" onSubmit={submit}>
        <Logo size={76} className="sheet-logo" />
        <h2 id="pin-title">{s.filesLocked}</h2>
        <p className="hint">{s.filesLockedText}</p>
        <input
          className="pin-input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          aria-label={s.pin}
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(''); }}
          autoFocus
        />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button type="button" onClick={onCancel}>{s.cancel}</button>
          <button type="submit" className="primary" disabled={pin.length < 4}>{s.openFiles}</button>
        </div>
      </form>
    </div>
  );
}

// Full-screen viewer with previous / next (buttons, arrow keys).
function Viewer({ s, lang, items, id, onMove, onClose, onDelete }) {
  const i = items.findIndex((x) => x.id === id);
  const item = items[i];
  const prev = items[i - 1];
  const next = items[i + 1];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' && prev) onMove(prev.id);
      if (e.key === 'ArrowRight' && next) onMove(next.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, onMove]);

  if (!item) return null;
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={s[TYPE_LABEL[item.type]]}>
      <header className="viewer-bar">
        <span className="viewer-title">
          <Icon name={TYPE_ICON[item.type]} size={20} />
          <span><strong>{s[TYPE_LABEL[item.type]]}</strong><span>{formatDate(item.capturedAt, lang)}</span></span>
        </span>
        <button type="button" className="round" aria-label={s.close} onClick={onClose}><Icon name="close" size={22} /></button>
      </header>
      <div className="viewer-body">
        <ItemBody key={item.id} item={item} s={s} lang={lang} showSeal />
      </div>
      <footer className="viewer-nav">
        <button type="button" className="round" aria-label={s.previous} disabled={!prev} onClick={() => onMove(prev.id)}>
          <Icon name="chevron" size={22} className="flip" />
        </button>
        <span className="viewer-count">{i + 1} / {items.length}</span>
        <button type="button" className="danger with-icon" onClick={() => onDelete(item.id)}>
          <Icon name="trash" size={18} /> {s.delete}
        </button>
        <button type="button" className="round" aria-label={s.next} disabled={!next} onClick={() => onMove(next.id)}>
          <Icon name="chevron" size={22} />
        </button>
      </footer>
    </div>
  );
}

function ItemBody({ item, s, lang, showSeal }) {
  const url = useObjectUrl(item.blob);
  const [sealOk, setSealOk] = useState(null);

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
