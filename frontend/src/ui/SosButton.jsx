import { useEffect, useRef, useState } from 'react';
import { onSosChange, stopSos } from '../lib/sos.js';
import Icon from './Icon.jsx';

const HOLD_MS = 3000; // must be held, so a pocket tap never starts it

// Hold for 3 seconds → onTrigger(). A ring fills while she holds; letting go early cancels.
// Same robust press handling as the calculator's + key (touch, mouse, keyboard).
export function SosButton({ s, onTrigger }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);

  const start = () => {
    if (timer.current) return;
    setHolding(true);
    navigator.vibrate?.(30);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      navigator.vibrate?.([80, 60, 80]);
      onTrigger();
    }, HOLD_MS);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section className="sos-card">
      <button
        type="button"
        className={holding ? 'sos-hold holding' : 'sos-hold'}
        aria-label={s.sosTitle}
        onPointerDown={start}
        onPointerUp={cancel}
        onTouchEnd={cancel}
        onPointerLeave={(e) => e.pointerType === 'mouse' && cancel()}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && cancel()}
      >
        <span className="sos-ring" style={{ '--hold': `${HOLD_MS}ms` }} aria-hidden="true" />
        <span className="sos-core"><Icon name="mic" size={30} /><strong>SOS</strong></span>
      </button>
      <div className="sos-text">
        <h2>{holding ? s.sosHolding : s.sosTitle}</h2>
        <p className="hint">{s.sosHint}</p>
      </div>
    </section>
  );
}

// Shown inside Mela while an SOS recording runs (she may open Mela again before it ends).
export function SosBanner({ s }) {
  const [sos, setSos] = useState(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => onSosChange(setSos), []);
  useEffect(() => {
    if (!sos) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [sos]);
  if (!sos) return null;
  const left = Math.max(0, sos.endsAt - now);
  const t = `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}`;
  return (
    <div className="sos-banner" role="status">
      <span className="rec-dot" aria-hidden="true" />
      <span>{s.sosActive.replace('{t}', t)}</span>
      <button type="button" onClick={stopSos}>{s.sosStop}</button>
    </div>
  );
}
