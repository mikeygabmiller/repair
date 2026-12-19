# Factory service manual: drive belt pages, 2005 Accord L4-2.4L (charm.li, read 2026-12-16)

Operation CHARM (charm.li) hosts Honda's service manual text and drawings. Claude read
these pages on 2026-12-16. Quotes are exact; drawing labels were read from the images.
Honda's copyright: keep this file and the drawings out of any public version of the repo.

Base: `https://charm.li/Honda/2005/Accord%20L4-2.4L/Repair%20and%20Diagnosis/`
Belt pages: `Engine%2C%20Cooling%20and%20Exhaust/Engine/Drive%20Belts%2C%20Mounts%2C%20Brackets%20and%20Accessories/`

| Page (under the belt pages) | What it says |
|---|---|
| `Drive%20Belt/Testing%20and%20Inspection/` | "1. Inspect the belt for cracks and damage. If the belt is cracked or damaged, replace it. 2. Check that the auto-tensioner indicator (A) is within the standard range (B) as shown. If it is out of the standard range, replace the drive belt." |
| `Drive%20Belt/Service%20and%20Repair/` | "1. Move the auto-tensioner (A) to relieve tension from the drive belt (B), and remove the drive belt. 2. Install the new belt in the reverse order of removal." Drawing: wrench on the tensioner pulley bolt, handle pointing up, arrow = handle pushed clockwise (viewed from the belt end). |
| `Drive%20Belt/Diagrams/` | Location drawing of the belt end of the engine (perspective, not a flat routing chart). Shows which pulleys are grooved (P/S, alternator, crank, A/C) and smooth (tensioner, water pump). |
| `Drive%20Belt/Tools%20and%20Equipment/` | "Honda Serpentine Belt Wrench AST tool# HON1419 … Equipped with 14mm and 19mm, 12 point securing attachments … Works on most Honda applications" |
| `Drive%20Belt%20Tensioner/Testing%20and%20Inspection/` | "1. Check whether there is a change in the position of the auto-tensioner indicator before starring [sic] the engine and after starting the engine. If there is a change in the position, replace the auto-tensioner. 2. Check for abnormal noise from the tensioner pulley. If abnormal noise is heard, replace the tensioner pulley. 3. Remove the drive belt. 4. Move the auto-tensioner within its limit with the belt tension release tool in the direction shown. Check that the tensioner moves smoothly and without any abnormal noise …" Step 8: indicator aligned with the center mark, "Auto-tensioner spring torque 32.5 - 39.7 Nm (3.31 - 4.05 kgf.m, 23.9 - 29.3 lbf.ft)". |
| `Drive%20Belt%20Tensioner/Service%20and%20Repair/Tensioner%20Pulley%20Replacement/` | Remove belt, remove pulley bolt (A) and pulley (B), install in reverse. Drawing 746221782: bolt A "56 N·m (5.7 kgf·m, 41 lbf·ft)". |
| `Drive%20Belt%20Tensioner/Service%20and%20Repair/Drive%20Belt%20Auto-Tensioner%20Replacement/` | "1. Remove the drive belt. 2. Remove the power steering (P/S) pump without disconnecting the P/S hoses. 3. Remove the auto-tensioner. 4. Install the auto-tensioner in the reverse order of removal." Drawing 746143583: P/S pump, one bolt arrowed "8 x 1.25 mm 22 N·m (2.2 kgf·m, 16 lbf·ft)". Drawing 746149613: three tensioner bolts; the label "8 x 1.25 mm 22 N·m (2.2 kgf·m, 16 lbf·ft)" has arrows to **two** of them. The third has no value on this page. |

Other pages (base + path):

| Page | What it says |
|---|---|
| `Engine%2C%20Cooling%20and%20Exhaust/Cooling%20System/Water%20Pump/Testing%20and%20Inspection/` | "1. Remove the drive belt. 2. Turn the water pump pulley counterclockwise. Check that it turns freely. If it doesn't turn smoothly, replace the water pump. NOTE: … a small amount of 'weeping' from the bleed holes (A). This is normal. 3. Install the drive belt." So the water pump is **belt-driven** on this engine. |
| Water Pump Replacement (same section) | Drawing 765075152: "6 x 1.0 mm 12 N·m (1.2 kgf·m, 8.7 lbf·ft)", arrow to one bolt of those drawn. |
| `Steering%20and%20Suspension/Steering/Power%20Steering/Power%20Steering%20Pump/Service%20and%20Repair/Removal%20and%20Installation/` | Notes: "Make sure that the belt is properly positioned on the pulleys (B)." "Do not get power steering fluid or grease on the auto-tensioner, alternator, A/C compressor, and drive belt or pulley faces. Clean off any fluid or grease before installation." Drawing 1050214199: mounting bolts B (two, both arrowed) "22 N·m (2.2 kgf·m, 16 lbf·ft)"; outlet fitting bolts "6 x 1.0 mm 11 N·m (1.1 kgf·m, 8 lbf·ft)". |

Not found on charm.li: a flat belt-routing chart for the 2.4 L, the indicator range in
millimeters (only the drawing), and the third auto-tensioner bolt's torque.

Original scans used in the belt guide, saved 2026-12-19 in `charm-drawings/` (downloaded
2026-12-16) and traced sharp by `tools/trace.py` into `guides/images/drive-belt-honda-*.svg`:
680526525 (location drawing, Diagrams page; guide uses the belt area, crop
385,690,650,1035) → `-loc`; 680325802 (indicator, Testing and Inspection) → `-ind`;
680397281 (release, Service and Repair) → `-rel`; 1050220734 (belt seated, P/S pump page)
→ `-seat`; 746221782 (tensioner pulley bolt) → `-tpb`; 764829124 (water pump bleed holes)
→ `-wp`.
