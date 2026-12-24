"""
Lane 6 Wave 2: export lead / probe / clip assets from Test_Leads.blend.

Each asset lives in an asset collection with an `asset_id` extra on its root
empty (same convention as the source export_glb.py). FONT / CURVE objects are
converted to MESH before export; anchors (empties) are kept in extras so the
runtime can locate plug tips / grips / ground clips.

Output:
  - apps/lab-next/public/assets/props/leads/<collection>.glb
  - art/props/tools/leads-manifest.json  (id/type/color/anchors/object count)

Run:
  blender --background --python art/props/tools/export_leads.py
"""
import bpy
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials
SRC_BLEND = REPO / "model-source/实验室/场景与道具/03_仪表与线材/Test_Leads.blend"
OUT_DIR = REPO / "apps/lab-next/public/assets/props/leads"
MANIFEST = REPO / "art/props/tools/leads-manifest.json"

# Semantic mapping: source collection name -> props index entry.
SEMANTIC = {
    "LEAD_SCOPE_CH1": {"id": "probe-ch1", "type": "bnc_probe", "color": "black", "channel": "CH1"},
    "LEAD_SCOPE_CH2": {"id": "probe-ch2", "type": "bnc_probe", "color": "black", "channel": "CH2"},
    "LEAD_DMM_RED": {"id": "probe-dmm-red", "type": "multimeter_probe", "color": "red"},
    "LEAD_DMM_BLACK": {"id": "probe-dmm-black", "type": "multimeter_probe", "color": "black"},
    "LEAD_CLIP_RED": {"id": "clip-red", "type": "alligator_clip", "color": "red"},
    "LEAD_CLIP_BLACK": {"id": "clip-black", "type": "alligator_clip", "color": "black"},
    "LEAD_BANANA_RED": {"id": "banana-red", "type": "banana_lead", "color": "red"},
    "LEAD_BANANA_BLACK": {"id": "banana-black", "type": "banana_lead", "color": "black"},
    "LEAD_BNC_BREAKOUT": {"id": "bnc-breakout", "type": "bnc_breakout", "color": "black"},
    "LEAD_BNC_PATCH": {"id": "bnc-patch", "type": "bnc_patch", "color": "black"},
    "ADAPTER_BNC_T": {"id": "adapter-bnc-t", "type": "bnc_adapter", "color": "black"},
    "RACK_PROBE": {"id": "probe-rack", "type": "probe_rack", "color": "black"},
}

EXPORT_KW = dict(
    export_format="GLB",
    use_active_scene=True,
    export_yup=True,
    export_apply=True,
    export_extras=True,
    export_lights=False,
    export_cameras=False,
    export_animations=False,
)


def main():
    bpy.ops.wm.open_mainfile(filepath=str(SRC_BLEND))
    materials.normalize_all()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest = []
    for collection in [c for c in bpy.data.collections if c.asset_data]:
        if collection.name not in SEMANTIC:
            continue
        scene = bpy.data.scenes.new(collection.name + " export")
        scene.collection.children.link(collection)
        bpy.context.window.scene = scene
        view = bpy.context.view_layer
        view.update()

        source = list(collection.all_objects)
        root = next(o for o in source if o.get("asset_id"))
        anchors = [o.name for o in source if o.type == "EMPTY"]
        curves = [o for o in source if o.type in {"FONT", "CURVE", "SURFACE"}]
        for ob in view.objects:
            ob.select_set(False)
        for ob in curves:
            ob.select_set(True)
        if curves:
            view.objects.active = curves[0]
            bpy.ops.object.convert(target="MESH")
        view.update()

        # cable length hint: longest dimension of the cable jacket object
        cable = next((o for o in collection.all_objects if "cable" in o.name), None)
        length_hint = round(max(cable.dimensions) * 1000) if cable else None

        rel = f"leads/{collection.name}.glb"
        bpy.ops.export_scene.gltf(filepath=str(OUT_DIR / f"{collection.name}.glb"), **EXPORT_KW)

        entry = {
            **SEMANTIC[collection.name],
            "glb": rel,
            "anchors": anchors,
            "lengthHintMm": length_hint,
            "objects": len(collection.all_objects),
        }
        manifest.append(entry)
        print("EXPORTED", entry["id"], rel, "objects", entry["objects"])

    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print("MANIFEST", MANIFEST, "entries", len(manifest))


if __name__ == "__main__":
    main()
