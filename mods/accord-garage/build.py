#!/usr/bin/env python3
"""Turn the repo's notes into the Accord Garage app's data: writes www/gen/ (never edit that by hand).

  python3 mods/accord-garage/build.py          # data for the app, in www/gen/
  python3 mods/accord-garage/build.py --web    # also dist/web/, a scrubbed copy that may go on a public link

Reads quick-reference.md, specs.md, symptom-index.md, diagnostics.md, schedule.csv, ledger.csv, procedures/ and
guides/. The .md files stay the record; the app is a copy, stamped with the date it was built.
"""
import datetime as dt
import html
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import checklists as cl  # noqa: E402  (the markdown converter the checklists page uses)
import due  # noqa: E402

CAR = due.car_dir()
OUT = HERE / "www" / "gen"
NAMES = {"specs": ("specs", "#/look"), "quick-reference": ("quick lookup", "#/look"), "diagnostics": ("step-by-step checks", "#/sym/trees"),
         "symptom-index": ("symptoms", "#/sym"), "maintenance": ("what's due", "#/due"), "schedule.csv": ("what's due", "#/due"),
         "roadside": ("roadside help", "#/road"), "log": ("your log", None), "parts": ("parts list", None), "open-issues": ("open issues list", None),
         "tsb-guide": ("Honda bulletin notes", None), "profile": ("car profile", None), "CLAUDE": ("repair rules", None)}
GUIDES = {"oil-change": "oil-change.html", "drive-belt": "drive-belt.html"}
JOBS = {p.stem.replace("accord-2005-", ""): p for p in sorted((ROOT / "procedures").glob("accord-2005-*.md"))}
STATUS = cl.statuses()


def short_title(slug):
    return STATUS.get(JOBS[slug].name, (slug.replace("-", " "), ""))[0].split(" (")[0]


def issue_titles():
    out = {}
    for m in re.finditer(r"^## (\d+a?)\. (.+)$", (CAR / "open-issues.md").read_text(), re.M):
        out[m.group(1)] = re.sub(r"\s*\((?:reported )?20\d\d.*?\)", "", m.group(2)).rstrip(".")
    return out


ISSUES = issue_titles()
TREES = {}


def friendly(h):
    """File names mean nothing on a car screen: make them links to the app's own pages, or plain words."""
    def ref(m):
        p = html.unescape(m.group(1)).split("#")[0]
        if not re.search(r"\.(md|py|csv|json|pdf|txt|html|jpg)$", p):
            return m.group(0)
        stem = Path(p).name if p.endswith("schedule.csv") else Path(p).stem
        slug = stem.replace("accord-2005-", "")
        if slug in NAMES:
            t, to = NAMES[slug]
            return f'<a href="{to}">{t}</a>' if to else t
        if slug in JOBS:
            return f'<a href="#/job/{slug}">{html.escape(short_title(slug))}</a>'
        return "<i>" + html.escape(slug.replace("-", " ").replace("_", " ")) + "</i>"
    h = re.sub(r"<code>([^<]+)</code>", ref, h)

    def issue(m):
        n = m.group(2)
        t = html.escape(ISSUES.get(n, ""))
        if n in TREES:
            return f'<a href="#/tree/{n}">{m.group(1)} {n}</a>'
        return f"{m.group(1)} {n} ({t.split(':')[0]})" if t else m.group(0)
    return re.sub(r"\b([Oo]pen issue) (\d+a?)\b", issue, h)


def inline(t):
    return friendly(cl.inline(t))


def label_cells(m):
    """Give every table cell its column heading, so a phone can stack the row instead of cutting it off."""
    heads = [re.sub(r"<[^>]+>", "", h) for h in re.findall(r"<th>(.*?)</th>", m.group(0), re.S)]
    return re.sub(r"<tr>(<td>.*?)</tr>", lambda r: "<tr>" + "".join(
        f'<td data-l="{heads[i] if i < len(heads) else ""}">{c}</td>' for i, c in enumerate(re.findall(r"<td>(.*?)</td>", r.group(1), re.S))) + "</tr>",
        m.group(0), flags=re.S)


def body(lines, plain=False):
    b = cl.Body()
    b.plain = plain
    for line in lines:
        b.feed(line)
        if plain:
            b.plain = True
    b.flush()
    return friendly(re.sub(r'<div class="tbl">.*?</div>', label_cells, "".join(b.out), flags=re.S))


def sections(path, level=2):
    """[(heading, [lines])]; the text before the first heading comes back under ''."""
    out = [("", [])]
    for line in path.read_text().splitlines():
        m = re.match(r"^#{2,%d}\s+(.*)" % level, line)
        if m:
            out.append((m.group(1), []))
        elif not line.startswith("# "):
            out[-1][1].append(line)
    return out


def table_rows(lines):
    """Split a section into (tables, everything else). A table is (head, rows), raw markdown cells."""
    tables, rest, cur = [], [], []
    for line in lines + [""]:
        if line.lstrip().startswith("|"):
            cur.append([c.strip() for c in line.strip().strip("|").split("|")])
            continue
        if cur:
            rows = [r for r in cur if not all(re.fullmatch(r":?-+:?", c) for c in r)]
            tables.append((rows[0], rows[1:]))
            cur = []
        rest.append(line)
    return tables, rest


def lookup():
    """Groups of rows: {t: title, note: html, rows: [[name, value, [[label, text], ...]]]}"""
    groups = []

    def add(title, lines, kind):
        tables, rest = table_rows(lines)
        title = re.sub(r"\s*\([^)]*(?:`|research pack|20\d\d-)[^)]*\)", "", title)      # drop file names and dates from headings
        g = {"t": inline(title), "k": kind, "note": body(rest, plain=True), "rows": []}
        for head, rows in tables:
            for r in rows:
                if len(r) != len(head):
                    sys.exit(f"Row with {len(r)} cells under {len(head)} headings in '{title}': {r}")
                if head[:3] == ["No.", "Amps", "Circuit"]:
                    for i in (0, 3):
                        if r[i]:
                            g["rows"].append([f"Fuse {r[i]}", inline(r[i + 2]), [["Amps", inline(r[i + 1])]]])
                else:
                    extra = [[head[i], inline(r[i])] for i in range(2, len(r)) if r[i] not in ("", "—") and head[i] != "Checked"]
                    val = r[1] if len(r) > 1 else ""
                    g["rows"].append([inline(r[0]), inline(val), extra, head[1] if len(r) > 1 and head[1] not in ("Value", "Use") else ""])
        if g["rows"] or g["note"]:
            groups.append(g)
    for title, lines in sections(CAR / "quick-reference.md", 3):
        low = title.lower()
        kind = ("fuses" if "fuse" in low else "fluids" if "fluid" in low or "under the hood" in low else "tires" if "tire" in low
                else "bulbs" if "bulb" in low else "battery" if "battery" in low else "")
        if kind:
            add(title.split(" (")[0], lines, kind)
        elif title and "roadside" not in low:
            sys.exit(f"quick-reference.md has a section the app doesn't know: {title}")
    for title, lines in sections(CAR / "specs.md", 3):
        if title:
            add(title, lines, "specs")
    return groups


def symptoms():
    out = []
    for title, lines in sections(CAR / "symptom-index.md"):
        tables, _ = table_rows(lines)
        for head, rows in tables:
            if head[0] != "Symptom":
                continue
            items = []
            for r in rows:
                name, path, match, fix = r
                steps = [s.strip() for s in re.split(r"(?:^|\s)\d\)\s", path) if s.strip()]
                items.append({"n": inline(name), "steps": [inline(s) for s in steps], "match": "" if match == "—" else inline(match),
                              "fix": "" if fix == "—" else inline(fix)})
            out.append({"t": title, "items": items})
    return out


def trees():
    for title, lines in sections(CAR / "diagnostics.md"):
        m = re.match(r"Item (\d+a?)\. (.+)", title)
        if m:
            TREES[m.group(1)] = (m.group(2), [l for l in lines if l.strip() != "---"])


def jobs():
    sched = cl.schedule()
    out = []
    for slug, p in JOBS.items():
        if slug == "roadside":
            continue
        name, status = STATUS.get(p.name, (slug.replace("-", " "), ""))
        lines = p.read_text().splitlines()
        i = next((i for i, l in enumerate(lines) if l.startswith("## ")), 0)
        if not i:                      # winter prep is one numbered table: make each row a tickable step
            i = next(i for i, l in enumerate(lines) if l.startswith("|"))
            tables, rest = table_rows(lines[i:])
            lines = lines[:i] + ["## Checks"] + ["%s. %s: %s (%s)" % tuple(r) for r in tables[0][1]] + rest
        links = []
        if slug in GUIDES:
            links.append(["Picture guide", "gen/guides/" + GUIDES[slug]])
        if slug == "wheel-alignment-diy":
            links.append(["Front toe, one step at a time", "gen/guides/front-toe-stepper.html"])
        out.append({"id": slug, "t": html.escape(short_title(slug)), "draft": "DRAFT" in status or "DRAFT" in lines[0], "status": inline(status),
                    "sched": [html.escape(cl.interval_text(r)) for r in sched.get(p.name, [])],
                    "intro": body(lines[1:i], plain=True), "html": body(lines[i:]), "links": links})
    return out


def road():
    out = []
    for title, lines in sections(JOBS["roadside"]):
        if title:
            out.append({"id": re.sub(r"[^a-z]+", "-", title.split(" (")[0].lower()).strip("-"), "t": html.escape(title.split(" (")[0]),
                        "html": body(lines).replace('<input type="checkbox">', "")})
    return out


def schedule():
    sched, ledger = due.load(CAR)
    last = due.last_done(ledger)
    odo, when = due.as_of(ledger)
    m = re.search(r"Last known odometer: \*\*~?([\d,]+) mi\*\* \((\d{4}-\d\d-\d\d)", (CAR / "maintenance.md").read_text())
    if m and int(m.group(1).replace(",", "")) > odo:
        odo, when = int(m.group(1).replace(",", "")), dt.date.fromisoformat(m.group(2))
    items = []
    for s in sched:
        d = last.get(s["key"])
        slug = Path(s["procedure"]).stem.replace("accord-2005-", "")
        items.append({"key": s["key"], "t": s["item"], "fm": s["first_miles"], "fmo": s["first_months"], "m": s["every_miles"], "mo": s["every_months"],
                      "src": s["source"], "job": slug if slug in JOBS else "", "last": {"d": str(d["when"]), "txt": d["date"], "odo": d["odo"], "what": d["what"]} if d else None})
    return {"odo": odo, "when": str(when), "items": items}


def copy_page(src, name):
    """A finished page from the repo, made to work offline inside the app, with a way back."""
    t = src.read_text()
    t = re.sub(r'<link[^>]+fonts\.g[^>]+>', "", t)
    bar = ('<p style="margin:0;padding:0;background:#121b26"><a href="#" onclick="history.length>1?history.back():location.replace(\'../../index.html\');return false" '
           'style="display:inline-block;padding:16px 20px;color:#a9d6f5;font:600 18px sans-serif;text-decoration:none">Back to Accord Garage</a></p>')
    t, n = re.subn(r"(<body[^>]*>)", lambda m: m.group(1) + bar, t, count=1)
    if not n:
        sys.exit(f"{src} has no <body> tag")
    (OUT / "guides" / name).write_text(t)


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    (OUT / "guides").mkdir(parents=True)
    trees()
    data = {"built": str(dt.date.today()), "version": re.search(r"versionName '(.+?)'", (HERE / "android/app/build.gradle").read_text()).group(1), "look": lookup(), "sym": symptoms(), "jobs": jobs(), "road": road(), "due": schedule(),
            "trees": [{"id": k, "t": inline(v[0]), "html": body(v[1])} for k, v in TREES.items()]}
    for name in GUIDES.values():
        copy_page(ROOT / "guides" / name, name)
    copy_page(ROOT / "procedures" / "accord-2005-front-toe-stepper.html", "front-toe-stepper.html")
    for f in (ROOT / "game" / "fonts").glob("*.woff2"):
        shutil.copy(f, OUT / f.name)
    text = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    (OUT / "data.js").write_text("window.G=" + text + ";\n")
    vin = json.loads((CAR / "vehicle.json").read_text()).get("vin", "")
    for f in OUT.rglob("*"):         # this goes on a car radio: nothing private in it
        if f.suffix in (".js", ".html"):
            t = f.read_text()
            if (vin and vin.lower() in t.lower()) or re.search(r"@(gmail|yahoo|hotmail|icloud)\.", t):
                sys.exit(f"Private detail (VIN or email) would end up in {f}")
    for h in ("look", "sym", "jobs", "road", "trees"):
        if not data[h]:
            sys.exit(f"Nothing found for {h}: did the notes' layout change?")
    ids = {j["id"] for j in data["jobs"]}
    for m in set(re.findall(r'#/job/([\w-]+)', text)):
        if m not in ids:
            sys.exit(f"Link to a job that isn't in the app: {m}")
    print(f"{len(data['look'])} lookup groups, {sum(len(g['rows']) for g in data['look'])} rows, {sum(len(s['items']) for s in data['sym'])} symptoms, "
          f"{len(data['trees'])} trees, {len(data['jobs'])} jobs, {len(data['road'])} roadside pages; data.js {len(text) // 1024} KB; VIN check {'on' if vin else 'OFF, no VIN in vehicle.json'}")

    if "--web" in sys.argv:
        web(data)


PRIVATE = re.compile(r"\bBen's|Les Schwab|invoice|receipt|Snohomish|Monroe|Arlington|\$516|ditch|owner's library", re.I)


def web(data):
    """Public copy: no problem history, shop names or quotes, and no Honda drawings. Service dates and miles stay, or What's due would be wrong (CLAUDE.md, "Before this repo is ever made public")."""
    dest = HERE / "dist" / "web"
    shutil.rmtree(dest, ignore_errors=True)
    shutil.copytree(HERE / "www", dest)
    for f in (dest / "gen" / "guides").glob("*.html"):      # belt guide has Honda drawings; toe guide has this car's history
        if f.name != "oil-change.html":
            f.unlink()
    data = json.loads(json.dumps(data))
    data.update(web=True, trees=[])
    for g in data["sym"]:
        for x in g["items"]:
            x["match"] = ""
    for i in data["due"]["items"]:
        if i["last"]:
            i["last"]["what"] = ""
    for j in data["jobs"]:
        j["links"] = [x for x in j["links"] if "gen/guides/" not in x[1] or "oil-change" in x[1]]
    dropped = [0]

    def scrub(v):
        if isinstance(v, dict):
            return {k: scrub(x) for k, x in v.items()}
        if isinstance(v, list):
            return [scrub(x) for x in v]
        if not isinstance(v, str):
            return v
        v = re.sub(r'<a href="#/(?:tree/\w+|sym/trees)">(.*?)</a>', r"\1", v)

        def cut(m):                 # drop the whole step, row or paragraph that has something private in it
            if PRIVATE.search(m.group(0)):
                dropped[0] += 1
                return ""
            return m.group(0)
        for tag in ("li", "tr", "p"):
            v = re.sub(rf"<{tag}\b[^>]*>(?:(?!<{tag}\b).)*?</{tag}>", cut, v, flags=re.S)
        return v
    data = scrub(data)
    for g in data["look"]:
        keep = [r for r in g["rows"] if not PRIVATE.search(json.dumps(r))]
        dropped[0] += len(g["rows"]) - len(keep)
        g["rows"] = keep
    for g in data["sym"]:
        g["items"] = [x for x in g["items"] if not PRIVATE.search(json.dumps(x))]
    text = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    (dest / "gen" / "data.js").write_text("window.G=" + text + ";\n")
    page = dest / "index.html"
    page.write_text(page.read_text().replace("<title>", '<meta name="robots" content="noindex,nofollow"><title>', 1))
    (dest / "_headers").write_text("/*\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: no-referrer\n")
    for f in dest.rglob("*"):
        if f.suffix in (".js", ".html"):
            t = re.sub(r"data:[a-z]+/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+", "", f.read_text())
            m = PRIVATE.search(t) if f.name != "logic.js" else None
            if m or "honda-" in t:
                sys.exit(f"Still private in {f.name}: ...{t[max(0, m.start() - 80):m.end() + 40] if m else 'Honda drawing'}")
    print(f"dist/web ready: {dropped[0]} private entries left out")


if __name__ == "__main__":
    main()
