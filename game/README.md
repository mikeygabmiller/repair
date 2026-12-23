# Find It First: the car diagnosis game

Phone game that trains diagnosis on a 2003-07 Accord. Owner's ask, 2026-12-23: "fun while
learning and addicted to come back to practical to my car". Version 1 (five reading cases)
got a "meh"; version 2 is hands-on: tap real photos, place meter leads, crank, make the call.

**Live:** https://find-it-first-garage.netlify.app (Netlify project `find-it-first-garage`).
**Public** to anyone with the link; asks search engines not to list it.

- `src/sim.js`: the starting circuit as resistances, so any lead placement reads true.
  Seven faults behind one complaint. `node src/sim.test.js` checks that each fault has its
  own signature.
- `src/index.src.html`: the game. `src/missions.js`: real checks on the owner's car.
- `src/cases.js`, `src/cases.src.html`: the first five reading cases.
- `build.py` writes `site/`. Edit `src/`, never `site/*.html`.
- **Deploy** a copy of `site/` only. Never deploy the repo: it's private.
- Progress is saved in the phone's browser only.

## Rules
- Photos: iFixit guide 50436 (Johnny Hernandez), CC BY-NC-SA 3.0. Keep the credit on the
  garage page, keep the game free. Marker circles were removed and pictures cropped.
- Missions are real work: safety steps and sources stay in, and results are the owner's to
  paste into a chat. Log them like any reading (`log.md`), asking for the odometer.
- Practice readings are typical, not Honda specs; prices are made up.
- A real case needs a cause confirmed in the car's notes and must say what was filled in.
  Open problems stay out. No VIN, names, shops, places or dates.
- Run the `source-auditor` agent before deploying changed text.

## Next ideas
More hands-on complaints (brake shake with a dial gauge, misfire coil swap, air leak with
soapy water) once there are real photos of the parts, best of all from the owner's car.
