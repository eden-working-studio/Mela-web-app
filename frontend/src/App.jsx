import { useCallback, useEffect, useRef, useState } from 'react';
import Calculator from './calculator/Calculator.jsx';
import Setup from './vault/Setup.jsx';
import Vault from './vault/Vault.jsx';
import { isSetUp, checkPin } from './lib/pin.js';
import { getMeta, setMeta } from './lib/db.js';
import { getLocation } from './lib/location.js';
import { send, startOutbox } from './lib/outbox.js';

const AUTO_LOCK_MS = 60_000;

async function deviceId() {
  let id = await getMeta('deviceId');
  if (!id) {
    id = crypto.randomUUID();
    await setMeta('deviceId', id);
  }
  return id;
}

export default function App() {
  // screen: 'calc' | 'setup' | 'vault' | 'decoy'
  const [screen, setScreen] = useState('calc');
  const [key, setKey] = useState(null); // AES key, held only in memory while unlocked
  const [lang, setLang] = useState('en');
  const [firstRun, setFirstRun] = useState(false);
  const idleTimer = useRef(null);

  useEffect(() => {
    startOutbox();
    getMeta('lang').then((l) => l && setLang(l));
  }, []);

  // Quick exit / lock: forget the key, show the calculator, leave no "back" path (FR-1.3, FR-1.6).
  const lock = useCallback(() => {
    setKey(null);
    setScreen('calc');
    setFirstRun(false);
    window.history.replaceState(null, '', '/');
  }, []);

  const openPrivate = (next) => {
    window.history.replaceState(null, '', '/');
    window.history.pushState({ p: 1 }, '', '/'); // so the phone's Back gesture lands on lock()
    setScreen(next);
  };

  // Auto-lock on inactivity, screen off or app switch (FR-1.8).
  useEffect(() => {
    if (screen === 'calc') return undefined;
    const reset = () => {
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(lock, AUTO_LOCK_MS);
    };
    const onHide = () => document.visibilityState === 'hidden' && lock();
    const events = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, reset));
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('popstate', lock);
    reset();
    return () => {
      clearTimeout(idleTimer.current);
      events.forEach((e) => window.removeEventListener(e, reset));
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('popstate', lock);
    };
  }, [screen, lock]);

  // Called by the calculator after: hold + → digits → =. Returns true if it opened something.
  async function onSecret(pin) {
    if (!(await isSetUp())) {
      openPrivate('setup');
      return true;
    }
    if (!pin) return false;
    const res = await checkPin(pin);
    if (res.mode === 'vault') {
      setKey(res.key);
      openPrivate('vault');
      return true;
    }
    if (res.mode === 'duress') {
      openPrivate('decoy');
      // Silent alert (FR-1.4). Queued if offline, sent when the connection returns.
      const location = await getLocation(3000);
      send('/api/alerts', { source: 'duress_pin', deviceId: await deviceId(), location, at: new Date().toISOString() });
      return true;
    }
    return false; // wrong PIN or locked out: the calculator just shows the number
  }

  const changeLang = async (l) => {
    setLang(l);
    await setMeta('lang', l);
  };

  if (screen === 'setup') {
    return (
      <Setup
        lang={lang}
        onLang={changeLang}
        onDone={(k) => {
          setKey(k);
          setFirstRun(true);
          setScreen('vault');
        }}
        onCancel={lock}
      />
    );
  }
  if (screen === 'vault' || screen === 'decoy') {
    return (
      <Vault
        cryptoKey={screen === 'vault' ? key : null}
        decoy={screen === 'decoy'}
        lang={lang}
        onLang={changeLang}
        firstRun={firstRun}
        onExit={lock}
      />
    );
  }
  return <Calculator onSecret={onSecret} />;
}
