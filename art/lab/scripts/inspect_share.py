# -*- coding: utf-8 -*-
"""Inspect mesh datablock sharing inside a Blender session.
Run: blender -t 4 -b lab.blend -P inspect_share.py
"""
import bpy
from collections import defaultdict

objs = [o for o in bpy.data.objects if o.type == 'MESH']
meshes = list(bpy.data.meshes)

by_data = defaultdict(list)
for o in objs:
    by_data[o.data].append(o)

users = [len(v) for v in by_data.values()]
shared = [v for v in by_data.values() if len(v) > 1]
dup_only = [v for v in by_data.values() if len(v) == 1]

print(f"INSPECT: mesh_objects={len(objs)} mesh_datablocks={len(meshes)} "
      f"datablocks_with_multi_users={len(shared)} single_user_datablocks={len(dup_only)}")
print(f"INSPECT: objects-per-datablock max={max(users)} avg={sum(users)/len(users):.2f}")

# prototype-derived instrument prefixes
prefixes = ("cc_", "osc_", "mm_", "psu_", "afg_", "mv_", "tray", "clip", "st_", "Stool", "Bench")
for pref in prefixes:
    group = [o for o in objs if o.name.startswith(pref) or pref in o.name]
    if not group:
        continue
    datas = {o.data for o in group}
    print(f"  prefix={pref:10} objs={len(group):4} unique_mesh_datablocks={len(datas):4}")

# show a few multi-user datablocks and their object names
print("-- multi-user mesh datablocks (top 15) --")
for d, group in sorted(by_data.items(), key=lambda kv: -len(kv[1]))[:15]:
    names = [o.name for o in group[:3]]
    print(f"  users={len(group):3} mesh={d.name[:36]:36} e.g. {names}")

# orphans: mesh datablocks with zero objects
orphans = [m for m in meshes if m.users == 0]
print(f"INSPECT: orphan mesh datablocks (users=0)={len(orphans)}")
