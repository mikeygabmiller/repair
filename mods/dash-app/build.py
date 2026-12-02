"""Build index.html: splice the design functions from ../obd-concepts-v2.html into app.src.html."""
import pathlib, re
here = pathlib.Path(__file__).parent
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
