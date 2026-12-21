"""Export the course-independent classroom and validate the imported world-space meshes.

Run Blender 5.3 in background with this script. It reads the neighbouring source .blend.
"""
import collections
import hashlib
import json
import math
from pathlib import Path
import struct
import tempfile
import zlib

import bpy
import numpy as np
from mathutils import Matrix


BASE = Path(__file__).resolve().parent
SOURCE = BASE / "空间家具与校园窗景.blend"
DEST = BASE.parent / "06_GLB" / "01_空间与家具" / "ENV_Classroom.glb"
CHALK_PREFIX = ("板书", "原理图连接点")
GEOMETRY = {"MESH", "CURVE", "SURFACE", "FONT"}
DESKS = ((-.75,-.91), (-1.96,1.33), (.43,1.33), (.55,-.91), (2.84,.37))
STOOLS = ((-.75,-1.72), (-1.98,.66), (.51,.71))
GROUPS = {
    "01 ": "room.shell",
    "03 ": "bench.main.esd_mat",
    "07 ": "benches.rear.accessories",
    "ENV 01": "room.envelope",
    "ENV 02": "room.entry",
    "ENV 03": "room.lighting_and_clock",
    "ENV 05": "room.storage",
    "ENV 06": "room.services",
    "ENV 07": "exterior.campus",
}


def group_name(o, midpoint):
    col = o.users_collection[0].name
    if col.startswith("06 "):
        if o.name == "磨砂绿黑板板面":
            return "blackboard.surface"
        if o.name.startswith(("卷帘",)):
            return "room.window_blinds"
        if o.name.startswith(("黑板旁", "公用规则")):
            return "room.noticeboard"
        return "blackboard.frame_tray_and_dust"
    if col.startswith("ENV 04"):
        is_stool = o.name.startswith(("Seat ·", "Under-seat", "Splayed", "Rubber ferrule", "Welded"))
        centers = STOOLS if is_stool else DESKS
        index = min(range(len(centers)), key=lambda i: np.linalg.norm(midpoint[:2]-centers[i]))
        if is_stool:
            return f"furniture.stool.{index+1}"
        return ("bench.main", "bench.rear_left", "bench.rear_right", "bench.report", "bench.parts")[index]
    for prefix, name in GROUPS.items():
        if col.startswith(prefix):
            return name
    raise ValueError(f"Unclassified visible geometry: {col} / {o.name}")


def array(items, field, width, dtype):
    data = np.empty(len(items)*width, dtype=dtype)
    items.foreach_get(field, data)
    return data.reshape(-1, width)


def png_bytes(pixels):
    h,w,_=pixels.shape
    def chunk(kind, data):
        return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
    lines=b"".join(b"\0"+row.tobytes() for row in pixels)
    return (b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",w,h,8,2,0,0,0))+
            chunk(b"IDAT",zlib.compress(lines,6))+chunk(b"IEND",b""))


def period_fields(n=256, cells=32):
    rng=np.random.default_rng(1103)
    y,x=np.mgrid[0:n,0:n]*(cells/n)
    def noise(freq):
        grid=rng.random((freq,freq))
        xx=x*freq/cells; yy=y*freq/cells
        ix=np.floor(xx).astype(int); iy=np.floor(yy).astype(int)
        fx,fy=xx-ix,yy-iy
        fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
        return ((1-fy)*((1-fx)*grid[iy%freq,ix%freq]+fx*grid[iy%freq,(ix+1)%freq])+
                fy*((1-fx)*grid[(iy+1)%freq,ix%freq]+fx*grid[(iy+1)%freq,(ix+1)%freq]))
    height=(.73*noise(32)+.19*noise(64)+.08*noise(128))
    ix=x.astype(int);iy=y.astype(int)
    seeds=rng.random((cells,cells,2))
    distance=np.full_like(x,np.inf)
    for dy in (-1,0,1):
        for dx in (-1,0,1):
            px,py=ix+dx,iy+dy
            d=seeds[py%cells,px%cells]
            distance=np.minimum(distance,np.hypot(x-px-d[:,:,0],y-py-d[:,:,1]))
    return height,distance


def image_texture(tree, path, px, noncolor=False):
    path.write_bytes(png_bytes(np.clip(px*255+.5,0,255).astype('uint8')))
    im=bpy.data.images.load(str(path));im.pack()
    if noncolor:im.colorspace_settings.name='Non-Color'
    n=tree.nodes.new("ShaderNodeTexImage");n.image=im
    return n


def convert_material(src, field, voronoi, texdir, number):
    m=bpy.data.materials.new("ENV "+src.name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    original=src.node_tree.nodes.get('Principled BSDF') if src.node_tree else None
    if original:
        for name in ('Base Color','Roughness','Metallic','Alpha','Emission Color','Emission Strength'):
            p.inputs[name].default_value=original.inputs[name].default_value
    else:p.inputs['Base Color'].default_value=src.diffuse_color
    if src.name=='Optical glass':
        p.inputs['Alpha'].default_value=.045
        m.surface_render_method='BLENDED'
    base=original.inputs['Base Color'] if original else None
    period=None
    if base and base.is_linked and base.links[0].from_node.type=='VALTORGB':
        ramp=base.links[0].from_node
        tex=ramp.inputs[0].links[0].from_node if ramp.inputs[0].is_linked else None
        is_stone=tex and tex.type=='TEX_VORONOI'
        scale=tex.inputs['Scale'].default_value if tex and tex.inputs.get('Scale') else 128
        period=32/max(scale,.001)
        f=voronoi if is_stone else field
        knots=list(ramp.color_ramp.elements);t=[k.position for k in knots]
        rgb=np.stack([np.interp(f,t,[k.color[i] for k in knots]) for i in range(3)],axis=-1)
        srgb=np.where(rgb>.0031308,1.055*rgb**(1/2.4)-.055,12.92*rgb)
        node=image_texture(m.node_tree,texdir/f"{number:02}_base.png",srgb)
        m.node_tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
        if original.inputs['Normal'].is_linked:
            bump=original.inputs['Normal'].links[0].from_node
            strength=bump.inputs['Strength'].default_value if bump.type=='BUMP' else .1
            distance=bump.inputs['Distance'].default_value if bump.type=='BUMP' else .0001
            dx=(np.roll(field,-1,1)-np.roll(field,1,1))*field.shape[1]/(2*period)
            dy=(np.roll(field,-1,0)-np.roll(field,1,0))*field.shape[0]/(2*period)
            v=np.stack((-dx*distance*strength,dy*distance*strength,np.ones_like(dx)),axis=-1)
            v/=np.linalg.norm(v,axis=-1,keepdims=True)
            normal=image_texture(m.node_tree,texdir/f"{number:02}_normal.png",.5+.5*v,True)
            mapnode=m.node_tree.nodes.new('ShaderNodeNormalMap')
            m.node_tree.links.new(normal.outputs['Color'],mapnode.inputs['Color'])
            m.node_tree.links.new(mapnode.outputs['Normal'],p.inputs['Normal'])
    m.diffuse_color=(*p.inputs['Base Color'].default_value[:3],p.inputs['Alpha'].default_value)
    return m,period


def data_for_geometry(bpy_mesh, matrix):
    bpy_mesh.calc_loop_triangles()
    vertices=array(bpy_mesh.vertices,'co',3,np.float32)
    mat=np.asarray(matrix)
    world=vertices@mat[:3,:3].T+mat[:3,3]
    ids=array(bpy_mesh.loop_triangles,'vertices',3,np.int32)
    loops=array(bpy_mesh.loop_triangles,'loops',3,np.int32)
    matids=array(bpy_mesh.loop_triangles,'material_index',1,np.int32).ravel()
    normals=array(bpy_mesh.corner_normals,'vector',3,np.float32) @ np.linalg.inv(mat[:3,:3])
    normals/=np.maximum(1e-12,np.linalg.norm(normals,axis=1,keepdims=True))
    tri=world[ids]
    area2=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    keep=np.linalg.norm(area2,axis=1)>2e-13
    axes=np.abs(area2[keep]).argmax(axis=1)
    return world,ids[keep],loops[keep],matids[keep],normals,axes


def signed_fingerprint(world, ids, mat_ids, materials):
    # Preserve winding and face material. Distinct transforms of repeated furniture stay in place.
    sig=hashlib.blake2b(digest_size=20)
    labels=np.array(materials);used=labels[mat_ids]
    palette,indices=np.unique(used,return_inverse=True)
    sig.update(repr(list(palette)).encode())
    xyz=np.round(world[ids]*1e6).astype('<i4')
    def less(a,b):
        return ((a[:,0]<b[:,0]) | ((a[:,0]==b[:,0]) &
                ((a[:,1]<b[:,1]) | ((a[:,1]==b[:,1]) & (a[:,2]<b[:,2])))))
    order=np.where(less(xyz[:,1],xyz[:,0]),1,0)
    order=np.where(less(xyz[:,2],xyz[np.arange(len(ids)),order]),2,order)
    ix=(order[:,None]+np.arange(3))%3
    rows=np.column_stack((xyz[np.arange(len(ids))[:,None],ix].reshape(-1,9),indices)).astype('<i4')
    sig.update(np.sort(rows.view(np.dtype((np.void,rows.shape[1]*rows.dtype.itemsize))).ravel()).tobytes())
    return sig.digest()


def build(texdir):
    scene=bpy.context.scene
    assert scene.unit_settings.scale_length==1
    dep=bpy.context.evaluated_depsgraph_get()
    visible=[o for o in scene.objects if o.type in GEOMETRY and not o.hide_render and o.visible_get()]
    field,voro=period_fields()
    chunks=collections.defaultdict(list); seen={}; duplicate=[]; omitted=[]; refs={}; materials={}
    for o in visible:
        if o.name.startswith(CHALK_PREFIX):
            omitted.append(o.name);continue
        oe=o.evaluated_get(dep);data=oe.to_mesh(preserve_all_data_layers=True,depsgraph=dep)
        try:
            world,ids,loops,matids,normals,axes=data_for_geometry(data,oe.matrix_world)
            if not len(ids):continue
            slots=[m.name for m in data.materials]
            if not slots:raise RuntimeError("Missing material "+o.name)
            sig=signed_fingerprint(world,ids,matids,slots)
            if sig in seen:
                duplicate.append((o.name,seen[sig]));continue
            seen[sig]=o.name
            allpts=world[ids.ravel()];bounds=np.array([allpts.min(axis=0),allpts.max(axis=0)])
            refs[o.name]=bounds
            g=group_name(o,bounds.mean(axis=0))
            for index in set(matids):
                name=slots[index];src=data.materials[index]
                if name not in materials:
                    materials[name]=convert_material(src,field,voro,texdir,len(materials))
                _,period=materials[name]
                sel=matids==index
                xyz=world[ids[sel]].astype(np.float32)
                axes_group=axes[sel];uv=np.zeros((len(xyz),3,2),dtype=np.float32)
                if period:
                    for axis,pair in [(0,(1,2)),(1,(0,2)),(2,(0,1))]:
                        mask=axes_group==axis;uv[mask]=xyz[mask][:,:,list(pair)]/period
                face_normal=normals[loops[sel]].astype(np.float32)
                if np.linalg.det(np.asarray(oe.matrix_world)[:3,:3])<0:
                    xyz=xyz[:,::-1];face_normal=face_normal[:,::-1];uv=uv[:,::-1]
                key=(g+"."+o.name if name=="Optical glass" else g,name)
                chunks[key].append((xyz,face_normal,uv))
        finally:oe.to_mesh_clear()
    assert '磨砂绿黑板板面' in refs and '实验室地面' in refs
    for n in ('黑板 · 侧铝框','黑板 · 横铝框','粉笔槽','公用规则抬头','板擦木柄','公用规则4'):
        assert n in refs,n
    assert any(n.startswith('板书') for n in omitted) and any(n.startswith('原理图连接点') for n in omitted)
    # The original furniture/geometry library also contains unplaced assets, which are never collected above.
    assert not any(n.startswith('Instrument chassis') for n in refs)
    env=bpy.data.scenes.new("ENV_Classroom");env.unit_settings.system='METRIC';bpy.context.window.scene=env
    root=bpy.data.objects.new("ENV_Classroom",None);env.collection.objects.link(root)
    root['units']='m';root['chalk_anchor']='origin';root['room_floor_m']=[8,6]
    expected={};regions={}
    for (g,name),parts in chunks.items():
        xyz,norm,uv=(np.concatenate([p[a] for p in parts],axis=0) for a in range(3))
        pts,indices=np.unique(xyz.reshape(-1,3),axis=0,return_inverse=True)
        mesh=bpy.data.meshes.new(g+" · "+name)
        mesh.from_pydata(pts.tolist(),[],indices.reshape(-1,3).tolist());mesh.update()
        material,period=materials[name];mesh.materials.append(material)
        if period:
            uvmap=mesh.uv_layers.new(name="Surface")
            uvmap.data.foreach_set('uv',np.ascontiguousarray(uv.ravel()))
        mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
        mesh.normals_split_custom_set(norm.reshape(-1,3).tolist())
        if g not in regions:
            group=bpy.data.objects.new(g,None);env.collection.objects.link(group);group.parent=root;regions[g]=group
        o=bpy.data.objects.new(f"env.{len(expected):03d}",mesh);env.collection.objects.link(o);o.parent=regions[g]
        expected[o.name]=(xyz.min(axis=(0,1)),xyz.max(axis=(0,1)),
                          .5*np.linalg.norm(np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]),axis=1).sum(dtype=np.float64),len(xyz))
    bpy.context.view_layer.update()
    print("SOURCE",len(visible),"CHALK_REMOVED",len(omitted),"DUPLICATE_INSTANCES",duplicate,
          "RETAINED_GEOMETRY",len(refs),"MESHES",len(expected),"REGIONS",len(regions),flush=True)
    print("ANCHORS", {k:np.round(refs[k],4).tolist() for k in
                      ('实验室地面','磨砂绿黑板板面','Chem-resistant laminate','Opposite teaching wing')},flush=True)
    return expected


def roundtrip(file, expected):
    blob=file.read_bytes()
    head=struct.unpack_from('<4sII',blob);assert head==(b'glTF',2,len(blob))
    n=struct.unpack_from('<I',blob,12)[0];description=json.loads(blob[20:20+n]);del blob
    assert not description.get('cameras') and description.get('images')
    assert all('bufferView' in i and 'uri' not in i for i in description['images'])
    assert any(m.get('alphaMode')=='BLEND' for m in description['materials'] if 'Optical glass' in m['name'])
    assert not any(any(p in item['name'] for p in CHALK_PREFIX) for item in description['nodes'])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(file),loglevel=2)
    imported={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
    assert set(imported)==set(expected)
    assert 'ENV_Classroom' in bpy.data.objects and 'blackboard.surface' in bpy.data.objects
    total=0;err=0
    for name,o in imported.items():
        v,ids,*_=data_for_geometry(o.data,o.matrix_world);tri=v[ids]
        area=.5*np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1).sum()
        lo,hi,source_area,faces=expected[name]
        diff=max(np.max(np.abs(lo-tri.min(axis=(0,1)))),np.max(np.abs(hi-tri.max(axis=(0,1)))))
        assert diff<1e-5,(name,diff)
        assert abs(area-source_area)<max(1e-6,source_area*1e-5),(name,area,source_area)
        assert len(ids)==faces,(name,len(ids),faces)
        err=max(err,diff);total+=faces
    print("ROUNDTRIP_OK",len(imported),"mesh batches",total,"triangles",len(description['images']),
          "embedded images; maximum world bound deviation (m)",err,flush=True)


if __name__=='__main__':
    bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    DEST.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="classroom_glb_") as tmp:
        expected=build(Path(tmp))
        stage=Path(tmp)/DEST.name
        bpy.ops.export_scene.gltf(filepath=str(stage),export_format='GLB',use_active_scene=True,export_yup=True,
                                  export_extras=True,export_animations=False,export_cameras=False,export_lights=False,
                                  export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
        roundtrip(stage,expected)
        destination_temp=DEST.with_suffix('.part');destination_temp.write_bytes(stage.read_bytes());destination_temp.replace(DEST)
        print("FINAL",DEST,DEST.stat().st_size,flush=True)

