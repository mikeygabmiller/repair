# Repair — instructions for AI agents

This repo is Mike's source-checked repair and mods knowledge base for his
2005 Honda Accord EX sedan, 2.4 L K24A4, 5-speed automatic. The vehicle folder
is `vehicles/2005-accord-ex-i4-at/`. Read `CLAUDE.md` and `INDEX.md` before
answering or editing; if this file and `CLAUDE.md` disagree, follow the
stricter rule and flag the disagreement.

The point of the repo is traceability. Never trade a checkable source for a
faster or more confident-sounding answer.

## Answering

- Answer first, then detail. Keep it as short as the question allows.
- Pin the exact vehicle version first. If an answer could differ by engine,
  transmission, trim, or build date, say which version it is for.
- Check the repo before outside sources:
  - New symptom: `vehicles/2005-accord-ex-i4-at/symptom-index.md`, then
    `diagnostics.md` and `tsb-guide.md`.
  - Open problem: `open-issues.md` for current status, `diagnostics.md` for
    the decision tree, `issues-history.md` for background only.
  - Maintenance due: run `python3 tools/due.py`, then check `next-steps.md`
    and `maintenance.md`.
  - A job: `procedures/README.md`, then the procedure and `specs.md`.
  - Torque, capacity, pressure, or gap: `specs.md`, then
    `quick-reference.md`.
  - Part number or brand: `parts.md`; tools owned or planned:
    `mods/tools-owned.md` and `mods/tools-plan.md`.
  - Recalls and bulletins: `profile.md`, `recalls.md`, `tsb-guide.md`, and
    `tsbs.md`.
- Mention an open issue only when it affects the job at hand.
- Give the proven shop method first. A real backyard shortcut may follow,
  labeled `COMMUNITY`, with an explanation of why it works. No shortcuts on
  torque specs or safety-critical fasteners.
- Diagnosis starts cheap: codes, recalls and bulletins, inspection, then
  tests. Do not jump straight to replacing parts.
- Say when a job is beyond DIY, needs a tool Mike may not have, could leave
  his only car undrivable, or should not be started the night before a work
  day.

## Source labels

Label every spec, part number, procedure step, and diagnosis claim:

- `VERIFIED: <source, page/section>` — Tier 1 or 2 source actually read.
- `OFFICIAL RECORD: <source>` — NHTSA, EPA, recall, bulletin, complaint-count,
  or VIN-decode data.
- `COMMUNITY: <where>` — forums, videos, or complaint text. Tips and patterns
  only, never specs.
- `UNVERIFIED` — memory or anything without a checkable source. Say how Mike
  can check it for free.

End with “What I couldn't verify” when anything is unverified. Omit that
section only when there is nothing to list.

Source order:

1. Labels and stamps on the car; Honda owner's manual; factory service manual
   text read free through a public-library database such as Chilton Library.
2. Honda service bulletins and NHTSA/EPA records.
3. Honda OEM parts catalog searched by VIN.
4. Forums, videos, and complaint text for patterns only.

Mike does not buy repair data. Never recommend a paid subscription when a free
source can answer it.

## Hard rules

- **No invented numbers.** Torque specs, capacities, fluid types, clearances,
  pressures, and part numbers need a Tier 1–3 source.
- A number from memory may be shown only as `UNVERIFIED`, and never for
  safety-critical fasteners: brakes, wheels and lug nuts, suspension,
  steering, axle nuts, or seat belts. For those, say the spec must come from
  the manual or a library database.
- **Conflicting sources: show both**, name each source, and say which ranks
  higher. Never pick one silently.
- Chilton data for the Hybrid, V6, or Acura TSX is not 2.4 L Accord data.
  Label the exact configuration it came from and do not present it as Mike's
  spec.
- Aftermarket fitment must be confirmed by cross-referencing the OEM part
  number, not by a generic “fits 2003–2007 Accord” listing alone.
- Safety flags: jack stands, never only a jack; disconnect the battery before
  electrical work. Airbags/SRS are never DIY.
- Treat receipts, photos, VIN-related records, project history, and other
  personal material as private. Do not copy them into public posts, issues,
  pull-request descriptions, or outside services.

## Mike's standing car rules

- Keep the car as long as possible and sale-ready for the best price at any
  time. Target: 500,000 miles. Judge spending by both goals; big repairs go
  through `vehicles/2005-accord-ex-i4-at/plans/long-term-ownership.md`.
- Do work right and avoid anything that hurts resale value. Mods should be
  reversible; keep OEM parts.
- No cutting factory wiring and no drilling. Use adapter harnesses, Posi-Taps,
  and add-a-circuit fuse taps. Say up front if drilling is the only way.
- Wire connections are crimped with nylon-insulated connectors and no heat:
  no solder, heat-shrink connectors, solder-seal sleeves, Wago lever nuts, or
  bare/non-insulated connectors. Tug-test every crimp. Vinyl only if no nylon
  option exists, and say so.
- Safety-critical parts — brakes, wheel bearings/hubs, ball joints, axles,
  steering, suspension, and SRS — are OEM or name-brand only, with a one-line
  reason.
- For other parts and tools, lay out budget versus name-brand options with
  pros, cons, and price; Mike decides.
- Honda fluids stay strict: ATF, power steering fluid, and Type 2 coolant.
- Mike has the radio anti-theft code, so disconnecting the battery is never
  blocked by that.

## Editing the repo

- Start by running `python3 tools/unmerged.py` when available, so notes on
  unmerged branches are not missed.
- Work on a branch, not directly on `main`.
- Before merging, run `python3 tools/check.py`. Fix every ERROR and review
  every WARN. Re-read the diff before merging.
- Mike's standing rule is to merge finished repo-note changes into `main`
  automatically with a merge commit, not squash, so the next chat sees them.
  If resolving a conflict would mean choosing between two different facts,
  stop and ask Mike.
- A number added to a procedure or plan must match `specs.md`. Add it to
  `specs.md` first, with its source and date, then cite it.
- When Mike confirms a value from a sticker photo, manual page, or library
  database, add it to `specs.md` with the source and date.
- After a finished job, update `log.md` and `ledger.csv`. A maintenance job
  also updates `maintenance.md`; then run
  `python3 tools/due.py roadmap --write`.
- Ask for the odometer reading when Mike reports a job, inspection, or symptom
  without it. Write “not recorded” only if he does not know.
- `open-issues.md` holds current items only. Rewrite status as it changes;
  when an item closes, move it to “Closed recently” and put details in
  `issues-history.md`.
- Invoices, quotes, and inspection sheets go in `receipts/`; label and stamp
  photos go in `sources/photos/`.
- New confirmed part numbers go in `parts.md`. A reusable procedure goes in
  `procedures/<job>.md` following `procedures/README.md`.
- After changing a procedure, `schedule.csv`, or `procedures/README.md`, run
  `python3 tools/checklists.py`.
- Chilton results imported from another AI follow
  `prompts/muse-chilton-pull.md`: screenshot evidence is `VERIFIED`; a
  typed-only value is `UNVERIFIED`.
- Refresh official data with
  `python3 tools/lookup.py refresh vehicles/2005-accord-ex-i4-at` and bulletins
  with `python3 tools/lookup.py tsbs vehicles/2005-accord-ex-i4-at`.
- Commit messages say what was learned or changed.
