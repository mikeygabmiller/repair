# Accord Garage (Android app)

The repo's notes as one offline app for the Eonon head unit, tablet or phone (owner, 2026-12-23):
roadside help, look-ups, job checklists, picture guides, symptom finder, what's due, and a search
bar over all of it on every screen.

**Status 2026-12-23: v1.1 built and tested on a computer only; not yet run on the Eonon or a phone.**

- **The .md files are the record.** `build.py` turns them into `www/gen/` (never edit or commit it). After notes
  change, the installed app is out of date until a new APK is built and installed; its home page shows the build date.
- **Layout (1.1, owner asked for a better look and easier navigation):** four tabs by what you came to do: Home, Trouble
  (roadside + symptoms), Look up, Jobs (checklists + what's due). Red, amber and green only ever mean stop, caution and
  good. Specs are regrouped by part of the car (`topic()` in `logic.js`) but keep their source heading and its caveats.
  Icons: Material Design Icons (Apache 2.0) in `www/icons.js`. Fuse colors are the usual blade colors (UNVERIFIED for
  this car, and the page says so).
- Search (`www/logic.js`): handles everyday words (tranny, cigarette lighter) and one-letter typos. Rows where sources
  disagree, or that are TENTATIVE, UNVERIFIED or printed for another version, rank low and carry a warning
  label. `test/run.js` checks that none of those is ever the first answer for the common searches.
- What's due: same rules as `tools/due.py`; the test compares the two.
- "Mark done" and mileage typed in the app stay on that device only. The page lists them under "Tell Claude" so they
  get into `ledger.csv`.
- No permissions, no internet. Videos open in the browser. The build stops if the VIN or an email address
  would end up in the app. The guides inside contain iFixit photos and Honda drawings: private use only.
- **Web copy:** https://accord-garage.netlify.app (Netlify project `accord-garage`, owner asked for a link 2026-12-23).
  **Public** to anyone with the link; search engines are asked not to list it. `python3 build.py --web` writes the
  scrubbed copy to `dist/web/`: no problem history, shop names or quotes, no belt guide (Honda drawings) or toe guide. It
  does show service dates and mileage. Deploy only the contents of `dist/web/`, copied to an empty folder. Never deploy
  the repo or `www/`.
- **Build:** bump `versionCode` and `versionName` in `android/app/build.gradle`, run `android/build-apk.sh`, send
  `dist/accord-garage-<version>.apk` to the owner. Signed with the dash app's key
  (`../dash-app/android/keystore/`). Setup and the Maven mirror note: `../shake-detective/README.md`.
