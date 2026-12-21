"""Export the supplied V2.0 Blender file and its physical contact coordinates."""
import json
import sys
from collections import defaultdict
from pathlib import Path

import bpy
from mathutils import Vector

output = Path(sys.argv[sys.argv.index('--') + 1])
output.mkdir(parents=True, exist_ok=True)
objects = list(bpy.context.scene.objects)
vertices = []
faces = []
material_slots = []
materials = []
smooth = []
ports = []
parts = []
controls = []
lamps = []


def position(v):
    return dict(x=round(v.x, 7), y=round(v.z, 7), z=round(-v.y, 7))


def panel_coordinate(center):
    return round(center.x / .000317 + 640), round(441 - center.y / .000324)


control_locations = {
    (1161, 72): ('POWER', '总电源', 'rocker'),
    (131, 72): ('CE.BIAS', '单管放大器 RP₁', 'dial'),
    (332, 70): ('CE.BIAS2', '两级放大器 RP₂', 'dial'),
    (268, 255): ('CE.FEEDBACK', '两级负反馈开关', 'slide'),
    (998, 56): ('OTL.BOOT', 'OTL 自举开关', 'slide'),
    (662, 68): ('POT2', '振荡器 Rₚ 10 kΩ', 'dial'),
    (496, 374): ('DIFF.ZERO', '差动放大器 Rₚ 调零', 'dial'),
    (493, 440): ('DIFF.TAIL', '差动放大器 K 尾电流切换', 'slide'),
    (134, 825): ('DC.1', '直流可调 1', 'dial'),
    (242, 825): ('DC.2', '直流可调 2', 'dial'),
    (700, 827): ('POT.1K', '1 kΩ 电位器', 'dial'),
    (811, 827): ('POT.10K', '10 kΩ 电位器', 'dial'),
    (922, 827): ('POT.100K', '100 kΩ 电位器', 'dial'),
    (1034, 827): ('POT.1M', '1 MΩ 电位器', 'dial'),
    (1146, 842): ('SW.FREE', '通断开关', 'slide'),
}

dynamic = []
for obj in objects:
    if obj.type != 'MESH':
        continue
    part = obj.get('part', '')
    center = obj.matrix_world.translation
    u, v = panel_coordinate(center)
    zone = obj.name[:2]
    height = max((obj.matrix_world @ Vector(c)).z for c in obj.bound_box)
    point = position(Vector((center.x, center.y, height)))
    if part in ('jack', 'eye', 'test'):
        pin = {'jack': 'J', 'eye': 'E', 'test': 'T'}[part] + f'{u}.{v}'
        ports.append(dict(id=pin, zone=zone, style=part, u=u, v=v, **point))
    if part == 'dip':
        parts.append(dict(kind='dip', u=u, v=v, **point))
    # The second DIP-8 is the editable seat for the course's removable 741.
    if obj.name.endswith('· UA741') and abs(u-497)<2:
        continue
    if (u, v) in control_locations and part in ('rocker', 'trim', 'trimpot', 'slide', 'dial'):
        key, label, kind = control_locations[u, v]
        obj.name = 'control_' + key.replace('.', '_')
        width = max(c[0] for c in obj.bound_box) - min(c[0] for c in obj.bound_box)
        depth = max(c[1] for c in obj.bound_box) - min(c[1] for c in obj.bound_box)
        controls.append(dict(id=key, label=label, kind=kind, node=obj.name,
                             width=width, height=depth, **point))
        dynamic.append(obj)
        continue
    if part == 'led' and zone == '14':
        obj.name = f'rail_led_{u}'
        lamps.append(dict(node=obj.name, u=u, v=v))
        dynamic.append(obj)
        continue
    offset = len(vertices)
    vertices.extend(tuple(obj.matrix_world @ vertex.co) for vertex in obj.data.vertices)
    for polygon in obj.data.polygons:
        if part == 'dip' and (u,v)==(497,609) and max(
                obj.data.vertices[index].co.z for index in polygon.vertices) > .00475:
            continue
        material = obj.data.materials[polygon.material_index] if obj.data.materials else None
        if material not in materials:
            materials.append(material)
        faces.append(tuple(index + offset for index in polygon.vertices))
        material_slots.append(materials.index(material))
        smooth.append(polygon.use_smooth)

mesh = bpy.data.meshes.new('Analog V2 static geometry')
mesh.from_pydata(vertices, [], faces)
for material in materials:
    mesh.materials.append(material)
mesh.polygons.foreach_set('material_index', material_slots)
mesh.polygons.foreach_set('use_smooth', smooth)
mesh.update()
shell = bpy.data.objects.new('Analog_V2', mesh)
bpy.context.collection.objects.link(shell)
for obj in bpy.context.selected_objects:
    obj.select_set(False)
for obj in [shell, *dynamic]:
    obj.select_set(True)
bpy.context.view_layer.objects.active = shell
bpy.ops.export_scene.gltf(filepath=str(output / 'trainer.glb'), export_format='GLB',
                          use_selection=True, export_yup=True,
                          export_meshopt_compression_enable=True)
assert sum(p['style'] == 'jack' for p in ports) == 245
assert len(ports) == len({p['id'] for p in ports})
(output / 'geometry.json').write_text(json.dumps(dict(
    model='模拟电路实验系统 V2.0', deckHeight=.052, ports=ports, controls=controls,
    sockets=parts, indicators=lamps), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
