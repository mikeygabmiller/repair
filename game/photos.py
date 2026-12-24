#!/usr/bin/env python3
"""Make the close-up photos for the hands-on repairs (site/img/hands/) from iFixit's originals (CC BY-NC-SA 3.0).
   python3 photos.py cachedir [name ...]     needs opencv-python-headless, numpy
   P: name: (iFixit photo "guide-step-picture", left, top, width of the crop in a 1600x1200 frame, height/width, marks to paint out).
   Marks are the red rings and boxes iFixit draws, in percent of the crop: ("o", x, y, radius) or ("b", x0, y0, x1, y1).
   ("vin", x0, y0, x1, y1, width) blurs the green tag above the oil pan: it carries that car's VIN. Never ship one of these photos without it.
   Writing the file again drops the camera data (some originals carry a location)."""
import json, subprocess, sys
from pathlib import Path
import cv2, numpy as np
HERE = Path(__file__).resolve().parent; OUT = HERE / "site/img/hands"; URLS = json.loads((HERE / "photos.json").read_text())
P = dict(
 car=("10884-15-1", 500, 0, 960), lugs=("10884-6-1", 766, 484, 400, 1), jack1=("10884-1-2", 100, 0, 960, 1.25, ("b", 49, 48, 76.5, 60.5)), jack2=("10884-2-1", 400, 0, 960), stand=("10884-4-1", 560, 0, 960),
 wheelin=("10884-6-1", 260, 0, 960), wheeloff=("10884-6-2", 400, 0, 960), cal0=("10884-7-1", 260, 0, 960, 1.25, ("o", 47, 35, 6.8), ("o", 53.5, 67, 4.8)), hub=("10884-8-3", 500, 0, 960), padside=("10884-9-1", 420, 0, 960),
 pad=("10884-10-1", 520, 0, 960, 1.25, ("b", 20, 41.8, 39, 59.5)), piston=("10884-12-1", 200, 0, 960, 1.25, ("b", 36.8, 10, 91.7, 54.3)), clamp1=("10884-13-1", 320, 0, 960), clamp2=("10884-13-2", 320, 0, 960), pedal=("10885-1-1", 780, 560, 330, 1),
 capon=("10944-6-1", 300, 0, 960, 1.25, ("o", 14.3, 18.2, 5.5), ("o", 49.5, 19.3, 5.8), ("o", 84.5, 19, 5.9)), capoff=("10885-10-1", 330, 0, 960, 1.25, ("o", 49.7, 39.5, 11.5)), pan=("10885-11-1", 260, 0, 960, 1.08, ("o", 53.8, 60.2, 10.8), ("vin", 59, 26.5, 81, 38, 7)), panhand=("10885-11-2", 300, 0, 960, 1.25, ("vin", 50.5, 31.8, 72.5, 40.3, 6)),
 drain=("10885-13-2", 330, 0, 960, 1.25, ("vin", 51, 17.8, 73, 22, 6)), nobolt=("10885-14-1", 330, 0, 960, 1.25, ("vin", 47.5, 10.8, 63.5, 19.8, 6)), filter=("10885-18-2", 400, 0, 960), oldfilter=("10885-17-1", 380, 0, 960), newfilter=("10885-18-1", 380, 0, 960), pour=("10885-20-1", 340, 0, 960), dip1=("10885-8-1", 500, 0, 960, 1.25, ("o", 32.7, 45.5, 9.7)),
 dip2=("10885-8-2", 200, 0, 960), dip3=("10885-9-1", 500, 0, 960), coilplug=("10944-5-3", 400, 0, 960), coils=("10944-6-1", 0, 0, 1600, .75, ("o", 7.7, 18.2, 3.5), ("o", 27, 18.2, 3.4), ("o", 48.2, 19.3, 3.6), ("o", 69.2, 19, 3.6)), coilin=("10944-7-1", 560, 0, 960), coilup=("10944-7-2", 500, 0, 960),
 hole=("10944-8-1", 340, 0, 960, 1.25, ("o", 49, 52.8, 10.8)), plugin=("10944-9-1", 480, 0, 960), plugout=("10944-9-3", 500, 0, 960), plugtip=("10944-10-1", 400, 0, 960, 1.25, ("b", 39.3, 68.2, 56, 80.4)),
 bat=("50436-8-3", 130, 0, 1200, 1, ("o", 51.3, 13.3, 7.2), ("o", 57.3, 91.5, 7.2)), posw=("50436-3-1", 240, 0, 960, 1.25, ("o", 29, 46, 19)), neg=("50436-2-3", 90, 0, 960, 1.25, ("o", 67.5, 51, 15)), pos=("50436-3-2", 380, 230, 1140, .73, ("o", 28.5, 24.3, 10.4)),
 cover1=("198659-3-2", 400, 0, 960), cover2=("198659-3-3", 400, 0, 960), hbplug1=("198659-6-1", 150, 0, 960), hbplug2=("198659-6-2", 150, 0, 960), hbin=("198659-5-1", 350, 0, 960), hbout=("198659-5-3", 400, 0, 960), hbnew=("198659-7-3", 400, 0, 960),
 hbr1=("198659-8-1", 400, 0, 960), hbr2=("198659-8-2", 400, 0, 960), hboff=("198659-11-1", 560, 0, 960), hbon=("198659-11-2", 400, 0, 960),
 tube1=("10941-6-1", 400, 0, 960, 1.25, ("o", 54.5, 63.5, 8.9)), tube2=("10941-7-1", 200, 0, 960), air0=("10941-4-1", 640, 0, 960, 1.25, ("b", 11.6, 40, 74.6, 84)), lid=("10941-8-3", 300, 0, 960), lidup=("10941-9-1", 640, 0, 960), airout=("10941-10-1", 200, 0, 960), airnew=("10941-11-1", 300, 0, 960),
 trim1=("140831-2-1", 300, 0, 960), trim2=("140831-2-2", 300, 0, 960), sock0=("140831-3-1", 0, 0, 960, 1.25, ("b", 32, 3.7, 65.3, 32.9)), sock1=("140831-3-2", 0, 0, 960), sock2=("140831-3-3", 300, 0, 960), tbulb=("140831-4-1", 200, 0, 960),
 glove1=("10882-1-2", 640, 0, 960), arm=("10882-2-1", 500, 0, 960, 1.25, ("b", 13, 32.7, 47.5, 79.5)), glove2=("10882-3-1", 100, 0, 1500, .8), tray=("10882-4-1", 200, 0, 1200, 1, ("b", 18.6, 37.6, 29, 51.2), ("b", 86, 41.6, 96.7, 55)), tab=("10882-4-2", 400, 0, 960), trayout=("10882-4-3", 200, 0, 960), arrow=("10882-6-1", 100, 0, 1200, 1),
)
def get(src, cache, full):
    f = cache / f"{src}{'-full' if full else ''}.jpg"
    if not f.exists(): subprocess.run(["curl", "-sSf", "--retry", "2", "-m", "60", "-o", str(f), URLS[src] + (".full" if full else ".huge")], check=True)
    return cv2.imread(str(f))
def untag(im, m):
    """blur a slanted strip, x0,y0 to x1,y1, th wide (percent of the crop), past reading"""
    h, w = im.shape[:2]; _, x0, y0, x1, y1, th = m; k = np.zeros((h, w), np.uint8); u = w * th / 100
    cv2.line(k, (round(x0 * w / 100), round(y0 * h / 100)), (round(x1 * w / 100), round(y1 * h / 100)), 255, round(u)); a = cv2.GaussianBlur(k, (7, 7), 0)[:, :, None] / 255
    b = cv2.resize(cv2.resize(im, None, fx=.9 / u, fy=.9 / u, interpolation=cv2.INTER_AREA), (w, h), interpolation=cv2.INTER_LINEAR); return np.clip(im * (1 - a) + cv2.GaussianBlur(b, (0, 0), u / 3) * a, 0, 255).astype(np.uint8), "tag blurred"
def like(im):
    """how much each pixel looks like marker ink: strong red, orange or yellow"""
    a = cv2.GaussianBlur(im, (3, 3), 0).astype(np.float32); return np.clip((a[:, :, 2] - a[:, :, 0] - 40) / 80, 0, 1) * np.clip((a[:, :, 2] - 110) / 60, 0, 1)
def unmark(im, m):
    h, w = im.shape[:2]; L = like(im); mask = np.zeros((h, w), np.uint8); t = np.linspace(0, 2 * np.pi, 180, endpoint=False)
    def ring(cx, cy, r): x = np.clip(np.round(cx + r * np.cos(t)).astype(int), 0, w - 1); y = np.clip(np.round(cy + r * np.sin(t)).astype(int), 0, h - 1); return L[y, x].mean()
    if m[0] == "o":
        cx, cy, r = m[1] * w / 100, m[2] * h / 100, m[3] * w / 100
        for span, st in ((24, 4), (5, 1)):
            q = np.arange(-span, span + 1, st); _, cx, cy, r = max((ring(cx + a, cy + b, r + c), cx + a, cy + b, r + c) for a in q for b in q for c in q)
        k = ring(cx, cy, r); a = b = r
        while ring(cx, cy, a - 1) > .3 * k and r - a < 26: a -= 1
        while ring(cx, cy, b + 1) > .3 * k and b - r < 26: b += 1
        yy, xx = np.mgrid[:h, :w]; d = np.hypot(xx - cx, yy - cy); mask[(d > a - 5) & (d < b + 6)] = 255; note = f"ring {k:.2f} wide {b - a:.0f}"
    else:
        x0, y0, x1, y1 = m[1] * w / 100, m[2] * h / 100, m[3] * w / 100, m[4] * h / 100
        def side(horiz, at, lo, hi):
            lo, hi = int(max(0, lo + 12)), int(hi - 12); f = lambda p: (L[int(np.clip(p, 0, h - 1)), lo:hi] if horiz else L[lo:hi, int(np.clip(p, 0, w - 1))]).mean(); p = max(np.arange(at - 22, at + 23), key=f); k = f(p); a = b = p
            while f(a - 1) > .3 * k and p - a < 14: a -= 1
            while f(b + 1) > .3 * k and b - p < 14: b += 1
            return a - 9, b + 11
        T, B, l, R = side(1, y0, x0, x1), side(1, y1, x0, x1), side(0, x0, y0, y1), side(0, x1, y0, y1); I = lambda v, n: int(np.clip(round(v), 0, n))
        for a, b in (T, B): mask[I(a, h):I(b, h), I(l[0], w):I(R[1], w)] = 255
        for a, b in (l, R): mask[I(T[0], h):I(B[1], h), I(a, w):I(b, w)] = 255
        note = "box"
        # iFixit's boxes also shade the picture on one side: match the inside to the outside across each edge
        a, b, c, d = I(T[1], h - 1) + 4, I(B[0], h - 1) - 4, I(l[1], w - 1) + 4, I(R[0], w - 1) - 4; f = cv2.GaussianBlur(im, (9, 9), 0).astype(np.float32) + 2
        q = [f[I(T[0], h - 1) - 4, c:d] / f[a, c:d], f[I(B[1], h - 1) + 4 if B[1] < h - 6 else b, c:d] / f[b, c:d], f[a:b, I(l[0], w - 1) - 4] / f[a:b, c], f[a:b, I(R[1], w - 1) + 4 if R[1] < w - 6 else d] / f[a:b, d]]
        g = np.clip(np.median(np.concatenate(q), axis=0), .6, 1.6); im = im.copy(); z = im[a - 4:b + 4, c - 4:d + 4].astype(np.float32) * g; im[a - 4:b + 4, c - 4:d + 4] = np.clip(z, 0, 255); note += f" x{g.mean():.2f}"
    return cv2.inpaint(im, mask, 7, cv2.INPAINT_TELEA), note
if __name__ == "__main__":
    cache = Path(sys.argv[1]); cache.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
    for n in sys.argv[2:] or P:
        src, x, y, w, *rest = P[n]; asp = rest[0] if rest else 1.25; im = get(src, cache, w < 700); k = im.shape[1] / 1600; h = w * asp
        im = im[round(y * k):round((y + h) * k), round(x * k):round((x + w) * k)]; W = 1200 if asp < .85 else 900; im = cv2.resize(im, (W, round(W * im.shape[0] / im.shape[1])), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC); notes = []
        for m in rest[1:]: im, t = untag(im, m) if m[0] == "vin" else unmark(im, m); notes.append(t)
        cv2.imwrite(str(OUT / f"{n}.webp"), im, [cv2.IMWRITE_WEBP_QUALITY, 76]); print(n, im.shape[1], im.shape[0], (OUT / f"{n}.webp").stat().st_size // 1024, "KB", *notes)
