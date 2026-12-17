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

## Screen designer (owner's request, 2026-12-17)

`designer.html` is a standalone page (fonts built in, works offline) for building the main
screen yourself: 14 starting styles, every gauge movable and resizable, 9 gauge styles
(plain, 7-segment, odometer drums, nixie tubes, needle dial, glow ring, half sweep, bar,
glow tube), colors, glow, bezels, fonts, backgrounds, demo values, undo, saved designs, and
a design file / code to send back. Separate horizontal (1024×600) and vertical (600×1024)
layouts; icon warning lights; six small-gauge styles (v6, `../obd-designs-v6/`). Edit `designer.src.html`, then `python3 build.py`.
The car app does **not** read designer files yet; the plan is to build the chosen design in.

## Android app (native, 2026-12-17)
Owner chose a native app for the 7" Android tablet (ordered 2026-12-17) over Chrome, because
Chrome needs a tap and a device list every start. Same page, inside a small Android shell
(`android/`, Java, no outside libraries):
- **Bluetooth:** native BLE (`Ble.java`). First run: pick the Vgate from a list; after that
  it finds and connects by itself, and reconnects if the link drops. The ELM327 commands and
  PID math stay in the page (`obd` in `app.src.html`), so Chrome and the app share them.
- **Car power:** `DashService.java` watches charging. Power on → screen on, dash in front,
  connect. Power off for 60 s → Bluetooth released so the Vgate can sleep (rides out the
  power drop while cranking). Only works if the tablet's power socket goes off with the key:
  still untested (plan file).
- **Screen:** stays on only while charging. Full screen, landscape, back button ignored.
  Can be set as the tablet's home app (Settings page → Change home app).
- **Voice:** Android text-to-speech (works offline once the voice is downloaded).
- **Drive log export:** Downloads/AccordDash/.
- **Offline:** page and fonts are inside the APK; the page cannot reach the internet.

**Build:** `android/build-apk.sh` → `android/dist/accord-dash-<version>.apk`. Needs JDK 17+
and the Android SDK (platform 35, build-tools 35): set `sdk.dir` in `android/local.properties`.
Bump `versionCode` and `versionName` in `android/app/build.gradle` for every release.

**Signing key:** `android/keystore/` (key + passwords) is committed so any chat can build an
update. Every build must use this key: a build signed with another key won't install over the
old one, and uninstalling erases the app's saved settings, codes and drive log. Private repo
only; remove before the repo is ever shared (CLAUDE.md list).

**Tested 2026-12-17 (no tablet yet):** APK builds and signature verifies; the page run headless
with a fake ELM327 went through the full start-up (ATZ … 0100) into live polling, decoded speed,
coolant, voltage and the check-engine bit correctly, and stopped polling on "car off"; the Chrome
version still loads clean. **Not yet run on a real Android device or the car.**
