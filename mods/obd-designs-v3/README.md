# Accord Dash main screen: designs v3 (2026-12-17)

Six styles of the main screen the owner approved (contents below), for the 7" tablet
(1024x600). `make.py` builds `designs.html` and the PNGs (`python3 make.py`, then the
Playwright screenshot step in the chat that made them). Sample values only, not the car.
Shown to the owner as PNGs, never as an artifact (owner's rule).

**Main screen contents (owner approved 2026-12-17):** digital speed (owner added: "like new
cars have"), engine vacuum, throttle, instant MPG + this-drive average, battery voltage,
coolant °F, miles to oil change. Light row: check engine (real, OBD), charging and engine hot
(estimated, marked •), oil due (the app's own countdown). Not on the main screen because the
cluster shows them: RPM, needle speedo, fuel gauge.
Swipe page 2, Engine health: fuel trims, O2 sensors, timing, load, intake air temp, loop status, peaks.
Swipe page 3, Trip: distance/time, fuel used, average MPG, 0–60, G-force.
Fast-polled: throttle and vacuum only (plus speed); the rest every few seconds.

| # | Style | Look |
|---|---|---|
| 1 | Center stage | Graphite, mint glow, thin Exo 2 numbers, side columns, two bars under the speed |
| 2 | Twin dials | Black, vacuum and throttle dials either side of a boxed digital speed, Orbitron |
| 3 | Flight deck | Avionics: warning-panel lights on top, bar tapes for everything, mono font |
| 4 | Day tiles | Light theme, card grid, big bold speed tile |
| 5 | Neon grid | Navy, cyan glow, segmented LED throttle (top) and vacuum (left) bars |
| 6 | Night minimal | Black, speed inside a vacuum ring, everything else small and dim |

Owner's pick: (pending)
