import { useState } from 'react';
import { checkPin } from '../lib/pin.js';
import { getMeta } from '../lib/db.js';
import { getLocation } from '../lib/location.js';
import { send } from '../lib/outbox.js';
import Logo from './Logo.jsx';

// Asks for the PIN before something private or final: opening files, deleting a file,
// deleting everything. The emergency PIN sends the silent alert and looks exactly like
// a wrong PIN, so nobody watching learns anything.
export default function PinSheet({ s, onCancel, onOk, title = s.filesLocked, text = s.filesLockedText, okLabel = s.openFiles, danger = false }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const typed = pin;
    const res = await checkPin(typed);
    setPin('');
    if (res.mode === 'vault') return onOk(typed); // a few callers need the PIN itself (new recovery code)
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
        <h2 id="pin-title">{title}</h2>
        <p className="hint">{text}</p>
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
          <button type="submit" className={danger ? 'danger' : 'primary'} disabled={pin.length < 4}>{okLabel}</button>
        </div>
      </form>
    </div>
  );
}

