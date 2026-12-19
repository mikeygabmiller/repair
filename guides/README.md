# Guides: picture-by-picture how-tos

A guide is the friendly version of a procedure: it explains **how the part works and why
each step matters**, shows it with realistic pictures and videos, and breaks the job into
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
| Serpentine (drive) belt | `drive-belt.html` | `accord-2005-drive-belt.md` |

## Writing rules

The goal is "easy enough for a 5-year-old to follow" in **how it reads**. Kids still
don't do car work: safety steps, torque specs and source labels never get simplified away.

1. **One action per step.** If a step has "and then", split it.
2. **Short sentences.** Under 25 words; the builder warns past that. Everyday words:
   "loosen" not "break torque"; name a part the first time with what it does ("the drain
   bolt, the plug at the bottom of the oil pan").
3. **Every step gets a `Why:`.** The reason teaches the principle, so the reader can
   handle the version of the job the guide didn't cover.
4. **Show, don't describe.** Each tricky step gets a picture or a video moment.
   **No hand-drawn diagrams, ever** (owner's rule, 2026-12-16): pictures are real photos
   or realistic AI images (see "Pictures" below).
5. **Same sourcing rules as everything else** (CLAUDE.md): every number labeled
   VERIFIED / COMMUNITY / UNVERIFIED with its source. `tools/check.py` checks guides the
   same way it checks procedures.
6. **Shop method first.** A backyard trick goes in a `Tip (COMMUNITY):` box and says why
   it works. No tricks on torque or safety-critical fasteners.
7. Open with **How it works** (what the part does, one picture, a short quiz), then
   **Before you start** (parts, tools, videos), **The steps**, **If something goes wrong**,
   **After the job** (log it), and **What I couldn't verify** (each unverified item and
   the free place to check it).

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
log: oil,oil-filter
---
```

`log:` adds a **Log this job** box at the end (heading id `log-this-job`): the owner fills
in date, odometer, cost and parts, and copies one block into the chat with the `ledger.csv`
row(s) and the real time each part took (from when each step was ticked). Its value is the
`schedule.csv` key(s), comma-separated, the same keys the checklists page uses; the builder
warns on a key that isn't in `schedule.csv`. A job with no schedule key: add
`log-kind: repair` (or `mod`) and put a short item name in `log:`.

Every page with steps also gets, with nothing to write: a **Next: step N** button in the
top bar (first unticked step), **Keep screen on** (hidden where the phone can't),
**Bigger text**, **Start over** (tap twice), tap-any-picture full screen with tap-to-zoom,
and a print layout. A list item written `- [ ] text` becomes a tick box (shopping and tool
lists); it is saved like the steps but doesn't count toward the step bar. Add an
**If something goes wrong** section (symptom → first thing to do, each labeled) after the
last step.

Long jobs: group the steps under `## Part N: <what>` headings (step numbers keep counting)
and open with a short "at a glance" list linking each part. A jump link inside the page is
`[text](#heading-id)`: the id is the heading in lower case with every run of other
characters turned into `-` (`## Part 2: Take the old belt off` → `#part-2-take-the-old-belt-off`).
Example: `drive-belt.md`.

A paragraph starting with one of these words becomes a coloured box:

| Start with | Box | Use for |
|---|---|---|
| `Why:` | blue | The reason for the step (every step) |
| `Stop:` | red | Danger, or a mistake that breaks something |
| `Check:` | green | How to tell it worked |
| `Tip (COMMUNITY):` | yellow | Backyard trick, with why it works |
| `Source:` | small grey | Where a step came from, when not inline |

Blocks (fenced with three backticks and the block name):

- **`photo`**: `file:` path from the repo root, `kind: real` or `kind: ai`, `caption:`.
  `kind: honda` = a Honda factory service-manual drawing. **Owner, 2026-12-19: use them as
  the source of truth, but as sharp copies, not blown-up fuzzy scans.** Save Honda's
  original scan in `sources/charm-drawings/<charm image id>.png`, then trace it:
  `python3 tools/trace.py sources/charm-drawings/<id>.png guides/images/<job>-honda-<name>.svg
  [--crop x0,y0,x1,y1]` (needs `apt-get install -y potrace`). The trace follows Honda's own
  pixels, so nothing is redrawn by hand. Claude's colored marks (circles, numbers, labels)
  go between the `<!-- marks -->` comments in the .svg, in the original's pixel
  coordinates; re-tracing keeps them. Compare the trace with the original before using it.
  The builder embeds an .svg as-is (sharp at any zoom) and shrinks other pictures to
  1200 px JPEG; `kind: ai` adds the "AI image: not your car" badge. A `diagram` block is
  refused (no hand-drawn diagrams).
- **`photo-wanted`**: `what:` the shot to take next time. Shows a dashed box, so the guide
  gets better each time the job is done.
- **`video`**: `id:` (the 11 characters after `v=`), `title:`, `channel:`, `watch:` what to
  look for, optional `start:` / `end:` (`m:ss`), `note:` with the COMMUNITY label.
- **`quiz`**: `Q:` / `A:` lines. Tap to reveal. Checks the reader understood the "how it
  works" part.

## Pictures

Owner's rule (2026-12-16): **realistic pictures only, never hand-drawn diagrams.**

0. **Order to fill a picture spot:** the owner's photo of this car → a real photo of the
   same model and engine from a source whose license allows reuse (below) → a Honda
   service-manual drawing, traced sharp with `tools/trace.py` → a realistic AI image.
1. **Real photos win.** The owner's own photos of this car (`sources/photos/`) are the
   only pictures that can show where a part really is. Every guide lists the shots it
   still needs in `photo-wanted` boxes.
1b. **Real photos of the same model and engine** (`kind: community`, with a `credit:`
   line naming who, the license and a link). Best source so far: **iFixit**, licensed
   CC BY-NC-SA 3.0 (non-commercial reuse with credit; anything built on it shares the same
   license; VERIFIED: ifixit.com/Info/Licensing, 2026-12-16). Find a guide with
   `curl -s "https://www.ifixit.com/api/2.0/search/<words>?filter=guide"`, read its steps
   and photos from `https://www.ifixit.com/api/2.0/guides/<id>`, save the photos as
   `guides/images/ifixit-<id>-<step>.jpg`. Check the photo shows the **2.4 engine** (the
   cover reads "i-VTEC 2.4 DOHC"), not the V6, and skip photos showing a license plate or
   a person's face. Their text is COMMUNITY: where it differs from Honda, say so and
   Honda wins. Guides by **eCuration** for this car (belt 95160, tensioner 94433, power
   steering pump 94512, water pump 94517) are video-only: no step photos, and the cover is
   a still from NutzAboutBolts' YouTube video. Credit both if one is used (2026-12-17).
   Whether iFixit's CC license covers that still is unclear: remove
   `images/ifixit-94512-cover.jpg` (used in `drive-belt.md`) before any public release.
   Other 2003–07 Accord guides with real step photos: battery 50436 (engine bay overview,
   battery clamps), oil change 10885.
   **YouTube can't be used this way:** this server is blocked from downloading videos
   ("confirm you're not a bot", tested 2026-12-16), and the only stills it serves are 3
   random low-resolution frames per video.
2. **Realistic AI images** fill in until then, and for things a phone can't show (inside
   an engine, a cutaway). Saved in `guides/images/`, used with `kind: ai`. Rules, because
   AI image generators make things up (extra bolts, wrong shapes, garbled text):
   - Only for **general ideas** (a squashed washer, a filter's rubber ring, oil flowing),
     never for where a part sits on this car, how many bolts there are, or any number.
   - Ask for **no text in the image**; labels go in the caption, where they can be checked.
   - Claude **looks at every image before using it** and rejects any that shows something
     wrong (a washer on the wrong side, a V6 when the job is the 4-cylinder).
   - The page marks each one "AI image: shows the idea, not your car".
   - **How they get made (2026-12-16):** each `photo-wanted` box can carry an
     `ai-prompt:` line; the page shows it with a Copy button. The owner pastes it into
     any free AI image app on their phone and sends the picture to Claude, who checks it
     and adds it (`guides/images/<job>-<thing>.jpg`, `kind: ai`). Prompts end with "No
     text, no labels, no logos". Canva's `generate-image` (connected) failed with an
     error three times on 2026-12-16; try it again in later chats. An image API key
     (OpenAI, Google Gemini, Replicate) would let Claude make them directly; the owner
     hasn't chosen one.
   - **Claude Design route:** `prompts/claude-design-guide-polish.md` is a one-paste prompt
     that has Claude Design make the AI images and polish the wording without touching
     facts. Refresh its guide text at the bottom before reusing it; import rules at its top.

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
