# Guides: picture-by-picture how-tos

A guide is the friendly version of a procedure: it explains **how the part works and why
each step matters**, shows it with drawings, photos and videos, and breaks the job into
one-action steps a first-timer can follow. Anyone with this car should be able to pick it
up cold.

- Source: `guides/<job>.md` (written by hand, format below).
- Page: `guides/<job>.html`, built by `python3 tools/guides.py`. Never edit the .html.
- The matching `procedures/accord-2005-<job>.md` stays the **record**. A guide may only use
  facts that are in the procedure, `specs.md` or a cited source; if they differ, the
  procedure wins and the guide gets fixed.
- New guide: run `/make-guide <job>`; it walks these steps.

| Guide | Page | Procedure it follows |
|---|---|---|
| Oil and filter | `oil-change.html` | `accord-2005-oil-change.md` |

## Writing rules

The goal is "easy enough for a 5-year-old to follow" in **how it reads**. Kids still
don't do car work: safety steps, torque specs and source labels never get simplified away.

1. **One action per step.** If a step has "and then", split it.
2. **Short sentences.** Under 25 words; the builder warns past that. Everyday words:
   "loosen" not "break torque"; name a part the first time with what it does ("the drain
   bolt, the plug at the bottom of the oil pan").
3. **Every step gets a `Why:`.** The reason teaches the principle, so the reader can
   handle the version of the job the guide didn't cover.
4. **Show, don't describe.** Each tricky step gets a drawing, a photo or a video moment.
5. **Same sourcing rules as everything else** (CLAUDE.md): every number labeled
   VERIFIED / COMMUNITY / UNVERIFIED with its source. `tools/check.py` checks guides the
   same way it checks procedures.
6. **Shop method first.** A backyard trick goes in a `Tip (COMMUNITY):` box and says why
   it works. No tricks on torque or safety-critical fasteners.
7. Open with **How it works** (what the part does, one diagram, a short quiz), then
   **Before you start** (parts, tools, videos), **The steps**, **After the job** (log it), and **What I couldn't verify** (each
   unverified item and the free place to check it).

## Format

Front matter, then Markdown. `## Heading` makes a section (and a jump link at the top);
`### Step: <title>` makes a numbered step card with a tick box (ticks are saved on that
phone only).

```
---
title: Change the oil and filter
car: 2005 Accord EX, 2.4 L 4-cylinder (K24A4), automatic
procedure: procedures/accord-2005-oil-change.md
time: About 1 hour (estimate)
level: Easy
drivable: Yes, once the new oil is in
---
```

A paragraph starting with one of these words becomes a coloured box:

| Start with | Box | Use for |
|---|---|---|
| `Why:` | blue | The reason for the step (every step) |
| `Stop:` | red | Danger, or a mistake that breaks something |
| `Check:` | green | How to tell it worked |
| `Tip (COMMUNITY):` | yellow | Backyard trick, with why it works |
| `Source:` | small grey | Where a step came from, when not inline |

Blocks (fenced with three backticks and the block name):

- **`diagram`**: `file:` an SVG in `guides/diagrams/`, `caption:`. Drawn by Claude as a
  *schematic* ("how it works"), marked "Drawing, not to scale." on the page. A diagram
  never claims where a part sits on this car unless a source or an owner photo shows it.
  Draw phone-first: viewBox about 380 wide, stacked panels, text 14 px or more, colours
  that read on light and dark (fixed fills, `currentColor` for lines and text).
- **`photo`**: `file:` path from the repo root (owner's photos live in
  `sources/photos/`), `caption:`. The builder shrinks it to 1200 px and embeds it.
- **`photo-wanted`**: `what:` the shot to take next time. Shows a dashed box, so the guide
  gets better each time the job is done.
- **`video`**: `id:` (the 11 characters after `v=`), `title:`, `channel:`, `watch:` what to
  look for, optional `start:` / `end:` (`m:ss`), `note:` with the COMMUNITY label.
- **`quiz`**: `Q:` / `A:` lines. Tap to reveal. Checks the reader understood the "how it
  works" part.

## Videos

- **They are COMMUNITY sources**: good for seeing where a part is and how it moves,
  **never for numbers**. Prefer videos of the same generation (2003–07) and engine
  (2.4 K24); say in `note:` when it's a V6 or a different year.
- **Confirm the video exists** before adding it:
  `curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json"`
  returns its real title and channel. Copy those exactly.
- **Claude can't watch videos.** Add `start:`/`end:` only when the owner (or a transcript)
  gave the time; otherwise leave them out and say "Not watched by Claude" in `note:`.
- **Videos are tap-to-open cards** that start YouTube (the app, on a phone) at `start:`
  when given. In-page players only work when the page is served from a web address;
  a downloaded .html file gets YouTube's "Error 153" instead (tested 2026-12-16). For a
  copy served from a web address, `python3 tools/guides.py --players` builds the page with
  players (don't commit that build; the cards version is the one on `main`).

## Publishing: never as an artifact

**Owner's rule (2026-12-16): guides are never made into claude.ai artifacts.** Don't
publish, republish or offer to. The guide is the `guides/<job>.html` file on `main`: the
owner opens it from the repo (download the file from GitHub and open it in a phone or
computer browser; GitHub's own viewer shows the code, not the page). Pages hold no VIN or
personal details, but keep them private like the rest of the repo until the "before
going public" list in CLAUDE.md is done.
