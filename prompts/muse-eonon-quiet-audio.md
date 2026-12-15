# Deep research: Eonon HAC1X7A quiet audio (prompt for Muse)

Written 2026-12-13. Paste everything between the two lines into Muse. Before pasting, fill in
the two `[FILL IN]` lines from the Eonon's Settings → About screen (a photo is fine).
Import rules for the answers: same as `prompts/muse-chilton-pull.md`. A screenshot or a quote
with a URL = can be cited; a value typed with no source = UNVERIFIED. Results go in
`mods/plan-front-speakers-2026-11.md` ("Not loud enough" section).

---

You are doing deep web research for me. I need you to **actually open and read web pages**,
not answer from memory or from search-result snippets. For every fact, give the exact URL
you opened, a word-for-word quote of the part that supports it, and the date you read it.
If a page is blocked, paywalled or won't load, say so and move to the next source; do not
fill the gap with a guess. "I couldn't find it" is a good answer. A made-up menu path or
password is a bad one.

## The car and the system

- 2005 Honda Accord sedan, 2.4 L 4-cylinder, automatic (US).
- Head unit: **Eonon HAC1X7A** (order says HAC1X7A-C, the backup-camera bundle). 10.1"
  Android 14, RK3562 4-core, built-in DSP, 48-band EQ, wired + wireless CarPlay/Android Auto.
  Built-in amp chip listed as ST TDA7388 "4×45W max". The unit also **runs the car's climate
  controls** (factory climate panel removed; the unit talks to the car through a CAN box).
  Bought from eonon.com on 2026-10-26.
- About screen of my unit: **[FILL IN: System/firmware version]**, **[FILL IN: MCU version]**.
- Signal path now: Eonon **Front Audio Out L/R RCA** → **Hertz HCP 4** 4-channel amp →
  front door speakers. Eonon Subwoofer Out RCA → sub on the amp's rear channels. Rear door
  speakers are still on the Eonon's built-in amp.
- Phone: Android, playing Spotify over Bluetooth (also have wired/wireless Android Auto).

## The problem

The whole system is **clean but quiet**. Even at max volume with the amp gain knobs at max,
there is **no distortion at all**. It just isn't loud. Bluetooth was already quiet at max on
the Eonon's own built-in amp before the external amp went in. Turning the amp's gain knob
makes little difference. The amp is definitely driving the front speakers (pulling its fuse
silences them).

Already checked: phone media volume and Spotify volume settings are at max; the Eonon EQ is
flat (all bands 0 dB). Eonon DSP as found: 3D Surround on (level 5), crossover page set to
**5.1 mode** with "center" selected (the car has no center speaker), sound field Auto.

What I already found (search snippets only, not confirmed on this model): other Eonon
units have a hidden **"AMP volume"** setting in dB under Settings → Car (or Other) →
Factory settings, behind a password. Reported passwords for other models: 126, 8888,
123456, 121212. A negative AMP volume would make the unit quiet on every source.

## What I need you to research (in priority order)

### 1. The factory / hidden settings on this unit
a. Which software platform does the HAC1X7A run? Chinese Android head units usually use
   one of a few firmware platforms (for example FYT, or the ones found on Joying, ATOTO,
   Dasaita and similar units). Find what platform Eonon's 2024–2026 Android 13/14 RK3562
   units use, and which **other Eonon models share it** (same chip, same Android version,
   same settings menu). Use my firmware/MCU version above to match it if you can.
b. For the HAC1X7A, or a sibling model on the same platform: the **exact menu path** to the
   factory settings, the **password**, and the **name, default value and range** of every
   setting that affects output level. Look for names like: AMP volume, amplifier gain,
   volume gain, max volume, volume curve, default volume, BT volume / Bluetooth volume gain,
   RCA output level, line-out level, audio output gain, media volume offset, "AMP" on/off.
c. Does that setting raise the **RCA pre-outs**, or only the built-in amp? Quote the source.
d. Any warnings in Eonon manuals about the factory menu. List which settings in that menu
   touch **car type / CAN / canbus / climate / steering wheel controls**, so I know what
   **not** to touch.
e. Video sources count: if a YouTube video shows the factory menu or password on screen,
   give the video URL, the **timestamp**, the model shown, and exactly what is on screen.

### 2. Eonon RCA pre-out output voltage
The rated output voltage (V RMS) of the RCA pre-outs on the HAC1X7A or its siblings.
Product page, manual spec table, or an Eonon support answer. Any measured values from
owners (multimeter or oscilloscope) count as community data; give the source.

### 3. Owner reports of the same problem
Search for owners of Eonon Android units (any model, prioritize same platform/year) who
reported "quiet", "low volume", "not loud", "weak RCA output", "amp not loud", "Bluetooth
volume low" and **what fixed it**. For each: model, URL, quote of the fix, and whether the
poster said it worked.

### 4. Quiet Bluetooth from Android phones on these units
Fixes reported for low Bluetooth media volume on Android-based head units: Android
Developer options "Disable absolute volume", Bluetooth AVRCP version, Bluetooth codec
(SBC/AAC/LDAC), any Bluetooth volume setting on the head unit itself. Say which fixes were
reported for Eonon or the same platform, and which only for other brands.

### 5. DSP modes on this unit
What the **5.1 vs. 4.2** crossover modes and the "center" speaker selection do on this
Eonon/platform, and whether 5.1 sends part of the signal (vocals/center) to a center output.
Whether 3D Surround or other effects lower the output level.

### 6. Hertz HCP 4 input side
From the Hertz HCP 4 owner's manual or Hertz's own site: is there any **input level /
input sensitivity switch** (besides the gain knob), what the gain knob's input range is
(the tech sheet says Pre-In 0.6–5 V RMS), and anything in the manual about low output
from the source. Give page numbers.

### 7. Eonon return policy
Eonon's current return/refund/exchange policy page: is the 90 days counted from the
**order date or the delivery date**, who pays return shipping, and how to start a return.

## Where to look (open these, don't stop at the search page)

- eonon.com: the HAC1X7A product page, its "Download"/manual/firmware links, Eonon's FAQ,
  support articles, blog, and Eonon's own forum if it has one.
- Manuals: manualslib.com, manuals.plus, and any PDF manual for Eonon models on the same
  platform.
- Forums: xda-developers.com (Android head unit sections), 4pda.to (Russian; translate),
  reddit r/CarAV and r/AndroidAuto and r/CarAV-related subs, caraudio.com, the12volt.com,
  driveaccord.net, and Facebook groups that show up in public search.
- Amazon: Q&A and reviews on the Eonon listings for this model and its siblings (Eonon
  staff often answer there).
- YouTube: Eonon's own channel and owner videos showing the settings / factory menu.

## Rules

1. Label every item with **which exact model** the source is about. Never present a
   different model's password or menu path as the HAC1X7A's; write "SIBLING MODEL: <name>"
   and explain why you think it shares the platform.
2. Rank each item: **OFFICIAL** (eonon.com, Eonon manual, Eonon staff reply, Hertz
   manual), **COMMUNITY** (forums, reviews, videos), or **NOT FOUND**.
3. When two sources disagree, show both with their URLs; don't pick one silently.
4. Do not recommend changing car type, CAN, canbus or climate settings, and do not suggest
   flashing firmware unless an official Eonon source says it fixes this exact problem; if
   so, quote it and give the firmware version.
5. No paid sites or subscriptions.

## Output format

1. **Top answer** (5 lines max): the single most likely fix, with its source and rank.
2. **Findings by section 1–7**: each fact as: claim → model → rank → URL → quote → date read.
3. **Step-by-step** for the most likely fix (menu taps exactly as the source shows them),
   with what to photograph before changing anything.
4. **Not found**: what you searched for and where, so I don't repeat it.
5. **Full list of every URL you actually opened.**

## Follow-up 1 (2026-12-13, after Muse's first answer)

Paste after Muse's first answer, in the same chat. Text in the block below.

```text
Good work. Same rules as before (open the page, URL + word-for-word quote + date, label the exact model, OFFICIAL / COMMUNITY / NOT FOUND, show disagreements). Five follow-ups:

1. SCREENSHOT the HAC1X7A spec table on eonon.com showing "Preamp voltage 1.0V" (it loads by script, so a text fetch can't see it). If the table has any other audio rows (output power, S/N ratio, output impedance, RCA labels), copy them word for word.

2. Hertz HCP 4 LEVEL (gain) knobs: find a clear product photo, the owner's manual panel drawing, or a Hertz page that shows how the front and rear LEVEL knobs are marked (volts? min/max? numbers?) and WHICH DIRECTION IS MAXIMUM GAIN. Give the manual page number or the photo URL. Also the REAR IN and MONO switch positions as printed on the amp.

3. Hertz HCP 4 speaker-level input (HI-IN): what connector it uses, the Hertz part name/number of the plug/harness that normally comes with the amp, and where it can be bought now as a spare (Hertz, Crutchfield, eBay, Amazon), with prices. Also whether ART auto turn-on works with HI-IN, from the manual.

4. Line output drivers / signal boosters that take a ~1 V RCA signal and output 4 V or more: give 2 name-brand (e.g. AudioControl, Rockford Fosgate, Kicker) and 2 budget options, each with: rated input range, rated output voltage, power/remote needs, current price and seller, and any independent review. My amp turns on from a 12 V remote lead. Don't guess specs: NOT FOUND if the listing doesn't print them.

5. The official HAC1X7A manual at http://i.sbo2.com/page/HAC1X7A_EN.html had no extractable text. Open it in a browser, view it as images if it is image-based, and screenshot every page about: sound/DSP/EQ/crossover (5.1 vs 4.2, center), volume, Bluetooth, and factory settings/password. Transcribe what each screenshot says.

Output: one section per question, then the list of URLs opened.
```

## Follow-up 2 (2026-12-13)

```text
Same rules as before. Three last items:

1. Harbor Freight DOYLE digital multimeter, item 59455 (model shown as DM500 on the meter): find the owner's manual (Harbor Freight's site has manuals under each item's page, often as a PDF link like "Manual" or "Product manual"). From it, give word for word with page numbers: how to measure AC voltage (dial position, which jacks the probes go in, whether it auto-ranges or needs a range picked, what any MODE/SELECT/FUNC button does), the AC voltage accuracy and frequency range (I will measure a 1 kHz test tone, so say whether the meter's AC range is rated at 1 kHz), and how to measure DC voltage and resistance (ohms). Screenshot the dial diagram and transcribe it.

2. On Eonon Android units (HAC1X7A first, then UX7A / other RK3562 Android 14 X7-series siblings, then the GPA13/UA13), what "Sound mixing ratio" in Settings → Device → Sound controls: media vs navigation/voice mix, or overall media level? Default value and range. Also any other Sound-page setting that lowers media/RCA level (loudness, volume limit, startup volume, "media volume offset").

3. Eonon firmware/MCU release notes or changelogs for the HAC1X7A or X7 series (eonon.com download pages, eononsupport.com, Eonon forum, XDA): any update that mentions volume, low volume, RCA, preamp, DSP, audio output or Bluetooth volume. Give the version number, date and the exact changelog line. Do not recommend flashing anything; just report.

Output: one section per item, then the URLs opened.
```

## Round 4 (emailed by Claude to Muse, 2026-12-13)

Sent from the owner's Gmail to Muse's address, subject "Car audio round 4: Eonon HAC1X7A
DSP tabs, 5.1 mode, factory menu". Asked for, with quotes and direct links (image URLs or
YouTube timestamps), NOT FOUND instead of guesses:
1. What each of the 5 bottom buttons of the HAC1X7A/X7 DSP app is called and shows; which one
   has per-speaker levels; where balance/fader live.
2. Whether 5.1 mode moves centred (mono) sound to Center Out and out of the front L/R outputs.
3. The factory-settings menu path on the HAC1X7A (password 1234) and its items, especially
   anything about AMP, gain, RCA, preamp, output level or volume curve.
4. Music player repeat-one, MP3 from a USB stick's top folder, built-in web browser.
5. Anything new on HAC1X7A/X7 owners with quiet RCA outputs and the fix.
Told Muse what is already covered so it doesn't repeat it.

## Master research prompt (2026-12-13, for any research AI)

Owner asked for one copy-paste prompt that covers everything still open. Paste the block below.

```
You are a careful research assistant. Actually open web pages, PDFs and videos; don't answer from memory.

THE CAR AUDIO SYSTEM
- Car: 2005 Honda Accord sedan, 4-cylinder.
- Head unit: Eonon HAC1X7A (Android, 7", made for 2003-2007 Accord; it also runs the climate
  controls). Its own amp powers the rear speakers.
- Amp: Hertz HCP 4 (4-channel). It is fed from the head unit's FRONT RCA outputs. FRONT channels
  drive the front door speakers; the REAR channels drive a Pioneer TS-A3000LB sub (2 ohm, on
  REAR L). The amp's REAR IN switch is OFF, so the rear channels copy the front input.
- Problem: the sound is clean (no distortion) but too quiet, even with the radio at max volume
  and both amp gains at MAX.
- The head unit's sound (DSP) app is set to 5.1 mode, but the car has no center speaker. The
  head unit has a Center Audio Out wire, and nothing is connected to it.

ALREADY KNOWN (don't repeat these)
- The eonon.com spec table lists the HAC1X7A preamp voltage as 1.0V.
- The Hertz HCP 4 input sensitivity is 0.6-5 V on the tech sheet and 0.2/0.3-5 V in the 2024
  manual.
- The HAC1X7A manual is image-based (i.sbo2.com/page/HAC1X7A_EN.html). The factory password is
  1234. "Sound mixing ratio" is the navigation-vs-music mix.
- Eonon returns: "Within 3 months" for a product issue.
- The Doyle DM500 meter steps are known.

FIND, IN THIS ORDER
1. The Eonon HAC1X7A / X7A / UX7A sound app. Give the names of the buttons along the bottom of the
   screen and what each page shows. Which page has per-speaker (per-channel) levels? Where are
   balance and fader? What are the level ranges (0 dB max, or +/- dB)?
2. Eonon 5.1 vs 4.2 mode. Does 5.1 mode send the centred (mono) sound, such as vocals, to Center
   Out and remove it from the front L/R outputs? Owner posts, videos, manuals, or any Android head
   unit that uses the same DSP app.
3. The factory settings menu (password 1234) on this unit or a sibling model. Give the exact path
   and every item listed, especially AMP, gain, RCA, preamp, output level, volume curve or
   "max volume".
4. Whether Eonon's "preamp voltage" is RMS or peak, and at what volume and signal level it is
   measured.
5. Owners of Eonon HAC1X7A, X7, UX7A or similar (same platform) who say the RCA/amp output is
   quiet. Give the exact fix they used (setting, firmware, line output converter, using the
   speaker-level input instead).
6. If the RCA output really is weak, compare the fixes for feeding a Hertz HCP 4 louder:
   - its speaker-level input (HI-IN) fed from the head unit's speaker wires: the plug name, the
     Hertz part number, and where to buy it;
   - a line driver: AudioControl LC1i vs a budget one. Give the input and output volts, the price,
     and any known problems.
7. Hertz HCP 4: how to tell which hardware revision an amp is from its label or serial number.
   Does the input sensitivity differ by revision?

RULES
- For every fact: the exact URL, plus a short exact quote or a screenshot or video timestamp.
- Say what each source is: the maker (Eonon or Hertz official), a retailer, a forum, or a video.
- If you can't find something, write NOT FOUND. Never guess or fill in from memory.
- A sibling model is OK only if you label it SIBLING MODEL and name it.
- Ignore "fits 2003-2007 Accord" sales claims unless they include specs.

OUTPUT
- One section per item (1-7).
- In each section: the findings, each with its link and quote, then a one-line "What this means
  for a quiet system".
- End with the full list of URLs you opened.
```

## Update-steps research prompt (2026-12-15)

Eonon support (2026-12-14) said to update the system software and MCU but gave no steps.
Claude's web search found none for Eonon. Paste the block below into a research AI.

```
You are a careful research assistant. Open real pages and videos; don't answer from memory.

UNIT: Eonon HAC1X7A (also sold as HAC1X7A-C), a 7" Android head unit for the 2003-2007 Honda
Accord. It also runs the car's climate controls over CAN through a decoder box. Sibling models
that may share the same platform: Eonon X7A, UX7A, X7 (label any sibling as SIBLING MODEL).

FIND THE EXACT, OFFICIAL WAY TO UPDATE IT:
1. Eonon's own update method for this unit or its platform: an over-the-air app (its name, its
   icon, where it is in the app list or Settings, and whether it needs Wi-Fi), or a USB update
   (file names, the folder on the stick, the menu path to start it). Quote the exact menu path.
2. How to see the current versions: the menu path to "System version" / "MCU version" / build
   number, and what the version strings look like for this model.
3. MCU update specifically: is it separate from the system update? Where do Eonon's official MCU
   files for the HAC1X7A come from (Eonon download page, support email only)? Any warnings,
   e.g. a wrong MCU file breaking the climate controls, steering-wheel controls or CANBUS.
4. Does an update reset settings (DSP / sound settings, factory settings, car type, CANBUS,
   climate)? What should be written down or photographed first?
5. Power and safety rules during an update: engine running or not, how long it takes, what not
   to touch, and what to do if it freezes or boot-loops (Eonon's recovery steps).
6. Changelogs or release notes for HAC1X7A / X7 updates that mention volume, audio level, RCA
   output, DSP or amplifier. Quote them.
7. Eonon's official download/firmware page or support article for the HAC1X7A, if one exists:
   give the URL.

RULES
- For every step: the exact URL, plus a short exact quote or a video timestamp.
- Mark each source as EONON OFFICIAL, RETAILER, FORUM or VIDEO.
- If something can't be found, write NOT FOUND. Never fill gaps with generic Android head unit
  steps from other brands (KSW, ZXW, MTCD, etc.), unless the step is clearly labeled OTHER BRAND,
  NOT CONFIRMED FOR EONON.
- Don't link unofficial firmware downloads.

OUTPUT: a numbered step-by-step update procedure built only from EONON OFFICIAL sources (or
"NOT FOUND"), then one section per question above with links and quotes, then all the URLs you
opened.
```
