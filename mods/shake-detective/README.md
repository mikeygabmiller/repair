# Shake Detective (Android app)

Hobby app (owner picked it, 2026-12-23): put the phone on the center console, drive, and it says which
**group** of parts a shake most likely comes from. Made for `open-issues.md` item 3 (60 mph
shake) and item 11 (low-speed wobble after the ditch).

**Status 2026-12-23: v1.0 built. Math checked on simulated drives only; not yet run on the owner's
phone or in the car.** Treat its answers as a lead, never a diagnosis.

## How it works
- Reads the motion sensor (up to 200 times a second) and GPS speed. Web pages are capped at 60 a
  second (Chromium's sensor README), too slow for 3-per-turn at 60 mph, so it's a real app.
- Sorts the shake by **wheel turns** instead of time ("order tracking"), so a wheel shake lands in the same
  place at any speed. P205/60R16 (`specs.md`) is about 13 turns a second at 60 mph (calculated).
- Splits the drive by itself into steady, on the gas, coasting and braking, from GPS speed. It compares gas
  with coasting only at matching speeds.
- Parked test: finds the shake at half, one and two times engine speed from the tach reading typed in.

What each pattern points toward (UNVERIFIED: general vibration theory, not a Honda procedure):

| Pattern | Points toward |
|---|---|
| 1 per wheel turn | Tire balance, bent rim, tire bulge, bearing or hub |
| 2 per wheel turn | Tire or rim out of round |
| 3 per wheel turn, stronger on the gas | Inner CV joint |
| 1 per wheel turn, mostly while braking | Rotors |
| Not a whole number per wheel turn | Engine, mounts, transmission |
| Same rate at every speed | The phone mount rattling |

**Known limits:** can't say which wheel. In top gear the engine can turn close to 3 times per wheel turn,
which looks like a CV joint; the tach box on the results page and the parked test are there to
separate them. Hills can make "gas" and "coasting" wrong. The pass/fail cutoffs in `core.js` were tuned on
simulated drives; re-tune them from real recordings.

## Using a recording
Results → **Save recording to Downloads** writes a .csv (motion and speed, no locations). The owner can
attach it to a chat; Claude can run it through `www/core.js` and tune the cutoffs.

## Files
- `www/core.js`: the math and the wording of the answers. `www/app.js`, `www/app.css`, `www/index.html`: the screens.
- `test/run.js`: simulated drives with known faults (`node test/run.js`, about 20 s). Run after any
  change to `core.js`.
- `android/`: small Java shell, no outside libraries, no internet permission. `android/build-apk.sh`
  tests and builds `dist/shake-detective-<version>.apk` (not committed; send it to the owner). Bump
  `versionCode` and `versionName` in `android/app/build.gradle` each release.
- Signed with the dash app's key (`../dash-app/android/keystore/`). Keep using it, or updates won't
  install over the old app.
- Maven Central refused downloads (error 429) in the cloud session; Google's mirror
  `maven-central.storage-download.googleapis.com/maven2/` worked.
