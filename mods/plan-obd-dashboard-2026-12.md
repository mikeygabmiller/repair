# Plan: custom OBD live-data screen (started 2026-12-02)

Goal: a second screen showing live engine data, with a UI the owner controls and Claude
codes. Reversible: plugs into the OBD port, no drilling, no wire cutting.

## Decisions so far (chat 2026-12-02)
- **Adapter:** Vgate iCar Pro (BT3.0/BLE4.0) from Amazon, $34.99 in the owner's cart. Must
  be **BLE**: ESP32-S3 boards and Chrome's Web Bluetooth only talk BLE. Avoid adapters sold
  with an "exclusive app" (e.g. the UMEIJA BT 5.4 one): likely locked to their app
  (UNVERIFIED), so custom code can't use them.
- **Screen:** ESP32-S3 touch display. Owner's cart had a Hosyond 2.8" 240x320 IPS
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

## Open
- Owner's gauge list and style; which computer is available for the first USB flash.
