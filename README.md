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

Open the address it prints (for example http://localhost:5173).
To try it on a phone, connect the phone to the same Wi-Fi and open the "Network" address.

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
