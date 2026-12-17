"""Builds designs.html (6 main-screen styles, 1024x600) and renders each to PNG.
Sample values only, not the car. Run: python3 make.py"""
import math, pathlib, subprocess
here = pathlib.Path(__file__).resolve().parent
V = dict(spd=47, vac=18.2, thr=22, mpg=31.4, avg=28.7, volt=14.1, ect=192, oil="1,240")

def arc(cx, cy, r, a0, a1):
    """SVG arc path, angles in degrees, 0 = up, clockwise."""
    p = lambda a: (cx + r*math.sin(math.radians(a)), cy - r*math.cos(math.radians(a)))
    (x0, y0), (x1, y1) = p(a0), p(a1)
    big = 1 if (a1 - a0) % 360 > 180 else 0
    return f"M{x0:.1f},{y0:.1f} A{r},{r} 0 {big} 1 {x1:.1f},{y1:.1f}"

ICON = {  # 24x24 stroke icons
 "cel": '<path d="M4 10h2V8h3l2-2h4v2h2l2 2h1v2h2v4h-2v2h-1l-2 2H9l-2-2H4z"/>',
 "chg": '<rect x="3" y="7" width="18" height="12" rx="1.5"/><path d="M7 7V5h2v2M15 7V5h2v2M7 13h3M14 13h3M15.5 11.5v3"/>',
 "hot": '<path d="M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 8v7M16 7h3M16 10h3"/>',
 "oil": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-2.4z"/>',
}
LIGHTS = [("cel", "Check engine", True, False), ("chg", "Charging", False, True), ("hot", "Engine hot", False, True), ("oil", "Oil due", False, False)]

def icon(k, size, color, sw=1.8):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg>'

def lights(on, off, size=26, gap=22, label=False, lab_color="#8a9099", dot="#8a9099"):
    out = []
    for k, name, lit, est in LIGHTS:
        c = on if lit else off
        d = f'<i style="position:absolute;right:-6px;top:-2px;width:5px;height:5px;border-radius:50%;background:{dot}"></i>' if est else ""
        lab = f'<span style="font-size:11px;letter-spacing:.06em;color:{on if lit else lab_color}">{name}</span>' if label else ""
        out.append(f'<div style="display:flex;flex-direction:column;align-items:center;gap:4px" title="{name}"><span style="position:relative;display:inline-flex">{icon(k,size,c)}{d}</span>{lab}</div>')
    return f'<div style="display:flex;gap:{gap}px;align-items:flex-end">{"".join(out)}</div>'

B = []  # boards

# 1 Center stage: graphite + mint, Exo 2
def row(label, val, unit, sub=""):
    return f'<div><div style="font-size:15px;letter-spacing:.12em;color:#9aa0a8;text-transform:uppercase">{label}</div><div style="font-weight:200;font-size:46px;line-height:1.05">{val}<small style="font-size:18px;color:#9aa0a8;margin-left:6px">{unit}</small></div>{sub}</div>'
def hbar(label, pct, val, color):
    return f'<div style="display:grid;grid-template-columns:90px 1fr 70px;align-items:center;gap:12px"><span style="font-size:13px;letter-spacing:.14em;color:#9aa0a8">{label}</span><div style="height:8px;border-radius:4px;background:#2a2e35"><div style="width:{pct}%;height:100%;border-radius:4px;background:{color};box-shadow:0 0 12px {color}"></div></div><span style="font-size:18px;text-align:right">{val}</span></div>'
B.append(("Center stage", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:36px 48px;background:radial-gradient(ellipse at 50% 40%,#1d2a24 0%,#0e1013 60%);color:#f1f2f4;font-family:'Exo 2';display:grid;grid-template-columns:220px 1fr 220px;grid-template-rows:1fr auto;gap:0 32px">
<div style="display:flex;flex-direction:column;justify-content:space-around">{row("Coolant",V["ect"],"°F")}{row("Battery",V["volt"],"V")}{row("Oil change in",V["oil"],"mi")}</div>
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
<div style="font-weight:200;font-size:220px;line-height:.9;letter-spacing:-.03em">{V["spd"]}</div><div style="font-size:20px;letter-spacing:.4em;color:#9aa0a8;margin-bottom:28px">MPH</div>
<div style="width:100%;display:flex;flex-direction:column;gap:14px">{hbar("VACUUM",V["vac"]/25*100,f'{V["vac"]}<small style="font-size:12px;color:#9aa0a8"> inHg</small>',"#5be39a")}{hbar("THROTTLE",V["thr"],f'{V["thr"]}<small style="font-size:12px;color:#9aa0a8"> %</small>',"#7cc4ff")}</div></div>
<div style="display:flex;flex-direction:column;justify-content:space-around;text-align:right">{row("MPG now",V["mpg"],"")}{row("This drive",V["avg"],"avg")}<div style="font-size:13px;color:#9aa0a8;letter-spacing:.1em">● LIVE</div></div>
<div style="grid-column:1/4;display:flex;justify-content:center;padding-top:8px">{lights("#ffb547","#4f555e")}</div></div>'''))

# 2 Twin dials: black, orange-red, Orbitron
def dial(cx_label, pct, val, unit, color, ticks_max):
    a0, a1 = -135, 135
    end = a0 + (a1 - a0) * pct
    ticks = "".join(f'<text x="{130+84*math.sin(math.radians(a0+(a1-a0)*i/5)):.0f}" y="{135-84*math.cos(math.radians(a0+(a1-a0)*i/5)):.0f}" fill="#8f949c" font-size="12" text-anchor="middle" font-family="Orbitron">{round(ticks_max*i/5)}</text>' for i in range(6))
    return f'''<div style="position:relative;width:260px;height:260px"><svg width="260" height="260" aria-hidden="true"><path d="{arc(130,130,115,a0,a1)}" stroke="#262a30" stroke-width="12" fill="none" stroke-linecap="round"/><path d="{arc(130,130,115,a0,end)}" stroke="{color}" stroke-width="12" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 8px {color})"/>{ticks}</svg>
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Orbitron;font-size:40px;font-weight:700">{val}</div><div style="font-size:13px;color:#8f949c;letter-spacing:.2em">{unit}</div><div style="margin-top:6px;font-size:14px;letter-spacing:.25em;color:#c9ccd1">{cx_label}</div></div></div>'''
def chip(l, v):
    return f'<div style="display:flex;gap:10px;align-items:baseline;padding:8px 16px;border:1px solid #2a2e35;border-radius:999px"><span style="font-size:12px;letter-spacing:.16em;color:#8f949c">{l}</span><span style="font-family:Orbitron;font-size:18px">{v}</span></div>'
B.append(("Twin dials", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:28px 40px;background:#08090b;color:#f3f3f3;font-family:Inter;display:flex;flex-direction:column;justify-content:space-between">
<div style="display:flex;justify-content:center;gap:14px">{chip("COOLANT",f'{V["ect"]}°F')}{chip("BATTERY",f'{V["volt"]} V')}{chip("OIL IN",f'{V["oil"]} mi')}</div>
<div style="display:flex;align-items:center;justify-content:space-between">{dial("VACUUM",V["vac"]/25,V["vac"],"inHg","#ff5a36",25)}
<div style="display:flex;flex-direction:column;align-items:center;gap:18px"><div style="padding:6px 34px 14px;border:2px solid #ff5a36;border-radius:22px;box-shadow:0 0 30px rgba(255,90,54,.25),inset 0 0 24px rgba(255,90,54,.12);text-align:center"><div style="font-family:Orbitron;font-weight:700;font-size:150px;line-height:1">{V["spd"]}</div><div style="font-size:14px;letter-spacing:.5em;color:#c9ccd1">MPH</div></div>
<div style="display:flex;gap:28px;text-align:center"><div><div style="font-family:Orbitron;font-size:28px">{V["mpg"]}</div><div style="font-size:12px;letter-spacing:.18em;color:#8f949c">MPG NOW</div></div><div><div style="font-family:Orbitron;font-size:28px">{V["avg"]}</div><div style="font-size:12px;letter-spacing:.18em;color:#8f949c">DRIVE AVG</div></div></div></div>
{dial("THROTTLE",V["thr"]/100,V["thr"],"%","#ffb020",100)}</div>
<div style="display:flex;justify-content:center">{lights("#ffb020","#474c54",28,30)}</div></div>'''))

# 3 Flight deck: avionics, mono, amber annunciators
def tape(lbl, pct, val, unit, color="#39d98a"):
    return f'<div style="display:grid;grid-template-columns:96px 1fr 120px;align-items:center;gap:14px;border-bottom:1px solid #1c2026;padding:10px 0"><span style="color:#9aa3ad;font-size:15px">{lbl}</span><div style="position:relative;height:20px;border:1px solid #39424c"><div style="position:absolute;left:0;top:0;bottom:0;width:{pct}%;background:{color}"></div>{"".join(f'<i style="position:absolute;top:0;bottom:0;left:{i*10}%;border-left:1px solid #000;opacity:.5"></i>' for i in range(1,10))}</div><span style="font-size:24px;text-align:right;color:{color}">{val}<small style="font-size:12px;color:#9aa3ad"> {unit}</small></span></div>'
def ann(k, name, lit, est):
    c = "#ffb000" if lit else "#3d434b"
    bg = "rgba(255,176,0,.14)" if lit else "transparent"
    return f'<div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid {c};background:{bg};color:{"#ffb000" if lit else "#7d858f"};font-size:13px;letter-spacing:.08em">{icon(k,18,c)}{name.upper()}{" •" if est else ""}</div>'
B.append(("Flight deck", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:24px 32px;background:#050607;color:#e9edf1;font-family:'JetBrains Mono';display:flex;flex-direction:column;gap:18px">
<div style="display:flex;gap:10px">{"".join(ann(*l) for l in LIGHTS)}<div style="margin-left:auto;align-self:center;font-size:13px;color:#39d98a">● LINK OK</div></div>
<div style="flex:1;display:grid;grid-template-columns:330px 1fr;gap:32px">
<div style="border:1px solid #39424c;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative"><span style="position:absolute;top:10px;left:14px;font-size:13px;color:#9aa3ad">SPEED</span><div style="font-size:170px;font-weight:700;line-height:1;color:#fff">{V["spd"]}</div><div style="font-size:18px;color:#9aa3ad;letter-spacing:.3em">MPH</div><div style="position:absolute;bottom:12px;left:14px;right:14px;display:flex;justify-content:space-between;font-size:13px;color:#9aa3ad"><span>OIL IN {V["oil"]} MI</span></div></div>
<div style="display:flex;flex-direction:column;justify-content:center">{tape("VAC",V["vac"]/25*100,V["vac"],"inHg")}{tape("THR",V["thr"],V["thr"],"%","#7cc4ff")}{tape("MPG",V["mpg"]/50*100,V["mpg"],"now","#ffb000")}{tape("AVG",V["avg"]/50*100,V["avg"],"drive","#ffb000")}{tape("VOLT",(V["volt"]-11)/4*100,V["volt"],"V")}{tape("COOL",(V["ect"]-100)/150*100,V["ect"],"°F")}</div></div></div>'''))

# 4 Day tiles: light theme
def tile(inner, span=""):
    return f'<div style="background:#fff;border-radius:20px;padding:18px 22px;box-shadow:0 1px 2px rgba(20,30,50,.08);{span}display:flex;flex-direction:column;justify-content:space-between">{inner}</div>'
def tl(t): return f'<div style="font-size:14px;font-weight:600;color:#5b6472">{t}</div>'
B.append(("Day tiles", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:22px;background:#e9ecf1;color:#151a22;font-family:Inter;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:56px 1fr 1fr;gap:14px">
<div style="grid-column:1/5;display:flex;align-items:center;justify-content:space-between;padding:0 8px"><span style="font-weight:700;font-size:20px">Accord</span>{lights("#d97a00","#a9b0bb",26,24,True,"#5b6472","#5b6472")}</div>
{tile(tl("Speed")+f'<div style="font-weight:700;font-size:200px;line-height:.85;letter-spacing:-.04em">{V["spd"]}</div><div style="font-size:20px;color:#5b6472;font-weight:600">mph</div>',"grid-column:1/3;grid-row:2/4;")}
{tile(tl("Vacuum")+f'<svg width="150" height="86" viewBox="0 0 150 86" aria-hidden="true" style="align-self:center"><path d="{arc(75,78,62,-90,90)}" stroke="#dde2ea" stroke-width="12" fill="none" stroke-linecap="round"/><path d="{arc(75,78,62,-90,-90+180*V["vac"]/25)}" stroke="#2f6fde" stroke-width="12" fill="none" stroke-linecap="round"/></svg><div style="font-size:30px;font-weight:700;text-align:center">{V["vac"]} <small style="font-size:14px;color:#5b6472">inHg</small></div>')}
{tile(tl("Throttle")+f'<div style="font-size:44px;font-weight:700">{V["thr"]}<small style="font-size:18px;color:#5b6472"> %</small></div><div style="height:12px;border-radius:6px;background:#dde2ea"><div style="width:{V["thr"]}%;height:100%;border-radius:6px;background:#2f6fde"></div></div>')}
{tile(tl("Fuel economy")+f'<div style="font-size:44px;font-weight:700">{V["mpg"]}<small style="font-size:16px;color:#5b6472"> mpg now</small></div><div style="font-size:18px;color:#5b6472">This drive <b style="color:#151a22">{V["avg"]}</b></div>')}
{tile(tl("Engine")+f'<div style="display:flex;justify-content:space-between"><div><div style="font-size:34px;font-weight:700">{V["ect"]}°</div><div style="font-size:13px;color:#5b6472">coolant °F</div></div><div><div style="font-size:34px;font-weight:700">{V["volt"]}</div><div style="font-size:13px;color:#5b6472">battery V</div></div></div><div style="font-size:15px;color:#5b6472">Oil change in <b style="color:#151a22">{V["oil"]} mi</b></div>')}
</div>'''))

# 5 Neon grid: navy, cyan/magenta, segmented bars
def segs(n, pct, horiz=True, c1="#21e6ff", c2="#ff3df2"):
    lit = round(n * pct)
    out = []
    for i in range(n):
        col = (c1 if i < n*0.7 else c2) if i < lit else "#1a2346"
        g = f"box-shadow:0 0 8px {col};" if i < lit else ""
        out.append(f'<i style="flex:1;background:{col};border-radius:2px;{g}"></i>')
    d = "row" if horiz else "column-reverse"
    return f'<div style="display:flex;flex-direction:{d};gap:4px;{"height:22px" if horiz else "width:30px;height:100%"}">{"".join(out)}</div>'
def nrow(l, v, u):
    return f'<div><div style="font-size:13px;letter-spacing:.22em;color:#8ea2d8">{l}</div><div style="font-family:Orbitron;font-size:30px;color:#e8f7ff">{v}<small style="font-size:13px;color:#8ea2d8"> {u}</small></div></div>'
B.append(("Neon grid", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:26px 34px;background:linear-gradient(180deg,#0a0f24,#05070f);color:#e8f7ff;font-family:Rajdhani;display:grid;grid-template-columns:70px 1fr 250px;grid-template-rows:auto 1fr auto;gap:18px 28px">
<div style="grid-column:1/4;display:grid;grid-template-columns:110px 1fr 70px;align-items:center;gap:14px"><span style="letter-spacing:.22em;color:#8ea2d8;font-size:14px">THROTTLE</span>{segs(40,V["thr"]/100)}<span style="font-family:Orbitron;font-size:20px;text-align:right">{V["thr"]}%</span></div>
<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{segs(20,V["vac"]/25,False,c2="#21e6ff")}<span style="font-size:12px;letter-spacing:.15em;color:#8ea2d8">VAC</span><span style="font-family:Orbitron;font-size:16px">{V["vac"]}</span></div>
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-family:Orbitron;font-weight:700;font-size:210px;line-height:.9;color:#e8fbff;text-shadow:0 0 18px #21e6ff,0 0 50px rgba(33,230,255,.5)">{V["spd"]}</div><div style="letter-spacing:.6em;color:#21e6ff;font-size:18px;margin-top:8px">MPH</div></div>
<div style="display:flex;flex-direction:column;justify-content:space-between">{nrow("MPG NOW",V["mpg"],"")}{nrow("DRIVE AVG",V["avg"],"")}{nrow("BATTERY",V["volt"],"V")}{nrow("COOLANT",V["ect"],"°F")}{nrow("OIL IN",V["oil"],"mi")}</div>
<div style="grid-column:1/4;display:flex;justify-content:center">{lights("#ff3df2","#2c3766",28,34,False,"#8ea2d8","#8ea2d8")}</div></div>'''))

# 6 Night minimal: speed in a vacuum ring, everything else dim
B.append(("Night minimal", f'''<div style="width:1024px;height:600px;box-sizing:border-box;padding:24px 36px;background:#000;color:#d8dade;font-family:'Space Grotesk';position:relative">
<div style="position:absolute;top:22px;left:50%;transform:translateX(-50%)">{lights("#ff9e2c","#3a3e44",22,26)}</div>
<div style="position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:400px;height:400px"><svg width="400" height="400" aria-hidden="true"><path d="{arc(200,200,186,-140,140)}" stroke="#16181b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="{arc(200,200,186,-140,-140+280*V["vac"]/25)}" stroke="#6fe3b6" stroke-width="6" fill="none" stroke-linecap="round"/></svg>
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div style="font-size:170px;font-weight:300;line-height:.9;color:#f2f3f5">{V["spd"]}</div><div style="font-size:15px;letter-spacing:.4em;color:#8a8f98">MPH</div>
<div style="width:180px;height:3px;background:#16181b;margin-top:26px"><div style="width:{V["thr"]}%;height:100%;background:#8fb8ff"></div></div><div style="font-size:12px;color:#8a8f98;margin-top:8px;letter-spacing:.15em">THROTTLE {V["thr"]}% · VAC {V["vac"]} inHg</div></div></div>
<div style="position:absolute;left:40px;bottom:32px;display:flex;flex-direction:column;gap:14px;font-size:15px;color:#8a8f98"><div><b style="font-size:28px;font-weight:400;color:#d8dade">{V["ect"]}°</b> coolant</div><div><b style="font-size:28px;font-weight:400;color:#d8dade">{V["volt"]}</b> volts</div></div>
<div style="position:absolute;right:40px;bottom:32px;display:flex;flex-direction:column;gap:14px;font-size:15px;color:#8a8f98;text-align:right"><div><b style="font-size:28px;font-weight:400;color:#d8dade">{V["mpg"]}</b> mpg · avg {V["avg"]}</div><div><b style="font-size:28px;font-weight:400;color:#d8dade">{V["oil"]}</b> mi to oil</div></div></div>'''))

fonts = "family=Exo+2:wght@200;400&family=Orbitron:wght@400;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;700&family=Rajdhani:wght@500&family=Space+Grotesk:wght@300;400"
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Accord Dash: main screen designs v3</title>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#2b2e33;font-family:Inter,sans-serif;color:#eee}}section{{margin:32px auto;width:1024px}}h2{{font-weight:600;font-size:18px}}.b{{box-shadow:0 10px 40px rgba(0,0,0,.5)}}</style></head><body>
<section><h1 style="font-size:24px">Accord Dash main screen: 6 styles</h1><p>Sample values, not the car. Check engine shown lit to show the "on" look; • = estimated light. 1024×600 (typical 7" tablet).</p></section>
{"".join(f'<section id="d{i+1}"><h2>{i+1} · {n}</h2><div class="b">{h}</div></section>' for i,(n,h) in enumerate(B))}
</body></html>'''
(here / "designs.html").write_text(html)
print("wrote designs.html")
