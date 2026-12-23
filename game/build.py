#!/usr/bin/env python3
"""Build game/site/ (the only folder that gets hosted) from game/src/."""
import base64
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
for page, parts in {"index": {"/*SIM*/": "sim.js", "/*MISSIONS*/": "missions.js", "/*AREAS*/": "areas.js"}, "cases": {"/*CASES*/": "cases.js"}}.items():
    html = (SRC / f"{page}.src.html").read_text().replace("/*FONTS*/", css)
    for mark, js in parts.items():
        html = html.replace(mark, (SRC / js).read_text())
    (OUT / f"{page}.html").write_text(html)
    print(f"site/{page}.html: {len(html) // 1024} KB")
