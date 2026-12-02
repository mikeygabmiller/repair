// Dash pod: Moto G Play (2024) as a landscape dash screen, 2005 Accord.
// README.md in this folder explains every part, the print settings and the fit checks.
//
// Build one part:   openscad -D 'part="front_frame"' -o front_frame.stl dash-pod.scad
// Build them all:   python3 build.py
// Fit kit (print first, no measuring): ruler_frame, radius_gauge, slat_gauge, cup_gauge
// Parts: front_frame, back_plate, test_frame, dovetail_test, receiver,
//        mount_vent, mount_cup, mount_adapter, assembly (preview only)
//
// Coordinates (housing): X = phone long axis (landscape width), Y = up in the car,
// Z = depth, Z=0 is the front (screen side) face of the bezel.
// Units: mm.

part = "assembly";

/* ---------------- Phone (Motorola spec page, see README) ---------------- */
phone_L = 163.82;   // height in portrait = width in landscape (Motorola)
phone_W = 74.96;    // width in portrait (Motorola)
phone_T = 8.29;     // thickness (Motorola)
phone_r = 9.0;      // corner radius seen from the front. NOT PUBLISHED: guess, measure

/* ------- Features the owner must measure (all NOT PUBLISHED by Motorola) -------
   Measure on the phone held in PORTRAIT, screen facing you, USB-C port at the bottom.
   "from_bottom" = distance from the bottom edge (USB-C end) to the CENTER of the item. */
pwr_from_bottom = 92;   // power button center (right side)   GUESS
pwr_len         = 12;   // power button length                GUESS
vol_from_bottom = 118;  // volume rocker center (right side)  GUESS
vol_len         = 24;   // volume rocker length               GUESS
usb_slot_w      = 56;   // opening in the USB-C end wall (port, mic, jack, speaker)
usb_slot_off    = 0;    // shift of that opening toward the phone's right side (+)
top_slot_w      = 30;   // opening in the top end wall (0 = none)
ear_notch_w     = 22;   // bezel notch over the earpiece/top speaker (0 = none)
// Rear camera island, measured on the BACK, from the phone's top edge and from the
// side edge that has the buttons. Default is a deliberately large pocket.
cam_from_top  = 0;
cam_from_side = 0;
cam_len       = 62;     // along the phone's long axis
cam_wid       = 46;     // across the phone
cam_depth     = 1.6;    // how far the island sticks out + margin. GUESS, measure

usb_right = true;       // true: USB-C end on the right (buttons on top)

/* ---------------- Fit clearances (tune after the test frame) ---------------- */
clr_xy   = 0.5;   // gap phone-to-wall, each side
clr_z    = 0.3;   // gap phone-to-back plate
dt_clr   = 0.25;  // dovetail gap each side (tune with dovetail_test)
screw_pilot = 2.8; // hole an M3 screw threads into (PETG). 2.6 for PLA test parts
screw_clear = 3.4; // M3 clearance hole

/* ---------------- Housing shape ---------------- */
wall     = 4.0;   // side wall
lip      = 1.6;   // front bezel thickness
lip_overlap = 2.0; // how far the bezel covers the edge of the phone's glass
outer_r  = 5.0;   // outside corner radius
front_ch = 1.2;   // chamfer on the front outside edge
back_t   = 3.6;   // back plate thickness
slot_ch  = 1.6;   // outside chamfer on button/port openings (finger room)
vents    = true;  // vent slots in the back plate (never over the camera)

/* ---------------- Dovetail (housing rail -> mount receiver) ---------------- */
dt_base = 16;     // rail width at the plate
dt_top  = 22;     // rail width at its face (wider = dovetail)
dt_h    = 5;      // rail height
rail_len = 40;    // rail length (vertical in the car)
det_from_top = 7; // detent position from the rail's top end
det_h   = 0.6;    // detent bump height (bigger = firmer click)

/* ---------------- Receiver and mount face ---------------- */
rec_wall  = 4;
floor_t   = 4;
stop_t    = 3;
tongue_t  = 1.5;
nut_af    = 5.5;  // M3 nut across flats (measure yours)
nut_t     = 2.4;  // M3 nut thickness

/* ---------------- Vent clip (OWNER MEASURES) ---------------- */
slat_horizontal = true; // vent slats run left-right?
slat_t     = 2.0;   // slat thickness                       MEASURE
slat_depth = 12;    // how deep the clip reaches into the vent MEASURE
clip_w     = 22;    // clip width along the slat
clip_tilt  = 0;     // degrees the screen leans back relative to the vent face
brace_drop = 0;     // >0 adds a leg down to the trim below the vent (mm below receiver)
brace_reach = 0;    // how far that leg reaches back to touch the trim

/* ---------------- Cup holder base (OWNER MEASURES) ---------------- */
cup_d_top = 76;     // cup holder diameter at the top rim         MEASURE
cup_d_bot = 70;     // diameter at the bottom                     MEASURE
cup_h     = 60;     // how deep the plug goes in                  MEASURE
stalk_h   = 70;     // stalk height above the cup holder rim
cup_tilt  = 15;     // screen leans back this many degrees

/* ---------------- Adapter plate (1/4-20 + AMPS) ---------------- */
amps_x = 38; amps_y = 30;     // AMPS hole spacing (see README for source)
amps_hole = 4.5;              // clearance for M4 / #8-32
amps_nut_af = 7.0; amps_nut_t = 3.2;     // M4 nut (measure yours)
tripod_nut_af = 11.2; tripod_nut_t = 5.6; // 1/4-20 nut (measure yours)

$fn = 48;
eps = 0.01;

/* ================= derived ================= */
pk_L = phone_L + 2*clr_xy;
pk_W = phone_W + 2*clr_xy;
pk_r = phone_r + clr_xy;
o_L  = pk_L + 2*wall;
o_W  = pk_W + 2*wall;
H    = lip + phone_T + clr_z;         // frame depth (front face to back plate)
z_mid = lip + phone_T/2;              // phone mid-thickness

rec_w = dt_top + 2*dt_clr + 2*rec_wall;
rec_L = rail_len + stop_t + 0.5;
rec_H = floor_t + dt_h + 0.2;
wing_x = rec_w/2 + 5;                 // mount-face screw positions
wing_y = rec_L/2 - 6;
face_w = 2*wing_x + 12;               // mount face size
face_L = rec_L;

/* ================= helpers ================= */
module rrect(L, W, r) { rr = max(0.1, min(r, min(L, W)/2 - 0.01));
  offset(r = rr) square([L - 2*rr, W - 2*rr], center = true); }

module feat() { if (usb_right) children(); else rotate([0, 0, 180]) children(); }

// x of a point measured from the phone's bottom (USB) end, in housing coords (USB = +X)
function xb(d) = phone_L/2 - d;

// corner screw centers: halfway between pocket arc and outer arc at 45 degrees
function corner_off() = let(k = 1 - 1/sqrt(2),
    pin = [pk_L/2 - pk_r*k, pk_W/2 - pk_r*k],
    pout = [o_L/2 - outer_r*k, o_W/2 - outer_r*k]) (pin + pout)/2;
module at_corners() { c = corner_off();
  for (sx = [-1, 1], sy = [-1, 1]) translate([sx*c[0], sy*c[1], 0]) children(); }

// opening through a side wall, open toward the back, chamfered outside
// axis: "y" = wall faces +Y, "x" = wall faces +X. len along the wall, h from z0 up to back.
module wall_opening(axis, pos, len, z0, wthick) {
  zt = H + 1;
  if (axis == "y") {
    translate([pos, pk_W/2 - 1, 0]) hull() {
      translate([-len/2, 0, z0]) cube([len, eps, zt - z0]);
      translate([-len/2 - slot_ch, wthick + 1 - eps, z0 - slot_ch]) cube([len + 2*slot_ch, eps, zt - z0 + slot_ch]);
    }
  } else {
    translate([pk_L/2 - 1, pos, 0]) hull() {
      translate([0, -len/2, z0]) cube([eps, len, zt - z0]);
      translate([wthick + 1 - eps, -len/2 - slot_ch, z0 - slot_ch]) cube([eps, len + 2*slot_ch, zt - z0 + slot_ch]);
    }
  }
}

/* ================= front frame ================= */
module frame(w = wall, screws = true) {
  oL = pk_L + 2*w; oW = pk_W + 2*w; orr = min(outer_r, pk_r + w);
  win_L = phone_L - 2*lip_overlap; win_W = phone_W - 2*lip_overlap;
  win_r = max(1, phone_r - lip_overlap);
  z0 = z_mid - (phone_T - 1.6)/2;     // openings start 0.8 mm in from the phone's front
  difference() {
    hull() {
      translate([0, 0, 0]) linear_extrude(eps) rrect(oL - 2*front_ch, oW - 2*front_ch, orr - front_ch);
      translate([0, 0, front_ch]) linear_extrude(H - front_ch) rrect(oL, oW, orr);
    }
    translate([0, 0, lip]) linear_extrude(H) rrect(pk_L, pk_W, pk_r);          // phone pocket
    translate([0, 0, -1]) linear_extrude(lip + 2) rrect(win_L, win_W, win_r);  // screen window
    translate([0, 0, -eps]) hull() {                                            // window bevel
      linear_extrude(eps) rrect(win_L + 1.6, win_W + 1.6, win_r + 0.8);
      translate([0, 0, 0.8]) linear_extrude(eps) rrect(win_L, win_W, win_r);
    }
    feat() {
      // buttons on the phone's right side = +Y wall
      wall_opening("y", xb(pwr_from_bottom), pwr_len + 6, z0, w);
      wall_opening("y", xb(vol_from_bottom), vol_len + 4, z0, w);
      // USB-C end (+X) and top end (-X)
      wall_opening("x", usb_slot_off, usb_slot_w, z0, w);
      if (top_slot_w > 0) rotate([0, 0, 180]) wall_opening("x", 0, top_slot_w, z0, w);
      // earpiece notch: remove the bezel overlap at the top end
      if (ear_notch_w > 0)
        translate([-pk_L/2 - 0.5, -ear_notch_w/2, -1]) cube([lip_overlap + clr_xy + 0.5, ear_notch_w, lip + 2]);
    }
    if (screws) at_corners() translate([0, 0, H - 8]) cylinder(d = screw_pilot, h = 9);
  }
}

/* ================= back plate ================= */
// Modeled inside face at z=0 (prints that way, rail up). In the assembly it sits at z=H.
function cam_rect() = // [x0, x1, y0, y1] in housing coords for usb_right = true
  [-pk_L/2 + cam_from_top - 1, -pk_L/2 + cam_from_top + cam_len + 1,
    pk_W/2 - cam_from_side - cam_wid - 1, pk_W/2 - cam_from_side + 1];

module rail_profile() {
  polygon([[-dt_base/2, 0], [dt_base/2, 0], [dt_top/2, dt_h], [-dt_top/2, dt_h]]); }

module rail(len = rail_len, groove = true) {
  difference() {
    rotate([90, 0, 0]) translate([0, 0, -len/2]) linear_extrude(len) rail_profile();
    if (groove) translate([0, len/2 - det_from_top, dt_h]) detent_shape(det_h + 0.25, 3.6);
  }
}
// triangular ridge across X, apex up (used as bump and, larger, as groove)
module detent_shape(h, base) {
  rotate([90, 0, 90]) translate([0, 0, -20]) linear_extrude(40)
    polygon([[-base/2, -h], [base/2, -h], [0.3, h], [-0.3, h]]);
}

module strain_tab() {
  // tab past the USB end, lower corner, with two zip-tie slots
  translate([o_L/2 - 6, -o_W/2, 0]) difference() {
    linear_extrude(back_t) hull() {
      translate([0, 0]) square([1, 22]);
      translate([15, 4]) circle(r = 4);
      translate([15, 18]) circle(r = 4);
    }
    for (yy = [6, 15]) translate([8.5, yy - 1.25, -1]) cube([5, 2.5, back_t + 2]);
  }
}

module back_plate() {
  c = cam_rect();
  difference() {
    union() {
      linear_extrude(back_t) rrect(o_L, o_W, outer_r);
      feat() strain_tab();
      translate([0, 0, back_t]) rail();
    }
    // camera pocket (inside face, bridged when printed)
    feat() translate([c[0], c[2], -eps]) cube([c[1] - c[0], c[3] - c[2], cam_depth]);
    // corner screws: clearance + counterbore from the outside
    at_corners() { translate([0, 0, -1]) cylinder(d = screw_clear, h = back_t + 2);
                   translate([0, 0, 1.4]) cylinder(d = 6.2, h = back_t); }
    if (vents) feat() for (sx = [-1, 1], k = [0:7]) {
      x = sx*(dt_top/2 + 8 + 7*k);
      ok = abs(x) < pk_L/2 - 8 && !(x + 1.5 > c[0] - 3 && x - 1.5 < c[1] + 3 && 13 > c[2] - 3);
      if (ok) translate([x - 1.5, -13, -1]) cube([3, 26, back_t + 2]);
    }
  }
}

// channel width at height z above the floor; the rail face floats 0.2 above the floor
function chw(z) = dt_top - (dt_top - dt_base)*(z - 0.2)/dt_h + 2*dt_clr;

/* ================= receiver (mount side of the dovetail) ================= */
// Local: channel along Y, open at +Y (top), stop at -Y. Floor z=0..floor_t, rail
// side faces +Z. Mount face = z=0 side, 4 screws through the wings into nuts in the mount.
module receiver(Lr = rec_L, wings = true) {
  ys = -Lr/2 + stop_t;                 // seated rail bottom end
  yd = ys + (Lr - stop_t - 0.5) - det_from_top;   // detent position
  difference() {
    union() {
      translate([-rec_w/2, -Lr/2, 0]) cube([rec_w, Lr, rec_H]);
      if (wings) translate([-face_w/2, -Lr/2, 0]) cube([face_w, Lr, floor_t]);
    }
    // dovetail channel
    zt = rec_H - floor_t + 1;   // channel height incl. 1 mm past the face
    translate([0, ys, floor_t]) rotate([-90, 0, 0])
      linear_extrude(Lr) polygon([[-chw(0)/2, 0], [chw(0)/2, 0], [chw(zt)/2, -zt], [-chw(zt)/2, -zt]]);
    // detent tongue: slit + relief
    tw = 10; t0 = yd - 11; t1 = yd + 3;
    translate([-tw/2 - 0.8, t0, floor_t - tongue_t - 0.9]) difference() {
      cube([tw + 1.6, t1 - t0 + 0.8, tongue_t + 0.9 + 1]);
      translate([0.8, -1, 0.9]) cube([tw, t1 - t0 + 1, tongue_t + 2]);
    }
    // screw holes in the wings (heads on top)
    if (wings) for (sx = [-1, 1], sy = [-1, 1])
      translate([sx*wing_x, sy*wing_y, -1]) cylinder(d = screw_clear, h = floor_t + 2);
  }
  // detent bump on the tongue
  translate([0, yd, floor_t]) intersection() {
    detent_shape(det_h, 3);
    translate([-5, -3, 0]) cube([10, 6, det_h + 1]);
  }
}

// nut pockets + holes that line up with the receiver wings, cut from a mount's face (z=0 down)
module mount_face_cuts(depth = 10) {
  for (sx = [-1, 1], sy = [-1, 1]) translate([sx*wing_x, sy*wing_y, 0]) {
    translate([0, 0, -depth]) cylinder(d = screw_clear, h = depth + 1);
    translate([0, 0, -nut_t - 0.3]) cylinder(d = nut_af/cos(30) + 0.3, h = nut_t + 1, $fn = 6);
  }
}

/* ================= mounts ================= */
// Each mount has its face at z=0 facing +Z (the receiver bolts on top of it).

module mount_vent() {
  base_t = 6; fin = 2.4; reach = slat_depth + 3.2; barb_h = 0.9;
  difference() {
    translate([-face_w/2, -face_L/2, -base_t]) cube([face_w, face_L, base_t]);
    mount_face_cuts(base_t + 1);
  }
  // U clamp around one slat, reaching back (-Z) into the vent. Fingers grip the slat
  // with 0.3 mm squeeze each side; a barb at each tip hooks behind the slat's back edge.
  rotate([clip_tilt, 0, 0]) translate([0, 0, -base_t]) rotate([0, 0, slat_horizontal ? 0 : 90])
    for (s = [-1, 1]) {
      yi = s*(slat_t/2 - 0.3);                       // finger inner face
      translate([-clip_w/2, s > 0 ? yi : yi - fin, -reach]) cube([clip_w, fin, reach + eps]);
      // barb: ramp from the tip, sharp step 3.2 mm in (= just past the slat)
      translate([-clip_w/2, 0, 0]) rotate([90, 0, 90]) linear_extrude(clip_w)
        polygon([[yi, -reach], [yi - s*barb_h, -reach + 3.2], [yi, -reach + 3.2]]);
    }
  // optional brace leg down to the trim below the vent
  if (brace_drop > 0) {
    translate([-6, -face_L/2 - brace_drop, -base_t]) cube([12, brace_drop + 1, base_t]);
    translate([-6, -face_L/2 - brace_drop, -base_t - brace_reach]) cube([12, 5, brace_reach + eps]);
  }
}

module mount_cup() {
  ribs = 8; wall_c = 2.4; pt = 6;                    // pt = face plate thickness
  top = cup_h + stalk_h + face_L/2 + 16;             // height of the face plate center
  // plug (sits in the cup holder), hollow, with ribs that flex to take up slop
  difference() {
    cylinder(d1 = cup_d_bot - 2, d2 = cup_d_top - 2, h = cup_h, $fn = 96);
    translate([0, 0, 3]) cylinder(d1 = cup_d_bot - 2 - 2*wall_c, d2 = cup_d_top - 2 - 2*wall_c, h = cup_h, $fn = 96);
  }
  for (i = [0:ribs - 1]) rotate([0, 0, i*360/ribs]) hull() {
    translate([cup_d_bot/2 - 1.6, -0.6, 0]) cube([1.6, 1.2, eps]);
    translate([cup_d_top/2 - 1.6, -0.6, cup_h - eps]) cube([1.6, 1.2, eps]);
  }
  translate([0, 0, cup_h - 3]) cylinder(d = cup_d_top - 2, h = 3, $fn = 96);
  translate([0, 0, cup_h]) linear_extrude(stalk_h) rrect(28, 18, 4);
  // face plate: local z = out toward the driver (-Y), local y = up, tilted back
  difference() {
    hull() {
      translate([0, 0, cup_h + stalk_h - eps]) linear_extrude(eps) rrect(28, 18, 4);
      cup_face() translate([-face_w/2, -face_L/2, -pt]) cube([face_w, face_L, pt]);
    }
    cup_face() mount_face_cuts(pt + 4);
  }
}
module cup_face() {
  top = cup_h + stalk_h + face_L/2 + 16;
  translate([0, -9, top]) rotate([-cup_tilt, 0, 0]) rotate([90, 0, 0]) children();
}

module mount_adapter() {
  t = 10; aw = face_w; aL = amps_y_span() + 14;
  difference() {
    translate([-aw/2, -aL/2, -t]) cube([aw, aL, t]);
    mount_face_cuts(5);
    // 1/4-20: nut slides in from the bottom edge, screw comes in from the back
    translate([0, 0, -t - 1]) cylinder(d = 6.8, h = t/2 + 1);
    translate([0, 0, -t/2 - tripod_nut_t/2]) hull() {
      rotate([0, 0, 30]) cylinder(d = tripod_nut_af/cos(30) + 0.3, h = tripod_nut_t + 0.3, $fn = 6);
      translate([0, -aL, 0]) rotate([0, 0, 30]) cylinder(d = tripod_nut_af/cos(30) + 0.3, h = tripod_nut_t + 0.3, $fn = 6);
    }
    // AMPS: 4 holes (amps_y across, amps_x up), nuts slide in from the top/bottom edges
    for (sx = [-1, 1], sy = [-1, 1]) translate([sx*amps_y/2, sy*amps_x/2, 0]) {
      translate([0, 0, -t - 1]) cylinder(d = amps_hole, h = t + 2);
      translate([0, 0, -t + 1.5]) hull() {
        cylinder(d = amps_nut_af/cos(30) + 0.3, h = amps_nut_t + 0.3, $fn = 6);
        translate([0, sy*aL, 0]) cylinder(d = amps_nut_af/cos(30) + 0.3, h = amps_nut_t + 0.3, $fn = 6);
      }
    }
  }
}
function amps_y_span() = amps_x;

/* ================= test pieces ================= */
module test_frame() { frame(w = 1.6, screws = false); }

module dovetail_test() {
  // rail coupon (20 mm, with detent groove) on a small plate, and a matching receiver
  Lt = 24;
  translate([-25, 0, 0]) { translate([-15, -Lt/2, 0]) cube([30, Lt, 2]);
    translate([0, 0, 2]) rail(len = Lt - 3.5, groove = true); }
  translate([25, 0, 0]) receiver(Lr = Lt, wings = false);
}


/* ================= fit kit (round 1: no measuring) =================
   ruler_frame : phone drops in face down; rulers on 3 sides show button, port and
                 camera positions (read them, or send one photo from straight above)
   radius_gauge: 8 corner notches, r 5-12 mm; the one the phone corner sits in = corner radius
   slat_gauge  : comb with slots 1.0-4.0 mm; the one that slides onto a vent slat = its thickness
   cup_gauge   : stepped ring tower 56-92 mm; the number just above the rim = cup holder size */
kit_font = "DejaVu Sans:style=Bold";
tick_h = 0.6;   // raised height of ticks and numbers

module kit_text(t, size = 3.5, halign = "center", valign = "center")
  linear_extrude(tick_h) text(t, size = size, font = kit_font, halign = halign, valign = valign);

// ticks along +X from x0, every 1 mm for n mm; labels every 10 = lab(i)
module tick_row(n, lab_off = 9) {
  for (i = [0:n]) {
    l = i % 10 == 0 ? 5.5 : (i % 5 == 0 ? 3.8 : 2.2);
    translate([i - 0.25, 0, 0]) cube([0.5, l, tick_h]);
  }
}

module ruler_frame() {
  c = 0.6; wf = 1.6; rf = 3; strip = 16;
  pL = phone_L + 2*c; pW = phone_W + 2*c; oL = pL + 2*wf; oW = pW + 2*wf;
  win_L = phone_L - 2*lip_overlap; win_W = phone_W - 2*lip_overlap;
  difference() {
    union() {
      linear_extrude(H) rrect(oL, oW, rf + wf);
      // strips at lip height: +Y side (buttons) and both ends
      translate([-oL/2, pW/2, 0]) cube([oL, wf + strip, lip]);
      for (sx = [-1, 1]) translate([sx > 0 ? pL/2 : -pL/2 - wf - strip, -oW/2, 0]) cube([wf + strip, oW, lip]);
    }
    translate([0, 0, lip]) linear_extrude(H) rrect(pL, pW, rf);
    translate([0, 0, -1]) linear_extrude(lip + 2) rrect(win_L, win_W, max(1, phone_r - lip_overlap));
    // lower the walls (keep 12 mm corner posts) so buttons and ports show
    translate([-pL/2 + 12, pW/2 - 1, lip + 1]) cube([pL - 24, wf + 2, H]);
    for (sx = [-1, 1]) translate([sx > 0 ? pL/2 - 1 : -pL/2 - wf - 1, -pW/2 + 12, lip + 1]) cube([wf + 2, pW - 24, H]);
  }
  // +Y ruler: distance from the phone's BOTTOM (USB) edge, 0..160
  translate([phone_L/2, pW/2 + wf + 0.5, lip]) mirror([1, 0, 0]) {
    tick_row(160);
    for (i = [0:10:160]) translate([i, 10, 0]) mirror([1, 0, 0]) kit_text(str(i), 3.2);
  }
  translate([-pL/2 + 4, pW/2 + wf + strip - 2.5, lip]) kit_text("<- TOP", 2.6, "left");
  translate([pL/2 - 4, pW/2 + wf + strip - 2.5, lip]) kit_text("USB ->", 2.6, "right");
  // end rulers: distance from the BUTTON side edge (+Y), 0..74
  for (sx = [-1, 1]) translate([sx*(pL/2 + wf + 0.5), phone_W/2, lip])
    rotate([0, 0, sx > 0 ? -90 : -90]) {
      if (sx > 0) { tick_row(74);
        for (i = [0:10:70]) translate([i, 10, 0]) kit_text(str(i), 3.2); }
      else mirror([0, 1, 0]) { tick_row(74);
        for (i = [0:10:70]) translate([i, 10, 0]) mirror([0, 1, 0]) kit_text(str(i), 3.2); }
    }
}

module radius_gauge() {
  arm = 6; sz = 28;
  for (i = [0:7]) { r = 5 + i;
    translate([(i % 4)*(sz + 4), floor(i / 4)*(sz + 4), 0]) {
      difference() {
        cube([sz, sz, 2]);
        translate([arm, arm, -1]) linear_extrude(4) offset(r = r) offset(delta = -r) square(40);
      }
      translate([arm/2, sz/2 + 2, 2]) rotate([0, 0, 90]) kit_text(str("R", r), 3.4);
    }
  }
}

module slat_gauge() {
  widths = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0]; tooth = 5; len = 25; base = 12; t = 2.4;
  pos = [for (i = [0:len(widths)]) i*tooth + (i == 0 ? 0 : sum_to(widths, i - 1))];
  total = pos[len(widths)] + tooth;
  difference() {
    cube([total, base + len, t]);
    for (i = [0:len(widths) - 1]) translate([pos[i] + tooth, base, -1]) cube([widths[i], len + 1, t + 2]);
  }
  for (i = [0:len(widths) - 1]) translate([pos[i] + tooth + widths[i]/2, base/2, t])
    rotate([0, 0, 90]) kit_text(str(widths[i]), 3);
  // depth ticks on the first tooth, every 5 mm from the slot bottom
  for (d = [0:5:len]) translate([0, base + d - 0.25, t]) cube([tooth*0.7, 0.5, tick_h]);
}
function sum_to(v, i) = i < 0 ? 0 : v[i] + sum_to(v, i - 1);

module cup_gauge() {
  d0 = 56; step = 3; n = 13; h = 5; w = 1.6;
  for (i = [0:n - 1]) { d = d0 + i*step;
    translate([0, 0, i*h]) difference() {
      cylinder(d = d, h = h, $fn = 120);
      translate([0, 0, -1]) cylinder(d = d - 2*w, h = h + 2, $fn = 120);
      // number engraved on the outside, facing -Y
      translate([0, -d/2 + 0.5, h/2]) rotate([90, 0, 0]) linear_extrude(2)
        text(str(d), size = 3.2, font = kit_font, halign = "center", valign = "center");
    }
    // ledge joining this ring to the next (bigger) one
    if (i < n - 1) translate([0, 0, (i + 1)*h - 1.2]) difference() {
      cylinder(d = d + step, h = 1.2, $fn = 120);
      translate([0, 0, -1]) cylinder(d = d - 2*w, h = 4, $fn = 120);
    }
  }
}

/* ================= assembly preview ================= */
module assembly() {
  color("dimgray") frame();
  color("gray") translate([0, 0, H]) back_plate();
  color("black", 0.6) translate([0, 0, lip]) linear_extrude(phone_T) rrect(phone_L, phone_W, phone_r);
  color("orange") translate([0, (rec_L - rail_len)/2 - stop_t, H + back_t + rec_H])
    rotate([0, 180, 0]) receiver();
}

/* ================= select ================= */
if (part == "front_frame")   frame();
if (part == "back_plate")    back_plate();
if (part == "test_frame")    test_frame();
if (part == "dovetail_test") dovetail_test();
if (part == "receiver")      receiver();
if (part == "mount_vent")    rotate([180, 0, 0]) mount_vent();     // face down: clip fingers print as upright walls
if (part == "mount_cup")     mount_cup();
if (part == "mount_adapter") rotate([180, 0, 0]) mount_adapter();  // face down
if (part == "assembly")      assembly();
if (part == "ruler_frame")   ruler_frame();
if (part == "radius_gauge")  radius_gauge();
if (part == "slat_gauge")    slat_gauge();
if (part == "cup_gauge")     cup_gauge();
