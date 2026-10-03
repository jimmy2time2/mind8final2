#!/usr/bin/env python3
"""Render campaign videos from YAML configs.

  python render.py                      # all required exports -> out/
  python render.py configs/x.yaml ...   # specific configs
  python render.py --series             # every config in configs/series too
  python render.py --preview 0.35       # fast low-res check (scale factor)
"""
import argparse
import glob
import json
import os
import yaml

from operator_motion.composition import render
from operator_motion.templates.master import build as build_master
from operator_motion.director import build_beats


def builder_for(cfg):
    return build_master if cfg.get("type") == "master_trailer" else build_beats


REQUIRED = [("configs/master_trailer.yaml", False), ("configs/master_trailer.yaml", True)] + [
    (f"configs/{n}.yaml", False) for n in
    ["teaser_players", "teaser_operator_selection", "teaser_help_sabotage", "teaser_red_room",
     "teaser_consequence_sealed", "teaser_register"]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("configs", nargs="*")
    ap.add_argument("--series", action="store_true")
    ap.add_argument("--reduced", action="store_true", help="also render reduced-flash versions")
    ap.add_argument("--out", default="out")
    ap.add_argument("--workers", type=int)
    a = ap.parse_args()
    jobs = [(p, False) for p in a.configs] or list(REQUIRED)
    if a.series:
        jobs += [(p, False) for p in sorted(glob.glob("configs/series/*.yaml"))]
    if a.reduced:
        jobs += [(p, True) for p, r in list(jobs) if not r]
    reports = []
    for path, reduced in jobs:
        cfg = yaml.safe_load(open(path))
        name = cfg["name"] + ("_reduced_flash" if reduced else "")
        print(f"== {name}  ({path})", flush=True)
        reports.append(render(builder_for(cfg), cfg, os.path.join(a.out, name + ".mp4"),
                              reduced=reduced, workers=a.workers))
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(a.out, "flash_safety_report.json"), "w") as f:
        json.dump(reports, f, indent=2)


if __name__ == "__main__":
    main()
