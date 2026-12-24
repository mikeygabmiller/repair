#!/usr/bin/env python3
"""Render the game's hand tools as transparent pictures with Blender (pip install bpy).
   python3 render.py outdir [name ...]   Our own models: no license needed. Generic tools only, never this car's parts.
   Tools that turn on a bolt are seen from straight above, with the turning point at x=0,y=0 (see PIVOT in ../src/hands.js)."""
import bpy, sys, math, random
from math import sin, cos, pi, radians
from mathutils import Vector

OUT = sys.argv[1]; ONLY = sys.argv[2:]
S = bpy.context.scene

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.cycles.use_denoising = True; s.cycles.device = 'CPU'
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .55
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
    r = nt.nodes.new('ShaderNodeValToRGB'); bg = nt.nodes.new('ShaderNodeBackground'); o = nt.nodes.new('ShaderNodeOutputWorld')
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'; mx.inputs[1].default_value = .55
    # a garage with strip lights: chrome needs dark and bright bands to look like chrome
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['X'], mx.inputs[0]); nt.links.new(mx.outputs[0], add.inputs[0]); nt.links.new(sep.outputs['Y'], add.inputs[1])
    mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1.5; mp.inputs[2].default_value = 1.5; nt.links.new(add.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.03, .035, .045, 1); e[1].position = 1; e[1].color = (.05, .05, .06, 1)
    for p, c in ((.30, .08), (.38, 1.5), (.44, 1.5), (.5, .16), (.56, .22), (.62, 2.2), (.70, 2.2), (.76, .1)):
        x = e.new(p); x.color = (c, c, c * .97, 1)
    nt.links.new(r.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], o.inputs[0])
    l = bpy.data.lights.new('k', 'AREA'); l.energy = 900; l.size = 5; lo = bpy.data.objects.new('k', l); lo.location = (-4, 5, 8); s.collection.objects.link(lo)
    lo.rotation_euler = (Vector((0, 0, 0)) - lo.location).to_track_quat('-Z', 'Y').to_euler()
    return s

def mat(name, col, metal=0, rough=.4, **k):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if k.get('clear'): b.inputs['Coat Weight'].default_value = k['clear']
    if k.get('trans'): b.inputs['Transmission Weight'].default_value = k['trans']
    if k.get('bump'):
        nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = k.get('bs', 60); u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = k['bump']; u.inputs['Distance'].default_value = .02
        nt.links.new(n.outputs[0], u.inputs['Height']); nt.links.new(u.outputs[0], b.inputs['Normal'])
    return m
chrome = lambda: mat('chrome', (.82, .83, .85), 1, .13)
satin = lambda: mat('satin', (.6, .61, .63), 1, .32, bump=.08, bs=90)
steel = lambda: mat('steel', (.32, .33, .35), 1, .42, bump=.15, bs=50)
iron = lambda: mat('iron', (.055, .058, .065), .7, .45, bump=.2, bs=40)
rubber = lambda: mat('rubber', (.018, .018, .02), 0, .55, bump=.15, bs=120)
col = lambda n, c, r=.32: mat(n, c, 0, r, clear=.4)
RED, YEL, BLU, BLK = (.62, .02, .015), (.85, .5, .01), (.01, .1, .45), (.015, .015, .018)

def fin(o, m, bev=.02, seg=3, smooth=True):
    o.data.materials.append(m)
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = radians(35)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        n = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def cyl(m, r, h, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, v=64, bev=.02):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); return fin(bpy.context.object, m, bev)
def rod(m, a, b, r, r2=None, v=48, bev=.015):
    a, b = Vector(a), Vector(b); d = b - a; o = cyl(m, r, d.length, (a + b) / 2, (0, 0, 0), r2, v, bev); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def box(m, size, loc=(0, 0, 0), rot=(0, 0, 0), bev=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False); return fin(o, m, bev)
def ball(m, r, loc, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc); o = bpy.context.object; o.scale = sc; return fin(o, m, 0)
def ring(m, R, r, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=20, location=loc, rotation=rot); o = bpy.context.object; o.scale = sc; return fin(o, m, 0)
def plate(m, pts, h, z=0, holes=(), bev=.03):
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = h / 2; c.bevel_depth = bev; c.bevel_resolution = 3
    for ps in [pts, *holes]:
        s = c.splines.new('POLY'); s.points.add(len(ps) - 1); s.use_cyclic_u = True
        for i, p in enumerate(ps): s.points[i].co = (p[0], p[1], 0, 1)
    o = bpy.data.objects.new('p', c); bpy.context.scene.collection.objects.link(o); o.location.z = z; c.materials.append(m); return o
def tube(m, pts, r, cyc=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 16
    s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_cyclic_u = cyc; s.order_u = 4; s.use_endpoint_u = not cyc
    for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def knurl(m, x0, x1, r, z=0, n=14):
    rod(m, (x0, 0, z), (x1, 0, z), r)
    for i in range(n):
        x = x0 + (x1 - x0) * (i + .5) / n; ring(m, r, .018, (x, 0, z), (0, pi / 2, 0))
circ = lambda r, n=40, x=0, y=0, a0=0, a1=2 * pi: [(x + r * cos(a0 + (a1 - a0) * i / n), y + r * sin(a0 + (a1 - a0) * i / n)) for i in range(n + (a1 - a0 < 6.2))]
hexa = lambda r, x=0, y=0, a=0: [(x + r * cos(a + i * pi / 3), y + r * sin(a + i * pi / 3)) for i in range(6)]

# ---------- tools that turn: turning point at 0,0, handle along +x ----------
def head(z=.25):
    cyl(chrome(), .42, .34, (0, 0, z)); cyl(satin(), .3, .06, (0, 0, z + .19)); cyl(chrome(), .13, .08, (0, 0, z + .24)); cyl(steel(), .30, .5, (0, 0, z - .35))
    box(iron(), (.2, .07, .06), (.24, .0, z + .2), (0, 0, .5), .02)
def ratchet():
    head(); rod(chrome(), (.3, 0, .25), (1.7, 0, .25), .15, .11); rod(chrome(), (1.7, 0, .25), (3.3, 0, .25), .17, .19); 
    for i in range(9): ring(satin(), .178, .02, (1.85 + i * .15, 0, .25), (0, pi / 2, 0))
    ball(chrome(), .19, (3.3, 0, .25), (.6, 1, 1)); return 'top'
def torque():
    head(); rod(chrome(), (.3, 0, .25), (3.4, 0, .25), .13); cyl(iron(), .16, .5, (3.3, 0, .25), (0, pi / 2, 0)); knurl(satin(), 3.55, 4.9, .185, .25, 26); rod(col('y', YEL), (4.9, 0, .25), (5.15, 0, .25), .19, .16)
    box(iron(), (.9, .02, .05), (2.9, 0, .385), bev=.005); return 'top'
def breaker():
    cyl(chrome(), .3, .5, (0, 0, .1)); box(chrome(), (.5, .3, .25), (.15, 0, .4)); rod(chrome(), (.3, 0, .4), (4.2, 0, .4), .13); knurl(satin(), 3.2, 4.3, .16, .4, 20); return 'top'
def lug():
    cyl(chrome(), .33, .7, (0, 0, .1)); cyl(iron(), .22, .02, (0, 0, .46)); tube(chrome(), [(0, 0, .1), (0, 0, .7), (.12, 0, .82), (.5, 0, .82), (2, 0, .82), (3.7, 0, .82)], .16); box(chrome(), (.35, .09, .28), (3.85, 0, .82), bev=.03); return 'top'
def wrench():
    n = 26; body = circ(.44, n, 0, 0, radians(20), radians(340)) + [(.6, -.17), (3.0, -.15), (3.25, -.32)] + circ(.5, 14, 3.62, 0, radians(-115), radians(-32)) + [(3.72, -.2), (3.5, -.17), (3.5, .17), (3.72, .2)] + circ(.5, 14, 3.62, 0, radians(32), radians(115)) + [(3.25, .32), (3.0, .15), (.6, .17)]
    plate(chrome(), body, .16, .1, [circ(.25, 12)], .045); plate(satin(), [(.95, -.07), (2.7, -.06), (2.7, .06), (.95, .07)], .19, .1, bev=.01); return 'top'
def plugsock():
    head(.9); rod(chrome(), (.3, 0, .9), (1.6, 0, .9), .14, .11); rod(chrome(), (1.6, 0, .9), (3.0, 0, .9), .17, .19)
    for i in range(8): ring(satin(), .178, .02, (1.75 + i * .15, 0, .9), (0, pi / 2, 0))
    return 'top'
def filterw():
    ring(steel(), .95, .05, (0, 0, .1), sc=(1, 1, 5)); box(iron(), (.35, .5, .3), (1.05, 0, .15)); rod(iron(), (1.1, 0, .15), (2.1, 0, .15), .1); rod(col('r', RED), (1.9, 0, .15), (3.5, 0, .15), .19, .16); return 'top'
def drivertop():
    n = 72; pts = [((.72 + .07 * cos(6 * a)) * cos(a), (.72 + .07 * cos(6 * a)) * sin(a)) for a in [2 * pi * i / n for i in range(n)]]
    plate(col('y', YEL), pts, .8, 0, bev=.12); cyl(col('y', YEL), .5, .2, (0, 0, .5), r2=.42, bev=.05); cyl(col('bk', BLK), .3, .05, (0, 0, .61)); return 'top'
def clamptop():
    rod(chrome(), (-1.3, 0, .5), (1.3, 0, .5), .1); ball(chrome(), .17, (-1.3, 0, .5)); ball(chrome(), .17, (1.3, 0, .5)); cyl(steel(), .32, .9, (0, 0, .2)); return 'top'

# ---------- everything else: seen at an angle ----------
def driver():
    rod(col('y', YEL), (-2, 0, .3), (-.3, 0, .3), .3, .26); 
    for a in range(6): rod(col('bk', BLK), (-1.9, .29 * cos(a * pi / 3), .3 + .29 * sin(a * pi / 3)), (-.6, .27 * cos(a * pi / 3), .3 + .27 * sin(a * pi / 3)), .045)
    ball(col('y', YEL), .3, (-2, 0, .3), (.5, 1, 1)); rod(chrome(), (-.3, 0, .3), (2.2, 0, .3), .09); rod(iron(), (2.0, 0, .3), (2.45, 0, .3), .1, .03, 4)
def clamp():
    pts = [(-1.2, 1.1), (-1.2, -1.3), (1.4, -1.3), (1.4, -.95), (-.8, -.95), (-.8, 1.1 - .35), (1.0, .75), (1.0, .45), (1.45, .45), (1.45, 1.1)]
    plate(mat('cast', (.02, .12, .3), .1, .45, bump=.4, bs=30), pts, .34, .2, bev=.06); rod(chrome(), (1.22, 2.1, .2), (1.22, -.55, .2), .12)
    for i in range(20): ring(chrome(), .125, .022, (1.22, 2.0 - i * .11, .2), (pi / 2, 0, 0))
    cyl(steel(), .28, .16, (1.22, -.6, .2), (pi / 2, 0, 0)); rod(chrome(), (.5, 2.1, .2), (1.95, 2.1, .2), .065); ball(chrome(), .1, (.5, 2.1, .2)); ball(chrome(), .1, (1.95, 2.1, .2))
def jack():
    r = col('r', RED, .35)
    box(r, (3.2, .22, .5), (0, .6, .45), bev=.08); box(r, (3.2, .22, .5), (0, -.6, .45), bev=.08); box(r, (.5, 1.2, .4), (-1.3, 0, .5)); box(r, (2.2, .5, .3), (.3, 0, .95), (0, -.35, 0), .08); cyl(iron(), .42, .16, (1.25, 0, 1.42)); 
    for i in range(8): box(iron(), (.14, .14, .14), (1.25 + .33 * cos(i * pi / 4), .33 * sin(i * pi / 4), 1.52), (0, 0, i * pi / 4), .02)
    for x, w in ((1.45, .3), (-1.4, .26)):
        for y in (.85, -.85): cyl(iron(), w, .24, (x, y, .28), (pi / 2, 0, 0)); cyl(chrome(), .1, .3, (x, y, .28), (pi / 2, 0, 0))
    rod(r, (-1.3, 0, .7), (-2.7, 0, 2.3), .12); rod(rubber(), (-2.4, 0, 1.96), (-3.0, 0, 2.64), .17)
def stands():
    y = col('y', YEL, .4)
    for dx, dy in ((0, 0), (1.9, .9)):
        for sx in (-1, 1):
            for sy in (-1, 1): rod(col('b', BLU, .4), (dx + sx * .75, dy + sy * .75, 0), (dx + sx * .16, dy + sy * .16, 1.4), .11, v=4)
        for a in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)): rod(col('b', BLU, .4), (dx + a[0] * .6, dy + a[1] * .6, .38), (dx + a[2] * .6, dy + a[3] * .6, .38), .06)
        box(col('b', BLU, .4), (.55, .55, .5), (dx, dy, 1.35)); rod(y, (dx, dy, 1.4), (dx, dy, 2.6), .17, v=24); box(y, (.72, .34, .2), (dx, dy, 2.65)); box(y, (.14, .34, .26), (dx + .29, dy, 2.8)); box(y, (.14, .34, .26), (dx - .29, dy, 2.8)); rod(chrome(), (dx + .2, dy - .25, 1.45), (dx + .55, dy - .8, 1.35), .05)
def brush():
    w = mat('wood', (.42, .2, .07), 0, .5, bump=.25, bs=14); plate(w, [(-2.6, -.2), (-1.2, -.24), (-.6, -.36), (1.7, -.36), (1.85, 0), (1.7, .36), (-.6, .36), (-1.2, .24), (-2.6, .2), (-2.75, 0)], .28, .75, bev=.08); random.seed(2)
    for i in range(26):
        for j in range(6): rod(satin(), (-.5 + i * .085, -.27 + j * .108, .6), (-.5 + i * .085 + random.uniform(-.06, .06), -.27 + j * .108 + random.uniform(-.08, .08), 0), .014, v=6, bev=0)
def hammer():
    h = mat('wood', (.42, .2, .07), 0, .5, bump=.25, bs=14); rod(h, (-2.4, 0, .4), (1.1, 0, .4), .19, .15); cyl(steel(), .42, .5, (1.25, -.75, .4), (pi / 2, 0, 0)); cyl(steel(), .42, .5, (1.25, .75, .4), (pi / 2, 0, 0)); box(steel(), (.55, 1.1, .55), (1.25, 0, .4), bev=.1)
def plierish(c, jaw=.16):
    for s in (1, -1):
        plate(satin(), [(.1, -.12 * s), (.1, .3 * s), (.9, .32 * s), (1.9, jaw * s), (1.95, .02 * s), (.5, .02 * s)][::s], .24, .25 + .02 * s, bev=.03); tube(satin(), [(.3, -.05 * s, .25), (-.1, -.2 * s, .25), (-.6, -.42 * s, .25)], .14)
        tube(col(*c), [(-.45, -.36 * s, .25), (-.9, -.52 * s, .25), (-1.6, -.62 * s, .25), (-2.4, -.52 * s, .25)], .19)
    cyl(chrome(), .2, .42, (.3, 0, .25))
def pliers(): plierish(('r', RED))
def crimper(): plierish(('b', BLU), .3); box(iron(), (.5, .75, .34), (.95, 0, .28))
def stripper(): plierish(('y', YEL), .1)
def meter():
    box(col('y', YEL), (1.9, 3, .5), (0, 0, .3), bev=.2); box(iron(), (1.6, 2.6, .52), (0, 0, .33), bev=.12); box(mat('lcd', (.42, .5, .36), 0, .2, clear=1), (1.35, .75, .06), (0, .8, .62), bev=.03); cyl(iron(), .46, .16, (0, -.25, .66)); box(col('w', (.9, .9, .9)), (.08, .4, .05), (0, -.12, .76), bev=.01)
    for x, c in ((-.45, ('bk', BLK)), (.45, ('r', RED))): cyl(col(*c), .15, .14, (x, -1.1, .62)); tube(col(*c), [(x, -1.1, .7), (x * 1.2, -1.5, .9), (x * 3, -1.7, .3), (x * 4.6, -.6, .1), (x * 4.4, .6, .1)], .06); rod(col(*c), (x * 4.4, .55, .1), (x * 4.2, 1.5, .1), .1); rod(chrome(), (x * 4.2, 1.5, .1), (x * 4.13, 1.9, .1), .025)
def flash():
    rod(col('bk', BLK, .4), (-2.2, 0, .4), (.7, 0, .4), .3); knurl(iron(), -1.7, .2, .31, .4, 22); rod(col('bk', BLK, .4), (.7, 0, .4), (1.4, 0, .4), .32, .52); rod(mat('em', (1, .95, .8), 0, .1, clear=1), (1.36, 0, .4), (1.43, 0, .4), .45); cyl(col('r', RED), .1, .1, (.45, 0, .72))
def gauge():
    cyl(col('r', RED), 1.05, .4, (0, 0, .3), bev=.1); cyl(col('w', (.92, .92, .9)), .88, .06, (0, 0, .5)); box(col('r', RED), (.06, .75, .03), (.18, .22, .55), (0, 0, -.7), .01); cyl(iron(), .09, .06, (0, 0, .56))
    for i in range(11): a = radians(225 - 27 * i); box(iron(), (.04, .16, .02), (.72 * cos(a), .72 * sin(a), .54), (0, 0, a - pi / 2), .004)
    cyl(chrome(), .88, .02, (0, 0, .47)); ring(chrome(), .95, .06, (0, 0, .52)); tube(rubber(), [(0, -1, .3), (0, -1.5, .3), (.5, -2, .3), (1.4, -2, .3), (2, -1.5, .3)], .1); rod(chrome(), (2, -1.5, .3), (2.35, -1.05, .3), .13)
def gapg():
    cyl(chrome(), .95, .14, (0, 0, .2), bev=.04); cyl(satin(), .6, .17, (0, 0, .2))
    for i in range(8):
        a = i * pi / 4; tube(chrome(), [(.9 * cos(a - .13), .9 * sin(a - .13), .2), (1.35 * cos(a - .13), 1.35 * sin(a - .13), .2), (1.42 * cos(a), 1.42 * sin(a), .2), (1.35 * cos(a + .13), 1.35 * sin(a + .13), .2), (.9 * cos(a + .13), .9 * sin(a + .13), .2)], .018 + .004 * i)
def scraper():
    plate(col('w2', (.75, .78, .8)), [(.4, -.35), (1.9, -.75), (1.9, .75), (.4, .35)], .06, .25, bev=.01); rod(col('b', BLU), (-2, 0, .3), (.5, 0, .3), .28, .22); ball(col('b', BLU), .28, (-2, 0, .3), (.5, 1, 1))
def impact():
    b = col('bk', BLK, .45); r = col('r', RED); rod(r, (-1.1, 0, 1.5), (.7, 0, 1.5), .6); rod(b, (-1.45, 0, 1.5), (-1.1, 0, 1.5), .5, .6); rod(iron(), (.7, 0, 1.5), (1.3, 0, 1.5), .55, .3); box(chrome(), (.4, .24, .24), (1.5, 0, 1.5)); box(b, (.6, .55, 1.6), (-.45, 0, .5), (0, .2, 0), .16); box(r, (1.3, .8, .55), (-.6, 0, -.45), bev=.12); box(r, (.14, .3, .4), (-.02, 0, .95), (0, .2, 0), .05)
def funnel():
    p = col('pu', (.22, .05, .5), .3); bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=.18, radius2=1.25, depth=1.3, location=(0, 0, 1.4), end_fill_type='NOTHING'); o = bpy.context.object; o.modifiers.new('s', 'SOLIDIFY').thickness = .07; fin(o, p, 0)
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=.11, radius2=.18, depth=1.1, location=(0, 0, .22), end_fill_type='NOTHING'); o = bpy.context.object; o.modifiers.new('s', 'SOLIDIFY').thickness = .05; fin(o, p, 0); ring(p, 1.25, .06, (0, 0, 2.05))
def pan():
    b = col('bk', BLK, .4); bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=1.35, radius2=1.7, depth=.8, location=(0, 0, .4), end_fill_type='NOTHING'); o = bpy.context.object; o.modifiers.new('s', 'SOLIDIFY').thickness = .08; fin(o, b, 0); cyl(b, 1.36, .06, (0, 0, .03)); ring(b, 1.7, .09, (0, 0, .8)); cyl(mat('oil', (.03, .014, .004), 0, .04, clear=1), 1.45, .02, (0, 0, .32), bev=0)
def bottle(c, cap=RED, lab=(.85, .85, .83), clear=False):
    m = mat('bot', c, 0, .3, clear=.5); box(m, (1.3, .75, 2), (0, 0, 1), bev=.2); box(m, (.95, .6, .55), (.05, 0, 2.1), (0, .25, 0), .2); cyl(m, .24, .4, (.28, 0, 2.45)); cyl(col('cap', cap), .29, .32, (.28, 0, 2.72)); box(col('lab', lab, .5), (1.05, .78, 1.0), (0, 0, .95), bev=.04); box(col('st', c, .5), (1.06, .785, .22), (0, 0, 1.12), bev=.02)
def can(c, noz=RED):
    m = mat('can', c, .2, .28, clear=.6); cyl(m, .55, 2.3, (0, 0, 1.15), bev=.03); ring(chrome(), .53, .05, (0, 0, 2.3)); cyl(satin(), .52, .28, (0, 0, 2.42), r2=.2); cyl(col('noz', noz), .16, .28, (0, 0, 2.66)); box(col('lab', (.9, .9, .88), .5), (.6, .06, .9), (0, -.53, 1.1), bev=.02); cyl(col('st', (.1, .1, .1)), .556, .16, (0, 0, 1.95), bev=0); tube(col('r', RED), [(.58, 0, .3), (.58, 0, 1), (.58, 0, 2)], .035)
def tubeof(c):
    m = mat('tub', c, 0, .35, clear=.4); bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.42, depth=2.6, location=(0, 0, .42), rotation=(0, pi / 2, 0)); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True)
    for v in o.data.vertices:
        if v.co.x < 0: v.co.z *= .06; v.co.y *= 1.35
    fin(o, m, .03); rod(col('w', (.9, .9, .9)), (1.3, 0, .42), (1.75, 0, .42), .2, .12); cyl(iron(), .22, .3, (1.6, 0, .42), (0, pi / 2, 0)); box(col('lab', (.9, .9, .88), .5), (.9, .5, .02), (.2, 0, .55), (0, -.16, 0), .01)
def rag(c=(.82, .8, .74)):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=120, y_subdivisions=120, size=3.4); o = bpy.context.object; from mathutils import noise
    for v in o.data.vertices:
        p = v.co; n = noise.noise(Vector((p.x * .9, p.y * .9, 1.3))); q = noise.noise(Vector((p.x * 2.2, p.y * 2.2, 7))); f = 1 - .22 * (1 + n); v.co = Vector((p.x * f + q * .16, p.y * f + n * .3, .55 * (n + .5) ** 2 * 2 + .3 * q + .35))
    o.modifiers.new('s', 'SOLIDIFY').thickness = .03; fin(o, mat('cloth', c, 0, .95, bump=.35, bs=170), 0)
def oilfilter():
    cyl(col('r', RED), .78, 1.7, (0, 0, .85), bev=.12); cyl(satin(), .76, .1, (0, 0, 1.74)); ring(rubber(), .62, .07, (0, 0, 1.8)); cyl(iron(), .24, .06, (0, 0, 1.8)); ring(satin(), .24, .04, (0, 0, 1.83))
    for i in range(6): cyl(iron(), .07, .03, (.43 * cos(i * pi / 3), .43 * sin(i * pi / 3), 1.8))
    ring(satin(), .3, .07, (1.35, -.5, .07)); 
def spark():
    rod(col('w', (.92, .92, .9), .15), (-1.7, 0, .4), (-.1, 0, .4), .2); 
    for i in range(5): ring(col('w', (.92, .92, .9), .15), .2, .03, (-.6 - i * .12, 0, .4), (0, pi / 2, 0))
    rod(chrome(), (-2.1, 0, .4), (-1.7, 0, .4), .13); rod(chrome(), (-.12, 0, .4), (.3, 0, .4), .38, v=6); rod(satin(), (.3, 0, .4), (.5, 0, .4), .28); rod(satin(), (.5, 0, .4), (1.4, 0, .4), .2)
    for i in range(12): ring(satin(), .2, .028, (.55 + i * .07, 0, .4), (0, pi / 2, 0))
    rod(steel(), (1.4, 0, .4), (1.55, 0, .4), .06); tube(satin(), [(1.4, 0, .56), (1.6, 0, .57), (1.68, 0, .52), (1.68, 0, .4)], .05)
def beltloop():
    m = rubber(); ring(m, 1.2, .1, (0, 0, .35), sc=(1.4, .85, 3)); ring(m, 1.12, .05, (0, 0, .35), sc=(1.4, .85, 4))
def fuses():
    for i, (c, x, y, a) in enumerate((((.02, .12, .7), -.9, .2, .3), ((.75, .5, 0), .35, .5, -.4), ((.7, .03, .02), .3, -.8, .2))):
        m = mat('f%d' % i, c, 0, .15, trans=.45); o = box(m, (1.0, .7, .26), (x, y, .3), (0, 0, a), .06); 
        for s in (-1, 1): box(satin(), (.22, .6, .06), (x + s * .3 * cos(a) + .55 * sin(a), y + s * .3 * sin(a) - .55 * cos(a), .3), (0, 0, a), .02)
def puller():
    m = col('w', (.9, .9, .85))
    for s in (1, -1): tube(m, [(-1.6, 0, .3), (-1.5, .35 * s, .3), (-.4, .4 * s, .3), (.8, .3 * s, .3), (1.4, .14 * s, .3)], .16); box(m, (.4, .16, .45), (1.45, .16 * s, .3))
def cables():
    for s, c in ((1, ('r', RED)), (-1, ('bk', BLK))):
        tube(col(*c), [(-1.4, .5 * s, .2), (-2, .9 * s, .2), (-1.2, 1.7 * s, .2), (.4, 1.5 * s, .2), (.9, .8 * s, .2), (-.3, .6 * s, .4), (-.2, 1.2 * s, .4), (.6, 1.1 * s, .3), (1, .5 * s, .2)], .1)
        for t in (1, -1): plate(col(*c), [(1, .42 * s + .05 * t), (1.9, .42 * s + .3 * t), (1.95, .42 * s + .18 * t), (1.3, .42 * s)][::t], .22, .2, bev=.04); plate(satin(), [(1.7, .42 * s + .1 * t), (2.6, .42 * s + .04 * t), (2.6, .42 * s + .15 * t), (1.8, .42 * s + .26 * t)][::t], .2, .2, bev=.02)
def hose():
    tube(mat('clr', (.8, .9, .95), 0, .08, trans=.8), [(-1, 1.2, .2), (.4, 1.4, .2), (1.6, .8, .2), (1.4, -.6, .2), (0, -.9, .6), (-.6, -.4, 1.6), (-.7, -.2, 1.3)], .1); m = mat('clr2', (.85, .92, .95), 0, .1, trans=.75); cyl(m, .5, 1.3, (-.7, -.2, .65), bev=.12); cyl(col('w', (.9, .9, .9)), .28, .25, (-.7, -.2, 1.42)); cyl(mat('bf', (.5, .28, .04), 0, .1, trans=.4), .47, .4, (-.7, -.2, .25))
def wire(): tube(satin(), [(-2, .3, .2), (-2.1, -.2, .2), (-1.7, -.4, .2), (-1.4, 0, .2), (0, .1, .2), (1.4, 0, .2), (1.8, .4, .2), (2.1, .1, .2), (1.9, -.35, .2)], .07)
def bulb():
    m = col('bk', BLK, .4); cyl(m, .5, .5, (0, 0, .3)); cyl(col('w', (.8, .8, .82)), .42, .3, (0, 0, .65)); ring(col('o', (.8, .2, .02)), .5, .07, (0, 0, .52)); g = mat('gl', (1, 1, 1), 0, .02, trans=1); cyl(g, .2, 1.1, (0, 0, 1.3), bev=0); ball(g, .2, (0, 0, 1.85)); cyl(chrome(), .05, .8, (.06, 0, 1.15)); tube(mat('fil', (1, .6, .2), 1, .2), [(-.1, 0, 1.4), (0, .04, 1.5), (0, -.04, 1.6), (.08, 0, 1.7)], .025)
def phone(): box(iron(), (1.5, 3, .18), (0, 0, .2), bev=.09); box(mat('scr', (.02, .1, .2), 0, .05, clear=1), (1.36, 2.8, .02), (0, 0, .3), bev=.01); ring(col('w', (.9, .9, .9)), .2, .025, (0, -1.15, .31))
def gasket():
    m = mat('gk', (.02, .2, .3), 0, .6); f = lambda k: [(-1.9 * k, -1 * k), (1.9 * k, -1 * k), (1.9 * k, 1 * k), (-1.9 * k, 1 * k)]; plate(m, f(1), .06, .1, [f(.86)], .02); ring(rubber(), .34, .06, (-.7, 0, .1)); ring(rubber(), .34, .06, (.3, .1, .1))
def gloves():
    m = mat('gl2', (.02, .16, .55), 0, .42, bump=.3, bs=22)
    for dx, s in ((-1, 1), (1, -1)):
        ball(m, .62, (dx, -.2, .3), (1, 1.15, .32)); rod(m, (dx, -.7, .28), (dx, -1.8, .28), .5, .56); ring(m, .55, .05, (dx, -1.8, .28), (pi / 2, 0, 0))
        for i, (a, l) in enumerate(((-.32, 1.0), (-.1, 1.2), (.12, 1.15), (.34, .95))): x = dx + s * (-.42 + i * .28); rod(m, (x, .3, .28), (x + s * sin(a) * l * .5, .3 + l, .28), .155, .12); ball(m, .13, (x + s * sin(a) * l * .5, .3 + l, .28))
        rod(m, (dx - s * .45, -.4, .28), (dx - s * 1.0, .35, .28), .17, .13); ball(m, .14, (dx - s * 1.0, .35, .28))
def airpump():
    box(col('r', RED), (2.2, 1.2, 1.2), (0, 0, .7), bev=.2); box(iron(), (.9, 1.22, .5), (0, 0, .8), bev=.05); cyl(col('w', (.9, .9, .9)), .3, .1, (-.7, -.62, .8), (pi / 2, 0, 0)); tube(rubber(), [(1, 0, .9), (1.6, 0, 1.1), (2, -.6, .4), (1.4, -1.4, .1), (.3, -1.5, .1), (-.6, -1.4, .1)], .1); rod(chrome(), (-.6, -1.4, .1), (-1, -1.35, .1), .12); tube(iron(), [(-.8, 0, 1.3), (-.8, 0, 1.75), (.8, 0, 1.75), (.8, 0, 1.3)], .1)
def butts():
    for i, (c, x, y, a) in enumerate(((RED, -.9, .4, .5), (BLU, .4, .5, -.3), (YEL, -.1, -.6, .1))):
        d = Vector((cos(a), sin(a), 0)); p = Vector((x, y, .25)); m = mat('n%d' % i, c, 0, .25, trans=.35); rod(m, p - d * .75, p - d * .2, .24); rod(m, p - d * .2, p + d * .2, .2); rod(m, p + d * .2, p + d * .75, .24); rod(satin(), p - d * .76, p + d * .76, .13)
def solder(): rod(col('b', BLU), (-2.2, 0, .3), (-.4, 0, .3), .3, .24); rod(iron(), (-.4, 0, .3), (.1, 0, .3), .36); rod(satin(), (.1, 0, .3), (1.5, 0, .3), .16); rod(mat('cu', (.7, .3, .12), 1, .25), (1.5, 0, .3), (2.2, 0, .3), .12, .02); tube(rubber(), [(-2.2, 0, .3), (-2.7, 0, .3), (-2.8, .8, .2), (-1.6, 1.2, .2)], .08)
def blow():
    r = col('r', RED); box(r, (1.5, .5, .55), (0, 0, 1.5), bev=.18); box(r, (.55, .45, 1.7), (-.5, 0, .55), (0, .25, 0), .16); rod(satin(), (.7, 0, 1.55), (2.6, 0, 1.55), .09); rod(satin(), (2.6, 0, 1.55), (3.0, 0, 1.4), .09, .06); box(iron(), (.16, .3, .8), (.05, 0, .85), (0, .1, 0), .05); rod(chrome(), (-.75, 0, -.35), (-.85, 0, -.7), .15); tube(iron(), [(-.85, 0, -.7), (-1.1, 0, -1.3), (-1.8, .2, -1.5), (-2.4, .5, -1.2)], .14)
def soda(): box(col('or', (.75, .16, .02), .5), (1.4, .7, 1.9), (-.5, 0, .95), bev=.03); box(col('lab', (.9, .9, .88), .5), (1.0, .72, .7), (-.5, 0, 1.1), bev=.02); m = mat('cup', (.8, .9, .95), 0, .05, trans=.85); cyl(m, .5, 1.1, (1.0, -.3, .55), r2=.62); cyl(mat('wt', (.5, .75, .9), 0, .02, trans=.7), .5, .7, (1.0, -.3, .4), r2=.56)
def linew(): 
    b = circ(.46, 26, 0, 0, radians(38), radians(322)) + [(.6, -.17), (3, -.15)] + circ(.46, 26, 3.4, 0, radians(-142), radians(142)) + [(3, .15), (.6, .17)]
    plate(chrome(), b, .2, .12, [circ(.22, 6)], .04)
def helper():
    for dx, c in ((-.7, BLU), (.75, (.6, .25, .02))): ball(mat('sk', (.55, .32, .2), 0, .5), .42, (dx, 0, 2.2)); cyl(col('h%s' % dx, c), .62, 1.5, (dx, 0, .95), r2=.42, bev=.2); ball(col('cp%s' % dx, c), .44, (dx, 0, 2.3), (1, 1, .8)); box(col('cp%s' % dx, c), (.5, .4, .07), (dx, -.45, 2.32), bev=.03)
def bolt(): cyl(satin(), .5, .32, (0, 0, .3), v=6, bev=.05); cyl(satin(), .62, .08, (0, 0, .1)); return 'top'

# ---------- testing tools for the "find the fault" screens ----------
def face(x=0, y=0, z=.3, r=1.0, c=('bk', BLK), t=.4, a=-.7):
    cyl(col(*c), r * 1.05, t, (x, y, z), bev=.08); cyl(col('w', (.92, .92, .9)), r * .88, .06, (x, y, z + t / 2)); ring(chrome(), r * .95, .06, (x, y, z + t / 2 + .02)); cyl(iron(), .09, .08, (x, y, z + t / 2 + .06))
    for i in range(11): b = radians(225 - 27 * i); box(iron(), (.045, .17, .02), (x + r * .72 * cos(b), y + r * .72 * sin(b), z + t / 2 + .04), (0, 0, b - pi / 2), .004)
    box(col('r', RED), (.07, r * .72, .03), (x - sin(a) * r * .28, y + cos(a) * r * .28, z + t / 2 + .06), (0, 0, a), .01)
def dial():
    face(-.3, .6, .9, 1.0, ('s', (.7, .71, .73)), .4, .3); rod(satin(), (-.3, -.4, .9), (-.3, -1.0, .9), .15); rod(chrome(), (-.3, -1.0, .9), (-.3, -1.6, .9), .07); ball(chrome(), .1, (-.3, -1.6, .9)); rod(chrome(), (.7, .6, .8), (2.0, .6, .8), .1); rod(chrome(), (1.9, 1.3, .8), (1.9, -1.0, .5), .1); box(col('r', RED), (1.1, .9, .8), (1.9, -1.4, .4), bev=.08); cyl(iron(), .22, .3, (1.9, .6, .95))
def pad():
    for i, c in enumerate(((.02, .4, .12), YEL, RED)): a = -.35 + i * .35; plate(col('pg%d' % i, c), [(cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y) for x, y in ((-.3, -.22), (2.4, -.22), (2.55, -.1), (2.55, .1), (2.4, .22), (-.3, .22))], .1, .15 + i * .14, bev=.02); box(col('w', (.92, .92, .9)), (.7, .24, .02), (cos(a) * 1.5, sin(a) * 1.5, .23 + i * .14), (0, 0, a), .005)
    cyl(chrome(), .13, .6, (-.05, 0, .32))
def heat():
    y = col('y', YEL); b = col('bk', BLK, .45); box(y, (2.1, .7, .75), (0, 0, 1.6), bev=.2); rod(b, (1.0, 0, 1.62), (1.3, 0, 1.62), .33, .37); box(b, (.6, .55, 1.7), (-.55, 0, .55), (0, .28, 0), .16); box(col('r', RED), (.16, .3, .45), (-.02, 0, 1.0), (0, .2, 0), .05); box(b, (.2, .6, .6), (-1.05, 0, 1.62), bev=.05); box(mat('lcd', (.42, .5, .36), 0, .2, clear=1), (.9, .02, .4), (-.3, -.36, 1.65), bev=.01)
def comp(): face(0, .7, .4, 1.0, ('r', RED), .4, -.4); tube(rubber(), [(0, -.3, .4), (0, -1.0, .4), (.6, -1.5, .3), (1.6, -1.3, .3), (2.1, -.5, .3), (2.1, .3, .3)], .12); rod(chrome(), (2.1, .3, .3), (2.1, .9, .3), .2, v=6); rod(satin(), (2.1, .9, .3), (2.1, 1.5, .3), .15)
def listen():
    tube(rubber(), [(0, -.4, .3), (0, .1, .3), (-.3, .6, .3), (-.9, 1.1, .3), (-1.0, 1.5, .3)], .09); tube(rubber(), [(0, -.4, .3), (0, .1, .3), (.3, .6, .3), (.9, 1.1, .3), (1.0, 1.5, .3)], .09)
    for q in (1, -1): tube(chrome(), [(1.0 * q, 1.4, .3), (1.05 * q, 2.0, .3), (.8 * q, 2.5, .3), (.45 * q, 2.6, .3)], .06); ball(rubber(), .15, (.42 * q, 2.6, .3))
    rod(rubber(), (0, -.9, .3), (0, -.3, .3), .1); rod(col('r', RED), (0, -1.5, .3), (0, -.9, .3), .24, .3); rod(chrome(), (0, -3.0, .3), (0, -1.5, .3), .05)
def press(): cyl(col('r', RED), .4, 2.6, (-.9, 0, 1.3), bev=.08); rod(chrome(), (-.9, 0, 2.6), (-.9, 0, 3.2), .08); rod(iron(), (-1.5, 0, 3.2), (-.3, 0, 3.2), .15); face(.45, -.25, 1.0, .8, ('bk', BLK), .35, .5); tube(rubber(), [(-.9, -.2, .3), (-.2, -.9, .2), (1.2, -1.0, .2), (2.0, -.4, .2), (2.1, .6, .3)], .1); cyl(iron(), .5, .4, (2.1, .8, .35)); cyl(satin(), .42, .3, (2.1, .8, .65))
def block():
    g = mat('gls', (.85, .93, 1), 0, .03, trans=.85); cyl(g, .5, 2.2, (0, 0, 1.5), bev=.06); cyl(mat('bfl', (.01, .12, .7), 0, .08, clear=1), .43, .9, (0, 0, .95)); cyl(iron(), .52, .16, (0, 0, .4)); cyl(rubber(), .5, .6, (0, 0, .05), r2=.3); cyl(iron(), .5, .2, (0, 0, 2.65)); ball(rubber(), .6, (0, 0, 3.3), (1, 1, 1.15))
def smoke():
    box(col('r', RED), (2.4, 1.5, 1.8), (0, 0, 1), bev=.15); box(iron(), (1.9, .06, 1.2), (0, -.76, 1), bev=.03); cyl(col('w', (.92, .92, .9)), .32, .06, (-.45, -.8, 1.15), (pi / 2, 0, 0)); ring(chrome(), .33, .04, (-.45, -.83, 1.15), (pi / 2, 0, 0)); box(col('r', RED), (.03, .03, .26), (-.4, -.85, 1.2), (0, .5, 0), .005); cyl(col('gn', (.02, .5, .1)), .13, .12, (.45, -.82, 1.2), (pi / 2, 0, 0))
    tube(iron(), [(-.7, 0, 1.9), (-.7, 0, 2.4), (.7, 0, 2.4), (.7, 0, 1.9)], .1); tube(rubber(), [(1.2, 0, .7), (1.8, 0, .7), (2.3, -.6, .2), (2.0, -1.5, .1), (.8, -1.8, .1)], .12); rod(col('y', YEL), (.8, -1.8, .1), (.2, -1.75, .1), .2, .1)
def fuel(): face(0, .7, .4, 1.0, ('b', BLU), .4, .1); tube(rubber(), [(0, -.3, .4), (0, -1.0, .4), (-.5, -1.5, .3), (-1.5, -1.4, .3), (-2.0, -.6, .3)], .11); box(satin(), (.5, .35, .35), (0, -.45, .4)); rod(col('r', RED), (.2, -.45, .4), (.7, -.45, .4), .14); rod(chrome(), (-2.0, -.6, .3), (-2.05, .1, .3), .17, v=6); tube(mat('clr', (.8, .9, .95), 0, .08, trans=.8), [(.05, -.6, .4), (.8, -1.2, .3), (1.6, -1.2, .3), (2.1, -.5, .3)], .07)
def uv():
    p = col('uvb', (.09, .02, .16), .35); rod(p, (-2.2, 0, .4), (.7, 0, .4), .3); knurl(iron(), -1.7, .2, .31, .4, 22); rod(p, (.7, 0, .4), (1.4, 0, .4), .32, .55); m = mat('uve', (.25, .05, .9), 0, .1, clear=1); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.3, .05, 1, 1); b.inputs['Emission Strength'].default_value = 3; rod(m, (1.36, 0, .4), (1.46, 0, .4), .48); cyl(col('uvc', (.35, .1, .9)), .1, .1, (.45, 0, .72))
def load():
    box(col('b', BLU), (1.8, 2.6, .5), (0, .3, .3), bev=.2); box(iron(), (1.5, 2.2, .52), (0, .3, .33), bev=.1); box(mat('lcd', (.42, .5, .36), 0, .2, clear=1), (1.25, .8, .06), (0, .8, .62), bev=.03)
    for x, c in ((-.35, (.02, .5, .1)), (.35, RED)): cyl(col('lb%s' % x, c), .2, .12, (x, -.3, .64))
    for q, c in ((-1, ('bk', BLK)), (1, ('r', RED))): tube(col(*c), [(.4 * q, -1.0, .3), (.5 * q, -1.6, .3), (1.4 * q, -1.7, .2), (1.8 * q, -.8, .2)], .08); plate(col(*c), [(1.8 * q - .25, -.8), (1.8 * q + .25, -.8), (1.8 * q + .12, .7), (1.8 * q - .12, .7)], .25, .25, bev=.05); box(chrome(), (.2, .35, .2), (1.8 * q, .8, .25), bev=.03)
def coil():
    k = col('bk', BLK, .4); box(k, (1.3, .9, .7), (0, 0, 2.7), bev=.14); box(k, (.6, .5, .4), (-.85, 0, 2.7), bev=.05); box(k, (.7, .6, .2), (.8, 0, 2.55), bev=.08); cyl(chrome(), .2, .24, (.9, 0, 2.6)); cyl(k, .3, 1.8, (0, 0, 1.5)); cyl(rubber(), .27, 1.0, (0, 0, .3), r2=.3)
    for i in range(4): ring(rubber(), .28, .04, (0, 0, .05 + i * .16))
def drip(): g = mat('gls', (.85, .93, 1), 0, .03, trans=.85); rod(g, (-1.0, 0, .4), (1.0, 0, .4), .22); rod(g, (1.0, 0, .4), (1.8, 0, .4), .2, .06); rod(mat('rfl', (.6, .02, .02), 0, .08, clear=1), (-.1, 0, .4), (1.3, 0, .4), .17); rod(rubber(), (-1.2, 0, .4), (-.95, 0, .4), .3); ball(rubber(), .36, (-1.7, 0, .4), (1.7, 1, 1)); ball(mat('rfl', (.6, .02, .02), 0, .08, clear=1), .2, (2.3, 0, .4), (1.25, 1, 1))
def glasses():
    g = mat('len', (.8, .9, 1), 0, .02, trans=.8, clear=1)
    for q in (1, -1): plate(g, circ(.8, 40, .95 * q, 0), .05, .5, bev=.01); ring(col('b', BLU), .82, .07, (.95 * q, 0, .5)); tube(col('b', BLU), [(1.75 * q, .1, .5), (2.0 * q, .4, .5), (2.0 * q, 1.4, .3), (1.85 * q, 2.2, .2)], .08)
    tube(col('b', BLU), [(-.2, .2, .5), (0, .35, .55), (.2, .2, .5)], .07)
def light(): ring(col('gy', (.12, .13, .15), .7), 1.5, .07, (0, .5, .5), sc=(1, .8, 5)); box(col('y', YEL), (1.4, .6, .9), (0, -.85, .5), bev=.15); rod(iron(), (0, -1.1, .5), (0, -1.4, .5), .42); rod(mat('em', (1, .95, .8), 0, .1, clear=1), (0, -1.36, .5), (0, -1.46, .5), .36)
def scan():
    box(col('r', RED), (3.4, 2.3, .4), (0, 0, .3), bev=.2); box(iron(), (2.7, 1.9, .42), (0, 0, .32), bev=.08); box(mat('scr', (.02, .1, .2), 0, .05, clear=1), (2.4, 1.6, .02), (0, 0, .54), bev=.01)
    for i, h in enumerate((.3, .55, .42, .8, .62)): box(mat('br%d' % (i % 2), ((.1, .7, .3), (.9, .7, .1))[i % 2], 0, .3), (.26, h, .02), (-.8 + i * .4, -.6 + h / 2, .56), bev=.004)
    tube(rubber(), [(1.7, 0, .3), (2.3, 0, .3), (2.5, -.9, .2), (1.8, -1.6, .2), (.6, -1.7, .2)], .1); box(iron(), (.8, .5, .35), (.2, -1.7, .2), bev=.06)
def probe(c): rod(col(*c), (-1.2, 0, .3), (.6, 0, .3), .2, .16); ring(col(*c), .22, .06, (.4, 0, .3), (0, pi / 2, 0)); rod(chrome(), (.6, 0, .3), (1.7, 0, .3), .06, .02); tube(col(*c), [(-1.2, 0, .3), (-1.8, 0, .3), (-2.2, .6, .2), (-1.4, 1.1, .2), (0, .9, .2)], .09)

M = dict(ratchet=ratchet, torque=torque, breaker=breaker, lug=lug, wrench=wrench, plugsock=plugsock, filterw=filterw, drivertop=drivertop, clamptop=clamptop, linew=linew, bolt=bolt,
  driver=driver, clamp=clamp, jack=jack, stands=stands, brush=brush, hammer=hammer, pliers=pliers, crimper=crimper, stripper=stripper, meter=meter, flash=flash, gauge=gauge, gapg=gapg, scraper=scraper, impact=impact, funnel=funnel, pan=pan,
  oil=lambda: bottle((.02, .02, .025), YEL), coolant=lambda: bottle((.02, .14, .5), (.9, .9, .9)), water=lambda: bottle((.55, .72, .8), BLU), psf=lambda: bottle((.75, .72, .66), RED), atf=lambda: bottle((.5, .03, .03), BLK), dot3=lambda: bottle((.8, .6, .1), BLK), dot5=lambda: bottle((.3, .06, .5), BLK), gas=lambda: bottle((.7, .02, .02), YEL, (.7, .02, .02)),
  cleaner=lambda: can((.8, .82, .85), RED), brakeclean=lambda: can((.02, .25, .1), RED), oilspray=lambda: can((.02, .1, .5), RED), stopleak=lambda: can((.7, .5, .02), BLK),
  grease=lambda: tubeof((.03, .03, .035)), sealer=lambda: tubeof((.02, .16, .5)), rag=rag, cloth=lambda: rag((.05, .25, .6)), oilfilter=oilfilter, spark=spark, belt=beltloop, fuses=fuses, puller=puller, cables=cables, hose=hose, wire=wire, bulb=bulb, phone=phone, gasket=gasket, gloves=gloves, airpump=airpump, butts=butts, solder=solder, soda=soda, helper=helper, blow=blow,
  dial=dial, pad=pad, heat=heat, comp=comp, listen=listen, press=press, block=block, smoke=smoke, fuel=fuel, uv=uv, load=load, coil=coil, drip=drip, glasses=glasses, light=light, scan=scan, red=lambda: probe(('r', RED)), black=lambda: probe(('bk', BLK)))

for name in (ONLY or M):
    s = reset(); view = M[name](); bpy.context.view_layer.update()
    top = view == 'top' or name == 'linew'; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
    d = Vector((0, 0, 1)) if top else Vector((.12, -.62, .78)).normalized(); co.rotation_euler = (radians(0), 0, 0) if top else d.to_track_quat('Z', 'Y').to_euler()
    R = co.rotation_euler.to_matrix(); right, up = R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0)); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in s.objects:
        if o.type in ('MESH', 'CURVE'): e = o.evaluated_get(dg); m = e.to_mesh(); P += [e.matrix_world @ v.co for v in m.vertices]; e.to_mesh_clear()
    xs, ys = [p.dot(right) for p in P], [p.dot(up) for p in P]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); pad = .1; W, H = x1 - x0 + 2 * pad, y1 - y0 + 2 * pad
    long = 760 if name in ('torque', 'ratchet', 'breaker', 'lug', 'wrench', 'plugsock', 'filterw', 'jack') else 420
    k = long / max(W, H); s.render.resolution_x, s.render.resolution_y = max(8, round(W * k)), max(8, round(H * k)); cam.ortho_scale = max(W, H); co.location = right * (x0 + x1) / 2 + up * (y0 + y1) / 2 + d * 30
    s.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
    print('RENDERED', name, s.render.resolution_x, s.render.resolution_y, 'pivot', round(100 * (pad - x0) / W, 1) if top else '-', round(100 * (y1 + pad) / H, 1) if top else '-', flush=True)
