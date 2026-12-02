# Printed dash pod: Moto G Play (2024) as the OBD screen

Started 2026-12-02. A 3D-printed housing makes the phone (no SIM, used only as a screen for
the OBD web app, `../plan-obd-dashboard-2026-12.md`) look like a gauge pod: landscape,
only the screen showing, back and cameras covered. It slides onto swappable mounts through
a dovetail, so the mount spot can change without reprinting the housing.
Nothing touches the car except the mount you choose: **no drilling, no adhesive on the dash,
fully reversible.** Not a repair item, so no car specs here; the phone sizes are below.

**Status: designed, not printed.** The phone outline comes from Motorola's spec page as quoted
in a search result (the page itself wasn't opened; the owner's caliper check confirms it). Buttons, camera and
corner radius are **guesses** until the owner measures them (list below). Print the test
frame first.

## Files
| File | What |
|---|---|
| `dash-pod.scad` | The design (OpenSCAD). Every size is a variable at the top |
| `build.py` | Makes every STL: `python3 build.py`, or with measurements: `python3 build.py pwr_from_bottom=88 slat_t=1.8` |
| `stl/` | Ready STLs made with the **current guesses**. Fine for the test frame and dovetail test; remake the rest after measuring |

## The phone (what's sourced, what isn't)
| Item | Value | Source |
|---|---|---|
| Height x width x thickness | **163.82 x 74.96 x 8.29 mm** | UNVERIFIED: Motorola Support US, "Specifications - moto g play (2024)", answer 177738, as quoted in a search excerpt 2026-12-02 (page blocked automated reading). GSMArena and PhoneArena agree (they likely copy Motorola). Confirm with calipers, item 6 |
| Power button, volume rocker | Right side (portrait) | COMMUNITY: leaked-render report (Gizmochina). Positions **not published** |
| USB-C, headset jack, speaker | Bottom edge likely; speaker spot unknown | UNVERIFIED (a review of the sister Moto G 5G 2024). Measure |
| Corner radius, camera island size and spot | Not published | Measure |

The design leaves wide openings at both ends (56 mm at the USB end, 30 mm at the top end),
so the port, jack, mic and speaker stay clear wherever they turn out to be. A notch in the
bezel over the earpiece keeps a top speaker clear too.

## Measurements only the owner can take (calipers or a mm ruler)
Phone held **portrait, screen facing you, USB-C at the bottom**. "From bottom" = from the
bottom edge to the **center** of the item.

| # | Measure | Variable | Current guess |
|---|---|---|---|
| 1 | Power button: from bottom, and length | `pwr_from_bottom`, `pwr_len` | 92, 12 |
| 2 | Volume rocker: from bottom, and length | `vol_from_bottom`, `vol_len` | 118, 24 |
| 3 | Is anything (speaker holes, mic, jack) on the bottom edge more than 28 mm from center? On the top edge more than 15 mm? | `usb_slot_w`, `top_slot_w` | 56, 30 |
| 4 | Corner radius (lay the phone on a coin or card of known radius and compare, or trace the corner) | `phone_r` | 9 |
| 5 | Camera island on the back: distance from the top edge, from the button side, its length, width, and how far it sticks out | `cam_*` | big 62 x 46 mm pocket, 1.6 deep |
| 6 | Height and width with calipers, to check Motorola's numbers (a case or screen protector adds thickness) | `phone_L/W/T` | Motorola |

For the mounts, measured in the car:
| # | Measure | Variable |
|---|---|---|
| 7 | Vent you'd use: slats horizontal or vertical? Slat thickness, slat depth front to back, gap between slats | `slat_horizontal`, `slat_t`, `slat_depth` |
| 8 | Distance from the bottom of that vent down to the trim below it (for a support leg) | `brace_drop`, `brace_reach` |
| 9 | Cup holder: diameter at the top rim, diameter at the bottom, depth | `cup_d_top`, `cup_d_bot`, `cup_h` |
| 10 | A photo from the driver's seat of where you'd put it | placement check, below |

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
  (the pod's front) and hold it at the spot while sitting in the driver's seat.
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
1. **Test frame (PLA)**: drop the phone in face down. Look for:
   - Bezel covers only the black border, none of the picture (swipe from each edge to check).
   - Power and volume line up with their openings and press without catching.
   - USB-C cable plugs in fully; nothing on either end is covered.
   - Snug but no forcing. Too tight: raise `clr_xy` by 0.2. Rattles: lower it by 0.2.
2. **Dovetail test**: slide the rail in. It should slide by hand and click. Too tight:
   `dt_clr` +0.1. Wobbly: -0.05. Weak click: `det_h` +0.2.
3. Put the measurements in (`build.py name=value ...` or edit the top of the .scad), remake
   the STLs, print the **front frame and back plate in PETG**.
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
| 1 | Owner measures the phone (items 1-6) and picks a spot (items 7-10) | Waiting |
| 2 | Test frame + dovetail test (PLA) | |
| 3 | Housing in PETG | |
| 4 | Mount(s) | |
| Later | Optional sun hood over the screen (glare), as a clip-on part | Idea |

## What I couldn't verify (free checks)
- Phone size 163.82 x 74.96 x 8.29 mm: calipers (item 6).
- Button, port, speaker, camera positions and corner radius: measure (items 1-5).
- AMPS 30 x 38 mm: the mount you buy.
- Filament softening points: spool maker's data sheet.
- PTFE hotend limit and 250 mm build height: Creality's Ender 3 Pro spec page.
- Print settings: your spool's label.
- Android "Stay awake": Developer options on the phone.
