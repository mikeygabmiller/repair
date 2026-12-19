#!/usr/bin/env python3
"""Build the picture-and-video how-to guides in guides/.

  python3 tools/guides.py                 # build every guides/*.md into guides/<name>.html
  python3 tools/guides.py oil-change      # build one
  python3 tools/guides.py --players       # in-page YouTube players (only for a copy served from a web address)
  python3 tools/guides.py --check         # exit 1 if a built page is out of date

The .md file is the source; the .html is generated, never edited by hand. The format and
the writing rules are in guides/README.md.

Guides are never published as claude.ai artifacts (owner's rule, 2026-12-16): the page
is the .html file in the repo. Videos are tap-to-open cards that start YouTube at the
right second. In-page players (--players) only work when the page is served from a web
address: opened as a file, YouTube refuses with "Error 153" (tested 2026-12-16).

It also prints plain-language warnings (long sentences, steps with no "Why:", no
pictures, videos with nothing to watch for). It can't tell whether a fact is right;
tools/check.py and the source-auditor agent do that part.
"""
import base64
import html
import io
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GUIDES = ROOT / "guides"
LONG_SENTENCE = 25  # words; a first-timer reads one action per short sentence

TAGS = [("OFFICIAL RECORD", "v"), ("UNVERIFIED", "u"), ("VERIFIED", "v"), ("COMMUNITY", "c"),
        ("TENTATIVE", "u"), ("DRAFT", "u"), ("NOT FOUND", "u")]
CALLOUTS = {"Why": "why", "Stop": "stop", "Check": "check", "Tip": "tip", "Source": "src"}
CALLOUT_LABEL = {"why": "Why", "stop": "Stop", "check": "Check it", "tip": "Backyard trick",
                 "src": "Source"}


def inline(text):
    t = html.escape(text, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
               r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    # In-page jump links, e.g. [Part 2](#part-2-take-the-old-belt-off)
    t = re.sub(r"\[([^\]]+)\]\((#[a-z0-9-]+)\)", r'<a href="\2">\1</a>', t)
    for word, cls in TAGS:
        pat = r"(?<![A-Z])" + re.escape(word) + r"(?![A-Z])"
        t = re.sub(pat, f'<span class="tag {cls}">{word}</span>', t)
    return t


def fields(body):
    out = {}
    for line in body.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            out[k.strip().lower()] = v.strip()
    return out


def seconds(stamp):
    if not stamp:
        return 0
    s = 0
    for part in stamp.split(":"):
        s = s * 60 + int(part)
    return s


# ---------- blocks ----------

def video(f, embed, warn):
    vid = f.get("id", "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", vid):
        warn(f"video id '{vid}' is not a YouTube id")
        return ""
    start, end = seconds(f.get("start")), seconds(f.get("end"))
    if not f.get("watch"):
        warn(f"video {vid}: no 'watch:' line (what should the reader look for?)")
    url = f"https://www.youtube.com/watch?v={vid}" + (f"&t={start}s" if start else "")
    when = ""
    if f.get("start"):
        when = f"Watch {f['start']}" + (f" to {f['end']}" if f.get("end") else " on")
    else:
        when = "Watch the whole thing"
    meta = (f'<div class="vmeta"><b>{inline(f.get("title", "Video"))}</b>'
            f'<span>{html.escape(f.get("channel", ""))} · YouTube · {when}</span></div>')
    lines = ""
    if f.get("watch"):
        lines += f'<p><b>Look for:</b> {inline(f["watch"])}</p>'
    if f.get("note"):
        lines += f'<p class="vnote">{inline(f["note"])}</p>'
    if embed:
        q = f"?start={start}" + (f"&end={end}" if end else "") if start or end else ""
        player = (f'<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/{vid}{q}" '
                  f'title="{html.escape(f.get("title", "video"))}" loading="lazy" allowfullscreen '
                  f'allow="encrypted-media; picture-in-picture"></iframe></div>')
        return f'<figure class="video">{player}{meta}{lines}<a class="vlink" href="{url}" target="_blank" rel="noopener">Open on YouTube</a></figure>'
    return (f'<figure class="video"><a class="vcard" href="{url}" target="_blank" rel="noopener">'
            f'<span class="play" aria-hidden="true"></span>{meta}</a>{lines}</figure>')



def photo(f, warn):
    path = ROOT / f.get("file", "")
    if not path.is_file():
        warn(f"photo {f.get('file')} not found (path is from the repo root)")
        return ""
    if path.suffix.lower() == ".svg":
        # Traced line drawings (tools/trace.py): embedded as-is, sharp at any zoom.
        uri = "data:image/svg+xml;base64," + base64.b64encode(path.read_bytes()).decode()
    else:
        try:
            from PIL import Image, ImageOps
            im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
            im.thumbnail((1200, 1200))
            buf = io.BytesIO()
            im.save(buf, "JPEG", quality=78, optimize=True)
            data = buf.getvalue()
        except ImportError:
            data = path.read_bytes()
        uri = "data:image/jpeg;base64," + base64.b64encode(data).decode()
    badge = ""
    if f.get("kind", "").lower() == "ai":
        badge = ('<span class="ai">AI image: shows the idea, not your car. Never a source for '
                 'where a part is or any number.</span> ')
    elif f.get("kind", "").lower() == "honda":
        traced = " Traced to sharp lines by computer from Honda's scan." if path.suffix.lower() == ".svg" else ""
        badge = ('<span class="ai">Honda factory drawing (service manual): this engine.'
                 f'{traced} Marks and labels in color added by Claude.</span> ')
    elif f.get("kind", "").lower() == "community":
        if not f.get("credit"):
            warn(f"photo {f.get('file')}: kind: community needs a credit: line (who, license, link)")
        badge = ('<span class="cr">Same model and engine, not your car (COMMUNITY). Photo: '
                 f'{inline(f.get("credit", "credit missing"))}.</span> ')
    elif f.get("kind", "").lower() != "real":
        warn(f"photo {f.get('file')}: add 'kind: real' (owner's photo), 'kind: ai' or "
             "'kind: honda' (factory service manual drawing)")
    return (f'<figure class="photo"><img src="{uri}" alt="{html.escape(f.get("caption", ""))}">'
            f'<figcaption>{badge}{inline(f.get("caption", ""))}</figcaption></figure>')


def photo_wanted(f):
    prompt = ""
    if f.get("ai-prompt"):
        prompt = (f'<div class="aip"><b>AI image prompt</b> (paste into a free AI image app, '
                  f'then send Claude the picture to check):<p>{html.escape(f["ai-prompt"])}</p>'
                  f'<button type="button" class="copy">Copy prompt</button></div>')
    return (f'<figure class="wanted"><div>Picture wanted</div>'
            f'<figcaption>{inline(f.get("what", ""))}</figcaption>{prompt}</figure>')


def quiz(body):
    items, q = [], None
    for line in body.splitlines():
        if line.startswith("Q:"):
            q = line[2:].strip()
        elif line.startswith("A:") and q:
            items.append((q, line[2:].strip()))
            q = None
    return '<div class="quiz">' + "".join(
        f'<details><summary>{inline(q)}</summary><p>{inline(a)}</p></details>' for q, a in items
    ) + "</div>"


# ---------- page ----------

def parse(md, embed, warn):
    meta = {}
    m = re.match(r"---\n(.*?)\n---\n", md, re.S)
    if m:
        meta = fields(m.group(1))
        md = md[m.end():]
    sections, cur, step = [], None, 0
    buf, kind = [], None
    lines = md.splitlines()
    i = 0
    stats = {"pictures": 0, "steps": 0, "why": 0}

    def flush():
        nonlocal buf, kind
        if not buf:
            return
        text = " ".join(s.strip() for s in buf)
        if kind == "ul":
            cur["html"] += "<ul>" + "".join(f"<li>{inline(x)}</li>" for x in buf) + "</ul>"
        elif kind == "ol":
            cur["html"] += "<ol>" + "".join(f"<li>{inline(x)}</li>" for x in buf) + "</ol>"
        else:
            head = re.match(r"(\w+)(?: \(([^)]*)\))?:\s*", text)
            if head and head.group(1) in CALLOUTS:
                cls = CALLOUTS[head.group(1)]
                if cls == "why":
                    stats["why"] += 1
                extra = f" ({head.group(2)})" if head.group(2) else ""
                cur["html"] += (f'<div class="co {cls}"><b>{CALLOUT_LABEL[cls]}{html.escape(extra)}</b> '
                                f'{inline(text[head.end():])}</div>')
            else:
                cur["html"] += f"<p>{inline(text)}</p>"
            if cur.get("step"):
                for sent in re.split(r"(?<=[.!?])\s+", re.sub(r"\([^)]*\)", "", text)):
                    if len(sent.split()) > LONG_SENTENCE:
                        warn(f"step {cur['step']}: long sentence ({len(sent.split())} words): "
                             f"{sent[:60]}...")
        buf, kind = [], None

    def new(title, sid, is_step=False):
        nonlocal cur
        cur = {"title": title, "id": sid, "html": "", "step": is_step and step}
        sections.append(cur)

    new("", "top")
    while i < len(lines):
        line = lines[i]
        fence = re.match(r"```(\S+)\s*$", line)
        if fence:
            flush()
            j = i + 1
            while j < len(lines) and not lines[j].startswith("```"):
                j += 1
            body, typ = "\n".join(lines[i + 1:j]), fence.group(1)
            f = fields(body)
            if typ == "video":
                cur["html"] += video(f, embed, warn)
                stats["pictures"] += 1
            elif typ == "diagram":
                warn("hand-drawn diagrams are not used (owner's rule, 2026-12-16): "
                     "use a real photo or an AI image (photo block, kind: ai)")
            elif typ == "photo":
                cur["html"] += photo(f, warn)
                stats["pictures"] += 1
            elif typ == "photo-wanted":
                cur["html"] += photo_wanted(f)
            elif typ == "quiz":
                cur["html"] += quiz(body)
            else:
                warn(f"unknown block ```{typ}")
            i = j + 1
            continue
        h = re.match(r"(#{2,3}) (.+)", line)
        if h:
            flush()
            title = h.group(2).strip()
            if h.group(1) == "###" and title.lower().startswith("step"):
                step += 1
                stats["steps"] += 1
                new(re.sub(r"^step\s*\d*:?\s*", "", title, flags=re.I), f"step-{step}", True)
            else:
                new(title, re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-"))
                cur["level"] = len(h.group(1))
            i += 1
            continue
        ul, ol = re.match(r"\s*[-*] (.+)", line), re.match(r"\s*\d+\. (.+)", line)
        if ul or ol:
            k = "ul" if ul else "ol"
            if kind not in (None, k) or (kind is None and buf):
                flush()
            kind = k
            buf.append((ul or ol).group(1))
        elif not line.strip():
            flush()
        elif kind in ("ul", "ol") and line.startswith("  "):
            buf[-1] += " " + line.strip()
        else:
            if kind in ("ul", "ol"):
                flush()
            buf.append(line)
        i += 1
    flush()
    if stats["pictures"] == 0:
        warn("no photo or video at all")
    if stats["steps"] and stats["why"] < stats["steps"] // 2:
        warn(f"only {stats['why']} 'Why:' boxes for {stats['steps']} steps; explain the reason")
    return meta, sections


CSS = """
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1517);--ink:light-dark(#121619,#e9eef0);
--mute:light-dark(#4f5a60,#9fb0b6);--line:light-dark(#d9dfe2,#2b373b);--band:#0e4f5c;--bandink:#fff;
--accent:light-dark(#0e6b7c,#6fd0e0);--hi:#ffd84a;--card:light-dark(#f4f7f8,#172024);
--stop:light-dark(#b3261e,#ff8a80);--stopbg:light-dark(#fdeceb,#3a1714);--ok:light-dark(#1d6b3a,#8fd19c);
--okbg:light-dark(#e7f4ec,#16301f);--tipbg:light-dark(#fff6d6,#33301a);--whybg:light-dark(#e6f2f4,#13303a);
--oil:#d99a1e;--metal:light-dark(#9aa6ac,#6c7a80);--rubber:light-dark(#2b2b2b,#555)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
html{scroll-padding-top:64px}
header{background:var(--band);color:var(--bandink);padding:28px 16px 22px}
header>div,main,nav>div{max-width:760px;margin:auto}
h1{font:700 clamp(32px,7vw,48px)/1.05 Barlow,system-ui,sans-serif;margin:0 0 8px}
.car{opacity:.85;font-size:15px}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.facts span{background:rgba(255,255,255,.14);border-radius:8px;padding:6px 10px;font-size:14px}
.facts b{color:var(--hi)}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
nav>div{display:flex;gap:6px;overflow-x:auto;padding:8px 16px;scrollbar-width:none}
nav a{flex:none;font-size:14px;color:var(--accent);text-decoration:none;padding:6px 10px;border-radius:999px;border:1px solid var(--line)}
.bar{height:5px;background:var(--line)}.bar i{display:block;height:100%;width:0;background:var(--accent);transition:width .2s}
main{padding:8px 16px 80px}
h2{font:700 28px/1.15 Barlow,system-ui,sans-serif;margin:36px 0 10px}
h3{font:700 21px/1.2 Barlow,system-ui,sans-serif;margin:24px 0 8px}
.step{border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0;background:var(--card)}
.step.done{opacity:.6}
.shead{display:flex;gap:12px;align-items:center}
.num{flex:none;width:44px;height:44px;border-radius:50%;background:var(--band);color:#fff;display:grid;place-items:center;font:700 20px Barlow,sans-serif}
.shead h3{margin:0;flex:1}
.shead input{width:28px;height:28px;flex:none;accent-color:var(--accent)}
.co{border-radius:10px;padding:10px 12px;margin:10px 0;font-size:16px}
.co.why{background:var(--whybg)}.co.why b{color:var(--accent)}
.co.stop{background:var(--stopbg);border-left:5px solid var(--stop)}.co.stop b{color:var(--stop)}
.co.check{background:var(--okbg)}.co.check b{color:var(--ok)}
.co.tip{background:var(--tipbg)}
.co.src{color:var(--mute);font-size:14px;padding:2px 0;background:none}
figure{margin:14px 0}
figcaption{font-size:14px;color:var(--mute);margin-top:6px}
.dnote{opacity:.8;font-style:italic}
.photo img{width:100%;border-radius:10px;display:block}
.cr{display:block;font-size:13px;color:var(--mute);margin-bottom:2px}
.ai{display:inline-block;background:var(--tipbg);color:var(--ink);font-weight:600;border-radius:6px;padding:2px 6px;margin-bottom:4px}
.wanted{border:2px dashed var(--line);border-radius:10px;padding:14px;text-align:center}
.wanted>div:first-child{font-weight:700;color:var(--mute)}
.aip{text-align:left;background:var(--card);border-radius:8px;padding:10px;margin-top:10px;font-size:14px}
.aip p{margin:6px 0;font-style:italic}
.copy{min-height:44px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--accent);font:600 15px Barlow,system-ui,sans-serif}
.video{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--bg)}
.vcard{display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit}
.play{flex:none;width:64px;height:44px;border-radius:10px;background:#d22;position:relative}
.play::after{content:"";position:absolute;left:26px;top:13px;border:9px solid transparent;border-left:15px solid #fff;border-right:0}
.vmeta{display:flex;flex-direction:column}.vmeta span{font-size:14px;color:var(--mute)}
.video p{margin:8px 0 0;font-size:15px}.vnote{color:var(--mute);font-size:13.5px!important}
.player{position:relative;aspect-ratio:16/9;margin-bottom:8px}.player iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px}
.vlink{font-size:14px;color:var(--accent)}
.quiz details{border:1px solid var(--line);border-radius:10px;padding:12px;margin:8px 0}
.quiz summary{cursor:pointer;font-weight:600;min-height:28px}
.tag{font-size:12px;font-weight:700;padding:1px 6px;border-radius:5px;white-space:nowrap}
.tag.v{background:var(--okbg);color:var(--ok)}.tag.u{background:var(--stopbg);color:var(--stop)}.tag.c{background:var(--tipbg);color:light-dark(#6b5200,#ffd84a)}
code{background:var(--card);padding:1px 5px;border-radius:4px;font-size:.9em;overflow-wrap:anywhere}
a{color:var(--accent)}
footer{max-width:760px;margin:auto;padding:0 16px 40px;color:var(--mute);font-size:14px}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
"""

JS = """{
const key='guide:'+document.body.dataset.slug, boxes=[...document.querySelectorAll('.shead input')];
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
const bar=document.querySelector('.bar i');
function paint(){let n=0;for(const b of boxes){b.closest('.step').classList.toggle('done',b.checked);if(b.checked)n++}
 if(bar)bar.style.width=(boxes.length?100*n/boxes.length:0)+'%'}
for(const b of boxes){b.checked=!!saved[b.id];b.addEventListener('change',()=>{saved[b.id]=b.checked;
 try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}paint()})}
paint();
for(const c of document.querySelectorAll('.copy'))c.addEventListener('click',async()=>{
 const t=c.previousElementSibling.textContent;
 try{await navigator.clipboard.writeText(t);c.textContent='Copied'}
 catch(e){const r=document.createRange();r.selectNodeContents(c.previousElementSibling);
  const s=getSelection();s.removeAllRanges();s.addRange(r);c.textContent='Selected: copy it'}});
}"""


def page(slug, meta, sections, embed):
    title = meta.get("title", slug)
    facts = "".join(f'<span>{k} <b>{html.escape(meta[v])}</b></span>' for k, v in
                    [("Time", "time"), ("Level", "level"), ("Car drivable?", "drivable")] if meta.get(v))
    links = "".join(f'<a href="#{s["id"]}">{html.escape(s["title"])}</a>'
                    for s in sections if s.get("level") == 2)
    body = ""
    for s in sections:
        if s.get("step"):
            n = s["step"]
            body += (f'<section class="step" id="{s["id"]}"><div class="shead"><span class="num">{n}</span>'
                     f'<h3>{inline(s["title"])}</h3><input type="checkbox" id="s{n}" '
                     f'aria-label="Step {n} done"></div>{s["html"]}</section>')
        elif s["title"]:
            tag = "h2" if s.get("level") == 2 else "h3"
            body += f'<{tag} id="{s["id"]}">{inline(s["title"])}</{tag}>{s["html"]}'
        else:
            body += s["html"]
    search = (f"A picture-by-picture how-to guide: {title}. Numbered step cards you tick off, "
              f"pictures that show how the parts work, and links to how-to videos with the "
              f"part to watch. Like a repair manual written for a first-timer.")
    proc = meta.get("procedure", "")
    foot = (f"Built by tools/guides.py from guides/{slug}.md. The full procedure "
            f"<code>{html.escape(proc)}</code> is the record; if they ever differ, it wins.") if proc \
        else f"Built by tools/guides.py from guides/{slug}.md."
    mode = " Videos play in the page." if embed else ""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="claude:search" content="{html.escape(search)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head>
<body data-slug="{slug}">
<header><div><h1>{html.escape(title)}</h1><div class="car">{html.escape(meta.get('car', ''))}</div>
<div class="facts">{facts}</div></div></header>
<nav><div>{links}</div><div class="bar"><i></i></div></nav>
<main>{body}</main>
<footer>{foot}{mode} Labels: VERIFIED = read in the manual; COMMUNITY = forums and videos,
tips only, never specs; UNVERIFIED = not checked yet.</footer>
<script>{JS}</script>
</body></html>
"""


def build(path, embed):
    warnings = []
    meta, sections = parse(path.read_text(), embed, warnings.append)
    out = path.with_suffix(".html")
    return out, page(path.stem, meta, sections, embed), warnings


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    embed, check = "--players" in sys.argv, "--check" in sys.argv
    files = sorted(p for p in GUIDES.glob("*.md") if p.name != "README.md")
    if args:
        files = [p for p in files if p.stem in args]
    stale = False
    for p in files:
        out, text, warnings = build(p, embed)
        if check:
            if not out.exists() or out.read_text() != text:
                print(f"STALE {out.relative_to(ROOT)}")
                stale = True
            continue
        out.write_text(text)
        print(f"built {out.relative_to(ROOT)} ({len(text) // 1024} KB)")
        for w in warnings:
            print(f"  WARN {p.name}: {w}")
    sys.exit(1 if stale else 0)


if __name__ == "__main__":
    main()
