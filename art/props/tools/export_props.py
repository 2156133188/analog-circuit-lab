"""
Lane 6 props exporter (Blender 5.3, headless).

Assets under apps/lab-next/public/assets/props/:
  - chips/uA741.glb     : DIP-8 µA741 from 蓝箱课程套件 blend + explicit pin-1 dot
  - tools/chip-clip.glb : ESD IC tweezer / chip extractor (two arms, anti-slip
                          finger pads, metal jaw inserts, spring hinge barrel)
  - instruments/dmm.glb : handheld digital multimeter from 数字万用表.blend

Close-up previews render to art/props/previews/.

Run:
  blender --background --python art/props/tools/export_props.py
"""
import bpy
import math
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials
SRC = REPO / "model-source"
OUT = REPO / "apps/lab-next/public/assets/props"
PREVIEW = REPO / "art/props/previews"

CHIP_BLEND = SRC / "实验板/蓝箱课程套件/Blender/UQ_µA741_DIP8.blend"
DMM_BLEND = SRC / "仪器/台面器械/数字万用表.blend"

EXPORT_KW = dict(
    export_format="GLB",
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
    export_yup=True,
)


def purge_nonsolid():
    for o in list(bpy.data.objects):
        if o.type in {"LIGHT", "CAMERA", "LIGHT_PROBE"}:
            bpy.data.objects.remove(o, do_unlink=True)


def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    mat.diffuse_color = (*color, 1.0)
    return mat


def setup_preview_scene(target=(0.0, 0.0, 0.0), view_from=(0.0, -0.05, 0.04),
                         size=512, light_energy=400.0):
    scene = bpy.context.scene
    # Workbench solid shading: headless EEVEE blows out material colors here;
    # solid shading keeps material base colors readable for close-up self-check.
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.display.shading.show_cavity = True
    scene.render.resolution_x = size
    scene.render.resolution_y = size
    scene.render.film_transparent = False

    bpy.ops.object.camera_add(location=view_from)
    cam = bpy.context.active_object
    direction = mathutils_to_dir(target, cam.location)
    cam.rotation_euler = direction
    cam.data.lens = 50
    cam.data.clip_start = 0.001
    cam.data.clip_end = 100.0
    scene.camera = cam
    return scene


def mathutils_to_dir(target, location):
    import mathutils
    return (mathutils.Vector(target) - mathutils.Vector(location)).to_track_quat("-Z", "Y").to_euler()


def export_chip():
    bpy.ops.wm.open_mainfile(filepath=str(CHIP_BLEND))
    purge_nonsolid()
    materials.normalize_all()

    keep = {"八引脚双列直插封装", "标签 DIP-8", "标签 UA741CN"}
    for o in list(bpy.data.objects):
        if o.name not in keep:
            bpy.data.objects.remove(o, do_unlink=True)

    # Convert FONT to mesh before export so the silk is geometry, not a texture fallback.
    for o in [x for x in bpy.data.objects if x.type == "FONT"]:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.convert(target="MESH")
        o.select_set(False)

    body = next(o for o in bpy.data.objects if "双列直插" in o.name)
    # Pin-1 marker dot on the top, notch-side front corner (notchSide = left).
    dot_mat = material("pin1_dot", (0.82, 0.82, 0.8), 0.0, 0.55)
    bpy.ops.mesh.primitive_cylinder_add(
        radius=0.00032, depth=0.00016, vertices=20,
        location=(-0.0036, -0.0028, 0.00295))
    dot = bpy.context.active_object
    dot.name = "pin1_dot"
    dot.data.materials.append(dot_mat)

    root = bpy.data.objects.new("uA741", None)
    bpy.context.scene.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o != root:
            o.parent = root

    pins = [
        {"number": 1, "name": "NULL1", "role": "offset null"},
        {"number": 2, "name": "INV", "role": "inverting input"},
        {"number": 3, "name": "NON", "role": "non-inverting input"},
        {"number": 4, "name": "VEE", "role": "negative supply"},
        {"number": 5, "name": "NULL5", "role": "offset null"},
        {"number": 6, "name": "OUT", "role": "output"},
        {"number": 7, "name": "VCC", "role": "positive supply"},
        {"number": 8, "name": "NC", "role": "not connected"},
    ]
    root["chipId"] = "uA741"
    root["model"] = "uA741"
    root["silkscreen"] = "µA741CN"
    root["package"] = "DIP-8"
    root["pinCount"] = 8
    root["notchSide"] = "left"
    root["pin1Mark"] = "left"
    root["pins"] = pins

    # Close-up preview render
    PREVIEW.mkdir(parents=True, exist_ok=True)
    setup_preview_scene(target=(0.0, 0.0, 0.0), view_from=(0.0, -0.028, 0.032), size=512)
    bpy.context.scene.render.filepath = str(PREVIEW / "uA741.png")
    bpy.ops.render.render(write_still=True)

    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "chips/uA741.glb"), **EXPORT_KW)
    print("exported chips/uA741.glb")


def export_dmm():
    bpy.ops.wm.open_mainfile(filepath=str(DMM_BLEND))
    purge_nonsolid()
    materials.normalize_all()
    # Source blend is authored in centimetres, Z-up; runtime keeps the old
    # instruments convention (GLB scaled ×100 at load).
    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "instruments/dmm.glb"), **EXPORT_KW)
    print("exported instruments/dmm.glb")


def export_chip_clip():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    metal = material("clip_metal", (0.8, 0.82, 0.85), 0.9, 0.26)
    esd = material("clip_esd_plastic", (0.38, 0.08, 0.08), 0.0, 0.5)
    rubber = material("clip_grip_rubber", (0.09, 0.09, 0.09), 0.0, 0.8)

    root = bpy.data.objects.new("chip_clip", None)
    scene.collection.objects.link(root)

    def add_box(name, loc, dims, mat, rot_z=0.0):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=(0.0, 0.0, rot_z))
        obj = bpy.context.active_object
        obj.name = name
        obj.scale = dims
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(mat)
        obj.parent = root
        return obj

    def add_cyl(name, loc, radius, depth, mat, rotation=(0.0, 0.0, 0.0)):
        bpy.ops.mesh.primitive_cylinder_add(
            radius=radius, depth=depth, location=loc, rotation=rotation)
        obj = bpy.context.active_object
        obj.name = name
        obj.data.materials.append(mat)
        obj.parent = root
        return obj

    # Tips toward +Y. Rear grips splay outward; front jaws converge to the
    # ~9.4 mm chip body. Overall length ~0.075 m.
    for side, sx in (("L", -1.0), ("R", 1.0)):
        # ESD plastic grip, rear half (splayed)
        add_box(f"{side}_grip", (sx * 0.0085, -0.017, 0.0),
                (0.010, 0.030, 0.008), esd, rot_z=sx * math.radians(7.0))
        # Anti-slip rubber finger pad on the inner grip face
        add_box(f"{side}_finger_pad", (sx * 0.0040, -0.017, 0.001),
                (0.0016, 0.020, 0.005), rubber)
        # Metal jaw, front half, converging toward the tip
        add_box(f"{side}_jaw", (sx * 0.0052, 0.013, 0.0),
                (0.005, 0.032, 0.005), metal, rot_z=-sx * math.radians(4.0))
        # Flat metal gripping insert at the jaw tip (contacts chip side wall)
        add_box(f"{side}_jaw_insert", (sx * 0.0027, 0.0265, 0.0),
                (0.0018, 0.007, 0.0042), metal)
        # Jaw shoulder relief
        add_box(f"{side}_jaw_shoulder", (sx * 0.0068, -0.001, 0.0),
                (0.0030, 0.006, 0.006), metal)

    # Spring hinge barrel across the rear (axis along X)
    add_cyl("hinge_barrel", (0.0, -0.031, 0.0), 0.0042, 0.015, metal,
            rotation=(0.0, math.pi / 2.0, 0.0))
    # Pivot pin through the barrel
    add_cyl("hinge_pin", (0.0, -0.031, 0.0), 0.0016, 0.016, rubber,
            rotation=(0.0, math.pi / 2.0, 0.0))

    root["tool"] = "chipClip"
    root["toolId"] = "chipClip"
    root["kind"] = "esd_ic_tweezer"

    # Preview render
    PREVIEW.mkdir(parents=True, exist_ok=True)
    setup_preview_scene(target=(0.0, 0.0, 0.0), view_from=(0.0, -0.075, 0.055), size=512,
                        light_energy=500.0)
    bpy.context.scene.render.filepath = str(PREVIEW / "chip-clip.png")
    bpy.ops.render.render(write_still=True)

    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "tools/chip-clip.glb"), **EXPORT_KW)
    print("exported tools/chip-clip.glb")


if __name__ == "__main__":
    export_chip()
    export_dmm()
    export_chip_clip()
    print("ALL PROP EXPORTS DONE")
