import { useCallback, useEffect, useRef, useState } from 'react';
import Calculator from './calculator/Calculator.jsx';
import Setup from './vault/Setup.jsx';
import Recover from './vault/Recover.jsx';
import Vault from './vault/Vault.jsx';
import { isSetUp, checkPin } from './lib/pin.js';
import { getMeta, setMeta } from './lib/db.js';
import { getLocation } from './lib/location.js';
import { hiddenAllowed } from './lib/privacy.js';
import { send, startOutbox } from './lib/outbox.js';
import { shakeDetector } from './lib/motion.js';

const AUTO_LOCK_MS = 60_000;

// Explains in the browser console (F12) why the hidden entry did not open. Development only.
const devLog = (msg) => import.meta.env.DEV && console.info(`[Mela dev] ${msg}`);

async function deviceId() {
  let id = await getMeta('deviceId');
  if (!id) {
    id = crypto.randomUUID();
    await setMeta('deviceId', id);
  }
  return id;
}

export default function App() {
  // screen: 'calc' | 'setup' | 'recover' | 'vault' | 'decoy'
  const [screen, setScreen] = useState('calc');
  const [key, setKey] = useState(null); // AES key, held only in memory while unlocked
  const [lang, setLang] = useState('en');
  const [firstRun, setFirstRun] = useState(false);
  const idleTimer = useRef(null);
  const keepAwake = useRef(false); // true while navigating: no idle lock (she walks without touching)
  const setKeepAwake = useCallback((v) => { keepAwake.current = v; }, []);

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
      idleTimer.current = setTimeout(() => (keepAwake.current ? reset() : lock()), AUTO_LOCK_MS);
    };
    // Every fast way out → calculator: screen off / app switch, Back, Esc, shaking the phone.
    const onHide = () => document.visibilityState === 'hidden' && !hiddenAllowed() && lock();
    const onKey = (e) => e.key === 'Escape' && lock();
    const onMotion = shakeDetector(lock);
    const events = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, reset));
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('popstate', lock);
    window.addEventListener('keydown', onKey);
    window.addEventListener('devicemotion', onMotion);
    reset();
    return () => {
      clearTimeout(idleTimer.current);
      events.forEach((e) => window.removeEventListener(e, reset));
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('popstate', lock);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, [screen, lock]);

  // Called by the calculator after: hold + → digits → =. Returns true if it opened something.
  async function onSecret(pin) {
    try {
      return await openWithPin(pin);
    } catch (err) {
      // Never show an error on the calculator (that would reveal the app). Log for developers.
      console.error('Secret entry failed:', err);
      return false;
    }
  }

  async function openWithPin(pin) {
    if (!(await isSetUp())) {
      openPrivate('setup');
      return true;
    }
    if (!pin) {
      // Hold +, then = with nothing typed: "Forgot your PIN?" (needs the recovery code).
      openPrivate('recover');
      return true;
    }
    const res = await checkPin(pin);
    if (res.mode === 'wrong') devLog('Wrong PIN. (5 wrong PINs lock the hidden entry for 5 minutes.)');
    if (res.mode === 'locked') devLog('Locked for 5 minutes after 5 wrong PINs. To reset: clear site data for this address.');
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
  if (screen === 'recover') {
    return (
      <Recover
        lang={lang}
        onDone={(k) => {
          setKey(k);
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
        onKeepAwake={setKeepAwake}
      />
    );
  }
  return <Calculator onSecret={onSecret} />;
}
