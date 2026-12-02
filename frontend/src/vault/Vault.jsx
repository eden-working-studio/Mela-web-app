import { useEffect, useState } from 'react';
import { t, LANGS } from '../i18n/strings.js';
import { loadAll } from '../lib/evidence.js';
import { getMeta, setMeta, wipeAll } from '../lib/db.js';
import Icon from '../ui/Icon.jsx';
import Records from './Records.jsx';
import Report from './Report.jsx';
import SafeTrip from './SafeTrip.jsx';
import Help from './Help.jsx';
import Route from './Route.jsx';

const TABS = [
  { id: 'records', icon: 'records', label: 'tabRecords', title: 'vaultTitle' },
  { id: 'report', icon: 'send', label: 'tabReport', title: 'reportTitle' },
  { id: 'route', icon: 'route', label: 'tabRoute', title: 'routeTitle' },
  { id: 'trip', icon: 'car', label: 'tabTrip', title: 'tripTitle' },
  { id: 'help', icon: 'help', label: 'tabHelp', title: 'helpTitle' },
];

// The hidden area behind the calculator ("vault" = safe box).
// `decoy` = opened with the emergency PIN: looks the same, shows nothing, saves and sends nothing.
export default function Vault({ cryptoKey, decoy, lang, onLang, firstRun, onExit }) {
  const s = t(lang);
  const [tab, setTab] = useState('records');
  const [items, setItems] = useState([]); // kept evidence, decrypted in memory only while open
  const [showSettings, setShowSettings] = useState(false);
  const [useLocation, setUseLocation] = useState(true);
  const [toast, setToast] = useState('');
  const [showTip, setShowTip] = useState(firstRun);
  const [tripDraft, setTripDraft] = useState(null); // filled in from the Route tab
  // Files stay hidden until she types her PIN again. Forgotten when she leaves (Vault unmounts).
  const [filesUnlocked, setFilesUnlocked] = useState(false);

  useEffect(() => {
    getMeta('useLocation').then((v) => setUseLocation(v !== false));
    if (cryptoKey) loadAll(cryptoKey).then(setItems);
    return () => setItems([]);
  }, [cryptoKey]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  }

  async function wipe() {
    if (!window.confirm(s.wipeConfirm)) return;
    if (!decoy) await wipeAll();
    onExit();
  }

  const current = TABS.find((x) => x.id === tab);
  const shared = { s, lang, cryptoKey, decoy, flash };

  return (
    <div className="shell">
      <main className="panel">
        <header className="bar">
          <div>
            <h1>{s[current.title]}</h1>
            {tab === 'records' && (
              <p className="sub">
                <Icon name="lock" size={16} /> {s.lockedWithPin}
              </p>
            )}
          </div>
          <div className="bar-actions">
            <button type="button" className="round" aria-label={s.settings} aria-expanded={showSettings} onClick={() => setShowSettings((v) => !v)}>
              <Icon name="gear" size={22} />
            </button>
            {/* Quick exit (FR-1.3): always visible, one tap back to the calculator */}
            <button type="button" className="round exit" aria-label={s.exit} onClick={onExit}>
              <Icon name="close" size={22} />
            </button>
          </div>
        </header>

        {showTip && (
          <div className="tip">
            <p>{s.howToOpen}</p>
            <p>{s.quickExitTip}</p>
            <div className="row"><button type="button" onClick={() => setShowTip(false)}>{s.gotIt}</button></div>
          </div>
        )}

        {showSettings && (
          <section className="group form">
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
            <p className="hint">{s.quickExitTip}</p>
            <button type="button" className="danger" onClick={wipe}>{s.wipe}</button>
          </section>
        )}

        {tab === 'records' && <Records {...shared} items={items} setItems={setItems} useLocation={useLocation} unlocked={filesUnlocked} onUnlock={() => setFilesUnlocked(true)} />}
        {tab === 'report' && <Report {...shared} items={items} />}
        {tab === 'route' && <Route {...shared} onCheckIn={(d) => { setTripDraft(d); setTab('trip'); }} />}
        {tab === 'trip' && <SafeTrip {...shared} draft={tripDraft} />}
        {tab === 'help' && <Help {...shared} />}
      </main>

      <nav className="tabs" aria-label="Mela">
        {TABS.map((x) => (
          <button
            key={x.id}
            type="button"
            className={tab === x.id ? 'tab on' : 'tab'}
            aria-current={tab === x.id ? 'page' : undefined}
            onClick={() => { setTab(x.id); setShowSettings(false); setTripDraft(null); }}
          >
            <Icon name={x.icon} size={24} />
            <span>{s[x.label]}</span>
          </button>
        ))}
      </nav>

      {toast && <p className="toast" role="status">{toast}</p>}
    </div>
  );
}
