# Find It First: the car diagnosis game

Phone game that trains diagnosis on a 2003-07 Accord. Owner's ask, 2026-12-23: "fun while
learning and addicted to come back to practical to my car". Version 1 (five reading cases)
got a "meh"; version 2 is hands-on: tap real photos, place meter leads, crank, make the call.

**Live:** https://find-it-first-garage.netlify.app (Netlify project `find-it-first-garage`).
**Public** to anyone with the link; asks search engines not to list it.

- **Version 3 (2026-12-23, owner: "different accords come in with different problems in all
  areas"):** three different Accords wait in the lot, always from three different areas.
  59 faults in 12 areas.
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

- `src/guide.js`: "Where to start" for every area (how it works, the order to test, what each
  tool answers, which spots a tool fits) and the difficulty label.
- `src/report.js`: the play log, the report, the help sheet, and the walk-through for the
  no-start car. `node src/walk.test.js <url> <folder>` follows only the glowing taps on all
  faults, then checks the report.

- `src/repairs.js` and `src/repairs2.js`: 40 repairs, 241 steps, covering all 59 faults, each with one right move and two wrong ones and what
  they cost. Steps come from `procedures/` (each repair names its source on screen). `src/bench.js`
  is the screen, pay (once a day per repair) and list. `node src/repair.test.js [url folder]`
  checks the content and that answer length gives nothing away, then plays every repair.
  Audit any changed step with `source-auditor`: a skipped step here teaches a skipped step.

- `src/repairs2.js` also holds `TRAY`/`KIT` (tool tray: needed tools, then decoys) and `TORQUE`
  (torque wrench numbers, all in `specs.md`). `shop:true` repairs teach how to order and check the
  job, because the repo has no DIY procedure for them.
- `src/play.js`: tool tray, torque wrench (let go within 0.52 s of the click), boss car (one a
  week, two problems and a repair, two strikes), review (misses return after 1, 3 and 7 days),
  skill check, "What's that noise?" and "What's next on my car" (intervals: OM p.203 severe, same
  as `schedule.csv`; keep them matched). The noises are made by the phone: no freely licensed
  recordings of these faults were found, and BigSoundBank's robots file bars automated downloads.
- `node src/extras.test.js url folder` tests all of `play.js`.

## Reading a play report
The owner pastes a block that starts with `FIND IT FIRST REPORT`. It is typed by the game and
by the owner; nothing is sent on its own. When it arrives:
1. Read "What I said" first. Those are the owner's own words; fix those before anything else.
2. "By area": many hints, wrong repairs or walked-through cars means the guide or the hints
   there are not clear enough. "Not tried" areas may look too hard from the lot.
3. In "Cars", `[STUCK 45s]` is a pause of 20 s or more before a tap: look at what was on screen
   just before it. `(no result)` is a tool used where it tells nothing. `where nothing is` is a
   tap on bare photo: a spot is probably missing or mislabeled. `UNSAFE, fined` is a safety
   lesson to teach again. `do:` is an action button, `view:` a photo tab.
   Codes like `belt+` are evidence keys in `areas.js` (+ bad, - good, 0 third state).
4. Tell the owner in plain words what they keep mixing up and the one idea that fixes it, then
   change the game: clearer guide, better hint, more cars of the weak kind.
5. "Repairs I did" lists each wrong move picked. The same wrong move twice is a wrong idea to
   fix: explain it, and check that the step is worded clearly.
6. "Coming back for review" and the skill map show the weak spots. "My Accord" is mileage and
   service history the owner typed: offer to log it, and ask before changing vehicle files.
7. "Real checks on my Accord" are the owner's readings on the real car: treat them like any
   owner report and follow the repo rules before writing them into the vehicle files.
The log lives in `S.rep` in localStorage, keeps the last 40 cars, and has no name or location.

Changes made from reports:
- **2026-12-24 (first report, 10 cars):** the owner had the proof early and didn't trust it (melted
  plug seen on the first tap, then a fuse bought; tire measured fine, then filled). Cause: each
  reading's meaning (`w` in `areas.js`) was only shown after the car was done. Now it shows with the
  reading until 3 cars are proven in that area, then behind "What does that mean?". A wrong repair on a part
  already tested good quotes that test back (`CLEARS` in `guide.js`). Brake light cars got a fuse
  box. Guides got "How to tell on a real car" (`signs`). Reports before `2026-12-24c` counted
  scrolling as taps on bare photo and on greyed-out buttons, so ignore those counts there.
  P0300-P0304 in the misfire guide are UNVERIFIED for this car (general code-reader standard; check free in Chilton's code list).

## Rules
- Photos (first set; the hands-on set's sources are in `photos.json`): iFixit guides 50436, 10884, 10944, 10941, 10885, 145962, 146013, 198659, 219902, 25177,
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

## Sources for the 2026-12-23 faults
Fuse 13 (horn and stop, 20 A), fuse 21 (heater motor, 40 A), interior fuse 6 (interior light),
32/30 psi and 25-27 oz of R-134a: owner's manual, in `specs.md` and `quick-reference.md`.
Charging 13.5 V at 2,000 rpm is Chilton for an Acura TSX. Under 50 mA is COMMUNITY. Vent
temperatures, the 5 psi cap, 0.9 ohm bulb and draw readings are practice values (UNVERIFIED).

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
- `src/phone.js` (2026-12-24): the phone's back button goes up one screen (each screen level is one history entry), a saved car
  the game can't open is dropped without losing progress, the browser is asked to keep the save, and screens fade in.
  `node src/phone.test.js <url>` checks it, and that a test's answer stays in view on small phones.
- Netlify's free plan puts its own badge in the bottom right corner. The game leaves room for it (`--badge`), so always
  test the live page after a deploy: a local copy has no badge.

## Hands-on repairs and new look (2026-12-24)

The owner asked for repairs that feel real: "realistic with graphics and photos and using tools", and for the
whole game to feel like a polished mobile game while still teaching real skills.

- **12 jobs are fully hands-on**: battery, wheel, tire rotation, pads, rotor, plugs, oil, air filter, throttle body,
  cabin filter, high beam, tail bulb. Pick a tool, put it on the part in a real photo, then turn, pull, scrub, pour,
  pump or hold. The other 28 repairs are a photo and three choices, because we have no usable photos of every step.
- `src/hands.js`: the moves, in order. Each belongs to a step (`s`) in `repairs.js`/`repairs2.js`, so the lesson, the wrong
  moves and what they cost stay in one place. A wrong tool or spot (`bad`, `x`) shows that step's own wrong choice.
  `at`/`pts` are percent of the photo (x, y, size). **Add a hands-on job here.**
- `src/rig.js`: the touch engine (tools, turning, dirt, pouring, sounds, stars). Keyboard works too: Enter on a target.
- Stars: 1 for finishing, 2 for no wrong move, 3 for no wrong move without "Show me". The first run shows you how.
- Pictures: `photos.py` makes `site/img/hands/` from the iFixit links in `photos.json` (crops, takes out iFixit's marks, evens the
  light). The tools are our own computer renderings (`tools3d/render.py` in Blender, then `tools3d/towebp.py`), not photos,
  and the credits say so. The testing tools on the find-the-fault screens are the same kind (`TOOLPIC` in `game.js`). The blue glove is cut from a real photo (iFixit guide 10941, step 8).
- `node src/hands.test.js http://localhost:8123/ 1/3` (then 2/3, 3/3) plays every move of every hands-on job with a real
  pointer: shown how, on your own, and with every wrong tool and spot. `repair.test.js` plays the other 28. One job at a time works too (`1/1 pads`), and is quicker side by side.
- The green tag above the oil pan in iFixit's oil photos carries that car's VIN: `photos.py` blurs it (`"vin"`). Look for
  tags, plates and stickers in every new photo.
- Audited 2026-12-24 with `source-auditor`. Fixed because of it: the car comes down before the final lug torque, the rotor job
  raises the car first, both battery clamps get tightened, and the hose bracket's bolt goes back on.
- Bottom tabs: Garage, Repairs, Cards, Shop, My Accord. Practice (torque, noises, skill check) moved to Repairs.
