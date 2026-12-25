# -*- coding: utf-8 -*-
"""Aggregate GLB mesh bytes by name-prefix bucket; read PNG IHDR dimensions."""
import sys, struct, os, json
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from diagnose_glb import analyze

def bucket(name):
    n = name
    if n.startswith("Merged_Env"): return "merged_env"
    if n.startswith("Merged_st"): return "merged_stool"
    if n.startswith("Chalk"): return "chalk_text"
    for k in ("Trainer","Scope","SignalGen","PSU","Multimeter","Millivolt","ChipTray","ChipClip"):
        if k in n: return "instrument_prototype"
    if n.startswith("psu_") or n.startswith("afg_") or n.startswith("dmm_") or n.startswith("mv_"):
        return "instrument_prototype"
    if n.startswith("BenchDoor") or n.startswith("BenchDrawer"): return "bench_furniture"
    if n.startswith("Poster"): return "poster"
    if n.startswith("Laptop"): return "laptop"
    return "other"

for path in sys.argv[1:]:
    a = analyze(path)
    agg = defaultdict(lambda: {"bytes":0,"verts":0,"meshes":0})
    for r in a["per_mesh"]:
        b = bucket(r["name"])
        agg[b]["bytes"] += r["total"]; agg[b]["verts"] += r["verts"]; agg[b]["meshes"] += 1
    print(f"===== {os.path.basename(path)}  file={a['size']} nodes={a['nodes']} meshes={a['meshes']}")
    print(f"{'bucket':22} {'meshes':7} {'verts':10} {'bytes':12} {'KB':10}")
    for k, v in sorted(agg.items(), key=lambda kv: -kv[1]["bytes"]):
        print(f"{k:22} {v['meshes']:7} {v['verts']:10} {v['bytes']:12} {v['bytes']/1024:10.1f}")
    # image dimensions from source PNGs if available
    print("--- image dims (assets textures) ---")
    assets = os.path.join(os.path.dirname(path), "textures")
    if os.path.isdir(assets):
        for f in sorted(os.listdir(assets)):
            if f.lower().endswith(".png"):
                fp = os.path.join(assets, f)
                with open(fp, "rb") as fh:
                    h = fh.read(26)
                if h[:8] == b"\x89PNG\r\n\x1a\n":
                    w, hgt = struct.unpack(">II", h[16:24])
                    print(f"  {f:28} {w}x{hgt}  {os.path.getsize(fp)}B")
    print()
