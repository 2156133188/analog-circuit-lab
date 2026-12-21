"""
Lane 6 task C (approved clone-recolor): blue / gray / yellow banana leads.

Clones the existing RED / BLACK banana lead collections from Test_Leads.blend,
recolors only the jacket / boot / grip plastic parts to the target color, keeps
metal contacts and springs, length and wire gauge unchanged, and exports one
GLB per target. One Blender process, three exports, then exits.

Output:
  props/leads/LEAD_BANANA_BLUE.glb    (clone of red,   #1f5fbf)
  props/leads/LEAD_BANANA_GRAY.glb    (clone of black, #6b7280)
  props/leads/LEAD_BANANA_YELLOW.glb  (clone of red,  #e0b400)

Run (after resource-guard Preflight PASS):
  blender --background --factory-startup -t 4 --python export_banana_colors.py
"""
import bpy
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SRC = REPO / "model-source/实验室/场景与道具/03_仪表与线材/Test_Leads.blend"
OUT_DIR = REPO / "apps/lab-next/public/assets/props/leads"

TARGETS = [
    {
        "assetId": "LEAD_BANANA_BLUE", "id": "banana-blue", "color": "blue",
        "sourceId": "LEAD_BANANA_RED", "srcPrefix": "lead_banana_red",
        "dstPrefix": "lead_banana_blue", "rgb": (0.122, 0.373, 0.749),
        "lengthHintMm": 235,
    },
    {
        "assetId": "LEAD_BANANA_YELLOW", "id": "banana-yellow", "color": "yellow",
        "sourceId": "LEAD_BANANA_RED", "srcPrefix": "lead_banana_red",
        "dstPrefix": "lead_banana_yellow", "rgb": (0.878, 0.706, 0.0),
        "lengthHintMm": 235,
    },
    {
        "assetId": "LEAD_BANANA_GRAY", "id": "banana-gray", "color": "gray",
        "sourceId": "LEAD_BANANA_BLACK", "srcPrefix": "lead_banana_black",
        "dstPrefix": "lead_banana_gray", "rgb": (0.420, 0.447, 0.502),
        "lengthHintMm": 244,
    },
]

EXPORT_KW = dict(
    export_format="GLB",
    use_active_scene=True,
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
    export_yup=True,
    export_apply=True,
)

PLASTIC_KEYS = ("jacket", "boot", "grip")


def plastic_name(name):
    return any(k in name for k in PLASTIC_KEYS)


def clone_collection(source_coll, dst_prefix, rgb):
    new_coll = bpy.data.collections.new(dst_prefix)

    new_mat = bpy.data.materials.new(dst_prefix + "_jacket")
    new_mat.use_nodes = True
    bsdf = new_mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.45
    new_mat.diffuse_color = (*rgb, 1.0)

    pairs = []  # (src_obj, new_obj)
    for src in source_coll.all_objects:
        new = src.copy()
        if src.data:
            new.data = src.data.copy()
        new_coll.objects.link(new)
        pairs.append((src, new))

    by_name = {src.name: new for src, new in pairs}
    for src, new in pairs:
        if src.parent:
            new.parent = by_name[src.parent.name]
        if plastic_name(src.name) and new.data and hasattr(new.data, "materials"):
            new.data.materials.clear()
            new.data.materials.append(new_mat)

    # Rename prefix after parent remap so lookups stay valid.
    for src, new in pairs:
        for t in TARGETS:
            if t["srcPrefix"] in src.name:
                new.name = src.name.replace(t["srcPrefix"], dst_prefix)
                break
    return new_coll


def main():
    bpy.ops.wm.open_mainfile(filepath=str(SRC))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for t in TARGETS:
        source_coll = next(
            c for c in bpy.data.collections
            if next((o.get("asset_id") for o in c.all_objects if o.get("asset_id")), None) == t["sourceId"]
        )
        new_coll = clone_collection(source_coll, t["dstPrefix"], t["rgb"])

        root = next(o for o in new_coll.all_objects if o.name.endswith(".root"))
        root["asset_id"] = t["assetId"]
        root["leadId"] = t["id"]
        root["color"] = t["color"]
        root["type"] = "banana_lead"

        # Isolated temp scene so the export contains only this clone.
        temp_scene = bpy.data.scenes.new(t["assetId"] + "_export")
        temp_scene.collection.children.link(new_coll)
        bpy.context.window.scene = temp_scene

        out = OUT_DIR / f"{t['assetId']}.glb"
        bpy.ops.export_scene.gltf(filepath=str(out), **EXPORT_KW)
        print("EXPORTED", out.name, "objects", len(new_coll.all_objects))

        bpy.data.scenes.remove(temp_scene)

    print("DONE banana colors")


if __name__ == "__main__":
    main()
