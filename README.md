# Mela

A safety web app for women in Ethiopia that looks like an ordinary calculator.
Built for the BRUH-Enat Women's Tech Innovation Hackathon 2026 (Track 01).

**Practice version.** All demo data must be fictional (hackathon rule).

## Run the front end

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 on the laptop.

### On a phone (same Wi-Fi)

```bash
cd frontend
npm run dev:phone
```

Open the **Network** address it prints, starting with **https://** (for example https://192.168.x.x:5173).
The phone warns "connection is not private" because it is our own test certificate:
tap **Advanced → Proceed**. HTTPS is required on phones for PIN encryption, camera and microphone.

## How to open the hidden part

1. Hold the **+** key for 2 seconds (the display clears).
2. First time: press **=** to set up your PIN.
3. Later: type your PIN, then press **=**.

## Tests

```bash
cd frontend
npm test
```

## Structure

| Folder | What is inside |
| --- | --- |
| `frontend/src/calculator` | The working calculator and the hidden long-press entry |
| `frontend/src/vault` | PIN setup, the private area, photo/voice/video/note capture |
| `frontend/src/lib` | Encryption, local database, offline send queue, location |
| `frontend/src/i18n` | Text in English, Amharic, Afaan Oromoo and Tigrinya |
| `frontend/public` | Offline service worker, app manifest, calculator icon |
| `backend` | FastAPI server (next step) |
