"""Designs v5: more versions of v4 #5 Drum counter and #6 Nixie (owner, 2026-12-17).
Reuses the helpers from ../obd-designs-v4/make.py. Sample values only."""
import pathlib
here = pathlib.Path(__file__).resolve().parent
src = (here.parent / "obd-designs-v4/make.py").read_text()
exec(src[:src.index("B = []")])          # V, pt, arc, lights, seg7, dial, lab, BASE
exec(src[src.index("def drum("):src.index("def dr(")])   # drum()
exec(src[src.index('N = "#ff8a3d"'):src.index("def nx(")])  # N, tube(), tubes()
B = []

# ---------- drum variants ----------
def drum2(text, H, W, face="#efe9dc", ink="#141414", roll=True):
    """Ivory odometer drums with black digits."""
    out = []
    for ch in text:
        d = int(ch)
        nb = lambda off, n: f'<div style="position:absolute;left:0;right:0;top:{off:.0f}px;text-align:center;font-size:{H*0.72:.0f}px;line-height:{H:.0f}px;color:#9c968a">{n}</div>' if roll else ""
        out.append(f'''<div style="position:relative;width:{W}px;height:{H}px;border-radius:{H*0.06:.0f}px;background:linear-gradient(180deg,#5a564e 0%,{face} 24%,#fffaf0 50%,{face} 76%,#5a564e 100%);overflow:hidden;box-shadow:inset 0 0 0 1px #000">
{nb(-H*0.62,(d+1)%10)}<div style="position:absolute;left:0;right:0;top:0;text-align:center;font-size:{H*0.72:.0f}px;line-height:{H:.0f}px;color:{ink};font-weight:700">{d}</div>{nb(H*0.62,(d-1)%10)}</div>''')
    return f'<div style="display:flex;gap:{max(3,W//16)}px;padding:{max(4,W//12)}px;background:#0c0c0c;border-radius:{H*0.1:.0f}px;border:2px solid #3a3a3a">{"".join(out)}</div>'
def ival(v, l, dot=None):
    parts = v.split(".")
    inner = drum2(parts[0], 54, 36, roll=False)
    if len(parts) > 1:
        inner = f'<div style="display:flex;align-items:center;gap:6px">{inner}<span style="width:8px;height:8px;border-radius:50%;background:#efe9dc"></span>{drum2(parts[1],54,36,face="#d8432c",ink="#fff",roll=False)}</div>'
    return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{inner}{lab(l,"#a8a294",13)}</div>'

# D1 Ivory odometer: cream drums, chrome rings, white needles
B.append(("Drum · ivory odometer", f'''<div style="{BASE}font-family:'Roboto Mono'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights("#ffb020","#3b4046")}</div>
<div style="position:absolute;left:10px;top:70px">{dial(150,0,25,5,1,V["vac"],"#f4f1ea","#c9ccd1","#c9ccd1",ring="#8d9096",label="VACUUM",inner=f'<div style="font-size:40px;font-weight:600">{V["vac"]}</div>{lab("inHg")}')}</div>
<div style="position:absolute;right:10px;top:70px">{dial(150,0,100,20,5,V["thr"],"#f4f1ea","#c9ccd1","#c9ccd1",ring="#8d9096",label="THROTTLE",inner=f'<div style="font-size:40px;font-weight:600">{V["thr"]}%</div>')}</div>
<div style="position:absolute;left:50%;top:120px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{drum2("47",200,118)}<div style="font-size:18px;letter-spacing:.5em;color:#a8a294">MPH</div></div>
<div style="position:absolute;left:40px;right:40px;bottom:22px;display:flex;justify-content:space-between">{ival("31.4","MPG now")}{ival("28.7","Drive avg")}{ival("14.1","Volts")}{ival("192","Coolant °F")}{ival("1240","Mi to oil")}</div></div>'''))

# D2 Drum trio: three dials (vacuum, throttle ring around drums, coolant), orange
center = dial(205,0,100,20,5,V["thr"],"#ff7a1a","#d9dce0","#9aa0a8",ring="#2b2f35",numsize=18,progress=True,
    inner=f'{drum("47",170,104)}<div style="font-size:16px;letter-spacing:.5em;color:#9aa0a8;margin-top:10px">MPH</div><div style="margin-top:8px;font-size:14px;color:#ffa060;letter-spacing:.15em">THROTTLE {V["thr"]}%</div>')
def dsm(v, l): return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{drum(v,52,36,False)}{lab(l,"#9aa0a8",13)}</div>'
B.append(("Drum · trio", f'''<div style="{BASE}font-family:'Roboto Mono'">
<div style="position:absolute;top:16px;left:26px">{lights("#ffb020","#3b4046",26,22)}</div>
<div style="position:absolute;left:50%;top:6px;transform:translateX(-50%)">{center}</div>
<div style="position:absolute;left:12px;top:96px">{dial(122,0,25,5,1,V["vac"],"#ff7a1a","#d9dce0","#d9dce0",ring="#2b2f35",label="VACUUM",inner=f'<div style="font-size:36px;font-weight:600">{V["vac"]}</div>')}</div>
<div style="position:absolute;right:12px;top:96px">{dial(122,100,260,40,10,V["ect"],"#ff7a1a","#d9dce0","#d9dce0",ring="#2b2f35",label="COOLANT °F",inner=f'<div style="font-size:36px;font-weight:600">{V["ect"]}°</div>')}</div>
<div style="position:absolute;left:24px;bottom:20px;display:flex;gap:30px">{dsm("31.4","MPG now")}{dsm("28.7","Drive avg")}</div><div style="position:absolute;right:24px;bottom:20px;display:flex;gap:30px">{dsm("14.1","Volts")}{dsm("1240","Mi to oil")}</div></div>'''))

# D3 Drums in the dials: every number is a drum, one strip along the bottom, green
def dial_drum(r, vmin, vmax, major, minor, val, txt, label):
    return dial(r, vmin, vmax, major, minor, val, "#3ee08f", "#c9ccd1", "#c9ccd1", ring="#26292e", label=label, inner=drum(txt, 48, 32, False))
strip = "".join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 18px;{"border-left:1px solid #2a2c31;" if i else ""}">{drum(v,50,34,False)}{lab(l,"#9aa0a8",12)}</div>' for i,(v,l) in enumerate([("31.4","MPG now"),("28.7","Drive avg"),("14.1","Volts"),("192","Coolant °F"),("1240","Mi to oil")]))
B.append(("Drum · strip", f'''<div style="{BASE}font-family:'Roboto Mono'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights("#3ee08f","#3b4046")}</div>
<div style="position:absolute;left:10px;top:64px">{dial_drum(150,0,25,5,1,V["vac"],"18.2","VACUUM")}</div>
<div style="position:absolute;right:10px;top:64px">{dial_drum(150,0,100,20,5,V["thr"],"22","THROTTLE %")}</div>
<div style="position:absolute;left:50%;top:96px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:12px">{drum("47",230,138)}<div style="font-size:18px;letter-spacing:.5em;color:#3ee08f">MPH</div></div>
<div style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;padding:12px 6px;border:1px solid #2a2c31;border-radius:14px;background:#08090a">{strip}</div></div>'''))

# ---------- nixie variants ----------
def nxs(v, l, H=62, W=36): return f'<div style="display:flex;flex-direction:column;align-items:center;gap:8px">{tubes(v,H,W)}{lab(l,"#c9a27e",13)}</div>'

# N1 Nixie + cream dials with brass bezels
def creamdial(lbl, vmin, vmax, major, minor, val, txt, unit):
    return dial(150, vmin, vmax, major, minor, val, "#d8432c", "#1a1a1a", "#1a1a1a", face="#efe6d2", ring="#a8865a", label=lbl, labelc="#5c564a",
        inner=f'<div style="font-size:38px;font-weight:700;color:#1a1a1a">{txt}</div><div style="font-size:13px;color:#5c564a;letter-spacing:.2em">{unit}</div>')
B.append(("Nixie · cream dials", f'''<div style="{BASE}font-family:'Barlow'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights(N,"#3b3833")}</div>
<div style="position:absolute;left:8px;top:70px">{creamdial("VACUUM",0,25,5,1,V["vac"],V["vac"],"inHg")}</div>
<div style="position:absolute;right:8px;top:70px">{creamdial("THROTTLE",0,100,20,5,V["thr"],f'{V["thr"]}%',"")}</div>
<div style="position:absolute;left:50%;top:96px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{tubes("47",250,150)}<div style="font-size:18px;letter-spacing:.5em;color:#c9a27e">MPH</div></div>
<div style="position:absolute;left:40px;right:40px;bottom:20px;display:flex;justify-content:space-between">{nxs("31.4","MPG now")}{nxs("28.7","Drive avg")}{nxs("14.1","Volts")}{nxs("192","Coolant °F")}{nxs("1240","Mi to oil")}</div></div>'''))

# N2 Nixie lab: bar-graph glow tubes (like old IN-9 tubes) for vacuum and throttle
def bartube(pct, label, val, unit, H=330):
    fill = H*pct
    return f'''<div style="display:flex;flex-direction:column;align-items:center;gap:10px">
<div style="font-size:34px;font-weight:600;color:#ffd2a8;text-shadow:0 0 10px {N}">{val}<span style="font-size:15px;color:#c9a27e"> {unit}</span></div>
<div style="position:relative;width:40px;height:{H}px;border-radius:20px;background:linear-gradient(90deg,#120c08,#21160e 50%,#120c08);border:1px solid #3a3129;overflow:hidden">
{"".join(f'<i style="position:absolute;left:6px;right:6px;bottom:{H*i/10:.0f}px;height:1px;background:#3a3129"></i>' for i in range(1,10))}
<div style="position:absolute;left:12px;right:12px;bottom:8px;height:{fill-16:.0f}px;border-radius:8px;background:linear-gradient(0deg,#ff7a2a,#ffcf9a);box-shadow:0 0 14px {N},0 0 30px {N}"></div></div>{lab(label,"#c9a27e",13)}</div>'''
def scale(nums, H=330):
    return f'<div style="position:relative;height:{H}px;width:34px;margin-top:52px">{"".join(f"<span style=\"position:absolute;right:0;bottom:{H*i/(len(nums)-1)-9:.0f}px;font-size:15px;color:#c9a27e\">{n}</span>" for i,n in enumerate(nums))}</div>'
B.append(("Nixie · glow bars", f'''<div style="{BASE}font-family:'Barlow'">
<div style="position:absolute;top:18px;left:50%;transform:translateX(-50%)">{lights(N,"#3b3833")}</div>
<div style="position:absolute;left:40px;top:40px;display:flex;gap:10px">{scale([0,5,10,15,20,25])}{bartube(V["vac"]/25,"Vacuum",V["vac"],"inHg")}</div>
<div style="position:absolute;right:40px;top:40px;display:flex;gap:10px">{bartube(V["thr"]/100,"Throttle",V["thr"],"%")}{scale([0,20,40,60,80,100])}</div>
<div style="position:absolute;left:50%;top:70px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:14px">{tubes("47",260,156)}<div style="font-size:18px;letter-spacing:.5em;color:#c9a27e">MPH</div></div>
<div style="position:absolute;left:170px;right:170px;bottom:20px;display:flex;justify-content:space-between">{nxs("31.4","MPG now",50,27)}{nxs("28.7","Drive avg",50,27)}{nxs("14.1","Volts",50,27)}{nxs("192","Coolant",50,27)}{nxs("1240","Mi to oil",50,27)}</div></div>'''))

# N3 Nixie throttle ring: tubes inside a copper throttle ring, vacuum + coolant dials with nixie readouts
center = dial(208,0,100,20,5,V["thr"],N,"#e8dcc8","#c9a27e",ring="#7a5a3a",numsize=18,progress=True,
    inner=f'{tubes("47",190,114)}<div style="font-size:15px;letter-spacing:.5em;color:#c9a27e;margin-top:10px">MPH</div><div style="margin-top:6px;font-size:14px;color:#ffb27a;letter-spacing:.15em">THROTTLE {V["thr"]}%</div>')
def cdial(lbl, vmin, vmax, major, minor, val, txt):
    return dial(122, vmin, vmax, major, minor, val, N, "#e8dcc8", "#e8dcc8", ring="#a8865a", label=lbl, labelc="#c9a27e", inner=tubes(txt, 40, 22), inner_top=0.1)
B.append(("Nixie · copper ring", f'''<div style="{BASE}font-family:'Barlow'">
<div style="position:absolute;top:16px;left:26px">{lights(N,"#3b3833",26,22)}</div>
<div style="position:absolute;left:50%;top:4px;transform:translateX(-50%)">{center}</div>
<div style="position:absolute;left:12px;top:96px">{cdial("VACUUM",0,25,5,1,V["vac"],"18.2")}</div>
<div style="position:absolute;right:12px;top:96px">{cdial("COOLANT °F",100,260,40,10,V["ect"],"192")}</div>
<div style="position:absolute;left:24px;bottom:18px;display:flex;gap:30px">{nxs("31.4","MPG now",54,30)}{nxs("28.7","Drive avg",54,30)}</div><div style="position:absolute;right:24px;bottom:18px;display:flex;gap:30px">{nxs("14.1","Volts",54,30)}{nxs("1240","Mi to oil",54,30)}</div></div>'''))

fonts = "family=Barlow:wght@500;600;700&family=Roboto+Mono:wght@500;600;700&family=Nixie+One&family=Inter:wght@400;600"
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Accord Dash: designs v5</title>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#2b2e33;font-family:Inter,sans-serif;color:#eee}}section{{margin:32px auto;width:1024px}}</style></head><body>
{"".join(f'<section id="d{i+1}"><h2>{i+1} · {n}</h2><div class="b">{h}</div></section>' for i,(n,h) in enumerate(B))}
</body></html>'''
(here / "designs.html").write_text(html)
print("ok", len(B))
