"""Export the fifteen original asset collections from their editable masters."""
import bpy
import json
import struct
from pathlib import Path

SOURCE = Path(__file__).resolve().parent
OUT = SOURCE.parent / "06_GLB" / "03_仪表与线材"
OUT.mkdir(exist_ok=True, parents=True)

def verify_glb(path, geometry, anchors, root):
    raw = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw)
    assert (magic, version, length) == (b"glTF", 2, len(raw))
    size, chunk = struct.unpack_from("<I4s", raw, 12)
    assert chunk == b"JSON"
    data = json.loads(raw[20:20 + size])
    nodes = {n["name"]: n for n in data["nodes"]}
    assert len(data["scenes"]) == 1
    assert [data["nodes"][i]["name"] for i in data["scenes"][0]["nodes"]] == [root]
    assert anchors <= nodes.keys(), anchors - nodes.keys()
    visible = {name for name, n in nodes.items() if "mesh" in n}
    assert geometry <= visible, geometry - visible
    assert not any("uri" in b for b in data["buffers"])
    assert not any("uri" in image for image in data.get("images", []))
    return len(nodes), len(data["meshes"])

masters = ["AC_Millivoltmeter.blend", "Test_Leads.blend", "Bench_Lamp_and_Hooks.blend"]
count = 0
for master in masters:
    bpy.ops.wm.open_mainfile(filepath=str(SOURCE / master))
    collections = [c for c in bpy.data.collections if c.asset_data]
    for collection in collections:
        scene = bpy.data.scenes.new(collection.name + " export")
        scene.collection.children.link(collection)
        bpy.context.window.scene = scene
        view = bpy.context.view_layer
        view.update()
        source = list(collection.all_objects)
        root = next(o for o in source if o.get("asset_id"))
        shapes = {o.name for o in source if o.type in {"MESH", "CURVE", "FONT", "SURFACE"}}
        anchors = {o.name for o in source if o.type == "EMPTY"}
        for ob in view.objects:
            ob.select_set(False)
        curves = [o for o in source if o.type in {"FONT", "CURVE", "SURFACE"}]
        for ob in curves:
            ob.select_set(True)
        if curves:
            view.objects.active = curves[0]
            bpy.ops.object.convert(target="MESH")
        view.update()
        filepath = OUT / (collection.name + ".glb")
        result = bpy.ops.export_scene.gltf(
            filepath=str(filepath), export_format="GLB", use_active_scene=True,
            export_yup=True, export_apply=True, export_extras=True,
            export_lights=True, export_cameras=False, export_animations=False
        )
        assert result == {"FINISHED"}
        node_count, mesh_count = verify_glb(filepath, shapes, anchors, root.name)
        print("VERIFIED", collection.name, node_count, mesh_count, filepath.stat().st_size)
        count += 1
assert count == 15, count
