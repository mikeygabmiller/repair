#!/usr/bin/env python3
"""Build game/index.html (one self-contained file) from index.src.html, cases.js and fonts/."""
import base64
from pathlib import Path

HERE = Path(__file__).resolve().parent
FONTS = [("Barlow", 400, "barlow-latin-400-normal"), ("Barlow", 600, "barlow-latin-600-normal"),
         ("Barlow Semi Condensed", 700, "barlow-semi-condensed-latin-700-normal")]
css = "".join(
    f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,'
    f'{base64.b64encode((HERE / "fonts" / (f + ".woff2")).read_bytes()).decode()}) format("woff2")}}\n'
    for fam, w, f in FONTS)
html = (HERE / "index.src.html").read_text()
html = html.replace("/*FONTS*/", css).replace("/*CASES*/", (HERE / "cases.js").read_text())
(HERE / "index.html").write_text(html)
print(f"index.html: {len(html) // 1024} KB")
