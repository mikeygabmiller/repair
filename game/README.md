# Find It First: the car diagnosis game

Phone-friendly game that trains cheap-first diagnosis: pick tests (each costs time and
money), name the cause, then see how a good tech would do it. Owner's pick, 2026-12-23.

**Live:** https://find-it-first-garage.netlify.app (Netlify project `find-it-first-garage`).
The page is **public** to anyone with the link and asks search engines not to list it.

- `cases.js`: the cases. `index.src.html`: the page. `build.py` joins them with `fonts/`
  into `index.html`, the only file that gets hosted. Edit the first two, never `index.html`.
- **Deploy:** copy `index.html` alone into an empty folder and deploy that folder. Never
  deploy the repo: it's private.
- Scores live in the phone's browser only (first try and best, per case).

## Rules for a case
- `kind: "real"` needs a cause confirmed in the car's notes, and `car` must say which results
  were filled in. Open problems (P0685, camera, whine) stay out until the fix is proven.
- Real specs must match `specs.md`; practice readings, times and prices are game numbers.
- No VIN, names, shops, places or dates. Run the `source-auditor` agent before deploying.
- `proof` = test sets that prove the cause; `par` = the good tech's order; `warn` = safety
  line shown with that test; `noPenalty` = extra safety checks that don't cost points.

## Ideas not built yet
Garage missions on the real car, missed cases coming back with new details, rank by skill,
job prep mode, sound cases (needs real recordings).
