"""Export the editable teaching modules with their interchangeable parts and port empties."""
import bpy, json, struct
from pathlib import Path
from mathutils import Matrix
root=Path(__file__).resolve().parents[1]
out=root/'06_GLB'
def emit(src,c_name,category):
    scene=bpy.data.scenes.new('Single asset export')
    scene.unit_settings.system='METRIC'
    bpy.context.window.scene=scene
    coll=scene.collection
    rootob=bpy.data.objects.new(c_name,None);coll.objects.link(rootob)
    def copy_collection(source,parent):
        clones={}
        for original in source.objects:
            if original.type not in {'MESH','FONT','CURVE','SURFACE','EMPTY'}:continue
            cp=original.copy();coll.objects.link(cp);clones[original]=cp
            cp.instance_type='NONE'
            if cp.instance_collection:cp.instance_collection=None
        for original,cp in clones.items():
            cp.parent=clones.get(original.parent,parent)
            cp.matrix_parent_inverse=original.matrix_parent_inverse.copy() if original.parent in clones else Matrix.Identity(4)
            cp.matrix_basis=original.matrix_basis.copy()
            if original.instance_collection:copy_collection(original.instance_collection,cp)
    copy_collection(src,rootob)
    bpy.context.view_layer.update()
    cs=[o for o in scene.objects if o.type in ('CURVE','FONT','SURFACE')]
    if cs:
        for o in cs:o.select_set(True)
        bpy.context.view_layer.objects.active=cs[0];bpy.ops.object.convert(target='MESH')
    folder=out/category;folder.mkdir(parents=True,exist_ok=True)
    dest=folder/(c_name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_active_scene=True,export_apply=True,export_yup=True,export_extras=True,export_animations=False,export_lights=False,export_cameras=False)
    raw=dest.read_bytes();n,=struct.unpack_from('<I',raw,12);doc=json.loads(raw[20:20+n]);assert doc['meshes'] and doc['nodes']
    if c_name=='BOARD_08':assert any('installed feedback' in o['name'] for o in doc['nodes'])
    if c_name=='BOARD_09':assert sum('swap.' in o['name'] for o in doc['nodes'])==4
    print('VERIFIED',c_name,len(doc['meshes']),flush=True)
    for o in list(scene.objects):bpy.data.objects.remove(o,do_unlink=True)
    bpy.data.scenes.remove(scene)
for master,names in [(root/'02_实验模块'/'实验板与可换元件.blend',None),(root/'02_实验模块'/'可取元件与替换件.blend',None),(root/'模拟电子技术实验室_总装.blend',['PART_01_SAMPLE_TRAY','CHALK_02','RACK_DUAL_SUPPLY'])]:
    bpy.ops.wm.open_mainfile(filepath=str(master))
    source_scenes=list(bpy.data.scenes)
    collections=[bpy.data.collections[n] for n in names] if names else [c for c in bpy.data.collections if c.asset_data and c.name!='PART_01_SAMPLE_TRAY']
    for c in collections:
        emit(c,c.name,{'CHALK_02':'04_任务与板书','RACK_DUAL_SUPPLY':'01_空间与家具'}.get(c.name,'02_实验模块'))
        bpy.context.window.scene=source_scenes[0]
