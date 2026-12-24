# Drive (serpentine) belt: inspect and replace. 2005 Accord EX-L 2.4 L

**Sourced from Honda's service manual (charm.li, 2026-12-16).** Factory text and drawing
labels: `../sources/charm-2005-accord-l4-drive-belt-2026-12-16.md`. Numbers: `specs.md`
("From the factory service manual via Operation CHARM").
**Picture guide with checkboxes:** `../guides/drive-belt.html` (source `../guides/drive-belt.md`). If the
two ever disagree, this file wins.

Interval: **inspect** every 30,000 mi or 2 yr (VERIFIED: OM pp.202–203). No replacement
interval: replace when Honda's checks fail (VERIFIED: charm.li). Status: replaced by the
owner 2026-12-23 after the old belt frayed at the P/S pulley (`log.md`).
Time: the owner's first time took about 1 h 20 min (owner's report, December 2026;
iFixit says 30 min–1 h, CarParts 80 min, COMMUNITY). Car is undrivable only while the belt is off, but a bad pulley found on the way
can park it: do it on a day off.

## Part
**Honda 38920-RAA-A03** "Belt, Compressor" (supersedes -A01, -A02, -505), listed for the
2005 Accord 4-door EX-L KA 5AT (Tier 3: HondaPartsNow catalog, 2026-12-16). Alternative:
Gates K070701 (COMMUNITY listing cross-ref). **Not** 31110-RAA-A02/-A03: listed only for
the 2003–05 4-door DX (and 2003–04 Element). See `parts.md`.

## Tools
Long wrench on the tensioner pulley bolt: free parts-store loaner belt tool kit
(UNVERIFIED: stock and deposit vary, call first), or a 14 mm socket on a breaker bar. Bolt size 14 mm (COMMUNITY:
CarParts, iFixit; one 1A Auto video used 15 mm, so bring both). Honda's tool page lists
AST HON1419 with 14 and 19 mm 12-point heads (VERIFIED: charm.li).

## Inspect (Honda's checks, engine off unless stated)
1. Belt cracked or damaged → replace (VERIFIED: charm.li).
2. Auto-tensioner indicator outside the standard range B → replace the belt (VERIFIED:
   charm.li drawing; the range is drawn, no mm value).
3. Indicator moves between engine-off and engine-running → replace the auto-tensioner
   (VERIFIED: charm.li). Hands clear of the belt while running.
4. Abnormal noise from the tensioner pulley → replace the pulley (VERIFIED: charm.li).

## Replace
1. Park, P, brake, engine cold, key out. Do Inspect 3–4 first (they need the old belt on).
2. Optional, to reach the bottom pulleys from below (do it here: engine tests done, engine
   off until the end). In December 2026 the owner raised the front right corner high at the
   pinch weld for better access; whether a stand was under it isn't recorded. Honda's floor
   jack method instead: parking brake on, block the rear wheels; floor jack under the
   **front jacking bracket** (front center); **jack stands** at the front **support
   points** (sill just behind each front wheel); adjust them so the car is level; lower onto
   the stands (VERIFIED: Honda service manual, Vehicle Lifting, charm.li; `specs.md`).
   Never under a car on the jack alone. If the jack can't reach the center bracket, skip
   the lift and stay on top. Wheels can stay on; if one comes off,
   loosen lugs 1/2 turn on the ground first (OM p.248), refit at **80 lbf·ft (108 N·m)**
   crisscross, wheel on the ground (VERIFIED: OM p.250). Lower the car before the battery
   goes back on and the engine starts.
3. Battery negative off (CarParts does this, COMMUNITY; why: the alternator's output wire
   is live and a wrench can short it). Radio code is on hand.
4. **Photograph the belt path** from above and below (COMMUNITY: CarParts). No flat
   routing chart exists on charm.li; the guide's pulley numbers are Claude's reading of
   Honda's location drawing: UNVERIFIED. Rule from Honda's drawings:
   grooved pulleys (P/S, alternator, crank, A/C) ride on the ribs; smooth ones (tensioner,
   water pump) on the belt's back.
5. Wrench on the **tensioner pulley's center bolt**, push the handle **clockwise** (Honda's
   arrow, VERIFIED: charm.li drawing; CarParts agrees). Slip the belt off, let the
   tensioner back slowly. Clockwise tightens that bolt, so the push can't unscrew it.
6. While it's off (VERIFIED: charm.li unless marked): water pump pulley turns freely
   counterclockwise (bleed-hole weeping is normal); tensioner swings smoothly, no noise;
   tensioner pulley spins quiet; P/S and alternator pulleys don't wobble or grind
   (UNVERIFIED: common shop check). Bad part found → stop, plan that job first.
7. Wipe oil off pulley faces: Honda says keep P/S fluid and grease off the tensioner,
   alternator, A/C, belt and pulley faces (VERIFIED: charm.li P/S pump page).
8. New belt on in reverse order (VERIFIED: charm.li). Backyard order (UNVERIFIED: Claude's
   advice; worked for the owner in December 2026): get the bottom two (crank, A/C) lined up
   first, work up, an easy top pulley last while pushing the tensioner.
9. Every rib in every groove (VERIFIED: charm.li "properly positioned"). Indicator inside
   range B with the new belt.
10. Battery on, start, watch: indicator steady, no squeal, battery light off.
11. Resets: radio code; driver's window AUTO (VERIFIED: OM p.96, steps in `specs.md`).
12. Log it: `log.md` + `ledger.csv` with the odometer.

## Related jobs (only if a check fails)
- **Tensioner pulley:** bolt **56 N·m (41 lbf·ft)** (VERIFIED: charm.li drawing 746221782).
  Part number not looked up.
- **Auto-tensioner:** Honda removes the P/S pump first, hoses still connected. P/S pump
  bolts **22 N·m (16 lbf·ft)**; tensioner: two of three bolts **22 N·m (16 lbf·ft)**, the
  third has no value on the page (VERIFIED: charm.li drawings). 1A Auto video: 33 ft-lb top
  bolt, 16 bottom (COMMUNITY): the 33 is unverified; get it from the library Chilton/ALLDATA.
- **Water pump:** bolts **12 N·m (8.7 lbf·ft)** (VERIFIED: charm.li drawing, label on one
  bolt). Coolant job (Honda Type 2): plan separately.

## Still unverified
- Routing as a flat chart (use your own photos); tensioner bolt size (14 vs 15 mm); third
  auto-tensioner bolt torque; battery clamp nut
  size; aftermarket belt fitment (confirm the cross-reference to 38920-RAA-A03 at the counter).
