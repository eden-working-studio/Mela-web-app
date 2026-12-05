# Mela

A safety web app for women in Ethiopia that looks like an ordinary calculator.
Behind the calculator she can keep evidence locked with a PIN, send it to free legal aid (EWLA),
raise a silent SOS, ask someone to watch over a trip, find a safer walking route and find help nearby.

Built for the **BRUH-Enat Women's Tech Innovation Hackathon 2026**, Track 01 (GBV reporting).

- **Live app:** https://mela-inoveter.netlify.app/
- **Practice version:** all demo data must be fictional (hackathon rule). Never test with real cases.

---

## Documents

| Read this | If you want to |
|-----------|----------------|
| **README.md** (this file) | Understand the app, run it, find your way around the code |
| [**docs/BACKEND.md**](docs/BACKEND.md) | Build the server: every endpoint the app already calls, data, SMS, who does what |
| [**docs/TESTING.md**](docs/TESTING.md) | Test the front end: automated tests and a manual checklist before a demo or a push |

New to the team? Read this file, run the app, then go through **one** section of
[docs/TESTING.md](docs/TESTING.md) by hand. It is the fastest way to learn what Mela does.

---

## Status

| Part | State |
|------|-------|
| Front end (React web app) | **Done.** Works offline, installable, 4 languages |
| Back end (FastAPI server) | **Skeleton ready, parts being built.** Start with [backend/README.md](backend/README.md); plan in [docs/BACKEND.md](docs/BACKEND.md). Until a part is built, reports stay "Saved on this phone" and Check-in says it can't reach Mela's server |
| 731 silent line | The screen says **731** and the button dials the demo SIM in `SHORT_CODE_DIAL` (`frontend/src/lib/numbers.js`). Her phone's dialer shows that SIM. A real Ethio telecom short code is still later. Set `SHORT_CODE_LIVE` to `false` to show "Coming soon" and not dial. |
| Partner dashboards (EWLA, police) | To build, with the back end |
| Translations | Amharic, Afaan Oromoo and Tigrinya need a check by a native speaker |

---

## What Mela does

**Hidden in a calculator**
- It is a real, working calculator. The installed app is called "Calculator" and has a calculator icon.
- To open Mela: hold **+** for 1 second (or tap **+** three times quickly), type the PIN, press **=**.
- First time: hold **+**, then press **=** with nothing typed to set up (a typed number does nothing). Forgot the PIN: hold **+**, type the 16-digit recovery code, press **=**.
  (Only the right code opens the new-PIN page, so the calculator never shows that Mela exists.)

**Locked and private**
- Everything is encrypted on the phone with her PIN (AES-GCM, Web Crypto). Nothing is readable without it.
- At setup she chooses a **PIN**, an **emergency PIN** (opens an empty page and silently sends an alert)
  and gets a **16-digit recovery code** (sets a new PIN without losing files).
- Mela closes in one second: the ✕ button, the Back button, shaking the phone, or turning the screen off.
- It also locks after 1 minute untouched, and asks for the PIN again every 3 minutes (30 seconds to answer).
- Every 5 wrong PINs → a wait that grows: 5, 5, 15, 30, then 60 minutes. The right PIN resets it. The emergency PIN always works.

**Main features** (tabs: Home, Report, Navigate, Check-in, Help)

| Tab / button | What she can do |
|--------------|-----------------|
| **Home** | Save evidence (photo, video, voice, note, or from the gallery). Each file gets the time, place and a SHA-256 seal. **SOS**: hold 3 s → back to the calculator, sends a silent alert with her location to police and EWLA, records 3 minutes of sound and sends a report (the recording stays on the phone until file upload is built) |
| **My files** (on Home) | See, open and delete saved evidence (PIN needed) |
| **Report** | Send a description and the details of chosen files to **EWLA** (free legal aid); the files themselves go once file upload is built. Optional: how and when EWLA may contact her safely. *My reports* shows each one: "Saved on this phone" or "Sent" |
| **Check-in** | Tell Mela where she is going (a taxi/ride, or a place/person) and for how long. If she doesn't check in on time, her contacts and the police get an SMS with her last place |
| **Navigate** | Compare walking routes and see which is safer at that time, and why. Turn-by-turn directions (demo area; safety data is invented) |
| **Help** | **731** (call without speaking, coming soon), GBV line 7711, EWLA, police 991, her contacts. "Where to get help": real nearby hospitals, health centres and police stations with distance and phone, and what to do in the first 72 hours |
| **Ask (guide)** | Offline multilingual guide; no model download, network request, or enable step. It matches questions against built-in Mela topics and provides curated answers in English, Amharic, Afaan Oromoo, and Tigrinya. It is not generative AI and only covers documented Mela help. The three non-English answer drafts need fluent-speaker review before release. |
| **Settings** | Language (English, አማርኛ, Afaan Oromoo, ትግርኛ), location on/off, new recovery code |

---

## Run it

You need **Node.js 22** (Vite 8 needs 20.19 or newer).

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### On a phone (same Wi-Fi)

```bash
cd frontend
npm run dev:phone
```

Open the **Network** address it prints, starting with **https://** (for example `https://192.168.x.x:5173`).
The phone warns "connection is not private" because it is our own test certificate: tap **Advanced → Proceed**.
HTTPS is required on phones for PIN encryption, camera and microphone.

### Developer helpers (only in `npm run dev`)

Open the browser console (F12 → Console):

| Command | Does |
|---------|------|
| `mela.help()` | How to open the hidden part |
| `mela.status()` | Is a PIN set? How many saved files? |
| `mela.relock()` | Ask for the PIN now (instead of waiting 3 minutes) |
| `mela.reset()` | Delete the PIN and everything saved, start fresh |
| `window.__melaSosMs = 10000` | Make the SOS recording 10 seconds instead of 3 minutes |

In development the 5-wrong-PINs lockout is off, so you can test freely.

### Other commands

| Command (in `frontend/`) | Does |
|--------------------------|------|
| `npm test` | Automated tests (see [docs/TESTING.md](docs/TESTING.md)) |
| `npm run build` | Production build into `frontend/dist` |
| `npm run preview` | Serve that build locally |

---

## Code map

```
frontend/
  src/
    App.jsx            Which screen shows: calculator, setup, forgot PIN, Mela, empty (emergency PIN) page
    main.jsx           Start-up; loads developer helpers in dev only
    styles.css         All styles (design notes at the top)
    calculator/        The working calculator and the secret way in (hold + / tap + 3 times)
    vault/             Every private screen:
                         Setup, Recover (forgot PIN), Vault (frame, tabs, settings),
                         Records (Home + My files), Capture, Report, SafeTrip (Check-in),
                         Route + Navigator (Navigate), Help, Relock (PIN every 3 minutes)
    ui/                Shared pieces: icons, PIN box with dots, PIN sheet, SOS button,
                         recovery code, guide panel
    lib/               No screens, only logic:
                         crypto.js, pin.js   encryption, PINs, recovery code
                         db.js, secure.js    local database (IndexedDB), encrypted lists
                         evidence.js         save files with time, place and seal
                         reports.js, trips.js, sos.js   talk to the server
                         outbox.js, api.js   offline queue and requests
                         privacy.js, motion.js   lock on hide, shake to exit
                         location.js, numbers.js (all phone numbers in one place)
    route/             Walking routes, safety score, turn-by-turn (with tests)
    help/              Nearby places (OpenStreetMap) and the offline sample list
    guide/             The "Ask" guide's answers (teammate owns this)
    i18n/strings.js    Every text, in 4 languages
  public/              Icons; the app manifest and offline service worker are generated at build
  vite.config.js       Dev server, /api forwarding to the back end, offline (PWA) setup
backend/               FastAPI server: skeleton ready (see backend/README.md)
docs/                  BACKEND.md, TESTING.md
netlify.toml           How Netlify builds and serves the live app
```

---

## Front end ↔ back end

- The app calls the server at **`/api/...`** (same address as the app). In development, Vite forwards
  `/api` to **http://localhost:8000** (`frontend/vite.config.js`). On Netlify, add the proxy in
  `netlify.toml` once the server is online (see [docs/BACKEND.md §6.1](docs/BACKEND.md#61-connect-the-live-site-netlify)).
- Nothing is lost when the server doesn't answer 2xx; the phone keeps it and tries again. So the server
  must accept the same request twice.
  - Alerts, trip changes and cancels go through the **offline queue** (`frontend/src/lib/outbox.js`):
    retried every 30 seconds and when the internet returns, alerts first; one failing message never
    blocks the others.
  - Reports and a new Check-in are stored **encrypted**, so they can only be sent while Mela is open:
    on unlock, when the internet returns, and from their tab.
- The app already calls: `POST /api/alerts`, `/api/alerts/cancel`, `/api/reports`,
  `/api/reports/{id}/contact`, `/api/trips`, `/api/trips/{id}/extend|location|cancel`.
  Exact bodies and answers: [docs/BACKEND.md §3](docs/BACKEND.md#3-endpoints-the-front-end-already-calls).

---

## Deploy

The live app is on **Netlify**, built from the `main` branch. Every push to `main` deploys by itself.
`netlify.toml` tells Netlify to build in `frontend/` with Node 22 and publish `frontend/dist`.
If a deploy fails, open the deploy log in Netlify; nothing needs to be set in the Netlify dashboard.

---

## Rules for everyone on the team

**Her safety comes first. These are not optional.**

1. **Nothing may reveal Mela** on the calculator screen: no errors, no sounds, no notifications, no page title
   other than "Calculator".
2. **Never log or store her data in plain text**: no PINs, keys, file contents, descriptions or phone numbers
   in `console.log`, server logs or analytics.
3. **Send as little as possible.** Her exact location leaves the phone only for a report, SOS or Check-in.
   Never ask for her name.
4. **Every text goes in `i18n/strings.js` in all 4 languages.** No text written straight into a component.
5. **Plain words.** Short sentences a stressed person can read in a second.
6. **Fictional data only** in demos, tests and screenshots.

**How we work**

- One branch per person, small pull requests into `main`.
- Before pushing: `npm test` and `npm run build` must pass, and check your screen on a phone-sized window.
- Commit messages: `feat(area): …`, `fix(area): …`, `docs: …`.
- Never commit `.env` or real phone numbers, passwords or keys.
- A senior review helper is in `.claude/agents/senior-dev-reviewer.md` for those using Claude Code.
