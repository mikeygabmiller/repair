# Accord Dash main screen: designs v4 (2026-12-17)

Round 2 after the owner passed on all of v3 ("none of these hit the spot"). Owner's brief:
**black background, mph in the middle, every number easy to glance at, modern-retro mix of
needle dials and digital readouts.** Same readings as v3 (`../obd-designs-v3/README.md`).
`python3 make.py` builds `designs.html`; PNGs from the Playwright screenshot step. Shown to
the owner as PNGs, never an artifact. Sample values only. Dial ranges are display scales,
not limits (warning limits still come only from verified sources).

| # | Style | Digital speed | Dials |
|---|---|---|---|
| 1 | VFD twin | Teal 7-segment with faint unlit segments (vacuum-fluorescent look) | Vacuum, throttle: white ticks, orange needles |
| 2 | Chrono trio | Big modern numerals inside a throttle ring | Vacuum, coolant: watch-style, orange needles |
| 3 | Amber LCD | Amber 7-segment in an LCD window, segmented throttle bar | Vacuum, coolant: ivory faces, red needles |
| 4 | Horizon sweep | Big modern numerals under one wide vacuum arc | One sweep dial; throttle bar |
| 5 | Drum counter | Rolling odometer-style drums | Vacuum, throttle: slim rings, green needles |
| 6 | Nixie | Glowing nixie-tube digits | Vacuum, throttle: brass rings, orange needles |

Owner's pick: (pending)
