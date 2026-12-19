---
name: make-guide
description: Make or update a picture-and-video how-to guide for a job on the Accord (guides/<job>.md -> guides/<job>.html, never an artifact) - explains how the part works and why each step matters, with real photos, realistic AI images (never hand-drawn diagrams) and vetted YouTube links, in plain words a first-timer can follow. Use when the owner asks for a guide, walkthrough, explainer or "easy instructions" for a job.
argument-hint: "[job, e.g. spark plugs]"
---

# Make a guide

Job: $ARGUMENTS. Rules and format: `guides/README.md` (read it first). Worked example:
`guides/oil-change.md`.

## 1. Facts first
- Find the procedure in `procedures/README.md`. No procedure yet → write that first
  (it's the record; the guide only re-tells it). A DRAFT procedure makes a DRAFT guide:
  say so in the title line and keep every UNVERIFIED label.
- Every number comes from the procedure, `specs.md` or a cited source, with its label.
  Never a number from a video.
- Cite the manual only for what it actually says; a "why" you add yourself is a general
  principle, not "(OM p.X)". End with "What I couldn't verify".

## 2. Teach the "how it works"
One short section: what the part does, what wears out, what goes wrong if it's skipped.
One picture and a 2–4 question quiz. General principles only; no claim about where a
part sits on this car unless a source or owner photo shows it.

## 3. Steps
One action per step, short sentences, a `Why:` on every step, `Stop:` for danger,
`Check:` for how to tell it worked, `Tip (COMMUNITY):` for backyard tricks with why they
work (none on torque or safety-critical fasteners). Say how long and whether the car is
drivable during the job. Front matter `log: <schedule.csv key(s)>` adds the "Log this job"
box; parts and tools lists use `- [ ]` tick boxes; add an "If something goes wrong"
section after the last step (format: `guides/README.md`).

## 4. Pictures
- **Never hand-drawn diagrams** (owner's rule, 2026-12-16). Realistic AI images for
  general ideas only, no text in the image, looked at before use, saved in
  `guides/images/`, `kind: ai` (rules: `guides/README.md`, "Pictures"). Look at the built
  page at 400 px wide.
- Owner photos in `sources/photos/` that show this job → `photo` blocks. Next best: real
  photos of the same model and engine from iFixit (`kind: community`, credited; how-to in
  `guides/README.md`, "Pictures"). Honda service-manual drawings: trace them sharp with
  `tools/trace.py` (owner, 2026-12-19; never a blown-up scan). Missing shots →
  `photo-wanted` blocks (and the shot list goes in `V/owner-checklist.md`).
- Videos: search YouTube for 2003–07 Accord 2.4 videos of the job, confirm each with
  the oEmbed curl in `guides/README.md`, copy title and channel exactly. No start times
  unless the owner gave them. 1–3 videos, best first.

## 5. Build, check, publish
```bash
python3 tools/guides.py <job>
python3 tools/check.py
```
Fix every builder WARN (long sentence, missing Why, no pictures). Run the
`source-auditor` agent on the guide if it has torque specs, capacities, part numbers or
safety steps. Add the guide to the table in `guides/README.md`. **Never publish it as an
artifact** (owner's rule, 2026-12-16): the .html on `main` is the deliverable. Then
`/wrap-up`.
