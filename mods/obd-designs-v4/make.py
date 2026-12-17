"""Designs v4: black, mph in the middle, needle dials + retro digital readouts.
Builds designs.html; PNGs via the screenshot step. Sample values only."""
import math, pathlib
here = pathlib.Path(__file__).resolve().parent
V = dict(spd=47, vac=18.2, thr=22, mpg=31.4, avg=28.7, volt=14.1, ect=192, oil=1240)

def pt(cx, cy, r, a):  # a: degrees, 0 = up, clockwise
    return cx + r*math.sin(math.radians(a)), cy - r*math.cos(math.radians(a))
def arc(cx, cy, r, a0, a1):
    (x0, y0), (x1, y1) = pt(cx, cy, r, a0), pt(cx, cy, r, a1)
    return f"M{x0:.1f},{y0:.1f} A{r},{r} 0 {1 if (a1-a0) % 360 > 180 else 0} 1 {x1:.1f},{y1:.1f}"

# ---------- dash lights ----------
ICON = {"cel": '<path d="M4 10h2V8h3l2-2h4v2h2l2 2h1v2h2v4h-2v2h-1l-2 2H9l-2-2H4z"/>',
 "chg": '<rect x="3" y="7" width="18" height="12" rx="1.5"/><path d="M7 7V5h2v2M15 7V5h2v2M7 13h3M14 13h3M15.5 11.5v3"/>',
 "hot": '<path d="M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 8v7M16 7h3M16 10h3"/>',
 "oil": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-2.4z"/>'}
LIGHTS = [("cel", True, False), ("chg", False, True), ("hot", False, True), ("oil", False, False)]
def lights(on, off, size=28, gap=26):
    out = []
    for k, lit, est in LIGHTS:
        c = on if lit else off
        glow = f"filter:drop-shadow(0 0 6px {on});" if lit else ""
        d = f'<i style="position:absolute;right:-7px;top:-3px;width:5px;height:5px;border-radius:50%;background:#8a9099"></i>' if est else ""
        out.append(f'<span style="position:relative;display:inline-flex;{glow}"><svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg>{d}</span>')
    return f'<div style="display:flex;gap:{gap}px;align-items:center">{"".join(out)}</div>'

# ---------- 7-segment digits (drawn, with ghost segments like a real VFD/LCD) ----------
SEGS = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", " ": "", "-": "g"}
def seg7(text, H, color, ghost=0.09, glow=True, digits=None):
    t = H*0.13; W = H*0.56; gap = H*0.2; x = 0; parts = []
    if digits: text = text.rjust(digits)
    for ch in text:
        if ch == ".":
            parts.append(f'<circle cx="{x-gap*0.45:.1f}" cy="{H-t/2:.1f}" r="{t*0.55:.1f}" fill="{color}"/>'); continue
        on = SEGS.get(ch, "")
        R = {"a": (x+t*0.7, 0, W-1.4*t, t), "g": (x+t*0.7, (H-t)/2, W-1.4*t, t), "d": (x+t*0.7, H-t, W-1.4*t, t),
             "f": (x, t*0.7, t, H/2-t*1.15), "b": (x+W-t, t*0.7, t, H/2-t*1.15),
             "e": (x, H/2+t*0.45, t, H/2-t*1.15), "c": (x+W-t, H/2+t*0.45, t, H/2-t*1.15)}
        for s, (rx, ry, rw, rh) in R.items():
            op = 1 if s in on else ghost
            if op: parts.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" rx="{t/2:.1f}" fill="{color}" opacity="{op}"/>')
        x += W + gap
    w = x - gap + 4
    f = f"filter:drop-shadow(0 0 {H*0.06:.0f}px {color});" if glow else ""
    return f'<svg width="{w*1.0:.0f}" height="{H:.0f}" viewBox="-2 0 {w:.0f} {H:.0f}" style="overflow:visible;{f}" aria-hidden="true"><g transform="skewX(-7) translate({H*0.06:.1f},0)">{"".join(parts)}</g></svg>'

# ---------- needle dial ----------
def dial(r, vmin, vmax, major, minor, val, needle, tick, num, face=None, ring=None, a0=-135, a1=135, inner="", numsize=None, label="", labelc="#9aa0a8", progress=False, inner_top=0.12):
    S = 2*r + 8; c = S/2
    out = [f'<svg width="{S}" height="{S}" style="position:absolute;inset:0" aria-hidden="true">']
    if face: out.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="{face}"/>')
    if ring: out.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="{ring}" stroke-width="4"/>')
    n = round((vmax-vmin)/minor)
    for i in range(n+1):
        v = vmin + i*minor; a = a0 + (a1-a0)*i/n; big = abs((v-vmin) % major) < 1e-6
        x0, y0 = pt(c, c, r-6, a); x1, y1 = pt(c, c, r-(22 if big else 13), a)
        out.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="{tick}" stroke-width="{3.2 if big else 1.6}" stroke-linecap="round"/>')
        if big:
            tx, ty = pt(c, c, r-44, a)
            out.append(f'<text x="{tx:.1f}" y="{ty+ (numsize or r*0.13)*0.36:.1f}" fill="{num}" font-size="{numsize or r*0.13:.0f}" font-weight="600" text-anchor="middle">{v:g}</text>')
    if label: out.append(f'<text x="{c}" y="{c+r*0.8:.0f}" fill="{labelc}" font-size="{max(13,r*0.1):.0f}" letter-spacing="3" text-anchor="middle">{label}</text>')
    a = a0 + (a1-a0)*(val-vmin)/(vmax-vmin)
    if progress:
        out.append(f'<path d="{arc(c,c,r,a0,a)}" stroke="{needle}" stroke-width="7" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 8px {needle})"/></svg>')
        return f'<div style="position:relative;width:{S}px;height:{S}px">{"".join(out)}<div style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center">{inner}</div></div>'
    x1, y1 = pt(c, c, r-10, a); x2, y2 = pt(c, c, -r*0.16, a)
    out.append(f'<line x1="{x2:.1f}" y1="{y2:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="{needle}" stroke-width="5" stroke-linecap="round" style="filter:drop-shadow(0 0 5px {needle})"/>')
    out.append(f'<circle cx="{c}" cy="{c}" r="{r*0.07:.0f}" fill="#111" stroke="{needle}" stroke-width="3"/></svg>')
    return f'<div style="position:relative;width:{S}px;height:{S}px">{"".join(out)}<div style="position:absolute;left:0;right:0;top:{c+r*inner_top:.0f}px;display:flex;flex-direction:column;align-items:center">{inner}</div></div>'

def lab(t, c="#9aa0a8", s=14): return f'<div style="font-size:{s}px;letter-spacing:.2em;color:{c};text-transform:uppercase">{t}</div>'
BASE = "width:1024px;height:600px;box-sizing:border-box;background:#000;color:#f2f2f2;position:relative;overflow:hidden;"
B = []

# 1 VFD twin: teal vacuum-fluorescent digits, white-tick dials, orange needles
T = "#4ef2cf"
def vfd_box(v, l, d=None):
    return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{seg7(v, 46, T, ghost=0.04, digits=d)}{lab(l,"#8fb8ad",13)}</div>'
B.append(("VFD twin", f'''<div style="{BASE}font-family:Inter">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights("#ffb020","#3b4046")}</div>
<div style="position:absolute;left:14px;top:66px">{dial(160,0,25,5,1,V["vac"],"#ff7a1a","#e9ecef","#e9ecef",label="VACUUM",inner=seg7("18.2",40,T,ghost=0.04)+lab("inHg","#8fb8ad",12))}</div>
<div style="position:absolute;right:14px;top:66px">{dial(160,0,100,20,5,V["thr"],"#ff7a1a","#e9ecef","#e9ecef",label="THROTTLE",inner=seg7(str(V["thr"]),40,T,ghost=0.04)+lab("%","#8fb8ad",12))}</div>
<div style="position:absolute;left:50%;top:110px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{seg7(str(V["spd"]),200,T)}<div style="font-size:20px;letter-spacing:.5em;color:#8fb8ad">MPH</div></div>
<div style="position:absolute;left:36px;right:36px;bottom:26px;display:flex;justify-content:space-between;border-top:1px solid #1d2a27;padding-top:22px">{vfd_box("31.4","MPG now")}{vfd_box("28.7","Drive avg")}{vfd_box("14.1","Volts")}{vfd_box("192","Coolant °F")}{vfd_box("1240","Mi to oil")}</div></div>'''))

# 2 Chrono trio: watch-style rings, speed in the middle of a throttle ring
def big(v, l, u=""):
    return f'<div style="text-align:center"><div style="font-size:44px;font-weight:600;letter-spacing:-.01em">{v}<span style="font-size:17px;color:#9aa0a8;font-weight:500"> {u}</span></div>{lab(l,"#9aa0a8",13)}</div>'
center = dial(205,0,100,20,5,V["thr"],"#ff5a2e","#d9dce0","#9aa0a8",ring="#2b2f35",numsize=18,progress=True,
    inner=f'<div style="font-size:190px;font-weight:600;line-height:1;letter-spacing:-.04em">{V["spd"]}</div><div style="font-size:18px;letter-spacing:.5em;color:#9aa0a8">MPH</div><div style="margin-top:14px;font-size:15px;color:#ff8a66;letter-spacing:.15em">THROTTLE {V["thr"]}%</div>')
B.append(("Chrono trio", f'''<div style="{BASE}font-family:'Space Grotesk'">
<div style="position:absolute;top:16px;left:28px">{lights("#ffb020","#3b4046",26,22)}</div>
<div style="position:absolute;left:50%;top:6px;transform:translateX(-50%)">{center}</div>
<div style="position:absolute;left:14px;top:92px">{dial(125,0,25,5,1,V["vac"],"#ff5a2e","#d9dce0","#d9dce0",ring="#2b2f35",label="VACUUM",inner=f'<div style="font-size:40px;font-weight:600">{V["vac"]}</div>{lab("inHg")}')}</div>
<div style="position:absolute;right:14px;top:92px">{dial(125,100,260,40,10,V["ect"],"#ff5a2e","#d9dce0","#d9dce0",ring="#2b2f35",label="COOLANT",inner=f'<div style="font-size:40px;font-weight:600">{V["ect"]}°</div>{lab("°F")}')}</div>
<div style="position:absolute;left:30px;right:30px;bottom:22px;display:flex;justify-content:space-between">{big("31.4","MPG now")}{big("28.7","Drive avg")}<div style="width:330px"></div>{big("14.1","Battery","V")}{big("1,240","To oil","mi")}</div></div>'''))

# 3 Amber LCD + ivory dials
A = "#ffb347"
def lcd(v, l, H=40, d=None):
    return f'<div style="background:#120c03;border:1px solid #3a2a10;border-radius:10px;padding:12px 16px 8px;display:flex;flex-direction:column;align-items:center;gap:6px">{seg7(v,H,A,ghost=0.04,digits=d)}{lab(l,"#c9a36b",12)}</div>'
B.append(("Amber LCD", f'''<div style="{BASE}font-family:'Barlow'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights("#ffb347","#3b3a36")}</div>
<div style="position:absolute;left:12px;top:70px">{dial(150,0,25,5,1,V["vac"],"#e0301e","#1a1a1a","#1a1a1a",face="#efe8d8",ring="#6b6455",label="VACUUM",labelc="#5c564a",inner=f'<div style="font-size:38px;font-weight:700;color:#1a1a1a">{V["vac"]}</div><div style="font-size:13px;color:#5c564a;letter-spacing:.2em">inHg</div>')}</div>
<div style="position:absolute;right:12px;top:70px">{dial(150,100,260,40,10,V["ect"],"#e0301e","#1a1a1a","#1a1a1a",face="#efe8d8",ring="#6b6455",label="COOLANT",labelc="#5c564a",inner=f'<div style="font-size:38px;font-weight:700;color:#1a1a1a">{V["ect"]}°</div><div style="font-size:13px;color:#5c564a;letter-spacing:.2em">°F</div>')}</div>
<div style="position:absolute;left:50%;top:92px;transform:translateX(-50%);background:#120c03;border:1px solid #4a3512;border-radius:18px;padding:26px 30px 18px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:inset 0 0 40px rgba(255,179,71,.08)">{seg7(str(V["spd"]),170,A,ghost=0.1)}<div style="font-size:18px;letter-spacing:.5em;color:#c9a36b">MPH</div>
<div style="display:flex;gap:4px;width:250px">{"".join(f'<i style="flex:1;height:14px;border-radius:2px;background:{A};opacity:{1 if i<round(30*V["thr"]/100) else .1}"></i>' for i in range(30))}</div><div style="font-size:12px;letter-spacing:.25em;color:#c9a36b">THROTTLE {V["thr"]}%</div></div>
<div style="position:absolute;left:40px;right:40px;bottom:24px;display:flex;justify-content:space-between">{lcd("31.4","MPG now")}{lcd("28.7","Drive avg")}{lcd("14.1","Volts")}{lcd("1240","Mi to oil")}</div></div>'''))

# 4 Horizon sweep: one wide vacuum dial over a big modern speed
def sweep():
    S_w, S_h, cx, cy, r = 1024, 600, 512, 430, 360
    o = [f'<svg width="{S_w}" height="{S_h}" style="position:absolute;inset:0" aria-hidden="true">']
    a0, a1 = -78, 78
    o.append(f'<path d="{arc(cx,cy,r,a0,a1)}" stroke="#1e2126" stroke-width="10" fill="none"/>')
    o.append(f'<path d="{arc(cx,cy,r,a0,a0+(a1-a0)*V["vac"]/25)}" stroke="#41d98f" stroke-width="10" fill="none" style="filter:drop-shadow(0 0 8px #41d98f)"/>')
    for i in range(26):
        a = a0+(a1-a0)*i/25; big = i % 5 == 0
        x0, y0 = pt(cx, cy, r-14, a); x1, y1 = pt(cx, cy, r-(40 if big else 26), a)
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#e9ecef" stroke-width="{3.5 if big else 1.6}"/>')
        if big:
            tx, ty = pt(cx, cy, r-68, a); o.append(f'<text x="{tx:.1f}" y="{ty+8:.1f}" fill="#e9ecef" font-size="24" font-weight="600" text-anchor="middle">{i}</text>')
    a = a0+(a1-a0)*V["vac"]/25; x1, y1 = pt(cx, cy, r-4, a); x2, y2 = pt(cx, cy, r-120, a)
    o.append(f'<line x1="{x2:.1f}" y1="{y2:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#ff7a1a" stroke-width="7" stroke-linecap="round" style="filter:drop-shadow(0 0 6px #ff7a1a)"/></svg>')
    return "".join(o)
def corner(v, l, u, align):
    return f'<div style="text-align:{align}"><div style="font-size:46px;font-weight:600;line-height:1.05">{v}<span style="font-size:17px;color:#9aa0a8;font-weight:500"> {u}</span></div>{lab(l,"#9aa0a8",13)}</div>'
B.append(("Horizon sweep", f'''<div style="{BASE}font-family:'Chakra Petch'">{sweep()}
<div style="position:absolute;top:16px;left:50%;transform:translateX(-50%)">{lights("#ffb020","#3b4046",26,24)}</div>
<div style="position:absolute;top:190px;left:50%;transform:translateX(-50%);font-size:15px;letter-spacing:.35em;color:#9aa0a8">VACUUM {V["vac"]} inHg</div>
<div style="position:absolute;top:220px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center"><div style="font-size:210px;font-weight:600;line-height:.95">{V["spd"]}</div><div style="font-size:18px;letter-spacing:.5em;color:#9aa0a8">MPH</div>
<div style="width:300px;height:8px;border-radius:4px;background:#1e2126;margin-top:20px"><div style="width:{V["thr"]}%;height:100%;border-radius:4px;background:#7cc4ff"></div></div><div style="font-size:13px;letter-spacing:.25em;color:#9aa0a8;margin-top:8px">THROTTLE {V["thr"]}%</div></div>
<div style="position:absolute;left:34px;bottom:26px;display:flex;flex-direction:column;gap:18px">{corner("31.4","MPG now","","left")}{corner("28.7","Drive avg","","left")}</div>
<div style="position:absolute;right:34px;bottom:26px;display:flex;flex-direction:column;gap:12px">{corner("14.1","Battery","V","right")}{corner("192°","Coolant","F","right")}{corner("1,240","To oil","mi","right")}</div></div>'''))

# 5 Drum counter: rolling-drum digits like an old odometer, slim modern dials
def drum(text, H, W, roll=True):
    out = []
    for ch in text:
        if not ch.isdigit():
            out.append(f'<div style="font-size:{H*0.6:.0f}px;align-self:flex-end;padding:0 2px 8px">{ch}</div>'); continue
        d = int(ch)
        out.append(f'''<div style="position:relative;width:{W}px;height:{H}px;border-radius:{H*0.08:.0f}px;background:linear-gradient(180deg,#000 0%,#1c1d20 22%,#2a2b2f 50%,#1c1d20 78%,#000 100%);overflow:hidden;border:1px solid #2f3136">
{f'<div style="position:absolute;left:0;right:0;top:{-H*0.62:.0f}px;text-align:center;font-size:{H*0.72:.0f}px;line-height:{H:.0f}px;color:#4a4c52">{(d+1)%10}</div>' if roll else ''}
<div style="position:absolute;left:0;right:0;top:0;text-align:center;font-size:{H*0.72:.0f}px;line-height:{H:.0f}px;color:#f4f4f2;font-weight:600">{d}</div>
{f'<div style="position:absolute;left:0;right:0;top:{H*0.62:.0f}px;text-align:center;font-size:{H*0.72:.0f}px;line-height:{H:.0f}px;color:#4a4c52">{(d-1)%10}</div>' if roll else ''}</div>''')
    return f'<div style="display:flex;gap:{max(4,W//14)}px">{"".join(out)}</div>'
def dr(v, l, H=56, W=40):
    return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{drum(v,H,W,False)}{lab(l,"#9aa0a8",13)}</div>'
B.append(("Drum counter", f'''<div style="{BASE}font-family:'Roboto Mono'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights("#ffb020","#3b4046")}</div>
<div style="position:absolute;left:10px;top:70px">{dial(150,0,25,5,1,V["vac"],"#3ee08f","#c9ccd1","#c9ccd1",ring="#26292e",label="VACUUM",inner=f'<div style="font-size:38px;font-weight:600">{V["vac"]}</div>{lab("inHg")}')}</div>
<div style="position:absolute;right:10px;top:70px">{dial(150,0,100,20,5,V["thr"],"#3ee08f","#c9ccd1","#c9ccd1",ring="#26292e",label="THROTTLE",inner=f'<div style="font-size:38px;font-weight:600">{V["thr"]}%</div>')}</div>
<div style="position:absolute;left:50%;top:112px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{drum("47",215,130)}<div style="font-size:18px;letter-spacing:.5em;color:#9aa0a8">MPH</div></div>
<div style="position:absolute;left:44px;right:44px;bottom:22px;display:flex;justify-content:space-between">{dr("31.4","MPG now")}{dr("28.7","Drive avg")}{dr("14.1","Volts")}{dr("192","Coolant °F")}{dr("1240","Mi to oil")}</div></div>'''))

# 6 Nixie: glowing tube digits, brass-ringed dials
N = "#ff8a3d"
def tube(ch, H, W):
    return f'''<div style="position:relative;width:{W}px;height:{H}px;border-radius:{W/2:.0f}px {W/2:.0f}px {W*0.18:.0f}px {W*0.18:.0f}px;background:radial-gradient(ellipse at 50% 45%,#1d130c 0%,#0b0907 70%);border:1px solid #3a3129;box-shadow:inset 0 0 18px rgba(255,138,61,.12)">
<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Nixie One';font-size:{H*0.62:.0f}px;color:#2a1d14">8</div>
<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Nixie One';font-size:{H*0.62:.0f}px;color:#ffd2a8;text-shadow:0 0 6px {N},0 0 16px {N},0 0 30px {N}">{ch}</div></div>'''
def tubes(v, H, W): return f'<div style="display:flex;gap:{W//10}px;align-items:flex-end">{"".join(tube(c,H,W) if c != "." else f"<div style=\"width:8px;height:8px;border-radius:50%;background:{N};box-shadow:0 0 8px {N};margin-bottom:{H*0.15:.0f}px\"></div>" for c in v)}</div>'
def nx(v, l): return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{tubes(v,62,36)}{lab(l,"#c9a27e",13)}</div>'
B.append(("Nixie", f'''<div style="{BASE}font-family:'Barlow'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights(N,"#3b3833")}</div>
<div style="position:absolute;left:8px;top:70px">{dial(150,0,25,5,1,V["vac"],N,"#e8dcc8","#e8dcc8",ring="#a8865a",label="VACUUM",labelc="#c9a27e",inner=f'<div style="font-size:38px;font-weight:600;color:#f4ece0">{V["vac"]}</div>{lab("inHg","#c9a27e")}')}</div>
<div style="position:absolute;right:8px;top:70px">{dial(150,0,100,20,5,V["thr"],N,"#e8dcc8","#e8dcc8",ring="#a8865a",label="THROTTLE",labelc="#c9a27e",inner=f'<div style="font-size:38px;font-weight:600;color:#f4ece0">{V["thr"]}%</div>')}</div>
<div style="position:absolute;left:50%;top:96px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{tubes(str(V["spd"]),250,150)}<div style="font-size:18px;letter-spacing:.5em;color:#c9a27e">MPH</div></div>
<div style="position:absolute;left:40px;right:40px;bottom:20px;display:flex;justify-content:space-between">{nx("31.4","MPG now")}{nx("28.7","Drive avg")}{nx("14.1","Volts")}{nx("192","Coolant °F")}{nx("1240","Mi to oil")}</div></div>'''))

fonts = "family=Inter:wght@400;600&family=Space+Grotesk:wght@500;600&family=Barlow:wght@500;600;700&family=Chakra+Petch:wght@500;600&family=Roboto+Mono:wght@500;600&family=Nixie+One"
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Accord Dash: designs v4</title>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#2b2e33;font-family:Inter,sans-serif;color:#eee}}section{{margin:32px auto;width:1024px}}h2{{font-size:18px}}</style></head><body>
{"".join(f'<section id="d{i+1}"><h2>{i+1} · {n}</h2><div class="b">{h}</div></section>' for i,(n,h) in enumerate(B))}
</body></html>'''
(here / "designs.html").write_text(html)
print("ok", len(B))
