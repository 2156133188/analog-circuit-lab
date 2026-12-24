"""
Lane 6 task C read-only inspection: list lead asset collections, asset ids,
object names and material base colors from the two lead source blends.
No GLB export, no render.
"""
import bpy
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SOURCES = [
    REPO / "model-source/实验室/场景与道具/03_仪表与线材/Test_Leads.blend",
    REPO / "model-source/仪器/台面器械/导线和探头_静态模型.blend",
]

for blend in SOURCES:
    print(f"=== {blend.name} ===")
    bpy.ops.wm.open_mainfile(filepath=str(blend))
    for coll in bpy.data.collections:
        if not coll.asset_data:
            continue
        root = next((o for o in coll.all_objects if o.get("asset_id")), None)
        aid = root.get("asset_id") if root else None
        objs = [o.name for o in coll.all_objects]
        print(f"COLLECTION {coll.name} asset_id={aid} objects={len(objs)}")
        for o in objs:
            print("   -", o)
