import { useState } from 'react';
import { t } from '../i18n/strings.js';
import { resetPinWithCode, validCode, validPin, formatCode } from '../lib/pin.js';
import Icon from '../ui/Icon.jsx';

// Forgot PIN (opened from the calculator: hold +, then = with nothing typed).
// Recovery code + a new PIN → the same vault, every file kept.
export default function Recover({ lang, onDone, onCancel }) {
  const s = t(lang);
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validCode(code)) return setError(s.resetBadCode);
    if (!validPin(pin)) return setError(s.pinRule);
    if (pin !== pin2) return setError(s.pinMismatch);
    setBusy(true);
    const res = await resetPinWithCode(code, pin);
    setBusy(false);
    if (res.ok) return onDone(res.key);
    setError({ code: s.resetBadCode, locked: s.resetLocked, duress: s.resetDuress }[res.why]);
  }

  const pinInput = (value, set, label, id) => (
    <label htmlFor={id}>
      {label}
      <input id={id} type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={value}
        onChange={(e) => { set(e.target.value.replace(/\D/g, '')); setError(''); }} />
    </label>
  );

  return (
    <div className="shell"><main className="panel">
      <header className="bar">
        <h1>{s.resetTitle}</h1>
        <button type="button" className="ghost" onClick={onCancel} aria-label={s.exit}>✕</button>
      </header>
      <form onSubmit={submit} className="form recover">
        <p>{s.resetIntro}</p>
        <label htmlFor="rec-code">
          {s.resetCode}
          <input
            id="rec-code"
            className="rec-input"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            value={formatCode(code)}
            maxLength={19}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 16)); setError(''); }}
          />
        </label>
        {pinInput(pin, setPin, s.newPin, 'new-pin')}
        {pinInput(pin2, setPin2, s.pinAgain, 'new-pin2')}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary with-icon" disabled={busy}><Icon name="lock" size={20} /> {s.resetBtn}</button>
        <p className="hint">{s.resetNoCode}</p>
      </form>
    </main></div>
  );
}
