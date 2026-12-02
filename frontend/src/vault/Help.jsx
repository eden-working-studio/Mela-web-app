import { useEffect, useState } from 'react';
import { getLocation } from '../lib/location.js';
import { getContacts } from '../lib/trips.js';
import { POLICE, GBV_LINE, EWLA_PHONE, SHORT_CODE, HELP_LINE, pretty } from '../lib/numbers.js';
import Logo from '../ui/Logo.jsx';
import { PLACES, metres } from '../help/places.js';
import Icon from '../ui/Icon.jsx';

// Where to go, by what she needs (FR-3.15: the 72-hour window comes first).
const NEEDS = [
  { id: 'health', icon: 'health', title: 'needHurtTitle', lead: 'needHurtLead', text: 'in72Text' },
  { id: 'police', icon: 'police', title: 'needDangerTitle', lead: 'needDangerLead', text: null },
  { id: 'legal', icon: 'scale', title: 'needLawTitle', lead: 'needLawLead', text: null },
];
const KIND = { midwife: 'kindMidwife', healthCentre: 'kindHealthCentre', hospital: 'kindHospital', policeStation: 'kindPolice', legalOffice: 'kindLegal' };
const distance = (m) => (m < 1000 ? `${Math.round(m / 50) * 50} m` : `${(m / 1000).toFixed(1)} km`);

// Help tab: call and speak, then where to get help (health first within 72 hours,
// police, legal help), each with the nearest places.
export default function Help({ s, lang, cryptoKey }) {
  const [contacts, setContacts] = useState([]);
  const [here, setHere] = useState(null);
  const [open, setOpen] = useState(null); // which need shows its places

  useEffect(() => {
    if (cryptoKey) getContacts(cryptoKey).then(setContacts);
  }, [cryptoKey]);

  // Her location is used only on this phone, to sort places by distance. Nothing is sent.
  useEffect(() => {
    if (open && !here) getLocation(4000).then((l) => l && setHere([l.lng, l.lat]));
  }, [open, here]);

  const name = (x) => x[lang] ?? (lang === 'ti' ? x.am : x.en);
  const placesFor = (id) => {
    const list = PLACES[id].map((p) => ({ ...p, away: here && p.at ? metres(here, p.at) : null }));
    // Midwife first (she comes to you), then nearest first.
    return list.sort((a, b) => (a.at === null ? -1 : b.at === null ? 1 : (a.away ?? 0) - (b.away ?? 0)));
  };

  return (
    <>
      {/* 731 first: for when she cannot speak. No one answers; it records and sends. */}
      <a className="silent-line" href={`tel:${SHORT_CODE}`}>
        <span className="silent-num"><Icon name="phone" size={22} /> {SHORT_CODE}</span>
        <span className="row-text">
          <strong>{s.cantSpeakTitle.replace('{code}', SHORT_CODE)}</strong>
          <span>{s.sosCodeLine}</span>
        </span>
      </a>

      <section className="call-card glass">
        <h2>{s.callAndSpeak}</h2>
        <p className="hint call-sub">{s.callAndSpeakSub}</p>
        <div className="call-grid">
          <a className="call-tile mela" href={`tel:${HELP_LINE}`}>
            <span className="call-ico"><Logo size={26} /></span>
            <span className="call-text"><span>{s.melaLine}</span><strong>{pretty(HELP_LINE)}</strong></span>
          </a>
          <a className="call-tile" href={`tel:${GBV_LINE}`}>
            <span className="call-ico"><Icon name="phone" size={20} /></span>
            <span className="call-text"><span>{s.gbvFull}</span><strong>{GBV_LINE} <em>{s.tollFree}</em></strong></span>
          </a>
          <a className="call-tile" href={`tel:${EWLA_PHONE}`}>
            <span className="call-ico"><Icon name="scale" size={20} /></span>
            <span className="call-text"><span>{s.ewlaFull}</span><strong>{pretty(EWLA_PHONE)}</strong></span>
          </a>
          <a className="call-tile" href={`tel:${POLICE}`}>
            <span className="call-ico"><Icon name="police" size={20} /></span>
            <span className="call-text"><span>{s.policeFull}</span><strong>{POLICE}</strong></span>
          </a>
          {contacts.slice(0, 3).map((c) => (
            <a key={c.phone} className="call-tile" href={`tel:${c.phone}`}>
              <span className="call-ico avatar-ico" aria-hidden="true">{c.name.slice(0, 1).toUpperCase()}</span>
              <span className="call-text"><span>{c.name}</span><strong>{pretty(c.phone)}</strong></span>
            </a>
          ))}
        </div>
      </section>

      <h2 className="section-title">{s.whereToGo}</h2>
      <div className="needs">
        {NEEDS.map((n, i) => (
          <section key={n.id} className={`need glass${i === 0 ? ' first' : ''}`}>
            <div className="need-head">
              <span className="arch"><Icon name={n.icon} size={26} /></span>
              <div>
                <h3>{s[n.title]}</h3>
                <p className="need-lead">{s[n.lead].replace('{police}', POLICE)}</p>
              </div>
            </div>
            {n.text && <p className="hint">{s[n.text]}</p>}
            <button
              type="button"
              className="with-icon need-btn"
              aria-expanded={open === n.id}
              onClick={() => setOpen(open === n.id ? null : n.id)}
            >
              <Icon name="pin" size={18} /> {open === n.id ? s.hideNearby : s.showNearby}
            </button>
            {open === n.id && (
              <ul className="places">
                {placesFor(n.id).map((p) => (
                  <li key={p.phone} className="place">
                    <span className="row-text">
                      <strong>{name(p.name)}</strong>
                      <span>{s[KIND[p.kind]]}, {name(p.area)}{p.away !== null ? `, ${distance(p.away)}` : ''}</span>
                      <span className="place-num">{pretty(p.phone)}</span>
                    </span>
                    <a className="call-btn" href={`tel:${p.phone}`} aria-label={`${s.callBtn}: ${name(p.name)}`}>
                      <Icon name="phone" size={18} /> {s.callBtn}
                    </a>
                  </li>
                ))}
                <li className="hint demo-note">{s.demoPlaces}</li>
              </ul>
            )}
          </section>
        ))}
      </div>

    </>
  );
}
