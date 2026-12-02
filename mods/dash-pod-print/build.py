#!/usr/bin/env python3
"""Render every part of dash-pod.scad to stl/<part>.stl (needs OpenSCAD on PATH).
Pass name=value pairs to override parameters, e.g.:
  python3 build.py pwr_from_bottom=88 slat_t=1.8
Overrides go to every part, so put the owner's measurements here or edit the .scad."""
import pathlib, subprocess, sys

PARTS = ["ruler_frame", "radius_gauge", "slat_gauge", "cup_gauge", "test_frame", "dovetail_test", "front_frame", "back_plate", "receiver",
         "mount_vent", "mount_cup", "mount_adapter"]
here = pathlib.Path(__file__).resolve().parent
out = here / "stl"
out.mkdir(exist_ok=True)
overrides = []
for arg in sys.argv[1:]:
    k, v = arg.split("=", 1)
    overrides += ["-D", f"{k}={v}"]
for p in PARTS:
    cmd = ["openscad", "-q", "-o", str(out / f"{p}.stl"), "-D", f'part="{p}"', *overrides,
           str(here / "dash-pod.scad")]
    r = subprocess.run(cmd, capture_output=True, text=True)
    status = "ok" if r.returncode == 0 else "FAILED"
    print(f"{p:15s} {status} {r.stderr.strip()[:300]}")
