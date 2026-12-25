import bpy, collections, os

ROOT = os.path.dirname(os.path.abspath(__file__))
objs = list(bpy.data.objects)
by_type = collections.Counter(o.type for o in objs)
print("TOTAL OBJECTS:", len(objs))
print("BY TYPE:", dict(by_type))

# per collection
col_counts = collections.Counter()
for o in objs:
    for c in o.users_collection:
        col_counts[c.name] += 1
print("\nPER COLLECTION:")
for k, v in sorted(col_counts.items()):
    print(f"  {k}: {v}")

# mesh datablock reuse
mesh_use = collections.Counter()
mesh_obj_names = collections.defaultdict(list)
for o in objs:
    if o.type == 'MESH':
        mesh_use[o.data.name] += 1
        mesh_obj_names[o.data.name].append(o.name)
print("\nMESH DATABLOCK REUSE (shared datablocks with >1 object):")
shared = [(n, c) for n, c in mesh_use.items() if c > 1]
shared.sort(key=lambda x: -x[1])
for n, c in shared[:40]:
    print(f"  {c:4d} x {n}")
print("  distinct mesh datablocks:", len(mesh_use), " mesh objects:", sum(mesh_use.values()))

# prefix grouping
pref = collections.Counter()
for o in objs:
    parts = o.name.split('_')
    pref['_'.join(parts[:2])] += 1
print("\nNAME PREFIX GROUPS (top 50):")
for k, v in pref.most_common(50):
    print(f"  {v:4d} {k}")

# evaluated triangles
dep = bpy.context.evaluated_depsgraph_get()
tris = 0
for o in objs:
    if o.type == 'MESH':
        me = o.evaluated_get(dep).to_mesh()
        tris += len(me.polygons)
        o.evaluated_get(dep).to_mesh_clear()
print("\nEVALUATED TRIANGLES (polygons):", tris)

# dump names by collection for merge planning
lines = []
for c in bpy.data.collections:
    lines.append(f"## {c.name} ({len(c.objects)} objects)")
    for o in c.objects:
        lines.append(f"  [{o.type}] {o.name}")
with open(os.path.join(ROOT, "inspect_objects.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(lines))
print("\nWROTE inspect_objects.txt")
