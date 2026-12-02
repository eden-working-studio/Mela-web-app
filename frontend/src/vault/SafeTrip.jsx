import { useEffect, useState } from 'react';
import { getContacts, saveContacts, getTrip, startTrip, syncTrip, extendTrip, pingLocation, endTrip } from '../lib/trips.js';
import { checkPin } from '../lib/pin.js';
import Icon from '../ui/Icon.jsx';

const DURATIONS = [30, 60, 120];
const PING_MS = 2 * 60_000;
const RETRY_MS = 30_000;

// Check-in tab (FR-8): before a ride or a meeting, set a time. If she does not end the trip
// with her PIN in time, the SERVER alerts her contacts and the police with her last location.
export default function SafeTrip({ s, cryptoKey, decoy, flash, draft }) {
  const [trip, setTrip] = useState(null);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    if (!cryptoKey) return;
    getTrip(cryptoKey).then(setTrip);
    getContacts(cryptoKey).then(setContacts);
  }, [cryptoKey]);

  async function updateContacts(list) {
    setContacts(list);
    await saveContacts(cryptoKey, list);
  }

  async function start(details) {
    if (decoy) return setTrip({ ...details, deadlineAt: new Date(Date.now() + details.minutes * 60_000).toISOString(), serverOk: true });
    setTrip(await startTrip(cryptoKey, details));
  }

  async function finish(mode) {
    if (!decoy) await endTrip(cryptoKey, trip, { duress: mode === 'duress' });
    setTrip(null);
    flash(s.tripEnded); // the duress PIN shows exactly the same message
  }

  if (trip) {
    return (
      <ActiveTrip
        s={s}
        trip={trip}
        onExtend={async () => setTrip(decoy ? { ...trip } : await extendTrip(cryptoKey, trip, 30))}
        onSync={async () => !decoy && setTrip({ ...(await syncTrip(cryptoKey, trip)) })}
        onFinish={finish}
      />
    );
  }
  return <TripForm s={s} draft={draft} contacts={contacts} onContacts={updateContacts} onStart={start} />;
}

// `draft` comes from the Route tab: { place, note, minutes } for the route she chose.
function TripForm({ s, draft, contacts, onContacts, onStart }) {
  const [mode, setMode] = useState(draft ? 'place' : 'car');
  const [f, setF] = useState({ plate: '', colour: '', vehicleType: 'vtTaxi', place: draft?.place ?? '', person: '', note: draft?.note ?? '' });
  const [chosen, setChosen] = useState([]); // contact phones
  const [minutes, setMinutes] = useState(draft ? 'custom' : 60);
  const [custom, setCustom] = useState(draft ? String(draft.minutes) : '');
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  function submit(e) {
    e.preventDefault();
    const hasDetails = mode === 'car' ? f.plate.trim() : f.place.trim();
    if (!hasDetails) return setError(s.needDetails);
    const selected = contacts.filter((c) => chosen.includes(c.phone));
    if (selected.length === 0) return setError(s.needContact);
    const mins = minutes === 'custom' ? parseInt(custom, 10) : minutes;
    if (!mins || mins < 5 || mins > 24 * 60) return setError(s.custom);
    setError('');
    const details = mode === 'car'
      ? { mode, plate: f.plate.trim(), colour: f.colour.trim(), vehicleType: f.vehicleType, note: f.note.trim() }
      : { mode, place: f.place.trim(), person: f.person.trim(), note: f.note.trim() };
    onStart({ ...details, contacts: selected, minutes: mins });
  }

  return (
    <>
      <p className="hint">{s.tripIntro}</p>
      <form className="form cols" onSubmit={submit}>
        <div className="form-col">
        <div className="segmented" role="radiogroup">
          {[['car', s.tripCar], ['place', s.tripPlace]].map(([m, label]) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{label}</button>
          ))}
        </div>

        {mode === 'car' ? (
          <>
            <label htmlFor="plate">{s.plate}<input id="plate" autoComplete="off" autoCapitalize="characters" value={f.plate} onChange={set('plate')} /></label>
            <div className="two">
              <label htmlFor="colour">{s.colour}<input id="colour" autoComplete="off" value={f.colour} onChange={set('colour')} /></label>
              <label htmlFor="vtype">
                {s.vehicleType}
                <select id="vtype" value={f.vehicleType} onChange={set('vehicleType')}>
                  {['vtTaxi', 'vtRide', 'vtBajaj', 'vtBus', 'vtOther'].map((v) => <option key={v} value={v}>{s[v]}</option>)}
                </select>
              </label>
            </div>
          </>
        ) : (
          <>
            <label htmlFor="place">{s.place}<input id="place" autoComplete="off" value={f.place} onChange={set('place')} /></label>
            <label htmlFor="person">{s.person}<input id="person" autoComplete="off" value={f.person} onChange={set('person')} /></label>
          </>
        )}
        <label htmlFor="tnote">{s.tripNote}<input id="tnote" autoComplete="off" value={f.note} onChange={set('note')} /></label>
        </div>

        <div className="form-col">

        <Contacts s={s} contacts={contacts} onContacts={onContacts} chosen={chosen} setChosen={setChosen} />

        <fieldset className="card">
          <legend>{s.howLong}</legend>
          <div className="chips">
            {DURATIONS.map((m) => (
              <button key={m} type="button" className={minutes === m ? 'chip on' : 'chip'} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>
                {{ 30: s.m30, 60: s.h1, 120: s.h2 }[m]}
              </button>
            ))}
            <button type="button" className={minutes === 'custom' ? 'chip on' : 'chip'} aria-pressed={minutes === 'custom'} onClick={() => setMinutes('custom')}>{s.custom}</button>
          </div>
          {minutes === 'custom' && (
            <input aria-label={s.custom} type="number" inputMode="numeric" min={5} max={1440} value={custom} onChange={(e) => setCustom(e.target.value)} />
          )}
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary">{s.startTrip}</button>
        </div>
      </form>
    </>
  );
}

function Contacts({ s, contacts, onContacts, chosen, setChosen }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const valid = name.trim() && /^\+?\d{9,13}$/.test(phone.replace(/\s/g, ''));

  function add() {
    const c = { name: name.trim(), phone: phone.replace(/\s/g, '') };
    if (contacts.some((x) => x.phone === c.phone)) return;
    onContacts([...contacts, c]);
    setChosen((x) => [...x, c.phone]);
    setName('');
    setPhone('');
  }

  return (
    <fieldset className="card">
      <legend>{s.contacts}</legend>
      {contacts.length === 0 && <p className="hint">{s.noContacts}</p>}
      {contacts.map((c) => (
        <div key={c.phone} className="contact">
          <label className="check">
            <input
              type="checkbox"
              checked={chosen.includes(c.phone)}
              onChange={() => setChosen((x) => (x.includes(c.phone) ? x.filter((p) => p !== c.phone) : [...x, c.phone]))}
            />
            {c.name}, {c.phone}
          </label>
          <button type="button" className="link" onClick={() => { onContacts(contacts.filter((x) => x.phone !== c.phone)); setChosen((x) => x.filter((p) => p !== c.phone)); }}>
            {s.remove}
          </button>
        </div>
      ))}
      {contacts.length < 5 && (
        <div className="two">
          <label htmlFor="cname">{s.name}<input id="cname" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label htmlFor="cphone">{s.contactPhone}<input id="cphone" type="tel" inputMode="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        </div>
      )}
      {contacts.length < 5 && <button type="button" className="with-icon" disabled={!valid} onClick={add}><Icon name="plus" size={18} /> {s.addContact}</button>}
    </fieldset>
  );
}

function ActiveTrip({ s, trip, onExtend, onSync, onFinish }) {
  const [now, setNow] = useState(Date.now());
  const [askPin, setAskPin] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const ping = setInterval(() => pingLocation(trip), PING_MS);
    return () => { clearInterval(tick); clearInterval(ping); };
  }, [trip]);

  // Not registered with the server yet (offline)? Keep retrying.
  useEffect(() => {
    if (trip.serverOk) return undefined;
    const retry = setInterval(onSync, RETRY_MS);
    window.addEventListener('online', onSync);
    return () => { clearInterval(retry); window.removeEventListener('online', onSync); };
  }, [trip.serverOk, onSync]);

  const left = new Date(trip.deadlineAt).getTime() - now;
  const overdue = left <= 0;
  const hh = Math.floor(Math.max(left, 0) / 3_600_000);
  const mm = String(Math.floor((Math.max(left, 0) % 3_600_000) / 60_000)).padStart(2, '0');
  const ss = String(Math.floor((Math.max(left, 0) % 60_000) / 1000)).padStart(2, '0');

  async function confirmPin(e) {
    e.preventDefault();
    const res = await checkPin(pin);
    setPin('');
    if (res.mode === 'vault') return onFinish('normal');
    if (res.mode === 'duress') return onFinish('duress'); // looks the same; server alerts at once
    setError(s.wrongPin);
  }

  return (
    <section className={overdue ? 'card trip narrow overdue' : 'card trip narrow'} aria-live="polite">
      <p className="trip-title">{s.tripActive}</p>
      <p className="countdown" aria-label={s.timeLeft}>{overdue ? '00:00' : `${hh ? `${hh}:` : ''}${mm}:${ss}`}</p>
      <p className="hint">{s.timeLeft}</p>
      {overdue && <p className="error">{s.overdue}</p>}
      <p className={trip.serverOk ? 'status ok' : 'status error'}>
        <Icon name={trip.serverOk ? 'shield' : 'wait'} size={18} />
        {trip.serverOk ? s.protectedOk : s.notProtected}
      </p>
      <p className="trip-facts">
        <span><Icon name={trip.mode === 'car' ? 'car' : 'pin'} size={18} /> {trip.mode === 'car' ? `${trip.plate} ${trip.colour || ''}` : trip.place}</span>
        <span><Icon name="user" size={18} /> {trip.contacts?.map((c) => c.name).join(', ')}</span>
      </p>

      {askPin ? (
        <form className="form" onSubmit={confirmPin}>
          <label htmlFor="endpin">
            {s.enterPinToEnd}
            <input id="endpin" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoFocus />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <button type="button" onClick={() => { setAskPin(false); setError(''); }}>{s.cancel}</button>
            <button type="submit" className="primary">{s.imSafe}</button>
          </div>
        </form>
      ) : (
        <div className="row">
          <button type="button" onClick={onExtend}>{s.addTime}</button>
          <button type="button" className="primary" onClick={() => setAskPin(true)}>{s.imSafe}</button>
        </div>
      )}
    </section>
  );
}
