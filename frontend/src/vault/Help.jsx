import { getMeta } from '../lib/db.js';
import { getLocation } from '../lib/location.js';
import { send } from '../lib/outbox.js';
import Icon from '../ui/Icon.jsx';

// TODO(team): replace with the real demo number (the SIM in the auto-answering phone/modem).
export const HELP_LINE = '+251900000000';
// TODO(team): the short code that answers silently and records (SRS: silent call line).
export const SHORT_CODE = '731';

// Help tab: one-tap calls, the silent help line (FR-4.8), and 72-hour guidance (FR-3.15).
export default function Help({ s, decoy }) {
  // FR-4.8: vibrate once (no text), send exact location, then open the dialler with the number filled in.
  async function callForHelp() {
    navigator.vibrate?.(200);
    if (!decoy) {
      const location = await getLocation(3000);
      // Queued: links her next call from this phone to this exact location on the server.
      send('/api/help/call-intent', { deviceId: await getMeta('deviceId'), location, at: new Date().toISOString() });
    }
    window.location.href = `tel:${HELP_LINE}`;
  }

  return (
    <div className="help-grid">
      <div>
      <button type="button" className="sos" onClick={callForHelp}>
        <span className="sos-icon"><Icon name="phone" size={28} /></span>
        {s.callForHelp}
      </button>
      <p className="hint">{s.callForHelpHint}</p>

      <ul className="list" aria-label={s.help}>
        <li>
          <a className="list-row" href="tel:7711">
            <span className="arch small-arch"><Icon name="phone" size={20} /></span>
            <span className="row-text"><strong>7711</strong><span>{s.helpLine}</span></span>
            <Icon name="chevron" size={20} className="chev" />
          </a>
        </li>
        <li>
          <a className="list-row" href="tel:991">
            <span className="arch small-arch"><Icon name="police" size={20} /></span>
            <span className="row-text"><strong>991</strong><span>{s.police}</span></span>
            <Icon name="chevron" size={20} className="chev" />
          </a>
        </li>
      </ul>
      </div>

      <section className="code-card glass">
        <span className="arch"><Icon name="phone" size={26} /></span>
        <div>
          <h2>{s.codeTitle.replace('{code}', SHORT_CODE)}</h2>
          <p className="hint">{s.codeText.replace('{code}', SHORT_CODE)}</p>
          <a className="with-icon call-code" href={`tel:${SHORT_CODE}`}><Icon name="phone" size={18} /> {s.callCode.replace('{code}', SHORT_CODE)}</a>
        </div>
      </section>

      <section className="card info">
        <h2>{s.in72}</h2>
        <p>{s.in72Text}</p>
      </section>
    </div>
  );
}
