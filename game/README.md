# Find It First: the car diagnosis game

Phone game that trains diagnosis on a 2003-07 Accord. Owner's ask, 2026-12-23: "fun while
learning and addicted to come back to practical to my car". Version 1 (five reading cases)
got a "meh"; version 2 is hands-on: tap real photos, place meter leads, crank, make the call.

**Live:** https://find-it-first-garage.netlify.app (Netlify project `find-it-first-garage`).
**Public** to anyone with the link; asks search engines not to list it.

- **Version 3 (2026-12-23, owner: "different accords come in with different problems in all
  areas"):** three different Accords wait in the lot, always from three different areas.
  37 faults in 8 areas.
- `src/areas.js`: brakes, misfire, overheating, wheels and steering, idle and power, lights,
  oil leaks. Each has photos, tools, faults, the evidence that proves each one, and hints.
  `node src/areas.test.js` plays every fault by its hints and checks that no fault can be
  proven by another one's evidence. **Add a new problem here.**
- `src/sim.js`: the no-start car, a real circuit of resistances. `node src/sim.test.js`.
- `src/index.src.html`: screens, lot, pay, streaks. `src/missions.js`: real checks on the
  owner's car.
- `src/cases.js`, `src/cases.src.html`: the first five reading cases.
- `build.py` writes `site/`. Edit `src/`, never `site/*.html`.
- **Deploy** a copy of `site/` only. Never deploy the repo: it's private.
- Progress is saved in the phone's browser only.

## Rules
- Photos: iFixit guides 50436, 10884, 10944, 10941, 10885, 145962, 146013, 198659, 219902, 25177,
  CC BY-NC-SA 3.0. Keep the credits on the home page and keep the game free. Markers were
  removed, plates blurred and pictures cropped.
- Verified figures used as limits (all in `specs.md` or `quick-reference.md`): rotor wobble
  0.004 in, pad minimum 0.060 in, idle 620-770 rpm, fuel pressure 48-55 psi, or 47-54 on SULEV cars (Chilton); lug
  nuts 80 lb-ft (OM p.250), drain bolt 33 lb-ft (OM p.215), under-hood fuse 5 = right high
  beam (OM p.268), HB3 high beam (OM p.275). Every other reading is typical, not a spec.
- Headlight wiring is simplified (fuse feeds the bulb, other pin is ground): UNVERIFIED for
  this car. Check Chilton's headlight diagram before using it on a real one.
- Missions are real work: safety steps and sources stay in, and results are the owner's to
  paste into a chat. Log them like any reading (`log.md`), asking for the odometer.
- Practice readings are typical, not Honda specs; prices are made up.
- A real case needs a cause confirmed in the car's notes and must say what was filled in.
  Open problems stay out. No VIN, names, shops, places or dates.
- Run the `source-auditor` agent before deploying changed text.

## Next ideas
Transmission, A/C, power steering and charging have no usable photos yet. The owner's own
photos would open those up.

## Mobile game layer (2026-12-23)

The owner asked for it to be "more addicting and a lot like a real mobile game, super high quality".

- `src/index.src.html` is now only the page shell. `src/style.css`, `src/game.js` (jobs and testing) and
  `src/meta.js` (levels, stars, cards, goals, shop, project car, settings) are put together by `build.py`.
- `build.py` also writes `site/sw.js` (offline play; its cache name changes with every file change) and
  `site/app.webmanifest` (home-screen install). Never edit those two by hand.
- Rewards follow good diagnosis: proof is worth more than speed, and a missed fault comes back about four cars later.
- No real money, ads, countdown pressure or lost progress: missing one day keeps the day count, and nothing is random-paid.
- Save data keeps the key `find-it-first-shop`. Old saves keep their rank. Progress codes are checked field by field.
- Browser tests need the site served first (`cd site; python3 -m http.server 8126`), then
  `node src/meta.test.js http://localhost:8126/ <folder>` and
  `node src/play.test.js http://localhost:8126/ <folder> play|fuzz|shots 390`.
- Netlify's free plan puts its own badge in the bottom right corner. The game leaves room for it (`--badge`), so always
  test the live page after a deploy: a local copy has no badge.
