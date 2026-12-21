"""Meter-based geometry tools used by the environment and teaching-module masters."""
import bpy, math, random
from mathutils import Vector, Matrix
from pathlib import Path
from math import sin, cos, pi
S=bpy.context.scene
C=None
def group(n,link=True):
    global C
    C=bpy.data.collections.new(n)
    if link: S.collection.children.link(C)
    return C
def obj(n,data,p=(0,0,0)):
    o=bpy.data.objects.new(n,data); C.objects.link(o); o.location=p; return o
def mat(n,rgb,rough=.5,metal=0,grain=0,scale=120,emit=0):
    m=bpy.data.materials.new(n); m.diffuse_color=(*rgb,1);m.use_nodes=True
    t=m.node_tree; bs=t.nodes.get("Principled BSDF"); bs.inputs['Base Color'].default_value=(*rgb,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emit: bs.inputs['Emission Color'].default_value=(*rgb,1);bs.inputs['Emission Strength'].default_value=emit
    if grain:
        tex=t.nodes.new('ShaderNodeTexCoord'); noise=t.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=2.5
        t.links.new(tex.outputs['Object'],noise.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB')
        for e,f in zip(r.color_ramp.elements,[1-grain,1+grain]):e.color=(*[min(1,c*f) for c in rgb],1)
        t.links.new(noise.outputs['Fac'],r.inputs[0]); t.links.new(r.outputs[0],bs.inputs['Base Color'])
        bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=min(.001,.12/scale);t.links.new(noise.outputs['Fac'],bump.inputs['Height']);t.links.new(bump.outputs[0],bs.inputs['Normal'])
    return m
def mesh(n,v,f,p,m):
    d=bpy.data.meshes.new(n);d.from_pydata(v,[],f);d.update();o=obj(n,d,p);d.materials.append(m);return o
def bevel(o,r):
    if r:
        b=o.modifiers.new('Machined edges','BEVEL');b.width=r;b.segments=3
        o.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return o
def box(n,p,dim,m,r=.0):
    a,b,c=[i*.5 for i in dim]
    return bevel(mesh(n,[(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),(-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],p,m),r)
def lathe(n,p,profile,m,seg=32,axis='Z'):
    v=[(r*cos(i*2*pi/seg),r*sin(i*2*pi/seg),h) for r,h in profile for i in range(seg)]
    f=[tuple(reversed(range(seg)))]+[(j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i) for j in range(len(profile)-1) for i in range(seg)]+[tuple(range(len(v)-seg,len(v)))]
    o=mesh(n,v,f,p,m)
    for face in list(o.data.polygons)[1:-1]:face.use_smooth=True
    if axis=='Y':o.rotation_euler.x=pi/2
    if axis=='X':o.rotation_euler.y=pi/2
    return o
def cyl(n,p,r,h,m,axis='Z',seg=32):
    return lathe(n,p,[(r,-h/2),(r,h/2)],m,seg,axis)
def bar(n,a,b,r,m,seg=16):
    a,b=Vector(a),Vector(b);o=cyl(n,(a+b)/2,r,(a-b).length,m,seg=seg);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def wire(n,pts,r,m,smooth=True,cyclic=False):
    d=bpy.data.curves.new(n,'CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=3;d.resolution_u=10
    sp=d.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        sp.bezier_points.add(len(pts)-1)
        for q,co in zip(sp.bezier_points,pts):q.co=co;q.handle_left_type=q.handle_right_type='AUTO'
    else:
        sp.points.add(len(pts)-1)
        for q,co in zip(sp.points,pts):q.co=(*co,1)
    sp.use_cyclic_u=cyclic;o=obj(n,d);d.materials.append(m);return o
def text(n,s,p,h,m,rot=(0,0,0),align='CENTER',font=None):
    d=bpy.data.curves.new(n,'FONT'); d.body=s;d.size=h;d.align_x=align;d.align_y='CENTER'
    if font:d.font=font
    o=obj(n,d,p);o.rotation_euler=rot;d.materials.append(m);return o
def inst(n,col,p,angle=0):
    o=obj(n,None,p);o.empty_display_size=.012;o.instance_type='COLLECTION';o.instance_collection=col;o.rotation_euler.z=math.radians(angle);return o
def cam(n,p,aim,lens):
    d=bpy.data.cameras.new(n);o=obj(n,d,p);o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.clip_start=.007;return o
def light(n,p,target,w,size,color,size_y=None):
    d=bpy.data.lights.new(n,'AREA');d.energy=w;d.shape='DISK' if size_y is None else 'RECTANGLE';d.size=size;d.color=color
    if size_y:d.size_y=size_y
    o=obj(n,d,p);o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
def setup(samples=20):
    S.render.engine='CYCLES';S.cycles.samples=samples;S.cycles.use_denoising=True
    try:
        pref=bpy.context.preferences.addons['cycles'].preferences;pref.compute_device_type='OPTIX';pref.refresh_devices()
        for d in pref.devices:d.use=d.type=='OPTIX'
        if any(d.use for d in pref.devices):S.cycles.device='GPU'
    except Exception:pass
    S.unit_settings.system='METRIC';S.view_settings.view_transform='AgX';S.render.image_settings.file_format='PNG';S.render.resolution_percentage=100
    bpy.context.preferences.filepaths.save_version=0
def save(path):
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_extras=False;area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
def render(o,path,w=1440,h=940):
    S.camera=o;S.render.resolution_x=w;S.render.resolution_y=h;S.render.filepath=str(path);bpy.ops.render.render(write_still=True);print('Rendered',path,flush=True)

