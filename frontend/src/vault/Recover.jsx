import { useState } from 'react';
import { t } from '../i18n/strings.js';
import { resetPinWithCode, validCode, validPin, formatCode } from '../lib/pin.js';
import Icon from '../ui/Icon.jsx';
import PinField from '../ui/PinField.jsx';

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

  const typed = (set) => (v) => { set(v); setError(''); };

  return (
    <div className="shell gate"><main className="gate-main">
      <button type="button" className="ghost gate-x" onClick={onCancel} aria-label={s.exit}><Icon name="close" size={20} /></button>
      <header className="gate-head">
        <span className="gate-arch"><Icon name="lock" size={30} /></span>
        <h1>{s.resetTitle}</h1>
        <p>{s.resetIntro}</p>
      </header>
      <form onSubmit={submit} className="form gate-card recover" noValidate>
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
        <PinField id="new-pin" label={s.newPin} value={pin} onChange={typed(setPin)} />
        <PinField id="new-pin2" label={s.pinAgain} value={pin2} onChange={typed(setPin2)} ok={pin2.length >= 4 && pin === pin2 ? s.pinMatch : ''} />
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary with-icon gate-go" disabled={busy}><Icon name="lock" size={20} /> {s.resetBtn}</button>
      </form>
      <p className="hint gate-foot">{s.resetNoCode}</p>
    </main></div>
  );
}
