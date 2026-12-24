#!/usr/bin/env python3
"""Build game/site/ (the only folder that gets hosted) from game/src/."""
import base64
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC, OUT = HERE / "src", HERE / "site"
FONTS = [("Barlow", 400, "barlow-latin-400-normal"), ("Barlow", 600, "barlow-latin-600-normal"),
         ("Barlow Semi Condensed", 700, "barlow-semi-condensed-latin-700-normal"), ("DSEG", 400, "DSEG7Classic-Bold")]


def face(fam, w, f):
    data = base64.b64encode((SRC / "fonts" / (f + ".woff2")).read_bytes()).decode()
    return (f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;'
            f'src:url(data:font/woff2;base64,{data}) format("woff2")}}\n')


css = "".join(face(*f) for f in FONTS)
for page, parts in {"index": {"/*SIM*/": "sim.js", "/*MISSIONS*/": "missions.js", "/*AREAS*/": "areas.js", "/*GUIDE*/": "guide.js", "/*REPAIRS*/": "repairs.js", "/*REPAIRS2*/": "repairs2.js", "/*PLAY*/": "play.js", "/*HANDS*/": "hands.js", "/*RIG*/": "rig.js", "/*BENCH*/": "bench.js", "/*PHONE*/": "phone.js", "/*REPORT*/": "report.js", "/*STYLE*/": "style.css", "/*GAME*/": "game.js", "/*META*/": "meta.js"}, "cases": {"/*CASES*/": "cases.js"}}.items():
    html = (SRC / f"{page}.src.html").read_text().replace("/*FONTS*/", css)
    for mark, js in parts.items():
        html = html.replace(mark, (SRC / js).read_text())
    (OUT / f"{page}.html").write_text(html)
    print(f"site/{page}.html: {len(html) // 1024} KB")

# installable app: manifest, and a service worker whose cache name changes whenever any file does
files = sorted(p.relative_to(OUT).as_posix() for p in OUT.rglob("*") if p.is_file() and p.name not in ("sw.js", "app.webmanifest"))
stamp = hashlib.sha256(b"".join((OUT / f).read_bytes() for f in files)).hexdigest()[:12]
(OUT / "sw.js").write_text((SRC / "sw.js").read_text().replace("/*STAMP*/", stamp).replace("/*FILES*/", json.dumps(["./"] + files)))
(OUT / "app.webmanifest").write_text(json.dumps({
    "name": "Find It First", "short_name": "Find It First", "start_url": "./", "scope": "./", "display": "standalone",
    "orientation": "portrait", "background_color": "#1a3553", "theme_color": "#1a3553",
    "icons": [{"src": f"img/icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png", "purpose": "any maskable"} for s in (192, 512)]}))
print("sw.js:", len(files), "files,", stamp)
