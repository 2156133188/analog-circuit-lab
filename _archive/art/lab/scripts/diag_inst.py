# -*- coding: utf-8 -*-
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from diagnose_glb import analyze

for path in sys.argv[1:]:
    a = analyze(path)
    pref = ("cc_","osc_","mm_","psu_","afg_","mv_","tray","clip",
            "Trainer","Scope","SignalGen","PSU","Multimeter","Millivolt","ChipTray","ChipClip")
    rows = [r for r in a["per_mesh"] if any(r["name"].startswith(p) or p in r["name"] for p in pref)]
    bases = {}
    for r in rows:
        base = re.sub(r"_\d{2}$", "", r["name"])
        bases.setdefault(base, {"n":0,"bytes":0,"verts":0})
        bases[base]["n"] += 1; bases[base]["bytes"] += r["total"]; bases[base]["verts"] += r["verts"]
    print(f"===== {os.path.basename(path)}")
    print(f"instrument-like meshes={len(rows)} bytes={sum(r['total'] for r in rows)/1024:.1f}KB unique_base_names={len(bases)}")
    # per prefix
    from collections import defaultdict
    pp = defaultdict(lambda: {"n":0,"bytes":0})
    for r in rows:
        k = r["name"].split("_")[0]
        pp[k]["n"] += 1; pp[k]["bytes"] += r["total"]
    for k, v in sorted(pp.items(), key=lambda kv:-kv[1]["bytes"]):
        print(f"  {k:14} meshes={v['n']:4} bytes={v['bytes']/1024:8.1f}KB")
    print("-- repeated base names (same part duplicated per station) top 20 --")
    for b, v in sorted(bases.items(), key=lambda kv:-kv[1]["n"])[:20]:
        print(f"  {b[:34]:34} copies={v['n']:3} verts={v['verts']:6} bytes={v['bytes']/1024:7.1f}KB")
    print()
