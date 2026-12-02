import { useEffect, useState } from 'react';
import { t, LANGS } from '../i18n/strings.js';
import { makeItem, keep, loadAll, verify, remove } from '../lib/evidence.js';
import { getMeta, setMeta, wipeAll } from '../lib/db.js';
import { PhotoCapture, MediaCapture, NoteCapture } from './Capture.jsx';

const ICON = { photo: '📷', audio: '🎙️', video: '🎥', note: '📝' };

// The hidden area. `decoy` = opened with the duress PIN: looks the same, shows nothing, keeps nothing.
export default function Vault({ cryptoKey, decoy, lang, onLang, firstRun, onExit }) {
  const s = t(lang);
  const [items, setItems] = useState([]); // kept (decrypted) items
  const [pending, setPending] = useState(null); // just captured, not yet kept
  const [capture, setCapture] = useState(null); // 'photo' | 'audio' | 'video' | 'note'
  const [open, setOpen] = useState(null); // expanded item id
  const [showSettings, setShowSettings] = useState(false);
  const [useLocation, setUseLocation] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    getMeta('useLocation').then((v) => setUseLocation(v !== false));
    if (cryptoKey) loadAll(cryptoKey).then(setItems);
  }, [cryptoKey]);

  // Free decrypted media from memory when leaving.
  useEffect(() => () => setItems([]), []);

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

  async function wipe() {
    if (!window.confirm(s.wipeConfirm)) return;
    if (!decoy) await wipeAll();
    onExit();
  }

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 1800);
  }

  if (capture === 'photo') return <PhotoCapture s={s} onDone={(b) => captured('photo', b)} onCancel={() => setCapture(null)} />;
  if (capture === 'audio' || capture === 'video') return <MediaCapture kind={capture} s={s} onDone={(b) => captured(capture, b)} onCancel={() => setCapture(null)} />;
  if (capture === 'note') return <NoteCapture s={s} onDone={(txt) => captured('note', txt)} onCancel={() => setCapture(null)} />;

  return (
    <main className="panel">
      <header className="bar">
        <h1>{s.vaultTitle}</h1>
        <div>
          <button type="button" className="ghost" aria-label={s.settings} onClick={() => setShowSettings((v) => !v)}>⚙</button>
          {/* Quick exit (FR-1.3): always visible, one tap back to the calculator */}
          <button type="button" className="ghost exit" aria-label={s.exit} onClick={onExit}>✕</button>
        </div>
      </header>

      {firstRun && <p className="tip">{s.howToOpen}</p>}

      {showSettings && (
        <section className="card form">
          <label htmlFor="vlang">
            {s.language}
            <select id="vlang" value={lang} onChange={(e) => onLang(e.target.value)}>
              {Object.entries(LANGS).map(([code, v]) => <option key={code} value={code}>{v.langName}</option>)}
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={useLocation}
              onChange={async (e) => {
                setUseLocation(e.target.checked);
                await setMeta('useLocation', e.target.checked);
              }}
            />
            {s.locationConsent}
          </label>
          <button type="button" className="danger" onClick={wipe}>{s.wipe}</button>
        </section>
      )}

      <section className="help" aria-label={s.help}>
        <a className="call" href="tel:7711">📞 7711 · {s.helpLine}</a>
        <a className="call" href="tel:991">🚓 991 · {s.police}</a>
      </section>

      <section className="capture-grid">
        <button type="button" className="big" onClick={() => setCapture('photo')}><span aria-hidden>📷</span>{s.photo}</button>
        <button type="button" className="big" onClick={() => setCapture('audio')}><span aria-hidden>🎙️</span>{s.voice}</button>
        <button type="button" className="big" onClick={() => setCapture('video')}><span aria-hidden>🎥</span>{s.video}</button>
        <button type="button" className="big" onClick={() => setCapture('note')}><span aria-hidden>📝</span>{s.note}</button>
      </section>

      {pending && (
        <section className="card pending" aria-live="polite">
          <p><strong>{s.keepQuestion}</strong></p>
          <ItemBody item={pending} s={s} />
          <div className="row">
            <button type="button" onClick={() => setPending(null)}>{s.discard}</button>
            <button type="button" className="primary" onClick={keepPending}>{s.keep}</button>
          </div>
        </section>
      )}

      <section aria-label={s.vaultTitle}>
        {items.length === 0 && !pending && <p className="hint">{s.noItems}</p>}
        {items.map((it) => (
          <article key={it.id} className="card item">
            <button type="button" className="item-head" onClick={() => setOpen(open === it.id ? null : it.id)} aria-expanded={open === it.id}>
              <span aria-hidden>{ICON[it.type]}</span> {new Date(it.capturedAt).toLocaleString(lang === 'en' ? 'en-GB' : lang)}
            </button>
            {open === it.id && (
              <>
                <ItemBody item={it} s={s} showSeal />
                <button type="button" className="danger" onClick={() => del(it.id)}>{s.delete}</button>
              </>
            )}
          </article>
        ))}
      </section>

      {toast && <p className="toast" role="status">{toast}</p>}
    </main>
  );
}

function ItemBody({ item, s, showSeal }) {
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
      <dl>
        <dt>🕒</dt><dd>{new Date(item.capturedAt).toLocaleString()} ({item.timeZone})</dd>
        <dt>📍</dt><dd>{item.location ? `${item.location.lat.toFixed(5)}, ${item.location.lng.toFixed(5)} (±${item.location.accuracy} m)` : s.noLocation}</dd>
        <dt>🔒</dt><dd className="mono">SHA-256 {item.sha256.slice(0, 16)}…</dd>
        {showSeal && sealOk !== null && <><dt>✔</dt><dd>{sealOk ? s.sealOk : s.sealBad}</dd></>}
      </dl>
    </div>
  );
}
