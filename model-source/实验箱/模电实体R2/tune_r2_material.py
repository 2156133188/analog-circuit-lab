import bpy
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root / "模电实验箱_实体模型_R2.blend"))

mat = bpy.data.materials["Enamel · deep instrument blue"]
shader = mat.node_tree.nodes.get("Principled BSDF")
shader.inputs["Base Color"].default_value = (0.0012, 0.012, 0.045, 1)
shader.inputs["Metallic"].default_value = 0.02
shader.inputs["Roughness"].default_value = 0.52
if "Specular IOR Level" in shader.inputs:
    shader.inputs["Specular IOR Level"].default_value = 0.20
mat.diffuse_color = (0.0012, 0.012, 0.045, 1)

for name, energy in [("KEY", 115), ("FILL", 35), ("RIM", 25)]:
    if name in bpy.data.objects:
        bpy.data.objects[name].data.energy = energy

scene = bpy.context.scene
scene.view_settings.exposure = -0.8
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.filepath = str(root / "03_正视深蓝校色.png")
scene.camera = bpy.data.objects["CAM_FRONT"]
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root / "模电实验箱_实体模型_R2.blend"))
