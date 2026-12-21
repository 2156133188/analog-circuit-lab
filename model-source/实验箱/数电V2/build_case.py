"""Build the V2.0 teaching apparatus in Blender. All construction dimensions below are mm.
The reference photograph coordinates, port wiring and graphics are editable in layout.py.
"""
import bpy,sys,math,collections
from pathlib import Path
from mathutils import Matrix,Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from layout import *
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
def material(name, rgb,metal=0,rough=.42):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    return m
chrome=material('Nickel • satin contact rims',(.56,.58,.57),.82,.25)
bright=material('Aluminium • polished bevels',(.68,.71,.73),.85,.23)
brass=material('Phosphor bronze • recessed sleeves',(.38,.219,.075),.76,.32)
dark=material('Carbon • connector bores',(.008,.010,.009),.03,.43)
black=material('Phenolic • molded black',(.023,.026,.025),.06,.36)
rubber=material('ABS • graphite sidewalls',(.046,.051,.049),.06,.51)
blue=material('Blue enamel • plate edges',(.012,.083,.21),.18,.30)
trim=material('Aluminium • extruded frame',(.35,.38,.39),.82,.37)
ivory=material('Display • ceramic carrier',(.59,.61,.52),.04,.46)
blank=material('Segment lens • cold grey',(.44,.43,.36),.04,.43)
white=material('POM • markings and button tips',(.80,.79,.67),.03,.45)
silver=material('Knobs • turned aluminium',(.48,.49,.46),.73,.30)
red=material('ABS • DIP switch pack',(.51,.026,.023),.02,.45)
lens={k:material('LED lens • '+k,v,.11,.20) for k,v in {'red':(.54,.013,.011),'green':(.036,.44,.087),'amber':(.75,.46,.019)}.items()}
printmat=material('V2.0 • screen printed blue panel',(.1,.3,.55),.13,.39)
tex=printmat.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(HERE/'面板丝印.png'));tex.image.pack()
printmat.node_tree.links.new(tex.outputs['Color'],printmat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
# Geometry is built in functional groups, but material faces share a draw call on export.
buckets={}; centers={}; group='01_Carry_case';moving=None
def bucket(mat):
    key=moving or group
    if key not in buckets:buckets[key]={'v':[],'f':[],'m':[],'smooth':[]}
    return buckets[key]
def geom(mat,verts,faces,smooth=False):
    b=bucket(mat);s=len(b['v']);b['v'].extend(verts);b['f'].extend(tuple(s+i for i in f) for f in faces)
    b['m'].extend([mat]*len(faces));b['smooth'].extend([smooth]*len(faces))
def plate(mat,pts,z0,z1):
    n=len(pts)
    v=[(x,y,z) for z in (z0,z1) for x,y in pts]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    geom(mat,v,faces)
def box3(mat,x,y,z,dx,dy,dz,r=0):
    r=min(r,dx/2,dy/2)
    if r:
        pts=[]
        for cx,cy,a in [(x+dx/2-r,y+dy/2-r,0),(x-dx/2+r,y+dy/2-r,90),(x-dx/2+r,y-dy/2+r,180),(x+dx/2-r,y-dy/2+r,270)]:
            for off in (0,30,60,90):
                t=math.radians(a+off);pts.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    else: pts=[(x-dx/2,y-dy/2),(x+dx/2,y-dy/2),(x+dx/2,y+dy/2),(x-dx/2,y+dy/2)]
    plate(mat,pts,z-dz/2,z+dz/2)
def lathe(mat,x,y,profile,n=16,groove=False):
    # Link profile rings, including the inner wall and blind bottom of jack sockets.
    verts=[]
    for r,z in profile:
        for i in range(n):
            a=math.tau*i/n;ra=r*(.92 if groove and i%2==1 else 1)
            verts.append((x+ra*math.cos(a),y+ra*math.sin(a),z))
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
    geom(mat,verts,faces,True)
def disk(mat,x,y,z,r,h,n=16):
    lathe(mat,x,y,[(.001,z),(r,z),(r,z+h),(.001,z+h)],n)
def xy(e): return e['x']*1000,-e['z']*1000
def at(px,py):return xy(xyz(px,py,0))
def dyn(name,x,y,z):
    global moving
    moving=name;centers[name]=(x,y,z)
def stop():
    global moving
    moving=None
def screw(x,y,z,r=1.5):
    lathe(chrome,x,y,[(r*.8,z),(r,z+.25),(r*.86,z+.62),(.001,z+.62)],12)
    box3(dark,x,y,z+.64,r*1.16,r*.23,.05);box3(dark,x,y,z+.64,r*.23,r*1.16,.05)
def solid_frame(mat,x,y,w,d,l,z,h):
    box3(mat,x,y+d/2-l/2,z,w,l,h,l*.17);box3(mat,x,y-d/2+l/2,z,w,l,h,l*.17)
    box3(mat,x-w/2+l/2,y,z,l,d-2*l,h);box3(mat,x+w/2-l/2,y,z,l,d-2*l,h)
deckw=W*SCALE;deckd=H*SCALE
for x in (-163,163):
    for y in (-132,132):disk(rubber,x,y,0,9,4)
box3(rubber,0,0,25,386,317,44,7)
# Plywood covered in textured ABS, aluminium angle rails, top flush gasket.
for z in (7,39,47.6):
    solid_frame(trim,0,0,389,320,3.8,z,3)
for z in (5.8,42,50.2):
    solid_frame(bright,0,0,390,321,2.1,z,1.4)
solid_frame(black,0,0,378,306,3.1,50.9,2.5)
box3(blue,0,0,51,deckw,deckd,1.9,2.2)
for x in (-190,190):
    for y in (-155,155):
        box3(trim,x,y,27,8.8,9.2,43,2.4)
        box3(bright,x,y,5.4,9.9,10,4.5,2.5)
        box3(bright,x,y,49.5,10,10.4,4.2,3)
for x in (-133,133):
    box3(chrome,x,-160.8,34,17,2.7,18,1.6)
    box3(bright,x,-162,35,11.5,2.5,13,1.3)
    box3(dark,x,-163.3,34,6,1,5,1)
    for dx in (-5.5,5.5):box3(bright,x+dx,-163.5,42,1.2,1.4,6)
    box3(chrome,x,-163.5,45,12.2,1.4,1.3)
    box3(chrome,x,159,38,20,3,12,1.5)
for x in (-51,51):
    box3(chrome,x,-161,27,14,3,12,2)
    box3(black,x,-168,25,8,15,9,3)
box3(black,0,-175,25,110,11,10,4)
for x in (-deckw*.48,0,deckw*.48):
    for y in (-deckd*.486,deckd*.486):screw(x,y,52,1.3)
for x in (-deckw*.488,deckw*.488):screw(x,0,52)
# The silk print is a mapped enamel surface, separate from the solid components.
mesh=bpy.data.meshes.new('Printed enamel top');ww,dd=deckw*.0005,deckd*.0005
mesh.from_pydata([(-ww,-dd,.052),(ww,-dd,.052),(ww,dd,.052),(-ww,dd,.052)],[],[(0,1,2,3)]);mesh.update()
obj=bpy.data.objects.new('Printed V2.0 panel',mesh);sc.collection.objects.link(obj);mesh.materials.append(printmat)
uvs=mesh.uv_layers.new(name='Panel print')
for loop,uv in zip(mesh.loops,[(0,0),(1,0),(1,1),(0,1)]):uvs.data[loop.index].uv=uv
# Jack barrels: dark centre, rounded plated lip, bronze contact well, recessed bore.
for e in ports:
    group='03_Jacks_'+e['zone'];x,y=xy(e)
    lathe(dark,x,y,[(2.55,52.06),(2.68,52.18),(2.55,52.43),(1.25,52.43)],14)
    lathe(chrome,x,y,[(2.40,52.16),(2.62,52.43),(2.62,53.28),(2.36,54.11),(2.03,54.35),(1.37,54.35),(1.19,54.02)],18)
    lathe(brass,x,y,[(1.19,54.02),(1.06,53.74),(.98,52.45)],14)
    disk(dark,x,y,52.34,1.06,.10,12)
# Plated through-holes and the two fixed metal test loops beside the rail distribution.
group='03_Auxiliary_solder_eyes'
for px,py,r,width,col in circles:
    if r>5:continue
    x,y=at(px,py);radius=r*.219
    lathe(brass,x,y,[(radius,52.09),(radius,52.24),(radius*.55,52.24),(radius*.48,52.07)],10)
    disk(dark,x,y,52.05,radius*.48,.06,8)
for px in (453,1666):
    x,y=at(px,237)
    for dy in (-4.5,4.5):
        disk(chrome,x,y+dy,52,1.1,1.25,12)
        box3(chrome,x,y+dy,53.6,1.1,1.0,2.5,.3)
    box3(chrome,x,y,54.7,1.15,9.8,.95,.5)
# Machine-pin sockets with two hollow contact rails and a central open well.
def dip(x,y,n,wide,top=58,loaded=False):
    length=(n//2-1)*2.54+3.1
    for s in (-1,1):
        box3(black,x,y+s*wide/2,top-2.4,length,2.8,4.8,.55)
        for j in range(n//2):
            px=x+(j-(n//2-1)/2)*2.54
            lathe(chrome,px,y+s*wide/2,[(1,top),(1.02,top+.16),(.69,top+.21),(.54,top+.08)],9)
            disk(dark,px,y+s*wide/2,top+.01,.57,.06,8)
    for s in (-1,1):
        box3(black,x+s*(length-1.35)/2,y,top-3.75,1.35,wide,2.0,.34)
    box3(black,x,y,top-3.95,1.65,wide,1.55,.28)
    if loaded:
        box3(black,x,y,top+1.13,length+.45,wide-1,2.75,.75)
        for side in (-1,1):
            for j in range(n//2):
                px=x+(j-(n//2-1)/2)*2.54
                box3(chrome,px,y+side*wide*.48,top+.48,.67,1.7,1.4,.14)
        disk(dark,x-length*.37,y-wide*.29,top+2.52,.56,.06,12)
for e in sockets:
    group='04_Expansion_'+e['id'];x,y=xy(e)
    dip(x,y,e['pins'],e['bodyWidth']*1000)
# Decoders are installed on raised 16-contact sockets; U2 and U5 appear unpopulated in individual shots.
for j,px in enumerate(display_x,1):
    group='05_Display_decoder_'+str(j);x,y=at(px+14,82);dip(x,y,16,7.62,56.8,True)
for px,py,n in ((442,1092,8),(584,1119,16),(716,1119,16)):
    group='07_Pulse_IC';x,y=at(px,py);dip(x,y,n,7.62,55,True)
# Source header, polarization slot and recessed spring pins.
group='08_DC_input';x,y=at(60,1030)
box3(black,x,y,54.8,21,9,5.6,.75)
box3(dark,x,y-.8,57.64,18.9,6.6,.15,.5)
for dx in table(-6.35,6.35,6):
    for dy in (-1.27,1.27):box3(brass,x+dx,y+dy-.8,57.9,.53,.53,.84,.13)
# Buzzer body + central acoustic opening.
group='09_Alarm_buzzer';x,y=at(976,971)
lathe(black,x,y,[(.01,52),(7.3,52),(7.3,53.3),(6.8,53.6),(6.6,60.4),(6.1,61.0),(1.6,61.0),(1.4,60.4)],28)
disk(dark,x,y,59.9,1.6,.1,16)
# DIP package at clock bank; the tiny ivory toggles move independently.
group='10_Switch_bank';x,y=at(441,1167)
box3(red,x,y,54.6,12.3,9.8,5.1,.7)
for idx,e in enumerate(controls):
    key=e['id'];x,y=xy(e);h=e['y']*1000
    group='11_Controls_'+e['kind']
    if key.startswith('SW'):
        box3(black,x,y,54.2,8.6,13.4,4.4,.8)
        box3(chrome,x,y,56.7,7.4,12.4,1.6,.7)
        box3(dark,x,y,57.55,4.9,8.8,.24,.4)
        for sx in (-1,1):box3(bright,x+sx*3.15,y,58,1,11.2,1.2,.2)
        dyn(e['node'],x,y,57.6)
        box3(black,x,y-1.65,59.4,3.9,7.4,3.7,.6)
        for dy in (-3,-2,-1):box3(rubber,x,y+dy,61.3,3.6,.30,.25)
        stop()
    elif key.startswith('CLK.K'):
        box3(dark,x,y,57.3,2.1,5,.21,.23)
        dyn(e['node'],x,y,58);box3(white,x,y-1.1,58.05,1.5,2.45,1.58,.28);stop()
    elif key=='POWER':
        box3(black,x,y,54.6,18,24,5.2,1.4)
        box3(dark,x,y,57.1,15.8,20.1,1.1,.8)
        dyn(e['node'],x,y,58)
        box3(rubber,x,y,58.9,14.2,19.1,4.3,1.3)
        box3(white,x,y+4.1,61.08,.42,2.5,.15)
        lathe(white,x,y-4.3,[(1.22,61.1),(1.22,61.18),(.88,61.18),(.88,61.1)],16)
        stop()
    elif key.startswith('PULSE'):
        box3(black,x,y,55.2,18.4,12.1,6.4,.95)
        dyn(e['node'],x,y,59)
        box3(rubber,x,y,59.5,16.4,10.2,3,.82)
        box3(white,x,y-2.9,61.06,2.9,3.5,.54,.5);stop()
    else:
        large=key=='CLK.FREQ';r=5.9 if large else 4.65
        lathe(bright,x,y,[(.02,52),(r+1.6,52),(r+1.6,52.5),(r,52.7)],22)
        lathe(chrome,x,y,[(r*1.12,52.7),(r*1.05,54.7),(r*.8,54.9)],6)
        dyn(e['node'],x,y,54)
        lathe(silver,x,y,[(r*.80,54.5),(r,55),(r*1.02,64),(r*.95,65)],36,groove=True)
        lathe(bright,x,y,[(r*.95,65),(r*.82,65.3),(.01,65.3)],28)
        box3(dark,x,y+r*.55,65.31,.35,r*.62,.05,.12);stop()
# Each indicator is an independent material target; segment XY comes from the same layout as socket patches.
for e in indicators:
    key=e['id'];x,y=xy(e)
    if e['kind']!='display':
        r=2.5 if key.startswith('LED') else 2.75
        group='12_Indicator_collars';disk(black,x,y,52.0,r+.36,.48,14)
        dyn(e['node'],x,y,52.5)
        lathe(lens[e['tint']],x,y,[(r+.18,52.4),(r+.18,53.0),(r,53.1),(r,55.9),(r*.87,57.1),(r*.55,57.85),(.02,58.2)],16);stop()
        continue
    group='13_Seven_segment_carriers'
    box3(ivory,x,y,55.1,13.9,21.0,6.2,.69)
    dyn(e['node'],x,y,58.3);box3(black,x,y,58.35,13.15,20.15,1,.48);stop()
    for seg,(dx,dy,a) in {'a':(0,6.5,0),'g':(0,0,0),'d':(0,-6.5,0),
          'b':(3.7,3.25,1),'c':(3.7,-3.25,1),'f':(-3.7,3.25,1),'e':(-3.7,-3.25,1),'dp':(5.15,-7.25,0)}.items():
        sx=x+dx+dy*.065;sy=y+dy
        dyn(e['segments'][seg],sx,sy,58.9)
        if seg=='dp':disk(blank,sx,sy,58.88,.7,.11,12)
        else:
            length=6.25 if not a else 5.7;w=.92
            poly=[(-length/2,0),(-length/2+w*.7,-w),(length/2-w*.7,-w),(length/2,0),(length/2-w*.7,w),(-length/2+w*.7,w)]
            pts=[(sx+(v if a else u),sy+(-u if a else v)) for u,v in poly]
            plate(blank,pts,58.87,59.01)
        stop()
# Meshes/animations use metres and movable nodes have local pivots.
def make(name,b):
    origin=centers.get(name,(0,0,0))
    me=bpy.data.meshes.new(name)
    me.from_pydata([tuple((p[k]-origin[k])*.001 for k in range(3)) for p in b['v']],[],b['f'])
    mats=dict.fromkeys(b['m'])
    index={m:i for i,m in enumerate(mats)}
    for m in mats:me.materials.append(m)
    for f,m,s in zip(me.polygons,b['m'],b['smooth']):f.material_index=index[m];f.use_smooth=s
    me.update()
    ob=bpy.data.objects.new(name,me);ob.location=tuple(c*.001 for c in origin)
    sc.collection.objects.link(ob)
for name,b in buckets.items():make(name,b)
sc['产品']='数字电路实验系统 V2.0'
sc['资料']='三张原始实验室照片。封装/丝印按正俯视和左右特写联合定位；设备外廓、深度为估算。'
sc['端口清单']='game/assets/real-case/panel.json'
# Set the saved editing viewport to an overhead three-quarter view.
from mathutils import Euler
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active;s.region_3d.view_distance=.55;s.region_3d.view_location=(0,0,.036)
            s.region_3d.view_rotation=Euler((math.radians(18),0,0)).to_quaternion();s.region_3d.view_perspective='ORTHO'
            s.shading.type='MATERIAL';s.overlay.show_floor=False;s.overlay.show_extras=False
sc.render.engine='CYCLES';sc.cycles.samples=48
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'数字电路实验系统_V2.0.blend'),compress=True)
# Merge only the static geometry by material for the interactive export, leaving the editable grouped .blend intact.
rigid=[o for o in list(sc.objects) if o.type=='MESH' and o.name not in centers and o!=obj]
bpy.ops.object.select_all(action='DESELECT')
for o in rigid:o.select_set(True)
bpy.context.view_layer.objects.active=rigid[0];bpy.ops.object.join();bpy.context.object.name='Enclosure_and_fixed_hardware'
bpy.ops.export_scene.gltf(filepath=str(WEB/'case.glb'),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False,export_texcoords=True,export_materials='EXPORT')
export()

