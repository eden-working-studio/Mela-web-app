import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import area from '../route/demoArea.js';
import { scoreRoutes, reasonsFor, distanceToPath, isOpenAt } from '../route/score.js';
import { getContacts, getTrip, startTrip } from '../lib/trips.js';
import Icon from '../ui/Icon.jsx';
import Navigator from './Navigator.jsx';

// OpenStreetMap's free map (no key needed). Colours are softened in CSS to match the white app.
// TODO(deploy step): use our own tile server (or a paid provider) before real use: the public OSM
// server is for light use only, and our own server means no outside company sees which area she views.
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const LEAVE_HOUR = { now: null, day: 14, night: 21 };

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const level = (score) => (score >= 70 ? 'high' : score >= 45 ? 'mid' : 'low');

// Route tab: compare walking routes and see which one is safer at the time she leaves, and why.
// Navigate: she picks a route, taps Navigate, and is asked each time whether to also start a
// check-in for the walk. Then turn-by-turn directions run inside Mela.
export default function Route({ s, lang, cryptoKey, decoy, flash, onCheckIn, onKeepAwake }) {
  const [leave, setLeave] = useState('now');
  const [asking, setAsking] = useState(false);
  const [nav, setNav] = useState(null); // { routeId, checkIn }
  const [chosen, setChosen] = useState(null);
  const hour = LEAVE_HOUR[leave] ?? new Date().getHours();
  const routes = useMemo(() => scoreRoutes(area, hour), [hour]);
  const selected = routes.find((r) => r.id === chosen) ?? routes[0];

  // Place names: Amharic script for Amharic and Tigrinya, Latin for English and Afaan Oromoo.
  const name = (p) => p.name[lang] ?? (lang === 'ti' ? p.name.am : p.name.en);
  const from = name(area.from);
  const to = name(area.to);
  const checkMinutes = selected.minutes + 15;

  // While navigating she may not touch the screen for minutes: pause the 60 s idle lock.
  // (The 3-minute PIN check, screen-off, Back, shake and ✕ still lock as usual.)
  useEffect(() => {
    onKeepAwake?.(Boolean(nav));
    return () => onKeepAwake?.(false);
  }, [nav, onKeepAwake]);

  async function tapNavigate() {
    if (decoy) return setAsking(true);
    const active = await getTrip(cryptoKey);
    if (active) return setNav({ routeId: selected.id, checkIn: true }); // a check-in is already running
    setAsking(true);
  }

  async function startWithCheckIn() {
    setAsking(false);
    const draft = { place: to, note: fill(s.via, { name: selected.via }), minutes: checkMinutes };
    if (decoy) return setNav({ routeId: selected.id, checkIn: true });
    const contacts = await getContacts(cryptoKey);
    if (contacts.length === 0) {
      flash(s.needContactFirst);
      return onCheckIn(draft); // Check-in tab, filled in; she adds a contact and starts there
    }
    await startTrip(cryptoKey, { mode: 'place', place: draft.place, person: '', note: draft.note, contacts, minutes: checkMinutes });
    setNav({ routeId: selected.id, checkIn: true });
  }

  if (nav) {
    return (
      <Navigator
        s={s}
        route={routes.find((r) => r.id === nav.routeId)}
        to={to}
        checkIn={nav.checkIn}
        onEnd={() => setNav(null)}
        onCheckInNow={() => { setNav(null); onCheckIn(null); }}
      />
    );
  }

  return (
    <div className="route-layout">
      <div className="route-side">
        <p className="hint">{s.routeIntro}</p>

        <div className="journey" aria-label={`${from} → ${to}`}>
          <span className="journey-dot" aria-hidden="true" />
          <strong>{from}</strong>
          <span className="journey-line" aria-hidden="true" />
          <span className="journey-dot end" aria-hidden="true" />
          <strong>{to}</strong>
        </div>

        <div className="leave">
          <span className="leave-label">{s.leaving}</span>
          <div className="segmented three" role="radiogroup" aria-label={s.leaving}>
            {[['now', s.leaveNow], ['day', s.leaveDay], ['night', s.leaveNight]].map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={leave === k}
                className={leave === k ? 'on' : ''}
                onClick={() => { setLeave(k); setChosen(null); }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="route-map">
        <RouteMap s={s} routes={routes} selected={selected} hour={hour} onSelect={setChosen} from={from} to={to} />
      </div>

      <div className="route-cards">
        <ul className="route-list">
          {routes.map((r) => {
            const on = r.id === selected.id;
            return (
              <li key={r.id}>
                <button type="button" className={on ? 'route-card on' : 'route-card'} aria-pressed={on} onClick={() => setChosen(r.id)}>
                  <span className="route-head">
                    <span className={`ring ${level(r.score)}`} style={{ '--p': r.score }} aria-label={`${s.safety} ${r.score}/100`}>
                      <span>{r.score}</span>
                    </span>
                    <span className="row-text">
                      <strong>{fill(s.via, { name: r.via })}</strong>
                      <span>{fill(s.minWalk, { n: r.minutes })}, {(r.meters / 1000).toFixed(1)} km</span>
                    </span>
                    {r.safest && <span className="badge">{s.safest}</span>}
                  </span>
                  {on && (
                    <ul className="reasons">
                      {reasonsFor(r, hour).map((x) => (
                        <li key={x.key} className={x.good === true ? 'good' : x.good === false ? 'bad' : ''}>
                          <Icon name={x.icon} size={18} />
                          {fill(s[x.key], { n: x.n })}
                        </li>
                      ))}
                    </ul>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="primary wide-btn with-icon"
          onClick={tapNavigate}
        >
          <Icon name="navigate" size={20} /> {s.navigate}
        </button>
        <p className="hint demo-note">{s.demoArea}</p>
      </div>

      {asking && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="nav-ask">
          <div className="sheet glass">
            <span className="arch sheet-arch"><Icon name="shield" size={30} /></span>
            <h2 id="nav-ask">{s.navAskTitle}</h2>
            <p className="hint">{fill(s.navAskText, { n: checkMinutes })}</p>
            <div className="row">
              <button type="button" onClick={() => { setAsking(false); setNav({ routeId: selected.id, checkIn: false }); }}>{s.navOnly}</button>
              <button type="button" className="primary" onClick={startWithCheckIn}>{s.navWithCheckIn}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Small round markers drawn with HTML, so no image files are needed.
// The size must match the CSS so Leaflet centres each marker on its exact spot.
const DOT_SIZE = { light: 12, busy: 12, police: 22, incident: 22, start: 18, end: 22 };
const dot = (cls, html = '') => L.divIcon({ className: `map-dot ${cls}`, html, iconSize: [DOT_SIZE[cls], DOT_SIZE[cls]] });

function RouteMap({ s, routes, selected, hour, onSelect, from, to }) {
  const box = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const [offline, setOffline] = useState(false);

  // Create the map once.
  useEffect(() => {
    const m = L.map(box.current, { scrollWheelZoom: false, zoomSnap: 0.25 });
    // OSM asks apps to say which site is using the map, so send just our address (not the full page).
    L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19, referrerPolicy: 'strict-origin' })
      .on('tileerror', () => setOffline(true))
      .on('tileload', () => setOffline(false))
      .addTo(m);
    m.fitBounds(L.latLngBounds(area.routes.flatMap((r) => r.path.map(([lng, lat]) => [lat, lng]))), { padding: [24, 24] });
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    // The map box can change size (PC layout, rotating the phone).
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(box.current);
    return () => { resize.disconnect(); m.remove(); };
  }, []);

  // Redraw routes and the features along the chosen one.
  useEffect(() => {
    const g = layer.current;
    g.clearLayers();
    const ll = (p) => p.map(([lng, lat]) => [lat, lng]);

    for (const r of routes.filter((x) => x.id !== selected.id)) {
      L.polyline(ll(r.path), { color: '#b6b2ab', weight: 5, opacity: 0.9 })
        .on('click', () => onSelect(r.id))
        .addTo(g);
    }
    L.polyline(ll(selected.path), { color: '#ffffff', weight: 11, opacity: 1, interactive: false }).addTo(g);
    L.polyline(ll(selected.path), { color: '#f29d38', weight: 6, opacity: 1, interactive: false }).addTo(g);

    for (const f of area.features) {
      const d = distanceToPath(f.at, selected.path);
      if (d > (f.kind === 'police' ? 200 : 60)) continue;
      const at = [f.at[1], f.at[0]];
      if (f.kind === 'light') L.marker(at, { icon: dot('light'), title: s.legLight, interactive: false }).addTo(g);
      if (f.kind === 'busy' && isOpenAt(f.open, hour)) L.marker(at, { icon: dot('busy'), title: s.legBusy, interactive: false }).addTo(g);
      if (f.kind === 'police') L.marker(at, { icon: dot('police', 'P'), title: s.legPolice, interactive: false }).addTo(g);
      if (f.kind === 'incident') L.marker(at, { icon: dot('incident', '!'), title: s.legIncident, interactive: false }).addTo(g);
    }

    const ends = selected.path;
    L.marker([ends[0][1], ends[0][0]], { icon: dot('start'), title: from, interactive: false }).addTo(g);
    L.marker([ends.at(-1)[1], ends.at(-1)[0]], { icon: dot('end'), title: to, interactive: false }).addTo(g);
  }, [routes, selected, hour, onSelect, s, from, to]);

  return (
    <div className="map-wrap">
      <div ref={box} className="map" role="img" aria-label={s.routeTitle} />
      <ul className="legend">
        <li><span className="map-dot light" />{s.legLight}</li>
        <li><span className="map-dot busy" />{s.legBusy}</li>
        <li><span className="map-dot police">P</span>{s.legPolice}</li>
        <li><span className="map-dot incident">!</span>{s.legIncident}</li>
      </ul>
      {offline && <p className="hint map-offline">{s.mapOffline}</p>}
    </div>
  );
}
