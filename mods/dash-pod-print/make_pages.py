"""Paper measuring pages for the dash pod: print, put the phone on them, take photos.
Claude reads the sizes off the photos (no ruler or calipers for the owner).

Run: python3 make_pages.py -> measure-pages.pdf (US Letter, 4 pages)
Page 1 uses the same marker/card layout as ../tool-tray-print/make_sheet.py, so
../tool-tray-print/scan.py flattens its photos to true scale unchanged.
"""
import io, os, sys
import cv2
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import Color, black, white

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tool-tray-print'))
from make_sheet import DICT, MARKERS, M, MARGIN, PAGE_W, PAGE_H, CARD_BOX  # noqa: E402

MM = 72 / 25.4
GREY = Color(0.55, 0.55, 0.55)
LIGHT = Color(0.85, 0.85, 0.85)
PHONE_L, PHONE_W = 163.82, 74.96          # Motorola spec page (see README)
POD_L, POD_W, POD_R = 172.82, 83.96, 5.0  # pod outside size from dash-pod.scad


def Y(y):                     # mm from the top -> reportlab points from the bottom
    return (PAGE_H - y) * MM


def markers(c, base_id):
    d = cv2.aruco.getPredefinedDictionary(DICT)
    for i, (mid, (x, y)) in enumerate(MARKERS.items()):
        ok, png = cv2.imencode('.png', cv2.aruco.generateImageMarker(d, base_id + i, 600))
        c.drawImage(ImageReader(io.BytesIO(png.tobytes())), x * MM, Y(y + M), M * MM, M * MM)


def title(c, big, *lines):
    c.setFillColor(black)
    c.setFont('Helvetica-Bold', 13)
    c.drawCentredString(PAGE_W / 2 * MM, Y(17), big)
    c.setFont('Helvetica', 8.5)
    for i, t in enumerate(lines):
        c.drawCentredString(PAGE_W / 2 * MM, Y(23 + 4.5 * i), t)


def card_box(c):
    x, y, w, h = CARD_BOX
    c.setStrokeColor(GREY); c.setDash(3, 3); c.setLineWidth(0.6)
    c.rect(x * MM, Y(y + h), w * MM, h * MM)
    c.setDash(); c.setFillColor(GREY); c.setFont('Helvetica', 7.5)
    c.drawCentredString((x + w / 2) * MM, Y(y + h / 2 - 2), 'Bank card or license here, face up')
    c.drawCentredString((x + w / 2) * MM, Y(y + h / 2 + 2), '(it sets the true size)')


def ruler(c, x0, y0, length, direction='down', side='right', fine=False, label_every=10):
    """Ticks every 1 mm (0.5 if fine) along a line starting at (x0, y0) mm."""
    c.setStrokeColor(black); c.setFillColor(black)
    c.setLineWidth(0.8)
    dx, dy = (0, 1) if direction == 'down' else (1, 0)
    sx, sy = (1, 0) if direction == 'down' else (0, 1)
    if side == 'left' or side == 'up':
        sx, sy = -sx, -sy
    c.line(x0 * MM, Y(y0), (x0 + dx * length) * MM, Y(y0 + dy * length))
    step = 0.5 if fine else 1.0
    n = int(round(length / step))
    for i in range(n + 1):
        d = i * step
        if abs(d - round(d / 10) * 10) < 1e-6:
            L, w = 6, 0.6
        elif abs(d - round(d / 5) * 5) < 1e-6:
            L, w = 4, 0.4
        elif abs(d - round(d)) < 1e-6:
            L, w = 2.5, 0.25
        else:
            L, w = 1.5, 0.2
        c.setLineWidth(w)
        px, py = x0 + dx * d, y0 + dy * d
        c.line(px * MM, Y(py), (px + sx * L) * MM, Y(py + sy * L))
        if abs(d - round(d / label_every) * label_every) < 1e-6:
            c.setFont('Helvetica', 6.5)
            tx, ty = px + sx * 9, py + sy * 9
            c.drawCentredString(tx * MM, Y(ty + 1), str(int(round(d))))


def page_back(c):
    markers(c, 0)
    title(c, 'DASH POD - PAGE 1: PHONE BACK',
          'Print at 100% / "Actual size". Card in its box.',
          'Phone FACE DOWN in the dashed outline, USB-C end to the right.',
          'Photo from straight above, about 3 ft up, all 4 squares in the shot, no flash.')
    cx, cy = PAGE_W / 2, (MARGIN + M + CARD_BOX[1]) / 2 + 2
    c.setStrokeColor(GREY); c.setDash(3, 3); c.setLineWidth(0.6)
    c.roundRect((cx - PHONE_L / 2) * MM, Y(cy + PHONE_W / 2), PHONE_L * MM, PHONE_W * MM, 9 * MM)
    c.setDash(); c.setFillColor(GREY); c.setFont('Helvetica', 8)
    # face down with USB-C to the right puts the button side along the BOTTOM edge
    c.drawRightString((cx + PHONE_L / 2) * MM, Y(cy - PHONE_W / 2 - 3), 'USB-C end this side  >')
    c.drawString((cx - PHONE_L / 2) * MM, Y(cy + PHONE_W / 2 + 5), 'buttons along this edge (bottom)')
    card_box(c)


def page_side(c):
    markers(c, 4)
    title(c, 'DASH POD - PAGE 2: BUTTONS AND ENDS',
          'Phone FACE DOWN, LEFT of the ruler line, touching it.',
          'Photos from the side, camera low (table height, about 1 ft away),',
          'so the phone\'s edge and the ruler marks right under it are both sharp.')
    x0, y0 = PAGE_W / 2 + 10, MARGIN + M + 14
    ruler(c, x0, y0, 180, 'down', 'right')
    c.setLineWidth(2.5); c.line((x0 - 40) * MM, Y(y0), x0 * MM, Y(y0))   # stop bar at 0
    c.setFont('Helvetica-Bold', 8); c.setFillColor(black)
    c.drawRightString((x0 - 2) * MM, Y(y0 - 2), 'phone end against this bar')
    c.setFont('Helvetica', 8)
    steps = ['Photo 1: BUTTON side on the line, USB-C end against the bar.',
             'Photo 2: USB-C END on the line, button-side corner against the bar.',
             'Photo 3: TOP END on the line, button-side corner against the bar.',
             'Each photo: get the edge and the numbers under it sharp; 2 or 3',
             'overlapping photos are fine for photo 1.']
    for i, t in enumerate(steps):
        c.drawString((MARGIN + 2) * MM, Y(y0 + 60 + 5 * i), t)
    # 100 mm check bar
    by, bx = 200, MARGIN + 2
    c.setLineWidth(1.5); c.line(bx * MM, Y(by), (bx + 100) * MM, Y(by))
    for x in (bx, bx + 100):
        c.line(x * MM, Y(by - 2), x * MM, Y(by + 2))
    c.setFont('Helvetica', 7.5)
    c.drawString(bx * MM, Y(by + 5), 'This bar is 100 mm at 100% printing.')
    c.drawString(bx * MM, Y(by + 9), '(Claude corrects any shrink using page 1.)')


def page_car(c):
    title(c, 'DASH POD - PAGE 3: CUP HOLDER AND VENT (cut out the strips)',
          'Cut along the solid lines. Photos straight on, close, numbers sharp.', '')
    c.setStrokeColor(black); c.setLineWidth(0.5)
    # cup strip
    x, y, w, h = 20, 40, 22, 205
    c.rect(x * MM, Y(y + h), w * MM, h * MM)
    ruler(c, x + 2, y + 5, 190, 'down', 'right', label_every=10)
    c.setFont('Helvetica-Bold', 8); c.setFillColor(black)
    c.drawString((x + w + 3) * MM, Y(y + 4), 'CUP STRIP')
    c.setFont('Helvetica', 8)
    tips = ['1. Lay it across the cup holder through the middle, 0 mark on one edge of',
            '   the rim. Photo from straight above: Claude reads rim to rim.',
            '2. Stand it in the cup holder touching the bottom. Photo from the side',
            '   at rim height: Claude reads the depth.']
    for i, t in enumerate(tips):
        c.drawString((x + w + 3) * MM, Y(y + 10 + 4.5 * i), t)
    # slat card
    x2, y2, w2, h2 = 120, 110, 75, 26
    c.rect(x2 * MM, Y(y2 + h2), w2 * MM, h2 * MM)
    ruler(c, x2 + 5, y2 + 2, 60, 'right', 'down', fine=True, label_every=5)
    c.setFont('Helvetica-Bold', 8)
    c.drawString(x2 * MM, Y(y2 - 3), 'SLAT CARD (0.5 mm marks)')
    c.setFont('Helvetica', 8)
    tips2 = ['At the vent you\'d clip to, hold the', 'card\'s ruler edge against the END of',
             'the slats (where you see their thickness).', 'One close photo, straight on: Claude',
             'reads slat thickness, gap, and depth.', 'Plus one photo of the whole vent.']
    for i, t in enumerate(tips2):
        c.drawString(x2 * MM, Y(y2 + h2 + 6 + 4.5 * i), t)


def page_template(c):
    title(c, 'DASH POD - PAGE 4: SIZE TEMPLATE (cut out)',
          'This is the pod\'s real front size. Hold it where you\'d mount it, sit in the driver\'s seat,',
          'take a photo: is the road, the Eonon screen and the climate knobs all still visible?')
    cx, cy = PAGE_W / 2, PAGE_H / 2
    c.setFillColor(Color(0.2, 0.2, 0.2)); c.setStrokeColor(black); c.setLineWidth(0.8)
    c.roundRect((cx - POD_L / 2) * MM, Y(cy + POD_W / 2), POD_L * MM, POD_W * MM, POD_R * MM, fill=1)
    sw, sh = PHONE_L - 4, PHONE_W - 4
    c.setFillColor(Color(0.55, 0.7, 0.85))
    c.roundRect((cx - sw / 2) * MM, Y(cy + sh / 2), sw * MM, sh * MM, 7 * MM, fill=1, stroke=0)
    c.setFillColor(white); c.setFont('Helvetica-Bold', 14)
    c.drawCentredString(cx * MM, Y(cy + 2), 'OBD SCREEN')
    c.setFillColor(black); c.setFont('Helvetica', 8)
    c.drawCentredString(cx * MM, Y(cy + POD_W / 2 + 6), f'{POD_L:.0f} x {POD_W:.0f} mm. Cut on the outer line.')


def build(path):
    c = canvas.Canvas(path, pagesize=letter)
    for f in (page_back, page_side, page_car, page_template):
        f(c); c.showPage()
    c.save()


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measure-pages.pdf')
    build(out)
    print(out)
