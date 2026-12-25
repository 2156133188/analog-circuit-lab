# -*- coding: utf-8 -*-
"""Check node->mesh sharing in glTF: how many nodes reference each mesh index."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from diagnose_glb import analyze

for path in sys.argv[1:]:
    a = analyze(path)
    # re-read gltf json
    gltf, _ = read = __import__("diagnose_glb").read_glb(path)
    nodes = gltf.get("nodes", [])
    refs = {}
    for n in nodes:
        mi = n.get("mesh")
        if mi is not None:
            refs.setdefault(mi, []).append(n.get("name", "?"))
    shared = [k for k, v in refs.items() if len(v) > 1]
    print(f"===== {os.path.basename(path)}")
    print(f"nodes_with_mesh={sum(1 for n in nodes if 'mesh' in n)} unique_mesh_refs={len(refs)} meshes_share_by_nodes={len(shared)}")
    multi = sorted(refs.values(), key=lambda v: -len(v))[:10]
    for v in multi:
        print(f"  {len(v):3} nodes -> e.g. {v[0][:40]}")
    # mesh names that appear under many nodes
    by_name = {}
    for mi, names in refs.items():
        mname = gltf["meshes"][mi].get("name", f"m{mi}")
        by_name.setdefault(mname, 0)
        by_name[mname] += len(names)
    print(f"distinct mesh names={len(by_name)}")
    print()
