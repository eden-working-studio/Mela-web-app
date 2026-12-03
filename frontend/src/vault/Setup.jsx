import { useState } from 'react';
import { t, LANGS } from '../i18n/strings.js';
import { setupPins, validPin } from '../lib/pin.js';
import { setMeta } from '../lib/db.js';
import { askMotionPermission } from '../lib/motion.js';
import Icon from '../ui/Icon.jsx';
import PinField from '../ui/PinField.jsx';
import RecoveryCode from '../ui/RecoveryCode.jsx';

// First-time setup (FR-1.4): language, PIN, optional emergency (duress) PIN, location consent.
// Then step 2: the recovery code, shown once.
export default function Setup({ lang, onLang, onDone, onCancel }) {
  const s = t(lang);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [duress, setDuress] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [useLocation, setUseLocation] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // { key, code } once the PIN is set

  const typed = (set) => (v) => { set(v); setError(''); };
  const same = pin2.length >= 4 && pin === pin2;

  async function submit(e) {
    e.preventDefault();
    askMotionPermission(); // must run inside the tap, before any await (iPhone rule)
    if (!validPin(pin)) return setError(s.pinRule);
    if (pin !== pin2) return setError(s.pinMismatch);
    if (duress && (!validPin(duress) || duress === pin)) {
      setMoreOpen(true); // show her which PIN is the problem
      return setError(duress === pin ? s.duressSame : s.pinRule);
    }
    setBusy(true);
    try {
      const res = await setupPins(pin, duress || null);
      await setMeta('useLocation', useLocation);
      setDone(res);
    } catch (err) {
      console.error(err);
      setError('Setup failed. Open the app with https:// or on localhost.');
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="shell gate"><main className="gate-main">
        <header className="gate-head">
          <span className="gate-arch"><Icon name="lock" size={30} /></span>
          <h1>{s.recTitle}</h1>
          <p>{s.recText}</p>
        </header>
        <div className="gate-card rec-step">
          <RecoveryCode s={s} code={done.code} />
          <button type="button" className="primary gate-go" onClick={() => onDone(done.key)}>{s.recDone}</button>
        </div>
      </main></div>
    );
  }

  return (
    <div className="shell gate"><main className="gate-main">
      <button type="button" className="ghost gate-x" onClick={onCancel} aria-label={s.exit}><Icon name="close" size={20} /></button>
      <header className="gate-head">
        <span className="gate-arch"><Icon name="shield" size={30} /></span>
        <h1>{s.setupTitle}</h1>
        <p>{s.setupIntro}</p>
      </header>

      {!window.isSecureContext && (
        // Developer warning: on plain http:// (not localhost) the browser disables encryption.
        <p className="error" role="alert">
          This page must be opened with https:// (or on localhost). PIN encryption, camera and
          microphone do not work on plain http://.
        </p>
      )}

      <form onSubmit={submit} className="form gate-card" noValidate>
        <div className="gate-block">
          <span className="gate-label" id="lang-label">{s.language}</span>
          <div className="lang-chips" role="group" aria-labelledby="lang-label">
            {Object.entries(LANGS).map(([code, v]) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={lang === code}
                className={lang === code ? 'lang-chip on' : 'lang-chip'}
                onClick={() => onLang(code)}
              >
                {v.langName}
              </button>
            ))}
          </div>
        </div>

        <PinField id="pin" label={s.pin} value={pin} onChange={typed(setPin)} />
        <PinField id="pin2" label={s.pinAgain} value={pin2} onChange={typed(setPin2)} ok={same ? s.pinMatch : ''} />

        <div className="pin-tip" role="note">
          <Icon name="lock" size={20} />
          <p>{s.pinRemember}</p>
        </div>

        <details className="gate-more" open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)}>
          <summary>
            <Icon name="warning" size={20} />
            <span>{s.duressPin}</span>
            <Icon name="chevron" size={18} />
          </summary>
          <div className="gate-more-body">
            <p className="hint">{s.duressHelp}</p>
            <PinField id="duress" label={s.duressPin} hideLabel value={duress} onChange={typed(setDuress)} />
          </div>
        </details>

        <label className="switch-row">
          <span><Icon name="pin" size={20} /> {s.locationConsent}</span>
          <input type="checkbox" role="switch" checked={useLocation} onChange={(e) => setUseLocation(e.target.checked)} />
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary gate-go" disabled={busy}>{s.start}</button>
      </form>
    </main></div>
  );
}
