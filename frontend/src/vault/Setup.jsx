import { useState } from 'react';
import { t, LANGS } from '../i18n/strings.js';
import { setupPins, validPin } from '../lib/pin.js';
import { setMeta } from '../lib/db.js';

// First-time setup (FR-1.4): PIN, optional duress PIN, language, location consent.
export default function Setup({ lang, onLang, onDone, onCancel }) {
  const s = t(lang);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [duress, setDuress] = useState('');
  const [useLocation, setUseLocation] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validPin(pin)) return setError(s.pinRule);
    if (pin !== pin2) return setError(s.pinMismatch);
    if (duress && !validPin(duress)) return setError(s.pinRule);
    if (duress && duress === pin) return setError(s.duressSame);
    setBusy(true);
    const key = await setupPins(pin, duress || null);
    await setMeta('useLocation', useLocation);
    onDone(key);
  }

  const pinInput = (value, set, label, id) => (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={value}
        onChange={(e) => set(e.target.value.replace(/\D/g, ''))}
      />
    </label>
  );

  return (
    <main className="panel">
      <header className="bar">
        <h1>{s.setupTitle}</h1>
        <button type="button" className="ghost" onClick={onCancel} aria-label={s.exit}>✕</button>
      </header>
      <form onSubmit={submit} className="form">
        <label htmlFor="lang">
          {s.language}
          <select id="lang" value={lang} onChange={(e) => onLang(e.target.value)}>
            {Object.entries(LANGS).map(([code, v]) => <option key={code} value={code}>{v.langName}</option>)}
          </select>
        </label>
        <p>{s.setupIntro}</p>
        {pinInput(pin, setPin, s.pin, 'pin')}
        {pinInput(pin2, setPin2, s.pinAgain, 'pin2')}
        {pinInput(duress, setDuress, s.duressPin, 'duress')}
        <p className="hint">{s.duressHelp}</p>
        <label className="check">
          <input type="checkbox" checked={useLocation} onChange={(e) => setUseLocation(e.target.checked)} />
          {s.locationConsent}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary" disabled={busy}>{s.start}</button>
      </form>
    </main>
  );
}
