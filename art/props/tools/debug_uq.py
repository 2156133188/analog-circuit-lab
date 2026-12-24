import bpy, math
p = "G:/C-Migrate/Documents/ChatGPT/建模/tmp/github-analog-circuit-lab/model-source/实验板/蓝箱课程套件/Blender/UQ_µA741_DIP8.blend"
bpy.ops.wm.open_mainfile(filepath=p)
for o in list(bpy.data.objects):
    if o.type in {"LIGHT","CAMERA","LIGHT_PROBE"}:
        bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 512; scene.render.resolution_y = 512
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
bpy.ops.object.camera_add(location=(0.0, -0.02, 0.028))
cam = bpy.context.active_object
import mathutils
cam.rotation_euler = (mathutils.Vector((0,0,0)) - cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.clip_start = 0.001; cam.data.clip_end = 100
scene.camera = cam
scene.render.filepath = "G:/C-Migrate/Documents/ChatGPT/建模/tmp/github-analog-circuit-lab/art/props/previews/uA741-wb.png"
bpy.ops.render.render(write_still=True)
for o in bpy.data.objects:
    print(o.type, o.name, list(o.dimensions))
