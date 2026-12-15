# Quiet stereo: every cause, free test first (deep research, 2026-12-15)

The owner asked for deep research on why the system is clean (no distortion at all) but quiet
with every gain at max. This file lists every plausible cause, the free or cheap test for each in
the order to run them, and a ranked fix list. The step-by-step meter guide stays in
`quiet-audio-test-day.html`; this file is the "why" and the order.

## The short answer

**Most likely: the signal leaving the Eonon is weak, before the Hertz ever sees it.** Three facts
point there (Claude's reading, not a measured diagnosis):

1. Bluetooth was already too quiet at max on the Eonon's own built-in amp, before the Hertz went in
   (`vehicles/2005-accord-ex-i4-at/log.md`, 2026-11-05; owner's email to Eonon, 2026-12-12).
2. Turning a working amp's gain from MIN to MAX should change the output a lot. The Hertz input
   range runs from 0.2 V to 5 V (VERIFIED: HCP 4 manual p.57, "Pre-In sensitivity: 0.2 ÷ 5 VRMS"),
   a 25× voltage span, about 28 dB (arithmetic). The front LEVELS knob "makes little audible
   difference, even at max" (session 2 notes). A knob with little effect and no distortion at
   max means the amp is getting very little to amplify, or the sound you hear is not coming
   through the amp at all (see test 2).
3. A healthy chain clips at max: the Eonon is rated "1.0V" pre-out (VERIFIED: Eonon listing,
   phase 1 report), well above the Hertz's 0.2–0.6 V max-gain sensitivity. Max gain + max volume
   + a full 1 V signal should distort. "No distortion at all" says the 1 V is not arriving.

Already ruled out by the owner: amp gains at max (2026-12-10), both Eonon gain settings at max
(2026-12-14), crossover 5.1 → 4.2 and 3D changed (2026-12-14, no change).

**The two tests that decide it: the source and fader split (free, 5 minutes, no tools) and the
meter on the front RCA (Part B of the test-day page).** Everything else follows from those numbers.

## Tests in order (free first)

### 1. Source split: FM vs USB vs Bluetooth (free, 5 min)
Same volume step, same song type. Play FM radio, then a USB MP3 (or `test-tones/`), then Bluetooth.
- All three equally quiet → the Eonon's own audio path (settings, firmware or hardware).
- FM and USB loud, Bluetooth quiet → the phone or Bluetooth volume path (test 3).
- Why it works: FM never touches the phone, so it isolates the radio.

### 2. Fader split: fronts only vs rears only (free, 2 min)
Fronts are on the Hertz; rears (green/purple) are still on the Eonon's built-in amp
(install session 1 notes). Fader all the way to front, then all the way to rear.
- Front-only nearly silent → the amp path is barely playing and what you hear is mostly the rears.
  That would also explain why the Hertz knob "does little". Go straight to tests 4, 5 and 6.
- Front-only clearly louder than rear-only → the amp works; the weak link is the signal level (test 7).
- The sub stays on in both; ignore it for this test.

### 3. Phone side (free, only if Bluetooth is the quiet one)
- Phone media volume at max, not only the radio's volume.
- Android: Developer options → **Disable absolute volume**, toggle, reconnect Bluetooth, retest.
  With absolute volume on, phone and radio share one volume, and some radios cap it low
  (COMMUNITY: common fix on Android head-unit forums; UNVERIFIED for this unit).
- Spotify: Settings → Playback → volume normalization off, or volume level "Loud".
- Check free: the setting either changes the loudness or it doesn't.

### 4. Hertz switches (free, 5 min, photo first)
From the HCP 4 manual (VERIFIED: HCP 4 manual, link under Sources, p.54 unless noted):
- **PASS MODE** (LO / FULL / HI) for each pair. Fronts on **LO** would cut the doors to bass only:
  quiet and muffled with no distortion. Fronts should be HI (about 80 Hz, as on the sub install
  page) or FULL. Sub pair should be LO.
- **REAR IN** ON/OFF. The sub install page has it ON with the Eonon Subwoofer Out on REAR IN L;
  the owner's Dec 13 brief says OFF. OFF means the sub pair copies the front input and the
  Eonon's sub output is ignored. Look at the switch and write down which.
- **(IN L) MONO** ON for the sub (sub page).
- **BOOST 50Hz** 0 dB to start.
- Pre-In only: "USE PRE-IN OR HI-IN: NOT BOTH" (p.34). Nothing should be plugged into the
  speaker-level input.
- **LED**: red means "outputs go on overload", "thermal protection", speaker wires shorted
  to the chassis, or "the amplifier is malfunctioning" (p.11). Note the colour with music playing.

### 5. RCA swap at the amp (free, 5 min)
Unplug the front RCA pair and plug the Eonon's **Subwoofer Out** RCA into the front input (or move
the front RCA to the rear/sub input). Music playing, volume low first.
- The fronts get much louder on the sub signal → the Eonon's front RCA output or that cable is weak.
- No change → the RCA side is fine; look at the amp, its settings or the speakers.
- A spare RCA cable (borrow one, or about $10) checks the cable itself.
- COMMUNITY (caraudio.com thread "Low amp output even with gain at maximum", linked below): one owner
  with the same symptom found that switching the radio's output from SUB to REAR "hit harder";
  the thread never confirmed a final cause.

### 6. Amp power (free with the DM500)
Engine running, bass playing. DC volts at the amp's +12 and GND vs across the battery, and at REM.
The test-day page Part C has the steps and the pass marks (amp within 0.5 V of the battery; REM
about 12 V). Low REM can leave an amp in a half-awake state; a bad ground starves it.

### 7. The meter on the front RCA (free with the DM500, Part B of the test-day page)
400 Hz beep from USB (`test-tones/400hz-test-tone.mp3`), volume max, EQ flat, DM500 on AC V, probes
on the RCA tip and shell. The DM500 is rated for AC from 40–400 Hz (VERIFIED: DM500 manual p.10),
which is why the beep is 400 Hz. The test-day page's colour marks (allowing for the beep file
peaking slightly under full scale):
- **0.57 V or more**: enough signal. The fault is after the RCA (tests 4–6, then the amp itself).
- **0.19–0.57 V**: weak. The radio is the bottleneck.
- **Under 0.19 V**: very weak. Radio fault or a wrong setting; take this number to Eonon.

### 8. Speaker polarity (free, 5 min)
The gray RF pair had no stripe, so polarity was set by ear; the sub's too (session 1 and sub page).
One front speaker wired backwards cancels bass between the doors: clean but thin and weak.
Test: at the amp, swap + and − on **one** front speaker only. Bass gets fuller → leave it swapped.
Do the same for the sub at its box (sub page already describes this).

### 9. Eonon per-speaker levels (free, 2 min)
Still untested (repo notes 2026-12-14). Set every channel level to 0 dB, or to the top if there is
no 0 mark; balance and fader centred after test 2.

### 10. Eonon software and MCU update (free, after the tests above)
Eonon's advice (support email, 2026-12-14). Photo every settings screen first; whether an MCU update
resets DSP or car settings is UNVERIFIED. The watch for Eonon's update files is running. Measure again
after updating: one change at a time.

## What the parts can really do (so the target is honest)

- Hertz HCP 4: 4 channels, minimum 2 Ω per channel in 4-channel mode, 4 Ω bridged (VERIFIED:
  manual p.58). About 50 W × 4 rated (phase 1 report).
- Sub: Pioneer TS-A3000LB, "2Ω", "400 Watts" RMS, "88 dB", sealed (VERIFIED: Pioneer Australia
  product page). On one HCP 4 channel at 2 Ω it gets far less than 400 W, and 88 dB is a low
  sensitivity, so it will be moderate, not loud. **Don't bridge it** (2 Ω single coil; the sub
  page already says so).
- The front speakers are the damaged Kenwoods until the JBL Club 64FSL pair arrives this week
  ("Replacing the damaged Kenwoods" section). A damaged speaker can sound quiet; retest after
  the swap.
- Even so, a working setup at max volume and max gain should be loud and should distort.
  Clean-and-quiet is a fault, not the limit of the gear.

## Ranked fix list (do the free ones first)

1. **Phone settings** if only Bluetooth is quiet (test 3). Cost: $0.
2. **Hertz switch fix** if a PASS MODE or REAR IN is wrong (test 4). Cost: $0.
3. **Polarity fix** if bass jumps on the swap (test 8). Cost: $0.
4. **Power or ground repair** if Part C fails (test 6). Cost: a crimp terminal or a cleaned ground,
   under $10, crimped (wiring rule in `wiring-kit-2026-11.md`).
5. **RCA cable** if the swap or a spare cable fixes it (test 5). Cost: about $10.
6. **Eonon update, then return or exchange** if the RCA meter reads weak on every source after the
   update. Email Eonon the numbers. Return window: plan on **2027-01-24** (repo notes 2026-12-14).
   This is the most likely end result given test facts 1–3 of the short answer.
7. **Line output booster (line driver)** only if the owner keeps a radio whose RCA measures low.
   It raises the signal before the amp. Buy nothing until the meter number is in: it can't fix
   a phone setting, a switch, a reversed speaker or an amp fault. Price not checked (UNVERIFIED).
8. **Amp warranty** if the RCA reads 0.57 V or more, power passes, switches are right, and the
   amp's speaker outputs are still low (Part B's speaker-terminal reading).

## Sources

- Hertz HCP 4 manual (Tier 2, maker's manual hosted by a retailer):
  https://www.sonicelectronix.com/landing/manuals/hcp4.pdf (p.11, 34, 54, 57, 58).
- Eonon support email, 2026-12-14 (order thread, owner's mail; summarized in
  `plan-front-speakers-2026-11.md`).
- Pioneer TS-A3000LB specs: Pioneer Australia product page (pioneer.com.au), read 2026-12-15.
- caraudio.com, "Low amp output even with gain at maximum, running out of options" (COMMUNITY,
  different gear, no confirmed fix):
  https://www.caraudio.com/threads/low-amp-output-even-with-gain-at-maximum-running-out-of-options.554070/
- Elektroda forum, Passat B6 with an unnamed Chinese Android 2DIN (COMMUNITY, other brand): its
  factory menu had a "Power amplifier settings" item, default 100. Not confirmed on the Eonon.
- Eonon blog, "X7 vs X7A": no audio specs; both use the RK3562 processor.
- Repo: `plan-front-speakers-2026-11.md`, `sub-install-hertz-rear.html`, `quiet-audio-test-day.html`,
  `prompts/muse-eonon-quiet-audio.md`, `vehicles/2005-accord-ex-i4-at/log.md`.

## Correction to the phase 1 report (2026-12-13)

That report flagged "10.1-inch vs 7" as a possible mix-up. It isn't one: the unit is the 10.1-inch
HAC1X7A, and the "7" is part of the model name (`plan-head-unit-2026-10.md`; Muse round 4 notes).

## What I couldn't verify

- Whether the Eonon's "1.0V" pre-out rating is RMS or peak. Free check: the Part B meter reading.
- Whether "Disable absolute volume" changes anything on this unit. Free check: toggle it (test 3).
- The actual positions of the Hertz PASS MODE and REAR IN switches today. Free check: look and photo.
- Whether an MCU update resets settings. Free check: photo every screen before updating.
- Line driver prices and models: not researched on purpose; meter first.
- The exact Elektroda and Pioneer page addresses were not kept; both are supporting, not deciding.
