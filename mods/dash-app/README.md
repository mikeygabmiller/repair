# Accord Dash (phone OBD dashboard app)

Web app for the owner's Android phone: live OBD data from the Vgate iCar Pro (BLE) over
Chrome's Web Bluetooth. Plan and owner's answers: `../plan-obd-dashboard-2026-12.md`.

- `app.src.html`: the app. `build.py` splices the design functions from
  `../obd-concepts-v2.html` into it and writes `index.html` (the file to open or host).
- `sw.js`, `manifest.webmanifest`, `icon.svg`: offline install (PWA). Needs HTTPS hosting
  once; after "Add to Home screen" it runs without internet. Bump `VERSION` in `sw.js`
  when the app changes.
- Layouts (swipe): Luxury EV+ (owner's favorite, "more on it"), Hypercar HUD, Hologram.
  Tap = big single reading. Menu: Car health, Diagnostics, Drive log & 0–60,
  Maintenance, Settings.

**Live:** https://accord-dash-v1.netlify.app (Netlify project accord-dash-v1, deployed
2026-12-02 from a folder holding only index.html, sw.js, manifest and icon. Never deploy
the whole repo: it's private.)

## Status (2026-12-02)
- v1 runs in demo mode (tested headless in Chromium, no errors). **Not yet tested on the
  car or the phone.** First car test when the Vgate arrives.
- OBD scaling uses standard SAE J1979 formulas (Wikipedia "OBD-II PIDs"); DTC meanings
  are generic SAE text from memory, shown as "verify" in the app.
- MPG: MAF if the car reports PID 0x10, else a speed-density estimate (2.4 L, 80 % VE
  assumed: UNVERIFIED). Calibrate with fill-ups (Settings).
- Warning limits are blank (off) until filled from a verified source. Check-engine voice
  warning is always on.
- Oil defaults: last change 137,572 mi (`ledger.csv` 2026-08), interval 5,000 mi
  (OM p.203 severe, `schedule.csv`).
- Unknowns to test: the Vgate's BLE service UUID (app scans a list of common ones), K-Line
  update speed, Web Bluetooth on the owner's phone, offline voice.
