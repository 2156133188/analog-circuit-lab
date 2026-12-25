# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from diagnose_glb import analyze
from diag_aggregate import bucket

for path in sys.argv[1:]:
    a = analyze(path)
    rows = [r for r in a["per_mesh"] if bucket(r["name"]) == "other"]
    print(f"===== {os.path.basename(path)} other meshes={len(rows)}")
    for r in rows[:40]:
        print(f"{r['name'][:46]:46} v={r['verts']:6} {r['total']/1024:8.1f}KB")
    # name-token frequency among other (stem before _)
    from collections import Counter
    tok = Counter()
    for r in rows:
        tok[r["name"].split("_")[0]] += r["total"]
    print("-- other top stems by bytes --")
    for k, v in tok.most_common(25):
        print(f"{k[:30]:30} {v/1024:8.1f}KB")
    print()
