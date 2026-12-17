# Plan: custom OBD live-data screen (started 2026-12-02)

Goal: a second screen showing live engine data, with a UI the owner controls and Claude
codes. Reversible: plugs into the OBD port, no drilling, no wire cutting.

## Decisions so far (chat 2026-12-02)
- **Adapter:** Vgate iCar Pro (BT3.0/BLE4.0) from Amazon, $34.99 in the owner's cart. Must
  be **BLE**: ESP32-S3 boards and Chrome's Web Bluetooth only talk BLE. Avoid adapters sold
  with an "exclusive app" (e.g. the UMEIJA BT 5.4 one): likely locked to their app
  (UNVERIFIED), so custom code can't use them.
- **Screen (first idea, replaced below by the Moto G Play):** ESP32-S3 touch display. Owner's cart had a Hosyond 2.8" 240x320 IPS
  ESP32-S3 ($20.99); a 4.3" 800x480 IPS capacitive (Elecrow CrowPanel Advance or Waveshare
  ESP32-S3-Touch-LCD-4.3) is the better-looking option. Exact model still to confirm.
- **First step:** test on the owner's Android phone (Chrome Web Bluetooth) to learn which
  PIDs the car answers and how fast, then port the layout to the ESP32 screen.
- Fallback screens discussed: onn. 7" tablet (Walmart, $59), Moto G Play prepaid ($29.88).
- **Screen (owner, 2026-12-02): Moto G Play (2024), no SIM, landscape, always on USB
  power.** Printed gauge-pod housing with swappable dovetail mounts: `dash-pod-print/README.md`.
  Waiting on the owner's phone and vent/cup-holder measurements.

## Car facts that shape the build
- 1998–2007 Accord is **K-Line (ISO 9141-2) only, no CAN** (OFFICIAL RECORD: Honda bulletin
  PDF on static.nhtsa.gov, odi/tsbs/2017, found by web search 2026-12-02; not in `tsbs.md`). K-Line is slow: show 4–6 values, not 20.
- Generic OBD gives Mode 01 engine data only. Transmission temp, ABS, SRS: Honda-specific,
  not expected (UNVERIFIED).
- Battery drain is an open issue: unplug the adapter when parked until its sleep draw is
  measured.
- Mount: never on the passenger-side dash top (airbag zone); vent or cup-holder mount
  (`dash-pod-print/`).

## MADDOX
Keep it for now: it read the car's SRS and ABS codes, which the Vgate likely can't. Return
window ends 2027-01-16 (`tools-owned.md`).

## Route chosen (owner, 2026-12-02): dedicated phone
Moto G Play 2024 prepaid (Walmart, $29.88), no SIM, no Google account, locked to
the dashboard with app pinning, printed housing (separate chat). Adapter: Vgate iCar Pro
BT3.0/BLE4.0 (Amazon, due Thu 2026-12-03). Dashboard = web app in Chrome (Web Bluetooth).
ESP32 screens set aside.

**Screen changed (owner, 2026-12-02, later): a spare iPhone, not the Moto G Play** ("the
Moto isn't an option right now"). Frameo in the car was considered and advised against: no
Bluetooth expected, no battery (reboots every start), too big to mount without blocking
the view, heat. It stays the home wall screen. What changes with an iPhone:
- **No Web Bluetooth in Safari or Chrome on iOS.** The dashboard runs in **Bluefy – Web BLE
  Browser** (free; App Store listing says iOS 12.0 or later, site must be HTTPS; the
  Netlify app is). Whether Bluefy talks to the Vgate is UNVERIFIED: test it.
- The Vgate iCar Pro is dual BT3.0/BLE4.0; iOS uses only BLE. Connect from inside the app,
  not from iOS Bluetooth settings (COMMUNITY).
- Lock to one app with iOS **Guided Access** (Settings → Accessibility), Auto-Lock off.
- Old iPhone battery plugged in on every drive in a hot car: check it isn't already swollen
  (screen lifting, phone rocks on a table) before mounting.
- `dash-pod-print/` was drawn for the Moto G Play's outline: it needs the iPhone's model
  and size before printing.
- Test order when the Vgate arrives (Thu 2026-12-03): (1) Car Scanner on the iPhone with
  the Vgate, engine running, to prove adapter + car + phone; (2) the Accord Dash app in
  Bluefy. Free fallback to try: Car Scanner on the Eonon head unit (UNVERIFIED that its
  Bluetooth lets apps reach the Vgate).
- Still needed from the owner: iPhone model and iOS version (Settings → General → About).

## App answers (owner's questionnaire, `mods/obd-app-questionnaire.html`, 2026-12-02)
- Landscape, always on every drive, mount spot undecided. Wants lots of info, "as many as fit".
- **Rated all 8 design concepts "Nope", no favorite.** Next: ask for a photo or
  description of a look they like before designing. Wants swipe between 2–3 layouts,
  smooth animation, Orbitron ("Sci-fi") numbers, auto night theme, stands out (no
  dash-light match).
- Gauges, must: coolant temp, estimated MPG, check-engine code count. Nice: speed,
  battery voltage, throttle. Skip on screen: RPM, IAT, load, trims, timing, MAP, O2,
  clock, trip, averages, peaks. mph/°F.
- Pages: Drive, Diagnostics, Car health check, Maintenance (oil countdown). Open last used.
- Warnings (all by **voice**, also at night): coolant hot, low voltage, charging high,
  check-engine on, fuel trims way off, hard acceleration/overrev. The app must still read
  RPM and trims in the background for these. Limits come from `specs.md`/owner's manual
  only; overrev needs a verified redline.
- Diagnostics: read and clear engine codes (confirm step; warn that clearing resets
  readiness monitors), plain-English meaning, freeze frame, readiness monitors, save
  codes with date and mileage. Engine computer only; never clear SRS.
- Record every drive automatically; export file for Claude; graphs afterward.
- Auto-connect, screen stays on, name splash (no text given), tap gauge = fullscreen,
  0–60 timer. Edit lock while moving: owner said no (Claude advised yes, for safety).
- "notifications?" in the free text: meaning unclear, ask.

## Framework (owner, 2026-12-02): same one as the home wall screen
The owner wants the car screen built on the framework made for the home wall screen
(Frameo frame, dashboard repo): swipe pages, a theme per page (6 themes) and a section
list per page, all changeable by the owner. Mockup: https://claude.ai/artifact/Wwisc5rnTw7oPrQdaHzGhp.
This replaces picking from fixed design concepts: the owner sets the look himself.
- One shared engine (pages, sections, themes, settings), two screens. The car adds OBD
  sections (coolant, est. MPG, check-engine count, speed, voltage, throttle, codes,
  readiness, drive log); the wall adds business sections.
- The car app talks to the Vgate itself (Chrome Web Bluetooth, BLE). The wall frame
  can't: no Bluetooth expected, old browser.
- OBD sections work with no internet. Business sections in the car (next job, drive
  time) need the owner's phone hotspot; they show "offline" without it.
- Driving rules: no texting page in the car; settings and page edits locked while the car
  is moving (speed PID above 0). Washington's distracted-driving law (RCW 46.61.672)
  allows only a single touch on a mounted device while driving (UNVERIFIED wording: read
  the RCW before relying on it).
- Order: (1) Vgate on the owner's phone: which PIDs answer and how fast; (2) shared
  engine in the dashboard repo; (3) wall screen; (4) car screen, same engine, OBD sections.

## Head unit as the gauge screen (owner asked, 2026-12-03)
Owner asked whether the Eonon can show the gauges and codes and replace the MADDOX.
- Gauges on the Eonon: possible only if its Bluetooth lets Android apps reach the Vgate.
  Eonon lists its own separate Bluetooth module (`plan-head-unit-2026-10.md`); on many
  Android head units that module handles phone/audio only (COMMUNITY, UNVERIFIED for this
  unit). Test on Vgate day: Car Scanner on the Eonon first, then the Accord Dash app in
  Chrome on the Eonon (Android, so Web Bluetooth may work there, unlike the iPhone).
- If it works: gauges share the screen with maps/music; whether split screen works while
  CarPlay/Android Auto is running is UNVERIFIED. Spare iPhone stays the fallback.
- MADDOX: keep until the Vgate is shown to read SRS and ABS on this car (see above).
- **2026-12-03: Vgate arrived; owner installing Car Scanner on the Eonon. Owner's plan:
  Vgate replaces the MADDOX, return the MADDOX, accept losing SRS/ABS reads.** Claude's
  advice: fine in principle (the dealer reads SRS with a Honda tool anyway; ABS on this
  car is checked by the light after the bearing job), but hold the return until close to
  2027-01-16 and only after: (1) the Vgate reads the same engine codes the MADDOX shows;
  (2) Car Scanner's SRS/ABS reach on this car is tested, not assumed; (3) the adapter's
  parked draw is measured or the habit of unplugging it is set. Ask HF whether the opened
  item takes a restocking fee and whether the $12.99 plan refunds separately.
- **2026-12-03 (owner): Car Scanner on the Eonon connected to the Vgate.** So the Eonon's
  Bluetooth does let apps reach the adapter (answers the open question above). Eonon's
  stock OBD app is "Torque scanner" (owner); not used. Still to test: protocol shown,
  codes vs MADDOX, SRS/ABS reach, PIDs and refresh rate.

## ESP32 5" dash-corner screen (handoff from another chat, owner pasted 2026-12-04)
Plan as pasted: Hosyond 5" ESP32-S3 800x480 capacitive touch (~$30, Amazon), Arduino +
LVGL, BLE to the Vgate, 5 V USB, printed case, mounted on the dash corner left of the
steering wheel. Pages: gauges, codes (03/07/0A, freeze frame, clear with hold-to-confirm),
readiness, check-engine alert. Budget ~$50. Brings the ESP32 back after it was set aside.
Corrections Claude made against the repo:
- Car: 2005 Accord EX-L, 2.4 L, automatic. K-Line only (above): 4–6 gauges max.
- Gauges already picked in the questionnaire: coolant, est. MPG, check-engine count; then
  speed, voltage, throttle. **No boost**: the 2.4 is not turbocharged.
- Est. MPG: works from MAF (PID 0x10) if the car reports it, else a speed-density guess
  (see `dash-app/README.md`). Which one this car gives: test.
- Voltage: ELM327 `AT RV` reads it at the adapter on any car; PID 0x42 may not exist on a
  2005 (UNVERIFIED).
- Permanent codes (Mode 0A): expect nothing on a 2005 (requirement started around the
  2010 model years: UNVERIFIED). The app must treat "NO DATA" as normal.
- "OK to leave the Vgate plugged in": conflicts with the rule above (unplug when parked
  until its sleep draw is measured). Repo rule stands.
- Power: front accessory sockets, fuse #9 15 A (`quick-reference.md`). Whether they go
  dead with the key off is UNVERIFIED: test with a charger's LED.
- Mount: driver-side dash corner widens the A-pillar blind spot (pedestrians on left
  turns) and may block the side vent. Curtain airbags on this car: UNVERIFIED; look for
  "SRS AIRBAG" on the A-pillar trim and check the owner's manual SRS section.
- Board: LVGL at 800x480 needs PSRAM; confirm the listing says 8 MB PSRAM before buying.
- Code: ELMduino takes any Arduino `Stream`, so a small BLE-to-Stream wrapper lets it run
  over the Vgate's BLE link (UNVERIFIED until tested).
- Still needed: owner's call on whether this replaces or adds to the Eonon (already
  connects to the Vgate), dash-corner measurement, nRF Connect UUID screenshot.

## No phone or tablet (owner, 2026-12-15)
Owner wants a dedicated screen, not a phone or tablet, with the same customizable pages,
themes and sections. Owner also asked about replacing the factory cluster with a digital
one; Claude advised against it (odometer likely stored in the cluster, a resale problem;
SRS/ABS warning lights on an unproven screen). Options laid out, owner to pick:
- **Raspberry Pi 5 2GB + official Touch Display 2** runs the same Accord Dash web app in
  Chromium full-screen, so it is the only route with *identical* customization. Prices
  (2026-12-15 search): Pi 5 2GB $77.50 (Phoronix, Oct 2026 increase); Touch Display 2
  $40 (5") or $60 (7") (raspberrypi.com product page). Plus microSD, USB-C car power,
  printed case: about $150–175 total (UNVERIFIED until listings are checked). Downsides:
  20–40 s boot (UNVERIFIED), power cut at key-off can corrupt the SD card unless the
  system is read-only (overlay file system) or a UPS board shuts it down cleanly. Web
  Bluetooth on Linux Chromium may need a flag (UNVERIFIED); fallback is a small local
  bridge program.
- **ESP32-S3 5" screen** (the 2026-12-04 handoff, ~$30–50): instant on, no shutdown
  issue, cheapest. Same pages/themes/sections idea, rebuilt in LVGL; layout edited from a
  settings page the ESP32 serves over its own Wi-Fi (at home, phone as a remote only).
  Weaker on voice warnings and drive-log export.
- **Eonon head unit** (free, already connects to the Vgate): not a phone or tablet, but
  shares the screen with maps and music.
- Power: accessory socket so it is off when parked (battery drain is open); whether the
  sockets switch off with the key is still to test.

## Lead candidate: Elecrow CrowPanel Advance 7.0 (owner asked how it would work, 2026-12-15)
Owner noted $40 9" CarPlay screens; Claude explained they run locked firmware and need no
separate computer, so the nearest programmable equal is a 7" ESP32-S3 panel. Specs from
Elecrow's product page and RobotShop, read 2026-12-15:
- Price: "As low as $36.90" (Elecrow, no case); RobotShop $63.00, backorder.
- ESP32-S3, 8 MB PSRAM, 16 MB flash (enough for LVGL at 800x480). 2.4 GHz Wi-Fi, "Bluetooth
  5.0 and BLE". IPS capacitive touch, 800x480, 178° viewing angle.
- Speaker port + amplifier, microphone, SD card slot (RobotShop), RTC, battery charge
  management, swappable wireless module (not needed). Arduino IDE / ESP-IDF / PlatformIO, LVGL.
- "The version currently on sale is V1.4"; Elecrow says some V1.4 code "is not universal
  and is still being updated".
- **Not listed:** brightness, power input (voltage/connector/current), operating
  temperature, dimensions, mounting holes, case options. Check before buying.
**Basic 7.0 (owner asked, 2026-12-15)**, Elecrow page DIS08070H-1, read 2026-12-15: "As
low as $24.90"; ESP32-S3-WROOM-1-N4R8 (4 MB flash, 8 MB PSRAM); "Display Type: TN Panel";
capacitive touch; speaker connector (8 Ω 2 W speaker recommended, sold separately); TF card
slot; "External power supply: DC5V-2A"; "Working Temperature: -20℃～70℃". Brightness and
viewing angle not listed. Works for the project; Claude still recommends the Advance (IPS)
because the screen is viewed off-angle from the driver's seat and TN washes out.
**Owner's pick (2026-12-15): Basic 7.0 from Amazon** (2-day delivery; owner couldn't find a
good source for the Advance: Elecrow ships direct, RobotShop backorder). To offset TN:
tilt the pod toward the driver, high-contrast theme. Speaker is phase 2.
Case and mount without 3D printing (owner asked, 2026-12-15): Elecrow's own case option or
an acrylic sandwich; PVC foam board (Sintra) box wrapped in vinyl; a universal tablet clamp
holding the panel on a backing plate; or have the pod printed by a library or print service.
Mount lead: **ProClip Angled Dash Mount High, part 853200, $44.99, listed for 2003–2007
Accord** (ProClip product listing via search, 2026-12-15): clips into dash seams, no drilling,
angled toward the driver (helps the TN screen). ProClip also lists a center mount, 853581
(Winparts listing). Fit next to the Eonon and weight limit for a 7" panel: UNVERIFIED, ask
ProClip. Seat-bolt bases ruled out for now (seat bolts are safety-critical fasteners and the
SRS light is open).
**Owner, 2026-12-15 (later): wants tablet-easy setup (runs the existing web app), turns on
with the car, dash only.** Asked about a DIGITHINK 7" Android 14 tablet ("8GB" = 3 GB real
RAM + 5 GB virtual; brand unknown). Claude's options: (A) cheap Android tablet as a kiosk:
dashboard installed from Chrome as a home-screen app, Android app pinning, MacroDroid
"power connected → screen on + open dash / power removed → screen off" (UNVERIFIED on
Android 14); kiosk browsers like Fully Kiosk use WebView, which has no Web Bluetooth, so the
app must run in Chrome. Lithium battery in summer heat is the catch. (B) Raspberry Pi kiosk:
no battery, boots with the key, Chromium full screen, nothing else on it; Claude writes the
setup. Recommended B for the car long term, A if the owner accepts bringing the tablet in on
hot days.
**Owner, 2026-12-15: tablet route, vent-clip mount.** Vent clip: hook-style clamp with a
support leg resting on the dash, rated above the tablet + case weight; center or driver
vent only; slat size/direction still unmeasured (`dash-pod-print/` page 3). Wi-Fi: only for
setup, app updates and moving drive logs off; before leaving Wi-Fi, download the offline
text-to-speech voice and turn off auto-updates. OBD runs over Bluetooth with no internet.
How it would work: Vgate (BLE) → CrowPanel firmware (Claude writes, LVGL) with the same
pages/themes/sections idea; edits on screen (locked while moving) or from a settings page
the panel serves over Wi-Fi at home; voice warnings from clips on the SD card through a
small speaker; drive log on SD, downloaded over Wi-Fi; first flash by USB from a computer,
later updates over Wi-Fi. Power from the accessory socket (USB). Mount spot and size
template still needed (7" is big).

## Tablet ordered, native app (owner, 2026-12-17)
Owner ordered a 7" Android tablet and a holder (model, price and Android version not yet
given). Software: **native Android app** chosen over the Chrome web app, because Chrome asks
for the device list on every start (no tap-free reconnect confirmed). Built and documented in
`dash-app/README.md` ("Android app"). Downsides told to the owner: installed from a file, not
the Play Store (Google's developer-verification rules started 2026-09-30 in four countries,
planned worldwide in 2027; ADB installs reported exempt; COMMUNITY/news, check Google's FAQ),
updates are manual, and the signing key must never be lost.
First-day checks on the tablet: install, pick the Vgate, engine codes vs MADDOX, whether the
screen wakes when the car powers the tablet, whether the power socket goes off with the key.

## Main screen contents and designs v3 (owner, 2026-12-17)
Light row: generic OBD on this K-Line car gives only the check-engine status; high beams,
signals, doors, belts, oil pressure etc. are not reachable without tapping cluster wires
(possible later add-on). Owner approved Claude's pick plus a big digital speed; details and the
6 style mockups in `obd-designs-v3/README.md`. Update speed: K-Line, one reading at a time;
fast-poll only throttle/vacuum/speed; expected 4–8 updates/s for those (UNVERIFIED: the app
will show a live updates-per-second readout). Next: owner picks a style, then it goes into the app.
Owner passed on all 6 v3 styles; brief for round 2: black, mph in the middle, glanceable,
modern-retro dials + digital. Round 2: `obd-designs-v4/README.md`.
Owner liked v4 #5 Drum and #6 Nixie and asked for more versions: `obd-designs-v5/README.md`.

## Open
- Tablet model, Android version, price (ledger row). Whether the power socket goes off with the key
  (the app's car-on/car-off logic depends on it).
- Owner's pick for the no-phone screen (above): settled, tablet. Whether the owner has a computer for the
  first USB flash.
- Vgate's BLE service UUID (nRF Connect screenshot) before the ESP32 code can connect.
- Meaning of "notifications?".
- Estimated MPG accuracy on this engine (UNVERIFIED; test once connected).
- Whether Car Scanner + Vgate reads Honda SRS/ABS (decides the MADDOX return by 2027-01-16).
