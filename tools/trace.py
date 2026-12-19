#!/usr/bin/env python3
"""Trace a Honda service-manual drawing into a sharp SVG for a guide.

Honda's drawings on charm.li are small black-and-white scans (about 500-1300 px). Blown
up as pictures they look fuzzy and stair-stepped. potrace follows the edge of every
black pixel and writes smooth curves, so the result is Honda's own lines, sharp at any
zoom; nothing is redrawn by hand (owner, 2026-12-19).

    python3 tools/trace.py sources/charm-drawings/680526525.png \\
        guides/images/drive-belt-honda-loc.svg --crop 385,690,650,1035

Coordinates in the SVG are pixels of the (cropped) original, so a mark placed at x,y
sits on that pixel of Honda's scan. Claude's colored marks go between the
"<!-- marks -->" and "<!-- /marks -->" comments; re-tracing keeps them, and keeps a
taller viewBox (room for a legend) if the file already has one.

Needs potrace: apt-get install -y potrace
"""
import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARKS = re.compile(r"<!-- marks -->.*<!-- /marks -->", re.S)


def trace(src, crop):
    from PIL import Image
    im = Image.open(src).convert("L")
    if crop:
        im = im.crop(crop)
    with tempfile.TemporaryDirectory() as tmp:
        pbm, svg = Path(tmp, "in.pbm"), Path(tmp, "out.svg")
        im.point(lambda v: 0 if v < 128 else 255).convert("1").save(pbm)
        # -t 0: keep every dot (Honda's stipple shading and short dashes are real lines);
        # -a 1.0: default corner smoothing; -O 0.4: curve fit
        subprocess.run(["potrace", "-s", "-t", "0", "-a", "1.0", "-O", "0.4", "--flat",
                        str(pbm), "-o", str(svg)], check=True)
        out = svg.read_text()
    g = re.search(r"<g transform=\"[^\"]+\"\s*fill=\"#000000\" stroke=\"none\">.*?</g>", out, re.S)
    if not g:
        sys.exit("trace.py: unexpected potrace output")
    return im.size, g.group(0).replace("<g ", '<g id="drawing" ', 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("src", help="original scan, e.g. sources/charm-drawings/<id>.png")
    ap.add_argument("out", help="guides/images/<job>-honda-<name>.svg")
    ap.add_argument("--crop", help="x0,y0,x1,y1 in the original's pixels")
    a = ap.parse_args()
    if not shutil.which("potrace"):
        sys.exit("trace.py: potrace not installed. Run: apt-get install -y potrace")
    crop = tuple(int(v) for v in a.crop.split(",")) if a.crop else None
    (w, h), drawing = trace(a.src, crop)
    out = Path(a.out)
    marks, height = "<!-- marks -->\n<!-- /marks -->", h
    if out.is_file():
        old = out.read_text()
        m = MARKS.search(old)
        if m:
            marks = m.group(0)
        vb = re.search(r'viewBox="0 0 [\d.]+ ([\d.]+)"', old)
        if vb and float(vb.group(1)) > h:
            height = float(vb.group(1))
    src = Path(a.src).resolve()
    src = src.relative_to(ROOT) if src.is_relative_to(ROOT) else src
    out.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {height:g}" '
        f'data-source="{src}" data-crop="{a.crop or ""}" '
        'font-family="Arial, Helvetica, sans-serif">\n'
        f'<!-- Honda service-manual drawing, traced with potrace by tools/trace.py. '
        f'Honda copyright: keep out of any public version of the repo. -->\n'
        f'<rect width="{w}" height="{height:g}" fill="#fff"/>\n'
        f'{drawing}\n{marks}\n</svg>\n')
    print(f"wrote {out} ({out.stat().st_size // 1024} KB, {w}x{h} px traced)")


if __name__ == "__main__":
    main()
