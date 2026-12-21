import bpy, math, os
from mathutils import Vector
from math import radians, pi

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)
# clear
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.curves, bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
    pass
# collections
root=bpy.data.collections.new('COMPONENTS_ASSETS'); bpy.context.scene.collection.children.link(root)
def coll(name):
    c=bpy.data.collections.new(name); root.children.link(c); return c
C_PARTS=coll('PARTS_PLUGGABLE'); C_LEADS=coll('LEADS_CABLES'); C_MARKERS=coll('INSERT_MARKERS'); C_TEXT=coll('LABELS')

def mat(name, color, metallic=0.0, rough=0.4):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metallic
    bs.inputs['Roughness'].default_value=rough
    return m
M={
 'rubber':mat('Rubber',(0.018,0.02,0.024),0,0.5),
 'red':mat('Insulation_Red',(0.65,0.015,0.012),0,0.38),
 'black':mat('Insulation_Black',(0.012,0.014,0.018),0,0.38),
 'yellow':mat('Insulation_Yellow',(0.95,0.58,0.015),0,0.35),
 'blue':mat('Insulation_Blue',(0.01,0.16,0.72),0,0.34),
 'green':mat('Insulation_Green',(0.01,0.38,0.10),0,0.34),
 'metal':mat('Nickel_Brass',(0.52,0.35,0.16),0.78,0.22),
 'steel':mat('Steel',(0.35,0.39,0.42),0.88,0.2),
 'silver':mat('Silver',(0.75,0.78,0.8),0.9,0.16),
 'ceramic':mat('Ceramic_Yellow',(0.9,0.52,0.07),0.05,0.28),
 'resbody':mat('Resistor_Body',(0.07,0.28,0.38),0.0,0.3),
 'band1':mat('Band_Brown',(0.38,0.06,0.015),0,0.3),
 'band2':mat('Band_Black',(0.01,0.01,0.01),0,0.3),
 'band3':mat('Band_Red',(0.65,0.02,0.01),0,0.3),
 'band4':mat('Band_Gold',(0.8,0.5,0.05),0.3,0.22),
 'pcb':mat('PCB_Green',(0.01,0.12,0.055),0.2,0.34),
 'ic':mat('IC_Black',(0.008,0.009,0.012),0.05,0.3),
 'white':mat('Marking',(0.8,0.82,0.8),0,0.35),
 'orange':mat('Probe_Orange',(0.9,0.18,0.01),0,0.32),
 'glass':mat('Glass',(0.25,0.45,0.55),0.2,0.12),
}

def link(obj, c):
    for cc in list(obj.users_collection): cc.objects.unlink(obj)
    c.objects.link(obj); return obj

def bevel(obj, amt=0.001, seg=3):
    mod=obj.modifiers.new('Edge_Radius','BEVEL'); mod.width=amt; mod.segments=seg
    return obj

def cube(name, loc, scale, material, c=C_PARTS, bevel_amt=0.001):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material: o.data.materials.append(material)
    if bevel_amt: bevel(o, bevel_amt)
    return link(o,c)

def cyl(name, loc, radius, depth, material, rot=(0,0,0), c=C_PARTS, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name
    if material: o.data.materials.append(material)
    return link(o,c)

def sphere(name, loc, scale, material, c=C_PARTS):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material:o.data.materials.append(material)
    return link(o,c)

def torus(name, loc, major, minor, material, rot=(0,0,0), c=C_PARTS):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=32, minor_segments=10, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name
    if material:o.data.materials.append(material)
    return link(o,c)

def orient_to(obj, direction):
    d=Vector(direction).normalized(); obj.rotation_mode='QUATERNION'; obj.rotation_quaternion=Vector((0,0,1)).rotation_difference(d)

def empty(name, loc, direction=(0,0,1)):
    o=bpy.data.objects.new(name,None); C_MARKERS.objects.link(o); o.empty_display_type='SINGLE_ARROW'; o.empty_display_size=0.008; o.location=loc
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(Vector(direction).normalized()); return o

def text(name, body, loc, size=0.012, material=M['white'], rot=(0,0,0)):
    cu=bpy.data.curves.new(name,'FONT'); cu.body=body; cu.align_x='CENTER'; cu.size=size; cu.extrude=0.00015
    o=bpy.data.objects.new(name,cu); C_TEXT.objects.link(o); o.location=loc; o.rotation_euler=rot; cu.materials.append(material); return o

def cylinder_between(name, p1, p2, radius, material, c=C_PARTS, verts=20):
    p1,p2=Vector(p1),Vector(p2); v=p2-p1; mid=(p1+p2)/2
    o=cyl(name,mid,radius,v.length,material,c=c,verts=verts); orient_to(o,v); return o

def curve_wire(name, points, radius, material, c=C_LEADS):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.resolution_u=16; cu.bevel_depth=radius; cu.bevel_resolution=5
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(points)-1)
    for bp,p in zip(sp.bezier_points,points): bp.co=p; bp.handle_left_type='AUTO'; bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu); c.objects.link(o); cu.materials.append(material); return o

def banana_plug(name, loc, direction=(1,0,0), color='red', length=0.032):
    # local axis z then orient
    d=Vector(direction).normalized(); p=Vector(loc)
    body=cyl(name+'_body',p+ d*(length*0.32),0.0045,length*0.64,M[color],c=C_LEADS); orient_to(body,d)
    collar=cyl(name+'_collar',p+d*(length*0.68),0.0062,length*0.13,M['rubber'],c=C_LEADS); orient_to(collar,d)
    pin=cyl(name+'_pin',p+d*(length*0.91),0.0021,length*0.25,M['metal'],c=C_LEADS); orient_to(pin,d)
    strain=cyl(name+'_strain',p-d*(length*0.1),0.0056,length*0.25,M['rubber'],c=C_LEADS); orient_to(strain,d)
    empty(name+'_INSERT_POINT', p+d*(length*1.03), d)
    return body

def cable(name,p1,p2,color='red',radius=0.0023, plug='banana'):
    p1,p2=Vector(p1),Vector(p2); d=(p2-p1).normalized(); mid=(p1+p2)/2
    # controlled soft sag / arch
    sag=Vector((0,0,-0.018 if abs(p2.z-p1.z)<0.03 else -0.008))
    pts=[p1,p1+(p2-p1)*0.28+sag,p1+(p2-p1)*0.68+sag,p2]
    curve_wire(name+'_CABLE',pts,radius,M[color],C_LEADS)
    if plug=='banana': banana_plug(name+'_A',p1,d,color); banana_plug(name+'_B',p2,-d,color)
    elif plug=='bnc': bnc_connector(name+'_A',p1,d); bnc_connector(name+'_B',p2,-d)
    return pts

def bnc_connector(name,loc,direction=(1,0,0)):
    d=Vector(direction).normalized(); p=Vector(loc)
    body=cyl(name+'_shell',p+d*0.015,0.007,0.03,M['rubber'],c=C_LEADS); orient_to(body,d)
    ring=cyl(name+'_ring',p+d*0.029,0.010,0.004,M['metal'],c=C_LEADS); orient_to(ring,d)
    pin=cyl(name+'_center',p+d*0.034,0.0022,0.008,M['silver'],c=C_LEADS); orient_to(pin,d)
    empty(name+'_INSERT_POINT',p+d*0.039,d)

def resistor_asset(name, value, loc, colorband=(M['band1'],M['band2'],M['band3'],M['band4'])):
    p=Vector(loc); axis=Vector((1,0,0)); body=cyl(name+'_BODY',p,0.0033,0.018,M['resbody'],rot=(0,pi/2,0),c=C_PARTS)
    # caps and leads
    cyl(name+'_CAP_L',p-axis*0.010,0.0035,0.002,M['silver'],rot=(0,pi/2,0),c=C_PARTS)
    cyl(name+'_CAP_R',p+axis*0.010,0.0035,0.002,M['silver'],rot=(0,pi/2,0),c=C_PARTS)
    cylinder_between(name+'_LEAD_L',p-axis*0.03,p-axis*0.011,0.0007,M['steel'])
    cylinder_between(name+'_LEAD_R',p+axis*0.011,p+axis*0.03,0.0007,M['steel'])
    for i,m in enumerate(colorband):
        x=-0.006 + i*0.004
        torus(name+f'_BAND_{i+1}',p+axis*x,0.00342,0.00045,m,rot=(0,pi/2,0),c=C_PARTS)
    text(name+'_VALUE',value,p+Vector((0,0.006,0.005)),size=0.005,material=M['white'])
    return body

def ceramic_cap(name, value, loc):
    p=Vector(loc); axis=Vector((1,0,0)); body=cyl(name+'_BODY',p,0.0042,0.008,M['ceramic'],rot=(0,pi/2,0),c=C_PARTS)
    cylinder_between(name+'_LEAD_L',p-axis*0.025,p-axis*0.005,0.0007,M['steel'])
    cylinder_between(name+'_LEAD_R',p+axis*0.005,p+axis*0.025,0.0007,M['steel'])
    text(name+'_VALUE',value,p+Vector((0,0.006,0.005)),size=0.005,material=M['white']); return body

def diode(name, loc):
    p=Vector(loc); axis=Vector((1,0,0)); body=cyl(name+'_BODY',p,0.0035,0.014,M['black'],rot=(0,pi/2,0),c=C_PARTS)
    torus(name+'_CATHODE_BAND',p+axis*0.004,0.0036,0.00075,M['silver'],rot=(0,pi/2,0),c=C_PARTS)
    cylinder_between(name+'_LEAD_L',p-axis*0.026,p-axis*0.008,0.0007,M['steel']); cylinder_between(name+'_LEAD_R',p+axis*0.008,p+axis*0.026,0.0007,M['steel'])
    text(name+'_VALUE','1N4007',p+Vector((0,0.006,0.005)),size=0.0048,material=M['white'])

def transistor(name, loc, kind='9011'):
    p=Vector(loc); body=sphere(name+'_BODY',p,(0.006,0.0045,0.007),M['black']);
    # leads from bottom
    for i,x in enumerate((-0.003,0,0.003)):
        cylinder_between(name+f'_PIN_{i+1}',p+Vector((x,0,-0.005)),p+Vector((x,0,-0.02)),0.0007,M['steel'])
    text(name+'_VALUE',kind,p+Vector((0,0.006,0.008)),size=0.0045,material=M['white'])

def dip8(name, loc):
    p=Vector(loc)
    body=cube(name+'_BODY',p,(0.012,0.008,0.0022),M['ic'],C_PARTS,0.0012)
    # notch stripe / dot
    torus(name+'_NOTCH',p+Vector((0,0,0.0025)),0.004,0.00055,M['silver'],rot=(0,0,0),c=C_PARTS)
    for side,y in [('L',-0.010),('R',0.010)]:
        for i,x in enumerate((-0.007,-0.0023,0.0023,0.007),1):
            pin=cube(name+f'_PIN_{side}{i}',p+Vector((x,y, -0.004)),(0.001,0.001,0.003),M['silver'],C_PARTS,0.0002)
    text(name+'_MARK','UA741',p+Vector((0,0,0.003)),size=0.0045,material=M['white'])
    empty(name+'_INSERT_POINT',p+Vector((0,0,0.005)),(0,0,1)); return body

def probe(name, p1,p2,color):
    # cable from banana at p1 to probe body p2, point along p1->p2
    p1,p2=Vector(p1),Vector(p2); d=(p2-p1).normalized(); curve_wire(name+'_CABLE',[p1,p1+(p2-p1)*.5+Vector((0,0,-.012)),p2],.0017,M[color],C_LEADS)
    banana_plug(name+'_BANANA',p1,d,color)
    h=cyl(name+'_HANDLE',p2-d*.025,0.0045,0.05,M[color],c=C_LEADS); orient_to(h,d)
    tip=cyl(name+'_TIP',p2+d*.012,0.001,0.022,M['steel'],c=C_LEADS); orient_to(tip,d)
    collar=cyl(name+'_COLLAR',p2-d*.004,0.0052,0.008,M['rubber'],c=C_LEADS); orient_to(collar,d)
    empty(name+'_TIP_INSERT_POINT',p2+d*.025,d)

# Create tabletop display positions
# Resistive and semiconductor assets arranged in rows
resistor_asset('RES_2K4','2.4 kΩ',(-0.15,0.10,0.03),(M['band1'],M['band2'],M['band2'],M['band4']))
resistor_asset('RES_100K_A','100 kΩ',(-0.15,0.02,0.03),(M['band1'],M['band2'],M['yellow'],M['band4']))
resistor_asset('RES_100K_B','100 kΩ',(-0.15,-0.06,0.03),(M['band1'],M['band2'],M['yellow'],M['band4']))
ceramic_cap('CAP_0.01uF_A','0.01 μF',(-0.15,-0.14,0.03)); ceramic_cap('CAP_0.01uF_B','0.01 μF',(-0.15,-0.22,0.03))
diode('DIODE_1N4007',(0.0,0.10,0.03)); transistor('TRANSISTOR_9011',(0.0,0.01,0.03)); dip8('IC_UA741',(0.0,-0.12,0.03))
# small connector samples / leads
banana_plug('BANANA_RED',(-0.31,0.18,0.03),(1,0,0),'red'); banana_plug('BANANA_BLACK',(-0.31,0.11,0.03),(1,0,0),'black')
cable('PATCH_RED',(-0.31,0.18,0.03),(-0.24,0.45,0.03),'red')
cable('PATCH_BLUE',(-0.31,0.08,0.03),(-0.15,0.42,0.03),'blue')
cable('PATCH_YELLOW',(-0.31,-0.02,0.03),(-0.05,0.38,0.03),'yellow')
cable('BNC_COAX', (0.12,0.12,0.03),(0.35,0.31,0.03),'black',0.003,'bnc')
probe('SCOPE_PROBE_CH1',(0.12,0.03,0.03),(0.34,0.07,0.05),'yellow')
probe('MULTIMETER_RED',(0.12,-0.12,0.03),(0.35,-0.17,0.06),'red')
probe('MULTIMETER_BLACK',(0.12,-0.22,0.03),(0.35,-0.27,0.06),'black')
# labels
text('TITLE','PLUGGABLE COMPONENTS / LEADS',(-0.03,0.32,0.04),size=0.012,material=M['white'])
# floor and render
floor= cube('DISPLAY_SURFACE',(0,0,0),(0.42,0.28,0.008),mat('Surface',(0.025,0.03,0.04),0,0.45),root,0.004)
# camera
bpy.ops.object.camera_add(location=(0.28,-0.56,0.56), rotation=(radians(49),0,radians(24)))
cam=bpy.context.object; cam.name='Preview_Camera'; bpy.context.scene.camera=cam
# point camera
def look_at(o, target): o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
look_at(cam,(0,0,0.03)); cam.data.lens=52
# lights
bpy.ops.object.light_add(type='AREA', location=(0.0,-0.05,0.6)); key=bpy.context.object; key.data.energy=35; key.data.shape='DISK'; key.data.size=0.55; look_at(key,(0,0,0))
bpy.ops.object.light_add(type='AREA', location=(0.45,0.25,0.3)); fill=bpy.context.object; fill.data.energy=14; fill.data.size=0.35; look_at(fill,(0,0,0.03))
bpy.ops.object.light_add(type='AREA', location=(-0.4,0.1,0.25)); rim=bpy.context.object; rim.data.energy=8; rim.data.size=0.25; look_at(rim,(0,0,0.03))
scene=bpy.context.scene; scene.render.engine='BLENDER_EEVEE'; scene.render.resolution_x=1000; scene.render.resolution_y=720; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.filepath=os.path.join(OUT,'components_preview.png')
scene.world.color=(0.002,0.003,0.005)
# custom metadata
scene['asset_scope']='Pluggable components, cables, probes, BNC and banana leads only'
scene['units']='metric meters; dimensions are high-confidence approximations pending hardware measurement'
scene['default_wiring']='none connected to blue case'
# save
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'components_assets.blend'))
bpy.ops.render.render(write_still=True)
print('SAVED', os.path.join(OUT,'components_assets.blend'))


