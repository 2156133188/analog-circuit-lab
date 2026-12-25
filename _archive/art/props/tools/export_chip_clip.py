"""
Lane 6 task A (single-task Blender job): refined ESD IC tweezer / chip extractor.

One Blender process builds only this asset and exits:
  - props/tools/chip-clip.glb  (root extras: tool=chipClip, kind=esd_ic_tweezer)
  - art/props/previews/chip-clip.png  (1280x720 Workbench self-check, no Cycles)

Keeps the props.json reference `tools/chip-clip.glb` and overall envelope
(~75 mm length) compatible with the v2 placeholder.

Run (after resource-guard Preflight PASS):
  blender --background --factory-startup -t 4 --python export_chip_clip.py
"""
import bpy
import math
from pathlib import Path
import mathutils

REPO = Path(__file__).resolve().parents[3]
OUT = REPO / "apps/lab-next/public/assets/props"
PREVIEW = REPO / "art/props/previews"

EXPORT_KW = dict(
    export_format="GLB",
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
    export_yup=True,
)


def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    mat.diffuse_color = (*color, 1.0)
    return mat


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    metal = material("clip_metal", (0.78, 0.80, 0.84), 0.9, 0.26)
    spring = material("clip_spring_steel", (0.55, 0.57, 0.61), 0.95, 0.2)
    esd = material("clip_esd_plastic", (0.38, 0.08, 0.08), 0.0, 0.5)
    rubber = material("clip_grip_rubber", (0.08, 0.08, 0.08), 0.0, 0.8)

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

    # Tips toward +Y; tail hinge at -Y. Two arms splay at the grip,
    # converge at the jaws to grip a ~6.3 mm DIP body.
    for side, sx in (("L", -1.0), ("R", 1.0)):
        # Rear ESD plastic grip (tapered, splayed outward)
        add_box(f"{side}_grip", (sx * 0.0088, -0.016, 0.0),
                (0.011, 0.028, 0.008), esd, rot_z=sx * math.radians(7.0))
        # Inner anti-slip rubber finger pad
        add_box(f"{side}_finger_pad", (sx * 0.0042, -0.016, 0.001),
                (0.0016, 0.020, 0.005), rubber)
        # Three horizontal anti-slip ribs on the pad
        for rib_i, ry in enumerate((-0.022, -0.016, -0.010)):
            add_box(f"{side}_pad_rib_{rib_i}", (sx * 0.0033, ry, 0.001),
                    (0.0010, 0.0016, 0.0046), rubber)
        # Front steel arm, converging toward the tip
        add_box(f"{side}_arm", (sx * 0.0054, 0.013, 0.0),
                (0.0055, 0.030, 0.005), metal, rot_z=-sx * math.radians(4.0))
        # Flat jaw insert contacting the chip side wall
        add_box(f"{side}_jaw_insert", (sx * 0.0031, 0.0285, 0.0),
                (0.0018, 0.008, 0.0045), metal)
        # Arm shoulder relief at grip/arm junction
        add_box(f"{side}_arm_shoulder", (sx * 0.0066, -0.001, 0.0),
                (0.0030, 0.006, 0.006), metal)

    # Tail spring hinge barrel (axis along X)
    add_cyl("hinge_barrel", (0.0, -0.033, 0.0), 0.0042, 0.016, metal,
            rotation=(0.0, math.pi / 2.0, 0.0))
    # Torsion spring: three washers around the barrel suggest the coil
    for wi, wx in enumerate((-0.004, 0.0, 0.004)):
        add_cyl(f"spring_coil_{wi}", (wx, -0.033, 0.0), 0.0052, 0.0012, spring,
                rotation=(0.0, math.pi / 2.0, 0.0))
    # Pivot pin through the barrel
    add_cyl("hinge_pin", (0.0, -0.033, 0.0), 0.0016, 0.017, rubber,
            rotation=(0.0, math.pi / 2.0, 0.0))

    root["tool"] = "chipClip"
    root["toolId"] = "chipClip"
    root["kind"] = "esd_ic_tweezer"
    root["envelopeMm"] = {"length": 75, "jawSpacing": 6.3, "armWidth": 5.5}

    # 720p Workbench self-check preview
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "MATERIAL"
    scene.display.shading.show_cavity = True
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.film_transparent = False

    bpy.ops.object.camera_add(location=(0.022, -0.062, 0.058))
    cam = bpy.context.active_object
    direction = (mathutils.Vector((0.0, 0.0, 0.0)) - mathutils.Vector(cam.location)).to_track_quat("-Z", "Y").to_euler()
    cam.rotation_euler = direction
    cam.data.lens = 50
    cam.data.clip_start = 0.001
    cam.data.clip_end = 100.0
    scene.camera = cam

    PREVIEW.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(PREVIEW / "chip-clip.png")
    bpy.ops.render.render(write_still=True)

    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / "tools/chip-clip.glb"), **EXPORT_KW)
    print("EXPORTED tools/chip-clip.glb")


if __name__ == "__main__":
    main()
