import bpy
from pathlib import Path

source = Path(r'C:\Users\刘林达\Doubao\chats\2026-12-20\new-chat-3\VC9806+数字万用表.blend')
target = Path(r'G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab3d\game\assets\instruments\VICTOR-VC9806+.glb')

# Add scene-only anchors in the source coordinate system. Export is GLB only.
collection = bpy.data.collections['06_表笔插孔']

def anchor(name, location, props):
    obj = bpy.data.objects.new(name, None)
    collection.objects.link(obj)
    obj.location = location
    obj.empty_display_type = 'PLAIN_AXES'
    for key, value in props.items():
        obj[key] = value
    return obj

anchor('ANCHOR_LCD', (0, .0579, .04065), {'lcd': True, 'widthCm': 6.72, 'heightCm': 4.46})
for name, x, y, label in [
    ('dmmRed', .0272, -.0588, 'VΩHz'),
    ('dmmBlack', .0272, -.0751, 'COM'),
    ('dmmMilliamp', -.0272, -.0588, 'mAμA'),
    ('dmmTwentyAmp', -.0272, -.0751, '20A'),
]:
    anchor('ANCHOR_SOCKET_' + name, (x, y, .0404), {'socketKey': name, 'socketLabel': label, 'socketKind': 'banana'})

rotor = bpy.data.objects.new('ANCHOR_CONTROL_dmmMode', None)
collection.objects.link(rotor)
rotor.location = (-.0006, -.0248, .0402)
rotor.empty_display_type = 'CIRCLE'
rotor.empty_display_size = .025
rotor['instrumentControl'] = True
rotor['gameKey'] = 'dmmMode'
rotor['widthCm'] = 4.4
rotor['heightCm'] = 4.4
for name in ['旋钮_底部垫圈', '旋钮_斜向凸脊', '旋钮_橙色圆盘', '旋钮_黑色梯形胶垫', '旋钮_黑色胶条', '旋钮_三角指针']:
    obj = bpy.data.objects[name]
    world = obj.matrix_world.copy()
    obj.parent = rotor
    obj.matrix_world = world

for key, location, width, height, names in [
    ('dmmHold', (-.0099, .0192, .0416), 1.5, .85, ['按键_HOLD_BL', '按键_HOLD_BL_密封圈']),
    ('dmmBacklight', (.0293, .0146, .0416), 1.5, 1.5, ['按键_背光手电', '按键_背光手电_密封圈']),
    ('dmmPower', (-.0299, .0155, .0416), 1.5, 1.5, ['按键_POWER', '按键_POWER_密封圈']),
]:
    obj = bpy.data.objects.new('ANCHOR_CONTROL_' + key, None)
    collection.objects.link(obj)
    obj.location = location
    obj.empty_display_type = 'CIRCLE'
    obj.empty_display_size = .005
    obj['instrumentControl'] = True
    obj['gameKey'] = key
    obj['widthCm'] = width
    obj['heightCm'] = height
    for name in names:
        part = bpy.data.objects[name]
        world = part.matrix_world.copy()
        part.parent = obj
        part.matrix_world = world

bpy.ops.object.select_all(action='DESELECT')
for name in ['01_护套与机身', '02_显示屏与丝印', '03_按键', '04_三极管测试座', '05_旋转开关', '06_表笔插孔', '07_背部与侧边']:
    for obj in bpy.data.collections[name].objects:
        if obj.type == 'MESH' or obj.name.startswith(('ANCHOR_', 'ANCHOR_CONTROL_')):
            obj.select_set(True)

bpy.context.view_layer.objects.active = bpy.data.objects['护套_主体']
target.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(target), export_format='GLB', use_selection=True,
    export_extras=True, export_yup=True, export_apply=False,
    export_image_format='AUTO', export_materials='EXPORT',
)
print('EXPORTED', target, target.stat().st_size)
