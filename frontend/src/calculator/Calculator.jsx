import { useRef, useState } from 'react';
import {
  initialCalc, pressDigit, pressOp, pressEquals, pressPercent, pressSign, pressBackspace, pressClear,
} from './calc.js';

const LONG_PRESS_MS = 2000;

const KEYS = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['±', '0', '.', '='],
];

const LABELS = { C: 'clear', '⌫': 'delete', '%': 'percent', '÷': 'divide', '×': 'multiply', '−': 'minus', '+': 'plus', '±': 'plus minus', '=': 'equals', '.': 'point' };

// A real, working calculator. Secret entry (SRS FR-1.2, FR-1.5, FR-1.7):
// hold + for 2 s → display quietly clears → type PIN → press = → onSecret(pin).
// Nothing on screen ever mentions a PIN. A wrong PIN just shows the number.
export default function Calculator({ onSecret }) {
  const [calc, setCalc] = useState(initialCalc);
  const secret = useRef(false); // in PIN mode? (ref: no visible state change)
  const timer = useRef(null);
  const longFired = useRef(false);

  const enterSecret = () => {
    secret.current = true;
    longFired.current = true;
    setCalc(initialCalc); // the only visible effect: display clears, like pressing C
  };

  const startPress = () => {
    longFired.current = false;
    clearTimeout(timer.current);
    timer.current = setTimeout(enterSecret, LONG_PRESS_MS);
  };
  const cancelPress = () => clearTimeout(timer.current);

  async function press(k) {
    if (secret.current) {
      if (/[0-9]/.test(k)) return setCalc((s) => pressDigit(s, k));
      secret.current = false;
      if (k === '=') {
        const pin = calc.fresh ? '' : calc.display;
        const handled = await onSecret(pin);
        if (handled) return setCalc(initialCalc);
        return setCalc((s) => ({ ...s, fresh: true })); // looks like an ordinary result
      }
      // any other key: silently leave PIN mode and behave normally
    }
    setCalc((s) => {
      if (/[0-9.]/.test(k)) return pressDigit(s, k);
      if (k === '=') return pressEquals(s);
      if (k === 'C') return pressClear();
      if (k === '⌫') return pressBackspace(s);
      if (k === '%') return pressPercent(s);
      if (k === '±') return pressSign(s);
      return pressOp(s, k);
    });
  }

  const plusHandlers = {
    onPointerDown: startPress,
    onPointerUp: cancelPress,
    onPointerLeave: cancelPress,
    onPointerCancel: cancelPress,
    // Mobile long-press and screen-reader "double-tap and hold" both fire contextmenu.
    onContextMenu: (e) => {
      e.preventDefault();
      cancelPress();
      enterSecret();
    },
    onClick: () => {
      if (longFired.current) {
        longFired.current = false;
        return; // the long press already acted; don't also add
      }
      press('+');
    },
  };

  return (
    <main className="calc" aria-label="Calculator">
      <output className="calc-display" aria-live="polite">{calc.display}</output>
      <div className="calc-keys">
        {KEYS.flat().map((k) => (
          <button
            key={k}
            type="button"
            className={`key ${/[0-9.±]/.test(k) ? 'num' : k === '=' ? 'eq' : 'op'}`}
            aria-label={LABELS[k] || k}
            {...(k === '+' ? plusHandlers : { onClick: () => press(k) })}
          >
            {k}
          </button>
        ))}
      </div>
    </main>
  );
}
