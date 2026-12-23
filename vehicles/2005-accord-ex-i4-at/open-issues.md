# Open issues: 2005 Accord EX

**Only what is broken or unfinished now**, most urgent first. Each item gives its status,
what's known and the next steps, cheapest first. When an item closes, move it to
"Closed recently" with the date, put the job in `log.md`, and put its details in
`issues-history.md`. Back story for every item: `issues-history.md`. Files written
before 2026-10-28 cite "item 0–6" by the old numbering, which is in `issues-history.md`
Part 1.

Decision trees for every item: `diagnostics.md`. New symptom: `symptom-index.md`.
Honda bulletins by symptom: `tsb-guide.md`.

Last updated 2026-11-06. **Drivable with care: slow local trips only until item 11 (ditch
slide, new wobble) is inspected.** Last known mileage: 139,032 (2026-10-21).

## 1. SRS (airbag) light: codes 61-10, E2-11, F1-11. Dealer or SRS shop only, never DIY
- **With the SRS light on, the airbags may not deploy in a crash.** This is the most
  important safety item even though the car drives normally.
- **2026-10-26:** passenger seat reinstalled (owner plugged the connectors), codes cleared
  with the MADDOX, **the same three came back**. So the missing seat isn't what sets these
  codes.
- What the codes may mean (none confirmed for this exact car):
  - 61-10: open circuit in the **driver's** seat belt buckle switch. Chilton (Hybrid
    article) and two community code lists agree.
  - E2-11 / F1-11: community code lists say "passenger airbag deployed" and "driver airbag
    plus driver belt tensioner deployed". Chilton (Hybrid article) puts them in a group
    about deployed airbags and tensioners.
  - **Conflict:** if they were real crash records, the light would have been on since the
    crash. It was **off when the car was bought** (owner) and no airbag has gone off while
    the owner has had it. So the MADDOX may be misreading the codes. Only a Honda-level
    scan settles it.
- Recalls: **0 open recalls on this VIN** (OFFICIAL RECORD: nhtsa.gov/recalls, checked
  2026-10-23 and 2026-10-26; Honda MyGarage agrees). That doesn't show which airbag
  recalls were *done*, or when.
- Next, cheapest first:
  1. Free: call Honda (1-888-234-2138) with the VIN and ask which airbag recalls were done
     on this car, when and where. Takata work means a dealer had both front airbags apart.
  2. Free look: does the driver's belt pull out and retract normally? Does the date on the
     driver belt's label make sense next to the build date on the door jamb?
  3. A Honda dealer or SRS-capable shop reads the codes with a Honda-level tool. Ask them
     about bulletins A02-052 (OPDS initialization), A07-002 (seat position sensor harness)
     and A20-010 / A20-015 (inflator warranty extensions).
  4. While it's there: the passenger seat bolts also anchor that seat's belt buckle, and
     the torque used when it went back in wasn't recorded. Have the shop check them.

## 2. Check engine light: P0685, ECM/PCM power relay control circuit (2026-10-31)
- **2026-10-31 (owner, MADDOX screenshot):** MIL on, P0685 stored/confirmed. The app's
  "most likely fix: replace main relay" is the app's guess, not a diagnosis. Mileage,
  freeze frame and any symptoms (stall, hard start, cut-out) not recorded yet.
- What it means on this car (COMMUNITY: Honda job aid quoted by ricksfreeautorepairadvice.com
  and iamcarhacker.com, covers 2003–12 Accord; not yet checked in Chilton): the engine
  computer turns on PGM-FI main relay 1 and watches its own power feed (IGP). If that feed
  drops out or sags too low while the relay is commanded on, the code sets. Shops report a
  weak battery or bad charging as the most common cause, then the main relay (cracked
  solder joints inside), then fuses/wiring/grounds.
- **Timing:** it showed up right after the aux-light relay harness (2026-10-29) and the aux
  lights (2026-10-31) went in (`log.md`). A loose battery terminal, a ring terminal stacked
  on a battery post, a disturbed ground or a tapped fuse can drop the computer's power for
  a moment and set exactly this code (UNVERIFIED reasoning; check below).
- **2026-10-31 (owner): one battery terminal found loose** (which one, and whether it was
  the one the light harness connects to, not recorded). Leading suspect now. Next: tighten,
  clear the code, drive a few days, rescan. If P0685 stays away, close this item.
- **2026-11-04:** the phone's USB link to the head unit drops each time the aux lights switch on or off (item 9). Same kind of momentary power/ground dip; check the two together.
- Recall 07V097000 (fuel pump relay = PGM-FI main relay 2) shows **not open** on this VIN.
- Next, cheapest first:
  1. Screenshot the **Freeze Frame** before erasing anything (shows rpm, temp, speed when
     it set).
  2. Battery terminals: tight, clean, nothing loose under the clamps. Wiggle each clamp by
     hand; it must not turn. Check the new harness's power and ground connections.
  3. Confirm no fuse was pulled or tapped for the lights, and that nothing touches the
     interior **#23 IGP (PGM-FI ECU) 7.5 A** fuse (VERIFIED: OM p.269) or the under-hood
     main fuses (OM p.268).
  4. Free battery + charging test at a parts store (battery under warranty, item 6).
  5. Clear the code and drive normally for a few days. Comes back with everything tight →
     test the main relay with the factory procedure (Chilton through the library), not by
     guessing.

## 2a. Check engine light: P1157, A/F sensor (sensor 1) circuit high voltage (2026-11-26)
- **2026-11-26 (owner, MADDOX screenshot):** MIL on, P1157 stored/confirmed and pending.
  Owner erased it; not back yet. Freeze frame not saved. Mileage not recorded.
- Definition: "A/F Sensor (Sensor 1) AFS Circuit High Voltage" (COMMUNITY: Honda CR-V
  manual page reposted at hcrv.net; Accord 2.4 wording not yet checked in Chilton).
  Sensor 1 = the upstream air/fuel sensor before the catalytic converter.
- Why it didn't return (UNVERIFIED reasoning): erasing clears the code but fixes nothing.
  It only resets when the ECM reruns the A/F sensor check (warm engine, steady cruise,
  sometimes decel) and the fault is present during that check. An intermittent connector,
  wiring or power fault can pass for days.
- Leads, cheapest first: (1) rescan after ~a week of mixed driving, Pending list included,
  and check the Monitors screen; (2) inspect the A/F sensor connector and harness for
  looseness, corrosion, grease/oil, melted or chafed wire, especially anywhere the new aux
  light / head unit wiring runs; (3) live data: A/F sensor reading at warm idle and on
  decel; (4) only then the sensor, by Chilton's test, with an OEM-cross-referenced part.
- Possible link to P0685 / loose battery terminal (item 2) and item 9: a power dip can
  upset sensor circuits too (UNVERIFIED).

## 3. Shake around 60 mph, much worse on the gas (reported 2026-10-28)
- **2026-10-28 (owner, coast test):** coasting at ~60 is "kind of shaky"; **much worse on
  the gas**.
- Owner reports conflict over time: shake under hard acceleration before Oct 21 → "gone"
  after the new right axle went in (2026-10-22) → shaky at 60 now (2026-10-28). So either
  the new axle didn't fix it, or something new started.
- Reading (UNVERIFIED, Claude's reasoning): two separate things. A mild shake that's there
  when coasting points at something that turns with the wheels (tire, wheel balance,
  bearing). The bigger shake under throttle points at the drivetrain under load
  (transmission torque converter shudder, an inner CV joint on either axle, engine or
  transmission mounts).
- Next, cheapest first:
  1. Lug nuts: re-torque to **80 lbf·ft, crisscross** (VERIFIED: OM p.250). The right
     front wheel has been off several times.
  2. Narrow it down on a drive: at what speeds it starts and stops; steering wheel or seat;
     light vs hard throttle. Write the answers here.
     The Shake Detective phone app (`mods/shake-detective/README.md`, untested on the car) can record this,
     at local-road speeds until item 11 is inspected.
  3. Have a shop confirm the new right axle's inner joint is fully seated in the
     transmission (Chilton checklist item 15).
  4. Tires: look for bulges and uneven wear; get a wheel balance at a tire shop.
  5. **ATF drain and refill**: overdue anyway (`maintenance.md`). NHTSA complaints
     10299703 and 11076272 describe a 55–65 mph light-throttle shudder on this model
     (COMMUNITY). Honda ATF only (`specs.md`).
  6. Engine and transmission mounts (shop).
- No Honda bulletin about this found yet. Only part of the bulletin title list is saved
  (`sources/chilton-pack-F-2026-10-27.md`); the free full list is on nhtsa.gov under the
  car's "Manufacturer Communications".

## 4. ABS light: right front wheel bearing's encoder is damaged. DEFERRED by owner, 2026-10-28
- Normal brakes work; anti-lock doesn't until this is fixed.
- **Diagnosis (Ben's Auto Care, 2026-10-27):** the "tone ring" on the right front wheel
  bearing is damaged (compared with the left). On this car the tone ring is the bearing's
  built-in **magnetic encoder**, so the fix is a new **wheel bearing** (Chilton V6/Hybrid
  articles; MOTOR Magazine Aug 2013; details in `issues-history.md`).
- Already done: right front ABS sensor replaced at Ben's (the old one snapped while the
  ball joint was being pressed; $40 at Ben's cost). Brand and part number: on the invoice,
  not recorded yet.
- Quotes: **Ben's $544.04** (NSK bearing, labor $404.25) · **Les Schwab ≈$516** incl. a
  new hub, valid to **2026-11-20**, bearing brand not shown. Honda bearing 44300-TR4-A51
  (`parts.md`).
- When it's picked back up: do it in the same visit as item 5 (the rotor comes off for the
  bearing anyway). The bearing's brown encoder side faces the inside of the knuckle; keep
  metal debris and magnetic tools off it (Chilton, Hybrid article).
- Separate lead: the old ABS code 61-1 means low voltage at the ABS unit (Chilton, V6
  article). See item 6.

## 5. Right front rotor and pads: grooved, not checked since the repair
- The loose bearing let the caliper cut **deep grooves** into the right front rotor
  (owner, 2026-10-21). Owner planned to keep the rotor and pads (2026-10-22).
- Next (free): measure the rotor's thickness at the grooves. The minimum is usually cast or
  stamped on the rotor itself (Tier 1; read it). Chilton gives **0.830 in** minimum, but
  two readings of that table disagree on whether that row is the 4-cylinder (`specs.md`).
  Pads: minimum lining **0.060 in** (VERIFIED: Chilton). Replace pads as a front pair.

## 6. Battery and charging: no drain since 2026-10-26, cause never found
- **2026-10-26 (owner): no battery drain now.** The September episodes are in `log.md`.
- If it comes back: free load test and charging test at a parts store, then a parasitic
  draw test. Old suspects: the Bluetooth adapter, the camera wiring.
- Keep new add-ons on key-on power, so a stuck accessory can't flatten the only car.
- Battery: EverStart Maxx, made May 2025 (under warranty per owner).

## 7. Maintenance with no record
Everything with no dated record counts as overdue. Status, intervals and what's due next:
`maintenance.md`. Order, shopping list and the day plan: `plans/2026-11-catch-up-maintenance.md`. First job:
oil and filter (`procedures/accord-2005-oil-change.md`).

## 8. Body and interior (not urgent)
- Front bumper cover cracked. Rear bumper divot and clear-coat crack. Hood rock chips to
  primer (check whether any reach bare metal before winter). Peeling clear coat in spots.
- Rear road noise since the deadener was lost.
- Tint: right rear door piece needs replacing.
- Backup camera monitor adhesive lets go in heat; keep it out of the passenger airbag zone.
- Center vent vane broken. Leather worn in areas.
- VTC actuator cold-start rattle (known K24 issue per past chats; UNVERIFIED). Not urgent.

## 9. Phone USB connection drops when the aux lights switch on or off (reported 2026-11-04)
- **Owner, 2026-11-04:** turning the aux high beams on *or* off briefly disconnects the
  phone's USB connection; the USB plug is wired into the head unit.
- Head unit is the **Eonon HAC1X7A, installed 2026-11-03** (owner). Aux lights come on
  with the **high-beam stalk** (no cabin switch), so the factory high beams switch at the
  same moment. Started the day after the install, so the Eonon's own power/ground hookup
  is a suspect too. Lights' ground point: not recorded yet.
- Two likely causes (UNVERIFIED, Claude's reasoning): (a) a supply or ground dip when the
  light current switches (fits the loose battery terminal and P0685, item 2); (b) the
  relay coil's turn-off spike (RAYFIRE JD1912; diode inside not confirmed) coupling into
  the head unit or the USB cable through wiring routed behind the dash.
- Next, cheapest first:
  1. Battery clamps tight (must not turn by hand); light harness ring terminal on top of
     the clamp, not between post and clamp. Lights grounded at battery negative or bare
     body metal, not shared with the head unit ground.
  2. Three-step split test, flashing the high beams each time:
     a. Aux fuse pulled (relay and lights dead). Still drops → not the aux lights; it's
        the factory high-beam load plus a weak connection: battery clamp, or the Eonon's
        power/ground (connectors fully latched, any splices).
     b. Fuse in, lights unplugged at the DT plug. Drops → relay coil spike.
     c. Drops only with lights plugged in → light current (supply/ground).
  3. Try the CarPlay/AA USB cable from the Eonon box and a short good phone cable.
  4. Relay cause: diode-suppressed relay, or a diode across the coil on the aftermarket
     harness (stripe to the + / pin-86 side; check the relay's printed diagram). Backwards,
     it shorts the high-beam trigger and can blow the high-beam fuse.
  5. Workarounds: wireless CarPlay/AA; ferrite clamp on the USB cable (COMMUNITY).

## 10. Backup camera not showing on the Eonon (reported 2026-11-05)
- **Owner, 2026-11-05:** "all the wires are confirmed connected right, it's still not
  coming on." **Owner, later 2026-11-05: reverse lights work; the screen does not change
  at all in R** → the head unit isn't seeing reverse (trigger side), not a camera/video
  fault yet. **Owner, later 2026-11-05:** the camera kit's cable to the front has three
  wires (ground, positive, third not named); owner connected one to "the reverse trigger
  red wire on the back of the head unit" and says both get power in R; screen still
  doesn't change. Open questions: how voltage was checked (to what ground); whether that
  wire also reads 12 V in **Park** with key on (if yes, it's ACC, not a reverse input:
  on many Android harnesses red = ACC, UNVERIFIED for Eonon); the Eonon wire's printed
  label. **Answered same day (owner):** the wire is the reverse trigger per the Eonon
  wiring diagram and reads power **only in reverse**. So the trigger wiring is right;
  remaining suspects: sub-harness plug not latched into the unit, a camera/reverse
  setting, or the unit itself → Eonon support (90-day return to ~2027-01-24).
  **Owner, later 2026-11-05:** all plugs confirmed latched; nothing found in the settings.
  **Next: Eonon support** (ask for the factory-menu password/setting, firmware, or a
  replacement). Don't guess factory-menu passwords: climate/CAN settings live there.
  **Emailed Eonon 2026-11-05** (support@eonon.com, reply on the order-details thread;
  address confirmed as the sender of both order emails). **Eonon replied 2026-11-06**
  (Penny, customer service), generic steps: the unit takes reverse from the **CANBUS
  decoder box**; if it doesn't switch, connect the camera's red trigger wire directly to
  the head unit's reverse trigger wire, **"F5"** in their attached picture; camera power
  to the reverse-light feed. Bundled camera is the **A0125**. If still failing, send clear
  photos of the wiring and a video of the screen in reverse to their technical team.
  Owner had already done the direct connection → next: confirm the wire used is F5 in
  Eonon's picture, then reply with photos + video.
  Not recorded yet: which camera (new Eonon bundle or the old plate-frame one);
  where the trigger (#2) and camera power are tapped (+12 V side or ground side of the
  lamp socket); mileage.
- Multimeter: owned since 2026-11-20 (Doyle, HF 59455; `mods/tools-owned.md`).
- Next, cheapest first (Claude's diagnostic order, UNVERIFIED for this unit):
  1. Reverse lights actually light in R (key on). If not, the tapped feed is dead.
  2. Does the screen switch in R at all? No → trigger side (#2 voltage, Eonon reverse
     setting, CAN decoder). Yes but black → camera power, ground, video, or format setting.
  3. Eonon camera settings: camera format (AHD 720p/1080p vs CVBS, NTSC/PAL) must match
     the camera; check the camera cable for an AHD/CVBS select loop (COMMUNITY).
  4. Meter, in R: +12 V at Eonon #2 and at camera power; power off: camera ground to body,
     video cable end to end.
  5. Ask Eonon's chat (written answer) with the camera model and a photo of the settings.

## 11. Slid into a ditch: low-speed wheel wobble, alignment worse (reported 2026-11-06)
- **Owner, 2026-11-06:** braking while turning at the bottom of a steep hill, didn't slow
  enough, slid into a small ditch and came back onto the road. Since then a wheel **shakes
  back and forth at low speed** and the alignment is worse. Photo that day: mud and grass
  packed in the right front wheel. Not recorded yet: date, mileage, which corner hit,
  rim/curb contact, which way the steering wheel is off.
- **Owner, 2026-11-06: left front tire flat the morning after.** Owner is pumping it up to see if it holds.
  After a ditch, a flat can be a **bead leak from a bent rim lip** or a **pinch/sidewall cut**, not only a
  nail. Find it with soapy water (tread, both sidewalls, the bead all the way round, valve stem). Bead or
  sidewall leak, or a bulge = don't plug it; the shop dismounts it and checks the inside and the rim.
  Mileage not recorded.
  **Soap test (owner, 2026-11-06): leaking at several spots where the tire meets the rim.** So a
  bead leak, not a puncture: likely a bent rim lip and/or dirt forced into the bead in the ditch. A
  bent rim could also be the low-speed wobble. Next: spare on (50 mph max), shop dismounts, cleans
  the bead, checks the rim for runout and the tire inside. Don't buy tires until that's known.
- **ABS was not working** (item 4), so hard braking in a turn could lock the front tires,
  and locked front tires don't steer (UNVERIFIED as the cause; general vehicle dynamics).
- Treat as **bent or loose until proven otherwise** (wheel, tire, tie rod, control arm,
  knuckle, strut). No highway until checked; park it if it clunks or gets worse.
- Next, cheapest first:
  1. Lug nuts on all four: **80 lbf·ft, crisscross** (VERIFIED: OM p.250).
  2. Look at both sidewalls and the **inner and outer rim lips** of the wheel that hit:
     bulge, cut, dent, bend. Rinse the mud out of the wheel barrels.
  3. Front on **jack stands**: spin each wheel against a fixed pointer near the rim lip and
     the tread (wobble = bent rim or shifted belt). Rock the tire at 3/9 o'clock (tie rod)
     and 12/6 (bearing, ball joint). Compare left vs right tie rods and lower arms for
     bends or fresh scrapes; check the axle boots.
  4. Shop: suspension/steering inspection, then alignment **with the printout**. Tell them
     it hit a ditch. Bent parts and the item 4 bearing first, align last, so the alignment
     is paid once. Safety-critical parts: OEM or name-brand.
- Changes the baseline for item 3 (60 mph shake): re-test after this is fixed.

## 12. Driver door won't open from inside after the speaker install (reported 2026-11-23)
**Safety: fix before normal driving** (a crash could need the door opened from inside).
Inside handle has no resistance; it works only when the handle housing is pulled forward. The
cable is hooked but slack, most likely the sheath end not seated in the handle housing
(UNVERIFIED). Fix steps and status: `../../mods/plan-front-speakers-2026-11.md` ("Driver door
Kenwood + inside handle problem"). Status: not confirmed fixed.

## 13. Drive belt edge fraying at the power steering pump (reported 2026-12-12, mileage not recorded)
- **Owner photo, 2026-12-12:** a tan cord strand hangs off the belt's inner edge where it
  wraps the power steering pump pulley (Claude's read of the photo: pump identified by the
  outlet line on top, inlet hose with clamp below, PS reservoir beside it). The inner edge
  looks chewed. Pump body is grimy/oily around the outlet fitting and below: old seep or
  road grime, not yet known.
- **Meaning:** a belt shedding cord is worn out: replace on condition
  (`../../procedures/accord-2005-drive-belt.md`). Edge fraying often means a pulley out of
  line or the belt riding one rib off (COMMUNITY), so the new belt would fray too unless
  that's found.
- **Next:** (1) engine off: is the strand attached to the belt (not twine caught in it)?
  Check every rib seated on every pulley, tensioner indicator, wobble in the PS pulley and
  idler/tensioner pulleys. (2) Wipe the pump clean, check PS fluid level, look again in a
  week. (3) Replace the belt: Honda 38920-RAA-A03 (confirm by VIN, `parts.md`). Step-by-step
  phone guide with Honda's own checks for steps (1) and the pulleys:
  `../../guides/drive-belt.html` (2026-12-16).

## 14. Alternator whine in both front speakers since the KISLOC2 install (reported 2026-12-18, mileage not recorded)
- **Owner, 2026-12-18:** since the Kicker KISLOC2 went in, both front speakers make a noise that
  gets louder as the engine revs. It is there whenever the front RCA is plugged into the Hertz
  and stops when it's unplugged at the amp. (First report said front left only; corrected the
  same day.) The owner's recording came through almost silent, so there's no usable sample.
- **What it points to:** alternator whine from a ground loop. The Kicker's black wire is spliced
  into the Eonon's black ground wire (owner, 2026-12-18: the ring on the case screw wouldn't go
  on, so not as in guide step 8; splice method not given yet). The Hertz grounds at its own point, and the RCA shield joins the two. The research flagged
  this risk: "ground the converter where the amp grounds" (`../../mods/quiet-audio-deep-research-2026-12-15.md`,
  Fix A downsides). Before the Kicker there was no whine (`../../mods/kisloc2-install.html` step 8 note).
- **Owner, 2026-12-19:** the Kicker's black wire now goes into the Hertz's GND terminal,
  twisted around the amp's ground wire. The whine is still there, "maybe a little quieter".
- **Next, cheapest first:** (1) tug-test the Kicker wire in the GND terminal; (2) amp knobs
  lower, radio louder (less gain = less whine); (3) check the Hertz ground (bare metal, tight)
  and the battery clamps, plus a meter check: DC volts from the amp GND terminal to battery
  negative, engine running; (4) RCA ground loop isolator at the amp inputs; (5) AudioControl
  LC1i (Fix B; has a ground isolation switch).
- **2026-12-22:** isolator in hand, not installed: **PAC SNI-1** (owner photo,
  `../../sources/photos/2026-12-22-pac-sni-1.jpg`; price not given). Directional: "The inputs are Male
  RCA plugs, and the outputs are Female RCA jacks" (VERIFIED: PAC SNI-1 manual text, manualshelf.com,
  read 2026-12-22; the label also prints OUTPUT at the jacks). So it goes **at the Kicker box**:
  SNI-1 plugs into the Kicker's jacks, amp's RCA cable into the SNI-1 jacks. It can't go in line at the amp
  without 2 female-female RCA couplers and a short male-male RCA. Two brown wires: leave taped;
  "Connect the brown wires to ground only if there is no sound out of the amplifier, connect them both to
  the source chassis case" (VERIFIED: PAC manual text, manua.ls, 2026-12-22). No other radio RCA may stay
  plugged into the amp, or it bypasses the isolator. If the whine stays, move the Kicker's black wire
  back to the radio's ground with the isolator in: on the amp's GND it still ties the Kicker to the amp
  around the isolator (Claude's reasoning, UNVERIFIED). Compare bass before and after: the sub
  copies the front input. The Kicker box is behind the radio (owner, 2026-12-22), so the radio comes out.
  Picture: [`sni1-install-diagram.jpg`](../../mods/sni1-install-diagram.jpg).

## Loose ends to record (no action needed, just write them down when known)
- From Ben's invoice (2026-10-27): date, mileage, ABS sensor brand and part number,
  whether the owner's Moog K80228 went in. Ben was waiting on a **grease fitting** for
  the ball joint, but seller listings say K80228 isn't greaseable (COMMUNITY): ask which
  joint went in, and whether the fitting hole is plugged.
- From the axle job (~2026-10-22): axle brand and part number (box label or axle tag),
  mileage.
- O'Reilly's scan tool wouldn't connect to the OBD port (2026-10-24). Probably their tool:
  the owner's MADDOX worked through the same port on ~2026-10-26. If another tool fails,
  check the fuses (OM pp.268–269 don't name one for the port; Chilton wiring diagram does).

- Eonon install (2026-11-03): mileage; harness #29 used or not; reverse trigger and camera
  wiring (spliced where?); whether everything in the plan's test list works.

## Closed recently (details in `issues-history.md`)
- **2026-10-28: front axle nut torque. Closed by the owner; don't raise it again** unless
  the owner asks or a new symptom points at it (clunk, wheel play, noise from the right
  front).
- **2026-10-27: right front grinding, loose bearing, stripped axle nut.** New right axle
  and new axle nut (owner, ~2026-10-22); bearing play gone (owner).
- **2026-10-27: torn lower ball joint boot.** Lower ball joint replaced at Ben's.
