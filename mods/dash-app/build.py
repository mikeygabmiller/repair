"""Build index.html: splice the design functions from ../obd-concepts-v2.html into app.src.html."""
import pathlib, re
here = pathlib.Path(__file__).resolve().parent
v2 = (here.parent / "obd-concepts-v2.html").read_text()
start = v2.index("/* ---------- canvas helpers ---------- */")
end = v2.index("const DRAW=")
block = v2[start:end]
# app history entries are objects {ect, v, mpg}; hyper's sparkline wants plain MPG numbers
block = block.replace("hist.forEach((v,i)=>{const x=sx+sw*i/89", "hist.slice(-90).map(h=>h.mpg).forEach((v,i)=>{const x=sx+sw*i/89")
block = block.replace("sx+sw*(hist.length-1)/89", "sx+sw*(Math.min(hist.length,90)-1)/89")
block = block.replace("const avg=hist.length?hist.reduce((a,b)=>a+b,0)/hist.length:D.mpg", "const avg=hist.length?hist.reduce((a,b)=>a+b.mpg,0)/hist.length:D.mpg")
src = (here / "app.src.html").read_text()
assert "/*__DESIGNS__*/" in src
(here / "index.html").write_text(src.replace("/*__DESIGNS__*/", block))
print("built index.html", len(src) + len(block), "bytes")

# Android app copy (android/): same page, fonts bundled so it works with no internet.
www = here / "android/app/src/main/assets/www"
www.mkdir(parents=True, exist_ok=True)
page = (here / "index.html").read_text()
gf = page[page.index('<link rel="preconnect" href="https://fonts.googleapis.com">'):]
gf = gf[:gf.index('rel="stylesheet">') + len('rel="stylesheet">')]
page = page.replace(gf, '<link href="fonts/fonts.css" rel="stylesheet">')
assert "googleapis" not in page
(www / "index.html").write_text(page)
(www / "fonts").mkdir(exist_ok=True)
for f in (here / "fonts").iterdir():
    (www / "fonts" / f.name).write_bytes(f.read_bytes())
(www / "icon.svg").write_bytes((here / "icon.svg").read_bytes())
print("built android/app/src/main/assets/www")

# Designer page: one standalone file with the fonts inlined, so it opens offline from anywhere.
import base64
# one @font-face per font file (they are variable fonts), covering every weight fonts.css lists
faces = {}
for fam, w, fn in re.findall(r"font-family: '([^']+)';.*?font-weight: (\d+);.*?url\(([^)]+)\)", (here / "fonts/fonts.css").read_text(), re.S):
    faces.setdefault((fam, fn), []).append(int(w))
css = "".join(f"@font-face{{font-family:'{fam}';font-weight:{min(ws)} {max(ws)};font-display:swap;src:url(data:font/woff2;base64,"
              + base64.b64encode((here / "fonts" / fn).read_bytes()).decode() + ")}\n" for (fam, fn), ws in faces.items())
d = (here / "designer.src.html").read_text()
assert "/*__FONTS__*/" in d
(here / "designer.html").write_text(d.replace("/*__FONTS__*/", css))
(www / "designer.html").write_text(d.replace("/*__FONTS__*/", css))
print("built designer.html")
