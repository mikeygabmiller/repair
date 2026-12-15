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
7. **Line output converter or line driver** if the RCA measures low (details and pick: "Fixes in detail" below).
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

## Fixes in detail (added 2026-12-15, owner asked for fixes, not only tests)

Prices are from each seller's own page on 2026-12-15 and can change. Nothing bought.

### Why a speaker-level feed is the main fix for a weak radio signal
The Eonon's built-in amp sits after the volume control and adds gain, so its speaker outputs
carry far more voltage than its RCA outputs. Arithmetic: the Eonon is rated "RMS power
(manufacturer): 25W" (eonon.com spec table, VERIFIED 2026-12-13). Even at one tenth of that into
4 Ω, the speaker wires carry √(2.5 × 4) ≈ 3.2 V RMS. That is above every max-gain sensitivity
listed for the Hertz (Pre-In 0.2–0.6 V, Speaker-In 0.8–1.5 V; manual pp.54, 57). So even a radio
that sounds quiet on its own speakers has enough voltage on its speaker wires to drive the Hertz
to full power (Claude's reading; the meter confirms it, test 7 on the speaker stubs).
How much louder: it depends on today's RCA number. Example: if the RCA reads 0.2 V and the amp
needs 0.6 V, the amp makes (0.2/0.6)² ≈ 11% of its power now, so full power is about 9.5 dB
louder, roughly "twice as loud" to the ear (arithmetic). If the RCA already reads 0.57 V or more,
this fix adds little: look at the amp side instead.

### Fix A (my pick): Kicker KISLOC2 line output converter, fronts → Hertz RCA in
- **Ordered 2026-12-15** ($21.57 with tax). Install guide: `kisloc2-install.html`.
- **Part:** Kicker KISLOC2 (46KISLOC2), 2-channel speaker-to-RCA converter. **$19.99**, in stock
  (sonicelectronix.com item 173259, read 2026-12-15). Seller's specs: takes "as much as 55 watts of
  input", "deliver up to 8 volts of output", DC-offset turn-on with "100 milli-amp" remote output.
  No level knob listed. COMMUNITY/UNVERIFIED for this exact car; it's a generic part.
- **Why it suits this car:** no plug to hunt for, plugs into the Hertz RCA inputs already wired,
  fully reversible, and uses the radio-end stubs already sitting taped behind the dash.
- **Wiring (crimped nylon butt splices, no solder or heat, per `wiring-kit-2026-11.md`):**
  1. Battery negative off (repo rule).
  2. Find the taped **radio-end stubs** of the front pairs cut 2026-11-21: **white pair = left
     front, gray pair = right front**, striped wire = − (session 1/2 notes). The gray pair had no
     visible stripe: with the radio on and the 400 Hz beep playing, confirm each pair on the meter
     (AC V) and label it before splicing. Cross-check: HAC1X7A manual pins F15 FL+, F13 FL−, F11 FR+,
     F9 FR− (Muse transcription, UNVERIFIED by Claude).
  3. Splice the KISLOC2 input leads to those stubs: left +/− to white, right +/− to gray.
     **Never connect a speaker − to ground.** Head-unit amps usually drive both wires
     (bridged), so grounding a − can damage the radio's amp (UNVERIFIED for this unit; generic).
  4. KISLOC2 RCA out → the existing front RCA cable to the Hertz front input. Unplug the Eonon's
     Front Audio Out RCA from that cable and tape it.
  5. Hertz: set **REAR IN OFF** and **(IN L) MONO ON**, so the sub copies the boosted front signal;
     sub PASS MODE LO, LO PASS about 50–80 Hz; fronts PASS MODE HI (80 Hz). Pre-In only, nothing on
     Speaker-In ("USE PRE-IN OR HI-IN: NOT BOTH", manual p.34).
  6. Hertz REM stays on the existing remote wire; the KISLOC2 turn-on wire isn't needed.
  7. Gains to MIN, radio to its highest clean volume, raise each LEVEL knob until it just starts to
     distort, then back off a little.
- **Downsides:** the sub loses the Eonon's own sub output and sub crossover; the Hertz LO PASS and
  BOOST do that job instead. Any hiss from the Eonon's built-in amp is passed on. Possible ground-loop
  whine (fix: ground the converter where the amp grounds, if it has a ground wire). At the very top
  of the volume range the radio's own amp may clip first: stay a step or two below max.
  Eonon DSP EQ, fader and balance still work (they act on the speaker outputs too).

### Fix B: AudioControl LC1i (same job, more control)
- **$74.99** on audiocontrol.com (maker); **$69.00** "In Stock" on sonicelectronix.com (2026-12-15).
- Maker's specs: speaker-level inputs "up to 40V", line-level input "7kΩ", output "9.5Vrms/13V peak",
  "+/- 12 dB" output gain, turn-on by "Remote In / GTO™ Signal Sense / Audio Sense", and a ground
  isolation switch to "Eliminate noise". Sonic calls it "also a line driver".
- Same wiring as Fix A, plus it needs +12 V and ground (follow its manual).
- **Worth the extra $50 if:** Fix A hums (the ground switch), or you want a gain knob. Its line input
  could also boost the weak RCA directly, but how much it boosts a low RCA is not published.

### Fix C: the Hertz's own Speaker-In (cheapest in parts, hardest to source)
- The HCP 4 has built-in speaker-level inputs with auto turn-on: "The amplifier turns on automatically,
  without remote signal, also if using high level inputs (Speaker IN)" with "AUTO TURN ON" set ON
  (manual p.06). Sensitivity "0.8 ÷ 20 VRMS (47Ω)" (p.57) or "(1.5 - 12V)" (p.54).
- **Problem:** the amp came without the Speaker-In plug, and Hertz's part number for it was not found.
  An unbranded 4-pin plug was listed on eBay at $9.10 (Muse, 2026-12-13, not rechecked). Pin count on
  this amp: photo the input end and match before buying.
- Downside: can't keep any RCA in at the same time (p.34).

### Fix D: line driver on the RCA (keeps every Eonon RCA output)
- AudioControl Matrix Plus: 6 channels, fixed "Input Gain: 24 dB", "9.5 volts RMS" max out; **$249.00,
  "Out of stock"** on sonicelectronix.com (2026-12-15). Keeps the Eonon's separate sub output.
- Only makes sense if the meter shows a low but clean RCA and you keep this radio. Too expensive for
  the gain over Fix A.

### Fix E: Eonon software and MCU update
- Eonon support recommends it (email 2026-12-14). **No evidence it fixes volume:** HAC1X7A firmware
  change logs mentioning volume, RCA or DSP: NOT FOUND (Muse 2026-12-13; nothing new found today).
  Free, so do it, but don't count on it. Photo every settings screen first.

### Fix F: return or exchange the radio
- If the meter shows a weak RCA on every source after the update, ask Eonon for an exchange with the
  numbers. Return window: plan on **2027-01-24**. Eonon's own blog lists the X7S at 4.0 V preamp
  (Muse round 3), but its fit on this Accord was NOT FOUND, so don't pick a swap model yet.

### If the free tests point somewhere else
- **Hertz switches wrong (test 4):** set them as in test 4. $0.
- **RCA cable or connector weak (test 5):** replace the front RCA cable. Price not checked.
- **Speaker out of phase (test 8):** swap + and − on that speaker at the amp. $0.
- **Power or ground low (test 6):** clean and re-crimp the ground at bare metal, check the fuse holder.
- **RCA reads 0.57 V+, power passes, amp output still low:** amp fault. Contact the seller or Hertz
  for warranty (terms not checked).

### My pick for this car, and why
1. Run the free tests 1, 2 and 7 first (about 20 minutes). They decide whether the radio is the
   problem, and they're the proof Eonon will want.
2. If the RCA is weak: **Fix A, the Kicker KISLOC2 ($19.99)**, spliced onto the front stubs already
   behind the dash. It's the cheapest real fix, it uses parts of the install you already have, and it
   can be undone. Do the Eonon update the same day.
3. Upgrade to the LC1i only if the KISLOC2 hums or you want a gain knob.
4. Keep the return option open until 2027-01-24: a converter is a workaround for a weak radio
   output, and if Eonon offers an exchange to a unit with a stronger preamp that fits, that's the
   cleaner fix.

### What I couldn't verify (fixes)
- KISLOC2 wiring details (ground wire or not, lead colours): read its manual when it arrives.
- How much the LC1i's line input boosts a weak RCA: not published.
- The Hertz Speaker-In plug's pin count and part number.
- Whether the Eonon's speaker outputs are bridged: treat them as bridged (never ground a −).
- How much louder in dB: needs the RCA meter reading.

Fix sources: sonicelectronix.com item pages for the Kicker KISLOC2 (item 173259), AudioControl LC1i
(item 178425) and Matrix Plus (item 202281); audiocontrol.com/car-audio/factory-system-upgrade/lc1i;
the HCP 4 manual linked above.
