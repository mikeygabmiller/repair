# Polish a guide and make its pictures: prompt for Claude Design

Paste everything between the two `---` lines into Claude Design (or any Claude chat
that can make images). The guide's current text is already at the bottom, so there's
nothing to attach. This copy is the **oil-change** guide as of 2026-12-16; for another
guide, or after this one changes, ask Claude in the repo chat to refresh the bottom part.

How the results get used (for Claude, when importing):
- Images → `guides/images/oil-change-<slot>.jpg`, added as `photo` blocks with `kind: ai`,
  after Claude in the repo **looks at each one** and rejects any with a visible mistake
  (rules: `guides/README.md`, "Pictures").
- The returned guide text is compared line by line with `guides/oil-change.md`. Wording
  and layout changes are taken; **any changed number, part number, source label or safety
  step is thrown out** and the repo's version kept. Then `python3 tools/guides.py`,
  `python3 tools/check.py` and the source-auditor agent run as usual.
- The repo builds the page itself (`tools/guides.py`). A page Claude Design returns is a
  visual reference only; good ideas from it go into the builder.
- **Never publish anything as an artifact** (owner's rule, 2026-12-16).

---

You're helping me polish a beginner how-to guide for my own car and make realistic
pictures for it. The car is a **2005 Honda Accord EX sedan, 2.4 L 4-cylinder (K24A4
engine), automatic**. The guide is for me and anyone else with this car who has never
done the job.

## What I want back

1. **Pictures.** Make one realistic image for each "picture slot" listed below. Make each
   image photorealistic, as if shot by a good product or workshop photographer. Rules:
   - **No text, labels, arrows, numbers or logos inside any image.** I'll add the captions.
   - Show **general ideas only**. Don't try to show exactly where a part sits on my car.
   - Get the mechanics right: a washer goes between the bolt head and the pan; a new oil
     filter's rubber ring faces the engine; oil is amber when new.
   - Landscape, about 4:3. Give each image back as its own downloadable JPG or PNG, named
     exactly as the slot name (e.g. `drain-washer.jpg`).
   - If an image comes out with a mistake (extra bolts, melted shapes, garbled text), redo
     it before giving it to me, and tell me what you fixed.
2. **Polished guide text.** Return the full guide as **one Markdown file in the exact same
   format** (the `---` header, `## sections`, `### Step:` headings, `Why:` / `Stop:` /
   `Check:` / `Tip (COMMUNITY):` / `Source:` paragraphs, and the ```` ``` ```` blocks).
   Make it clearer and friendlier for a first-timer: short sentences (under 25 words),
   one action per step, everyday words, a `Why:` on every step. For each picture slot
   you made an image for, replace its ```` ```photo-wanted ```` block with:
   ````
   ```photo
   file: guides/images/oil-change-<slot>.jpg
   kind: ai
   caption: <one short sentence saying what the picture shows>
   ```
   ````
   Leave the REAL PHOTO ONLY slots as they are.
3. **A short list of everything you changed**, and any ideas for making the page look
   better (layout, colours, fonts). Describe them; I'll build them into my page maker.

## Rules you must not break

- **Don't change any fact.** Every number (torque, quarts, seconds, miles), part number,
  page reference (like "OM p.215") and label (VERIFIED, COMMUNITY, UNVERIFIED) stays
  exactly as written. You may move them or reword the sentence around them, never alter
  or drop them. If you think a fact is wrong, say so in your change list; don't fix it.
- **Don't add new facts**: no new numbers, specs, part numbers, tools or steps. If you
  think something is missing, put it in your change list as a question.
- Keep every safety warning (`Stop:` boxes, jack stands, hot oil). Never soften them.
- Keep the "What I couldn't verify" section.
- Don't publish, share or turn anything into a public link. Just give me the files.

## Picture slots

| Slot name | What it should show |
|---|---|
| `oil-loop` | Cutaway of an inline 4-cylinder car engine: amber oil in the pan at the bottom, an oil pump lifting it, a canister filter on the side, oil coating the spinning crankshaft and camshaft. Clean studio render, white background. |
| `ramps` | (A real photo of my car replaces it later.) A mid-2000s silver four-door sedan in a home garage, front wheels up on black plastic car ramps, yellow wheel chocks behind both rear tires, level concrete floor. |
| `filter-spot` | Close-up of a new car oil filter held upside down showing its black rubber gasket ring, with a thin film of clean amber oil wiped on the ring. Gray workbench. |
| `drain-washer` | Macro photo of a car oil drain plug bolt on a gray workbench, a shiny new flat aluminum sealing washer beside it, and a used washer that's squashed thinner and dull. |
| `dipstick` | REAL PHOTO ONLY: don't make this one (the marks must be exact). |
| `drain-bolt` | REAL PHOTO ONLY: the drain bolt on my car. |

## The guide as it is now

````markdown
---
title: Change the oil and filter
car: 2005 Accord EX, 2.4 L 4-cylinder (K24A4), automatic
procedure: procedures/accord-2005-oil-change.md
time: About 1 hour (estimate)
level: Easy
drivable: Yes, once the new oil is in
---

## How it works

Your engine is full of metal parts that spin thousands of times a minute. Oil is a thin
slippery layer that keeps metal from rubbing on metal. Without it, the parts get hot,
scrape, and the engine dies.

```photo-wanted
slot: oil-loop
what: AI image: cutaway of an engine showing the oil loop (pan, pump, filter, moving parts).
ai-prompt: Photorealistic cutaway illustration of an inline 4-cylinder car engine, the oil pan at the bottom filled with amber motor oil, an oil pump lifting oil up through a canister oil filter on the side, and glistening oil coating the spinning crankshaft and camshaft. Clean technical studio render, white background. No text, no labels, no logos, no hands.
```

Over time oil gets dirty and wears out, like old cooking oil. The filter holds the dirt,
but it fills up. So we drain the old oil, swap the filter, and pour in fresh oil.

```quiz
Q: Why does the filter come off every time, not just the oil?
A: The old filter is full of the dirt it caught. A new filter can catch new dirt. (Honda's severe schedule changes the filter every other oil change at minimum; this guide does both every time because it's cheap and easy, `specs.md` maintenance table.)
Q: Why warm the engine up first?
A: Warm oil is thin and runs out fast, taking the dirt with it. Cold oil is thick like honey and leaves more behind.
Q: Why does the drain bolt need a new washer?
A: The washer seals by getting squashed. Once squashed, it can't squash again, so it may leak. The owner's manual says to use a new one every time (OM p.215).
```

## Before you start

Buy everything first. Once the old oil is out, the car can't move until the new oil is in.

- **Oil:** 5W-20, API Premium grade with the "For Gasoline Engines" seal (VERIFIED: OM
  pp.212–213). Buy 5 quarts. The job uses **4.4 US qt** with the filter (VERIFIED: OM
  p.274, `specs.md`).
- **Oil filter:** Honda 15400-PLM-A02 or Fram TG7317 (UNVERIFIED: ask a Honda parts
  counter to confirm by VIN, free; `parts.md`).
- **New drain bolt washer:** 94109-14000 (UNVERIFIED: same free check).
- **Socket for the drain bolt:** probably 17 mm, 6-point (COMMUNITY: lancelhoff.com and
  ahgautoservice.com, 2026-11-12; one video's search listing says 18 mm). Try 17 first
  and write the real size in `log.md`.
- Torque wrench that can be set to **33 lbf·ft** (VERIFIED: OM p.215, `specs.md`).
- Oil filter wrench (cap type that fits the filter), drain pan, funnel, rags, gloves.
- **Ramps**, or a jack plus **two jack stands**.

```video
id: acfQdQLsrmE
title: Honda Accord Oil Change 2004 2.4L (I4) (2003-2007 Similar)
channel: Big Dog50001 Automotive
watch: Where the drain bolt and the filter are under the car, and how the filter comes off.
note: COMMUNITY. Same engine. Not watched by Claude; use it to see the parts, never for numbers.
```

```video
id: 9ivyouNaiNI
title: How To Change The Oil In A 03-07 Honda Accord 2.4 L
channel: Project Element
watch: A second look at the same job from another angle.
note: COMMUNITY. Not watched by Claude. Search results say it uses an 18 mm wrench; our notes say 17 mm. Test-fit yours.
```

## The steps

### Step 1: Warm it up, then park it safe
Drive or idle the car until the engine is at normal temperature. Shut it off. Park on
flat ground and set the parking brake.

Source: OM p.214, step 1 (warm it up first).

Why: Warm oil is thin, so it flows out fast and carries the dirt with it.

### Step 2: Lift the front and make it safe
Drive the front wheels up onto ramps. Chock the back wheels.

Stop: Never crawl under a car that's only on a jack. Jacks slip. Use ramps, or jack
stands on solid points. Where the stand points are on this car is UNVERIFIED: get them
from Chilton's jacking page (free with a library card) before using stands.

Why: Ramps can't sink or tip the way a jack can, and they leave the drain bolt easy to reach.

```photo-wanted
slot: ramps
what: Real photo of your car on ramps with chocks behind the rear wheels (AI image until then).
ai-prompt: Photorealistic photo of a mid-2000s silver four-door sedan in a home garage with its front wheels driven up onto a pair of black plastic car ramps, yellow wheel chocks behind both rear tires, level concrete floor. No text, no labels, no logos, no hands.
```

### Step 3: Open the oil cap on top
Open the hood. Twist off the oil fill cap on top of the engine.

Why: Air has to get in for oil to pour out, like the second hole in a juice can.

### Step 4: Drain the old oil
Slide the pan under the drain bolt. Loosen it with the socket, then turn it out by hand.
Let it drain until it only drips.

Stop: The oil is hot. Wait a few minutes and keep your arm out of the stream.

Tip (COMMUNITY): As the last threads let go, push the bolt in toward the pan while you
turn it, then pull it away fast. Why it works: pressing in keeps the oil behind the bolt
until your hand is out of the way.

```photo-wanted
slot: drain-bolt
what: The drain bolt from underneath, circled, with the socket size written on it.
```

### Step 5: Take off the old filter
Unscrew the filter with the filter wrench (turn it left). Tip it open-end up quickly. Let
the engine drip into the pan.

Check: Look at the round spot on the engine where the filter sat. The old rubber ring must
not be stuck there.

```photo-wanted
slot: filter-spot
what: Real photo, next oil change: the engine's filter spot after the old filter comes off, with no old rubber ring left on it (AI image of a new filter until then).
ai-prompt: Photorealistic close-up of a new car engine oil filter held upside down showing its black rubber gasket ring, with a thin film of clean amber oil wiped on the gasket. Gray workbench, soft light. No text, no labels, no logos.
```

Why: Two rings stacked up can't seal. Forums call this the most common oil-change
mistake (COMMUNITY).

### Step 6: Put on the new filter
Wipe the engine's filter spot clean. Smear a little clean oil on the new filter's rubber
ring with your finger (COMMUNITY, and most filter boxes say so). Screw it on by hand.
Tighten it the way the filter box says.

Source: OM p.215, step 4 says to follow the filter's own instructions. Most boxes say about 3/4
turn after the ring touches (COMMUNITY): read yours.

Why: Oil lets the ring slide into place instead of twisting and tearing.

### Step 7: Put the drain bolt back with a new washer
Put the new washer on the bolt. Turn it in by hand first. Tighten it with the torque
wrench to **33 lbf·ft (45 N·m)** (VERIFIED: OM p.215 and Chilton, `specs.md`).

Stop: The manual also prints 29 lbf·ft. That's the V6 number (OM p.215). Use 33 on this engine.

```photo-wanted
slot: drain-washer
what: Real photo, next oil change: the old squashed washer beside the new one (AI image until then).
ai-prompt: Photorealistic macro photo of a car oil drain plug bolt lying on a gray workbench, a shiny new flat aluminum sealing washer next to it, and beside that a used washer that is squashed thinner and dull. Soft even light, sharp focus. No text, no labels, no logos, no hands.
```

Why: By hand first so the threads can't cross. The torque wrench so it seals without
stripping the soft pan threads.

### Step 8: Pour in the new oil
Use the funnel. Pour in **4.4 US qt** slowly (VERIFIED: OM p.274, `specs.md`). Put the
cap back on.

Why: Slowly, so it doesn't glug over the top. The manual says to clean up spills right
away because spilled oil can damage parts under the hood (OM p.212).

### Step 9: Start it and watch the oil light
Start the engine. The oil pressure light should go out within 5 seconds (VERIFIED: OM
p.215, step 7; `specs.md`). Let it run a few minutes and look under the car for drips at the bolt and filter.

Stop: If the light stays on, shut the engine off and check your work.

Why: The new filter starts empty. The light goes out once the pump has filled it and
pushed oil through the engine.

### Step 10: Check the dipstick
Shut the engine off and wait a few minutes. Pull the dipstick with the orange handle,
wipe it, push it all the way in, pull it again. The oil should end between the upper and
lower marks (VERIFIED: OM p.165). Never fill above the upper mark (OM p.212).

```photo-wanted
slot: dipstick
what: Real photo: the orange-handle dipstick tip with oil between the upper and lower marks.
```

Why: Waiting lets the oil drain back to the pan so the stick reads true.

### Step 11: Reset the oil-change reminder
Engine off. Press and hold the Select/Reset knob on the instrument panel. Turn the key
to ON (II). Keep holding about 10 seconds until the "Maintenance Required" light resets
(VERIFIED: OM pp.66–67).

Why: The light counts miles from the last reset. Resetting starts the count fresh. It
comes on at 8,000–10,000 miles (OM p.67), which matches the normal schedule's 10,000-mile
oil change (`specs.md`), not the severe one. That match is Claude's reading, not the
manual's words. This car is on the severe schedule, so go by `maintenance.md`, not the
light.

## After the job

- Take the old oil to a parts store or recycling center in a sealed jug (OM p.215).
- Tell Claude the odometer reading, oil brand, filter brand and number, and the drain
  bolt socket size. It goes in `log.md` and `ledger.csv`.
- Next oil change: 5,000 mi or 6 months (VERIFIED: severe schedule, `specs.md`).
- Take the two "Photo wanted" pictures above next time. They make this guide better.

## What I couldn't verify

- Filter and washer part numbers: free check by VIN at a Honda parts counter.
- Drain bolt socket size: test-fit, then write it in `log.md`.
- Jack stand points: Chilton's jacking section, free with a library card.
- "About 1 hour": an estimate, not from a manual.
````
