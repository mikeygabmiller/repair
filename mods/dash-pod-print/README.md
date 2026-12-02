# Printed dash pod: Moto G Play (2024) as the OBD screen

Started 2026-12-02. A 3D-printed housing makes the phone (no SIM, used only as a screen for
the OBD web app, `../plan-obd-dashboard-2026-12.md`) look like a gauge pod: landscape,
only the screen showing, back and cameras covered. It slides onto swappable mounts through
a dovetail, so the mount spot can change without reprinting the housing.
Nothing touches the car except the mount you choose: **no drilling, no adhesive on the dash,
fully reversible.** Not a repair item, so no car specs here; the phone sizes are below.

**Status: designed, not printed.** The phone outline comes from Motorola's spec page as quoted
in a search result (the page itself wasn't opened; the owner's caliper check confirms it). Buttons, camera and
corner radius are **guesses** until the owner sends the Round 1 photos (paper pages). No measuring
needed.

## Files
| File | What |
|---|---|
| `measure-pages.pdf` | **Print this first.** 4 paper pages for the measuring photos (`make_pages.py` makes it) |
| `dash-pod.scad` | The design (OpenSCAD). Every size is a variable at the top |
| `build.py` | Makes every STL: `python3 build.py`, or with measurements: `python3 build.py pwr_from_bottom=88 slat_t=1.8` |
| `preview/` | Pictures of the fit kit and the assembled pod |
| `stl/` | Ready STLs. The 4 fit-kit pieces are final; the rest use the **current guesses** until Round 1 is done |

## The phone (what's sourced, what isn't)
| Item | Value | Source |
|---|---|---|
| Height x width x thickness | **163.82 x 74.96 x 8.29 mm** | UNVERIFIED: Motorola Support US, "Specifications - moto g play (2024)", answer 177738, as quoted in a search excerpt 2026-12-02 (page blocked automated reading). GSMArena and PhoneArena agree (they likely copy Motorola). The fit kit and test frame confirm it |
| Power button, volume rocker | Right side (portrait) | COMMUNITY: leaked-render report (Gizmochina). Positions **not published** |
| USB-C, headset jack, speaker | Bottom edge likely; speaker spot unknown | UNVERIFIED (a review of the sister Moto G 5G 2024). Fit kit |
| Corner radius, camera island size and spot | Not published | Fit kit |

The design leaves wide openings at both ends (56 mm at the USB end, 30 mm at the top end),
so the port, jack, mic and speaker stay clear wherever they turn out to be. A notch in the
bezel over the earpiece keeps a top speaker clear too.

## Round 1: paper pages + photos (no measuring, no printing plastic)
Print `measure-pages.pdf` on a normal printer (**100 % / "Actual size"**), put the phone on
the pages, take the photos, send them. Claude reads every size off the photos. Made by
`make_pages.py`.

| Page | What you do | Photos to send | What Claude gets from it |
|---|---|---|---|
| 1 Phone back | Card or license in its box. Phone **face down** in the outline, USB-C to the right | 1, from straight above, ~3 ft up, all 4 black squares in it, no flash | Outline size, corner radius, camera island spot and size. `../tool-tray-print/scan.py` flattens it to true scale; the card fixes any printer shrink |
| 2 Buttons and ends | Phone face down, edge touching the ruler line, end against the bar | 3, from the side with the camera low: button side, USB-C end, top end | Button positions and lengths; port, jack, mic and speaker spots |
| 3 Car strips (cut out) | Cup strip across the cup holder, then standing in it; slat card against the end of the vent slats | 2 cup + 1 close slat + 1 whole vent | Cup holder diameter and depth; slat thickness, gap, depth, direction |
| 4 Size template (cut out) | The pod's real front size: hold it at the spot from the driver's seat | 1 | Does it block the road, the Eonon screen or the climate knobs? |

Send the **original photos** (upload to Google Drive, or attach as files): images pasted into
chat arrive shrunk (2026-11-18 tool-tray note). Shrunk ones still work for pages 3 and 4.

Why this works: the black squares tell Claude exactly how the page is tilted in the photo,
so it can be flattened to a true top view; the card is a known size (85.60 x 53.98 mm), so
even a page printed a bit small reads true. Page 2's ruler sits right under the phone's
edge, so a side photo reads positions directly. Expect about 0.5 mm accuracy, which every
clearance in the design covers. Not covered: the camera bump height (a top view can't see
it), so the camera pocket stays deep (1.6 mm) until the test frame shows otherwise.

**Backup: printed fit kit.** If photos don't come out, the plastic gauges below do the same
job.

## Printed fit kit (backup to Round 1)
Four quick PLA prints replace the ruler and calipers. Each one has the numbers printed on
it: you read a number or send a photo, and Claude sets the sizes. About 70 g of PLA total.

| Print | What it finds | How to use it | Send Claude |
|---|---|---|---|
| `ruler_frame` (200 x 95 mm, front face down) | Button, port, speaker and camera positions; whether the bezel hides the phone's border | Drop the phone in **face down**. Rulers on three sides: the long one reads mm from the USB end, the end ones read mm from the button side | **One photo from straight above** (all three rulers in the shot) + **one photo of the button side** from the side, rulers sharp. Or read off: power button start/end, volume start/end |
| `radius_gauge` (8 tabs, R5 to R12) | Phone corner radius | Lay the phone face down; push each notch onto a corner. The right one touches both edges **and** the curve with no gap and no rocking | The R number |
| `slat_gauge` (comb, slots 1.0 to 4.0 mm) | Vent slat thickness, and whether the clip fingers fit between slats | Slide each slot onto the front edge of one slat. The thinnest slot that slides on **without forcing** = slat thickness. Then slide the comb **flat** between two slats: if it goes in, the clip fingers (same 2.4 mm thickness) will too. The ticks on the first tooth are every 5 mm | Slot number, slats horizontal or vertical, does the comb fit between slats, and a side photo of the vent if you can |
| `cup_gauge` (stepped tower, 56 to 92 mm) | Cup holder size | Lower it **narrow end first** into the cup holder until a step sits on the rim | The **lowest number still above the rim**, and whether it touched the bottom first |

Plus, at the spot you like: hold up the ruler frame (it's the pod's size) from the driver's
seat. Can you still see the road, the Eonon screen and the climate knobs? Photo.

Why this works: a printed scale is as accurate as the printer, about 0.2 mm, and every
design clearance is bigger than that. The photo from straight above has its own rulers in
it, so Claude can read positions off it even after the chat shrinks the image (same idea
as the tool-tray scan sheet).

**Round 2** (after your numbers): Claude remakes the STLs; you print `test_frame` (the real
clearances) and `dovetail_test`. **Round 3**: the housing in PETG.

Variables Claude sets from your results (for reference): `pwr_from_bottom`, `pwr_len`,
`vol_from_bottom`, `vol_len`, `usb_slot_w`, `top_slot_w`, `phone_r`, `cam_*`,
`slat_horizontal`, `slat_t`, `cup_d_top`, `cup_d_bot`.

## How it's built
- **Front frame**: bezel with a 2 mm lip over the glass edge (hides the phone's border, so
  it reads as a screen, not a phone), 4 mm walls, chamfered front edge. Phone drops in from
  the back. Openings for the buttons and both ends are open toward the back, with chamfered
  edges for finger room.
- **Back plate**: covers the back and cameras (camera pocket on the inside), vent slots
  that never sit over the camera, the dovetail rail, and a tab with two zip-tie slots for
  the cable. 4 x **M3 x 8** screws into the frame corners.
- **Dovetail**: 40 mm rail, vertical in the car. The housing slides **down** into the
  mount's receiver until it hits the stop; a flexible tongue with a bump clicks into a
  groove in the rail. Lift firmly to remove. Clearance is a variable (`dt_clr`) you set with
  the dovetail test print.
- **Receiver**: the same part on every mount, held by 4 x M3 x 8 screws into nuts pressed
  into the mount. Swap mounts with a hex key; the housing never changes.
- **Mounts** (each ends in the same 4-nut face):
  1. **Vent clip**: a U clamp that squeezes one slat (0.3 mm per side) with barbs that hook
     behind it, plus an optional leg down to the trim below to carry the weight.
  2. **Cup holder**: tapered plug with 8 flexible ribs, a stalk, and a face tilted back
     15 deg. Height and tilt are variables.
  3. **Adapter plate**: center **1/4-20** nut (tripod thread, for ball-head phone mounts)
     and the **AMPS** 4-hole pattern, 30 x 38 mm (UNVERIFIED: Arkon and Bulletpoint "AMPS
     explained" pages as quoted in search results, 2026-12-02, not opened; check against
     the mount you buy). No standard screw size found, so the holes take M4 or #8-32 and
     you use the screws that come with the mount. Nuts slide in from the
     edges.
- **USB-C end on the right** (buttons on top) by default; `usb_right = false` flips it.

## Before you choose a spot (safety)
- **Never on the passenger side of the dash top**: that's where the passenger airbag comes
  out. In a deployment the pod becomes a projectile.
- It must not block your view of the road, the **Eonon screen**, or the **climate knobs**
  under it. Check this before printing a mount: cut a **173 x 84 mm** piece of cardboard
  (the pod's front), or the ruler frame, and hold it at the spot while sitting in the driver's seat.
- **Vent mount + heater**: in winter the vent blows hot air straight onto a phone that's
  already warm from charging. Close that vent's louver, or use the cup mount in winter.
- **Power**: use a USB adapter in a 12 V accessory socket, not the head unit's USB (that
  USB drops out when the aux lights switch, `open-issues.md` item 9). Check the socket
  turns off with the key: with the key out, plug the phone in and see if it charges. If it
  stays on, unplug when parked (battery drain, `open-issues.md` item 6).
- On Android, Developer options has **"Stay awake"** (screen never sleeps while charging),
  so you'll rarely need the power button (UNVERIFIED from memory; free check: Settings, About
  phone, tap Build number 7 times, then look in Developer options).

## Filament: PETG
**Use PETG for the housing and mounts**: it holds its shape at higher temperatures than PLA
and prints on a **stock Ender 3 Pro** (no enclosure, no all-metal hotend).
- Softening points (from memory, UNVERIFIED): PLA about 55-60 °C, PETG about 75-80 °C, ASA
  about 95-100 °C. A car parked in the sun gets hotter than PLA can take. Free check: the
  "technical data sheet" (glass transition or heat deflection temperature) on the spool
  maker's website.
- **ASA** takes more heat but warps without an enclosure and gives off fumes; it also
  prints near the top of what the stock Ender 3 Pro's PTFE-lined hotend tolerates (about
  240 °C, UNVERIFIED; check Creality's spec page for your printer). Not worth it here.
- PETG still sags if left in direct sun all summer. These mounts sit low in the cabin, but
  in hot weather take the pod (and the phone) out of the sun. A hot car hurts the phone's
  battery more than the plastic.
- **PLA is fine for the test frame and dovetail test** (cheap, you already have it).

## Print settings (starting points for PETG, Ender 3 Pro, 0.4 mm nozzle)
UNVERIFIED starting points (common PETG settings, from memory). Free check: the temperature
range printed on your spool's label or the maker's data sheet wins. Stay at the low end of
the spool's range: 235 °C is close to the stock hotend's PTFE limit above.
| Setting | Value |
|---|---|
| Nozzle / bed | 235 °C / 75 °C |
| Layer height | 0.2 mm |
| Walls (perimeters) | 4 (gives the corner screw holes solid plastic to bite into) |
| Top / bottom layers | 5 / 5 |
| Infill | 30 % gyroid (cup mount: 25 %) |
| Speed | 40 mm/s, first layer 20 mm/s |
| Fan | 30-50 %, 100 % for bridges |
| Retraction | 5-6 mm at 40 mm/s (Bowden) |
| Supports | **none**: every part was drawn to print without them |
| Bed adhesion | Brim on the cup mount (tall). PETG can bond too hard to glass or PEI: wipe a glue stick on first, as a release layer |

Why "glue stick as release" works: PETG sticks hardest to very smooth, clean surfaces and can
tear chips out of glass. A thin glue layer gives it something to stick to that lets go.

| Part | Print it | Size (mm) | Notes |
|---|---|---|---|
| `ruler_frame` | Front down, as exported | 200 x 95 x 10 | PLA, ~20 g. Fits the 220 mm bed straight on |
| `radius_gauge` | As exported | 124 x 60 x 3 | PLA, ~7 g |
| `slat_gauge` | As exported | 58 x 37 x 3 | PLA, ~5 g |
| `cup_gauge` | Narrow end down | 92 x 92 x 65 | PLA, ~36 g solid; less with 2 walls, 0 % infill (it's all walls anyway) |
| `test_frame` | Front down, as exported | 168 x 79 x 10 | PLA OK, ~10 g |
| `dovetail_test` | As exported | 80 x 24 x 9 | PLA OK for a first look; check the final fit in PETG |
| `front_frame` | Front (bezel) face down | 173 x 84 x 10 | Bed face = the face you see |
| `back_plate` | Inside face down, rail up | 186 x 84 x 9 | The camera pocket is a 46 mm bridge; a little sag is fine, it's hidden |
| `receiver` | Floor down | 53 x 44 x 9 | One per mount |
| `mount_vent` | Face down, fingers up | 53 x 44 x 21 | |
| `mount_cup` | Upright | 76 x 76 x 189 | Brim. Tallest part: Ender 3 Pro build height is 250 mm (UNVERIFIED, from memory; check Creality's spec page or run Z to the top) |
| `mount_adapter` | Face down | 53 x 52 x 10 | Nuts slide in from the edges after printing |

Weights of the solid parts: housing about 85 g (frame + back) before infill savings.

## Hardware
| Item | Qty | Notes |
|---|---|---|
| M3 x 8 socket-head screws | 4 + 4 per mount | Frame-to-back; receiver-to-mount |
| M3 hex nuts | 4 per mount | Pressed into the mount face |
| M4 nuts, 1/4-20 nut | as needed | Adapter plate only. Measure yours: the pockets are variables |
| Small zip tie (2.5 mm wide) | 1 | Cable strain relief at the tab |
| **Right-angle USB-C cable** | 1 | So a straight plug doesn't stick out past the end of the pod |

Budget vs name-brand (owner decides): an assorted M3 screw/nut kit from Amazon or Harbor
Freight is cheapest per screw and covers future prints; single packs (Hillman at a hardware
store) cost more per screw but you can buy today. Prices UNVERIFIED; check the listing.

## Fit-check list
0. **Round 1 photos** (paper pages), then Claude remakes the STLs.
1. **Test frame (PLA)**: drop the phone in face down. Look for:
   - Bezel covers only the black border, none of the picture (swipe from each edge to check).
   - Power and volume line up with their openings and press without catching.
   - USB-C cable plugs in fully; nothing on either end is covered.
   - Snug but no forcing. Too tight: raise `clr_xy` by 0.2. Rattles: lower it by 0.2.
2. **Dovetail test**: slide the rail in. It should slide by hand and click. Too tight:
   `dt_clr` +0.1. Wobbly: -0.05. Weak click: `det_h` +0.2.
3. Print the **front frame and back plate in PETG**.
4. Phone in, back on, 4 screws **snug only** (plastic threads strip if you crank them).
5. Print the receiver and one mount; press the nuts into the mount face (tip below), bolt
   on the receiver.
6. Cardboard placement check in the car (above), then install the mount.
7. Slide the pod down until it clicks; tug up gently: it should stay.
8. Cable: right-angle plug in, zip-tie the cable to the tab with a little slack at the
   plug, so tugs pull on the tab, not the phone's port.
9. Drive a rough road. Watch for droop (vent) or rocking (cup); add the brace leg or
   adjust ribs.
10. Speaker check: play the app's voice warning with the pod mounted.

COMMUNITY: pressing nuts in. Hold the nut on the screw tip from the far side and tighten the
screw: it pulls the nut into its hex pocket square and straight. Why it works: the screw
acts as a little press and keeps the nut aligned with the hole.

## Phases
| Phase | What | Status |
|---|---|---|
| 0 | Design, STLs with guesses | Done 2026-12-02 |
| 1 | Paper pages (`measure-pages.pdf`) + photos to Claude; printed fit kit only as backup | Ready 2026-12-02 |
| 2 | Claude remakes STLs; test frame + dovetail test (PLA) | |
| 3 | Housing in PETG | |
| 4 | Mount(s) | |
| Later | Optional sun hood over the screen (glare), as a clip-on part | Idea |

## What I couldn't verify (free checks)
- Phone size 163.82 x 74.96 x 8.29 mm: the test frame fit.
- Button, port, speaker, camera positions and corner radius: the fit kit.
- AMPS 30 x 38 mm: the mount you buy.
- Filament softening points: spool maker's data sheet.
- PTFE hotend limit and 250 mm build height: Creality's Ender 3 Pro spec page.
- Print settings: your spool's label.
- Android "Stay awake": Developer options on the phone.
