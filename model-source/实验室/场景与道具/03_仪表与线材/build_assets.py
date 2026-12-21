"""Blender 5.3. Run with --background --python build_assets.py -- meter|leads|furniture [render]."""
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

OUT = Path(__file__).resolve().parent
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['meter', 'render']
MODE = ARGS[0]
S = .001
RAD = math.radians
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = 'Asset preview'
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'MILLIMETERS'
col = None
base = None
prefix = ''
assets = []

def rgb(code):
    code = code.strip('#')
    values = [int(code[i:i+2], 16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v < .04045 else ((v+.055)/1.055)**2.4 for v in values)

def material(name, code, rough=.4, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color = (*rgb(code), 1)
    p.inputs['Base Color'].default_value = m.diffuse_color
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    return m

ink = material('Ink · charcoal', '203437', .66)
teal = material('Enamel · mineral green', '426E70', .36, .24)
dark_teal = material('Seal · dark spruce', '304849', .52)
ivory = material('Enamel · warm ivory', 'E2E0CF', .44, .09)
paper = material('Dial · bleached satin', 'F8F2DB', .49)
rubber = material('Rubber · graphite black', '242B2C', .52)
black = material('Insulator · graphite', '333C3C', .38)
grip = material('Elastomer · deep warm grey', '4C5655', .48)
red = material('Insulation · oxide red', 'B53D35', .36)
red_grip = material('Overmold · dark red', '8E2D2A', .51)
yellow = material('Channel 1 · ochre', 'F5BD42', .39)
blue = material('Channel 2 · cyan', '46A5BD', .39)
nickel = material('Contacts · satin nickel', 'CED4D1', .27, .85)
chrome = material('Pin · bright nickel', 'B8C1BD', .17, .91)
gold = material('Pin · plated brass', 'CEAA59', .27, .75)
line_red = material('Scale · ferric red', '963B28', .54)
led = material('Lamp · amber', 'FFAC39', .22)
dielectric = material('Insulator · PTFE', 'EDEADA', .36)
background = material('Presentation · chalk green', '899A91', .67)

def v(p):
    return Vector(p)*S

def obj(name, data=None, loc=(0,0,0), parent='default'):
    o = bpy.data.objects.new(prefix+name, data)
    col.objects.link(o)
    o.parent = base if parent == 'default' else parent
    o.location = v(loc)
    if data is None:
        o.empty_display_type = 'PLAIN_AXES'
        o.empty_display_size = .0014
    return o

def begin(name, desc):
    global col, base, prefix
    col = bpy.data.collections.new(name)
    col.use_fake_user = True
    col.asset_mark()
    col.asset_data.description = desc
    col['origin'] = 'bottom center, metres, Z up'
    col['status'] = 'Generic teaching proxy, original geometry'
    assets.append(col)
    prefix = name.lower()+'.'
    base = obj('root', parent=None)
    base['asset_id'] = name
    return col

def stage(subjects, camloc, target, width, aspect, filename):
    global col, base, prefix
    col=bpy.data.collections.new('Preview · studio')
    scene.collection.children.link(col)
    base=None; prefix='studio.'
    for collection,position in subjects:
        scene.collection.children.link(collection)
        bpy.context.view_layer.update()
        dg=bpy.context.evaluated_depsgraph_get()
        coords=[]
        for ob in collection.objects:
            if ob.type in {'MESH','FONT','CURVE'}:
                ev=ob.evaluated_get(dg)
                rendered=ev.to_mesh()
                coords.extend(ev.matrix_world @ vertex.co for vertex in rendered.vertices)
                ev.to_mesh_clear()
        lower=Vector(tuple(min(p[i] for p in coords) for i in range(3)))
        upper=Vector(tuple(max(p[i] for p in coords) for i in range(3)))
        center=(lower+upper)*.5
        center.z=lower.z
        if MODE=='furniture': center=Vector((0,0,0))
        root=next(o for o in collection.objects if o.get('asset_id'))
        for child in root.children: child.location-=center
        collection['dimensions_mm']=[round(c*1000,2) for c in upper-lower]
        assert .005 < max(upper-lower) < (.9 if MODE=='furniture' else .4), (collection.name,upper-lower)
        collection['mesh_shift_mm']=[round(-a*1000,2) for a in center]
        print('ASSET',collection.name, list(collection['dimensions_mm']))
        if MODE=='meter':
            pass
        else:
            scene.collection.children.unlink(collection)
            inst=obj(collection.name,loc=position)
            inst.instance_type='COLLECTION'; inst.instance_collection=collection
            source_scene=bpy.data.scenes.new(collection.name)
            source_scene.unit_settings.system='METRIC'
            source_scene.collection.children.link(collection)
    box('floor',(0,0,-5.2),(4200,4200,10),background,0)
    if MODE=='furniture':
        box('table.edge',(-183,-130,80.2),(407,260,36),ivory,2)
        box('wall.panel',(189,168,313),(494,9,520),ivory,3)
    world=bpy.data.worlds.new('Soft daylight'); scene.world=world
    world.use_nodes=True
    world.node_tree.nodes['Background'].inputs[0].default_value=(.66,.73,.77,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.45
    k=1 if MODE=='meter' else 3.4
    for name,pos,power,color,size in [
        ('Key',(-410,-560,620),13,(1,.92,.8),420),
        ('Fill',(350,-130,400),7,(.76,.88,1),380),
        ('Rim',(140,320,440),12,(1,.97,.88),340)]:
        light=bpy.data.lights.new(name,'AREA'); light.shape='DISK'
        light.energy=power*k*k; light.color=color; light.size=size*S*k
        item=obj(name,light,tuple(c*k for c in pos))
        item.rotation_euler=(v(target)-item.location).to_track_quat('-Z','Y').to_euler()
    camdata=bpy.data.cameras.new('Product study'); camdata.type='ORTHO'
    camdata.ortho_scale=width*S; camdata.clip_start=.001
    cam=obj('camera',camdata,camloc)
    cam.rotation_euler=(v(target)-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=cam
    scene.render.engine='CYCLES'; scene.cycles.samples=32; scene.cycles.use_denoising=False
    scene.render.threads_mode='FIXED'; scene.render.threads=4
    scene.render.resolution_x,scene.render.resolution_y=aspect
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=-.55
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.overlay.show_overlays=False
                space.shading.color_type='MATERIAL'
                space.region_3d.view_perspective='CAMERA'
                space.region_3d.view_camera_zoom=8
    scene.render.filepath='//'+filename+'.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(filename+'.blend')),compress=True)
    if 'render' in ARGS:
        bpy.ops.render.render(write_still=True)
        if MODE=='leads':
            target=(-110,250,5)
            cam.location=v((-58,96,141))
            cam.rotation_euler=(v(target)-cam.location).to_track_quat('-Z','Y').to_euler()
            cam.data.ortho_scale=.185
            scene.render.resolution_x,scene.render.resolution_y=1200,780
            scene.cycles.samples=32
            scene.render.filepath='//Test_Leads_detail.png'
            bpy.ops.render.render(write_still=True)
        if MODE=='meter':
            cam.location=v((0,-470,86))
            cam.rotation_euler=(v((0,-50,77))-cam.location).to_track_quat('-Z','Y').to_euler()
            cam.data.ortho_scale=.25
            scene.render.resolution_x,scene.render.resolution_y=1150,750
            scene.render.filepath='//AC_Millivoltmeter_front.png'
            bpy.ops.render.render(write_still=True)

def mesh(n, verts, faces, m, loc=(0,0,0), parent='default'):
    data = bpy.data.meshes.new(prefix+n)
    data.from_pydata([v(p) for p in verts], [], faces)
    data.update()
    o = obj(n, data, loc, parent)
    data.materials.append(m)
    return o

def bevel(o, size, seg=3):
    if size:
        b = o.modifiers.new('Edge radii', 'BEVEL')
        b.width, b.segments = size*S, seg
        b.harden_normals = True
        n = o.modifiers.new('Face-weighted normals', 'WEIGHTED_NORMAL')
        n.keep_sharp = True
    return o

def box(n, p, dims, m, rad=0, parent='default'):
    x,y,z = [q/2 for q in dims]
    verts = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    faces = [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return bevel(mesh(n,verts,faces,m,p,parent),rad)

def lathe(n, profile, m, p=(0,0,0), parent='default', sides=40, tooth=0):
    # Profile winds along local +X from the cable to the contact.
    verts = []
    for x,r in profile:
        for j in range(sides):
            a = 2*math.pi*j/sides
            rr = r + (tooth if j%2 and r else 0)
            verts.append((x,rr*math.cos(a),rr*math.sin(a)))
    faces=[]
    for i in range(len(profile)-1):
        for j in range(sides):
            k=(j+1)%sides
            faces.append((i*sides+j,i*sides+k,(i+1)*sides+k,(i+1)*sides+j))
    faces.extend([tuple(reversed(range(sides))),tuple((len(profile)-1)*sides+j for j in range(sides))])
    o=mesh(n,verts,faces,m,p,parent)
    for f in o.data.polygons[:-2]:
        f.use_smooth = sides>=16 and not tooth
    return o

def cylinder(n,p,r,length,m,axis='Z',sides=40,parent='default'):
    o = lathe(n,[(-length/2,r),(length/2,r)],m,p,parent,sides)
    if axis=='Z': o.rotation_euler.y=RAD(-90)
    if axis=='Y': o.rotation_euler.z=RAD(90)
    return o

def curve(n, pts, radius, m, parent='default', smooth=True):
    d=bpy.data.curves.new(prefix+n,'CURVE')
    d.dimensions='3D'; d.resolution_u=14; d.bevel_depth=radius*S; d.bevel_resolution=3
    d.use_fill_caps=True
    if smooth:
        spline=d.splines.new('BEZIER'); spline.bezier_points.add(len(pts)-1)
        for q,p in zip(spline.bezier_points,pts):
            q.co=v(p); q.handle_left_type=q.handle_right_type='AUTO'
        if n in ('cable.jacket','ground.wire','breakout.branch'):
            floor_z=min(p[2] for p in pts)*S
            for bp in spline.bezier_points:
                if abs(bp.co.z-floor_z)<1e-7:
                    left,right=bp.handle_left.copy(),bp.handle_right.copy()
                    bp.handle_left_type=bp.handle_right_type='FREE'
                    left.z=right.z=floor_z
                    bp.handle_left=left;bp.handle_right=right
    else:
        spline=d.splines.new('POLY'); spline.points.add(len(pts)-1)
        for q,p in zip(spline.points,pts): q.co=(*v(p),1)
    o=obj(n,d,parent=parent); d.materials.append(m)
    return o

def empty(n, p, parent='default', angle=0):
    o=obj(n,loc=p,parent=parent)
    o.rotation_euler.z=RAD(angle)
    return o

def anchor(parent, name, p):
    o=empty(name,p,parent)
    o['local_tip_axis']='+X'
    return o

def textface(n, body, p, size, m, align='CENTER', top=False, parent='default'):
    d=bpy.data.curves.new(prefix+n, 'FONT'); d.body=body
    d.size=size*S; d.align_x=align; d.align_y='CENTER'; d.resolution_u=6
    o=obj(n,d,p,parent); d.materials.append(m)
    if not top: o.rotation_euler.x=RAD(90)
    return o

def front(n,x,y,z,profile,m,sides=40,tooth=0):
    o=lathe(n,profile,m,(x,y,z),sides=sides,tooth=tooth)
    o.rotation_euler.z=RAD(-90)
    return o

def banana(parent, color):
    """Unshrouded standard 4-mm spring plug."""
    lathe('plug.boot',[(0,1.5),(1,2.0),(10,3.3),(11,3.3),(14,4.0)],color,parent=parent)
    lathe('plug.grip',[(10,3.5),(13,4.5),(16,4.9),(28,4.9),(31,4),(32,2.5)],color,parent=parent)
    for i in range(4):
        lathe('plug.grip.ring',[(15+i*3,4.8),(15.3+i*3,5.13),(16+i*3,5.13),(16.4+i*3,4.8)],color,parent=parent)
    lathe('plug.contact.core',[(31.3,1.7),(42,1.7),(46,1.35),(46.7,.9)],nickel,parent=parent)
    for j in range(4):
        a=j*math.pi/2
        pts=[(x,r*math.cos(a),r*math.sin(a)) for x,r in [(32,1.54),(35,1.78),(39,1.98),(43,1.78),(45,1.44)]]
        curve('plug.spring.leaf',pts,.26,chrome,parent)
    anchor(parent,'anchor.plug_tip',(46.7,0,0))
    anchor(parent,'anchor.grip',(21,0,0)); anchor(parent,'anchor.cable_exit',(0,0,0))

def bnc_male(parent, accent=black):
    lathe('bnc.strain_relief',[(0,2.0),(1,2.6),(12,3.5),(14,4.5),(19,4.5)],rubber,parent=parent)
    for i in range(4):
        lathe('bnc.flex.rib',[(2+i*2.35,2.35+i*.19),(2.4+i*2.35,2.95+i*.19),(3.2+i*2.35,2.95+i*.19),(3.6+i*2.35,2.4+i*.19)],rubber,parent=parent)
    lathe('bnc.id',[(14.8,4.5),(15,4.75),(17,4.75),(17.4,4.5)],accent,parent=parent)
    lathe('bnc.crimp',[(18,4),(19,4.4),(24,4.4),(25.5,5.4)],chrome,parent=parent)
    lathe('bnc.lock_ring',[(24,5.4),(25,6.5),(29,6.5),(30,5.7)],nickel,parent=parent,sides=72,tooth=.27)
    lathe('bnc.bayonet.shell',[(28.7,5.8),(29.3,6.2),(34.5,6.2),(35,5.95),(35,5.15),(30.5,5.15)],chrome,parent=parent)
    lathe('bnc.dielectric',[(29,4.7),(31.8,4.7),(31.8,1.7)],dielectric,parent=parent)
    lathe('bnc.centre_pin',[(30,0.66),(34.2,.66),(35.2,.3)],gold,parent=parent)
    for i in (0,math.pi):
        pts=[]
        for x,a in [(35.0,0),(33.6,0),(32.3,.04),(31.8,.24),(31.7,.48)]:
            pts.append((x,6.16*math.cos(i+a),6.16*math.sin(i+a)))
        curve('bnc.bayonet.unlock_channel',pts,.47,ink,parent)
    for title,x in [('plug_tip',35),('grip',27),('cable_exit',0)]: anchor(parent,'anchor.'+title,(x,0,0))

def bnc_female(parent):
    lathe('socket.flange',[(0,7.4),(1.1,8.1),(2.4,8.1),(3,7.5)],nickel,parent=parent,sides=6)
    lathe('socket.shell',[(2,4.7),(4,4.9),(8,4.9),(9,4.75),(11,4.75),(11.4,4.5),(11.4,4.0),(4,4.0)],chrome,parent=parent)
    lathe('socket.insulation',[(4.2,3.9),(7.6,3.9),(7.6,1.05),(5,1.05)],dielectric,parent=parent)
    lathe('socket.contact',[(5,.98),(7.8,.98),(7.8,.61),(5.3,.61)],gold,parent=parent)
    for yy in (-4.9,4.9): cylinder('socket.bayonet_pin',(7,yy,0),.9,1.7,nickel,'Y',20,parent)
    a=anchor(parent,'anchor.socket',(7.2,0,0)); a['insertion_axis']='-X'

def screw(x,y,z):
    front('fastener.head',x,y,z,[(0,2.1),(.35,2.5),(.82,2.36)],nickel)
    for a in (30,120):
        bar=box('fastener.drive',(x,y-.84,z),(3.3,.12,.42),ink,.08)
        bar.rotation_euler.y=RAD(a)

def instrument():
    begin('INS_AC_MILLIVOLT','Analog AC millivoltmeter, generic replaceable teaching model.')
    col['nominal_full_scale_V']=[.001,.003,.01,.03,.1,.3,1,3,10]
    col['course_sine_frequency_Hz']=[100,1000,10000,50000]
    col['frequency_note']='Course checkpoints only. Hardware bandwidth and calibration await school model.'
    box('housing',(0,0,78.5),(231,200,140),teal,6.4)
    box('rear.edge.seal',(0,96.5,78.5),(231.5,7,140.4),dark_teal,2.8)
    box('rear.cover',(0,101,78.5),(226,3,135),ivory,1.5)
    box('front.cast_rim',(0,-98.8,78.8),(235,12,145),dark_teal,4.5)
    box('panel.face',(0,-104.4,79.0),(231,3.7,140),ivory,2.0)
    for x in (-91,91):
        for y in (-73,75):
            box('foot',(x,y,4.75),(27,24,9.5),rubber,3)
    for x in (-108,108):
        for z in (19,139): screw(x,-106.25,z)
    for side in (-1,1):
        for j in range(14):
            y=19+j*4.6
            box('side.cooling.louvre',(side*115.62,y,98),(1.0,2.0,31),dark_teal,.43)
        for y in (-67,75):
            cylinder('side.fixing',(side*115.55,y,43),2.3,1.25,nickel,'X')
    for j in range(16):
        box('top.cooling.louvre',(-53+j*7,63,148.75),(2.45,33,.8),dark_teal,.38)
    # Meter face and independently movable needle.
    box('meter.gasket',(-34,-107.5,86),(142,4.4,86),dark_teal,4.0)
    box('meter.bezel',(-34,-110.0,86),(139,4,83.5),black,2.5)
    dial=box('screen.main',(-34,-112.3,86),(133,1.2,77.5),paper,.9)
    # Generate six independent full-face UV islands, with front face 0..1.
    dial_uv=dial.data.uv_layers.new(name='FaceUV')
    for polygon in dial.data.polygons:
        for li,coord in zip(polygon.loop_indices,[(0,0),(1,0),(1,1),(0,1)]):
            dial_uv.data[li].uv=coord
    dial['display_type']='analog backing; neutral 0–10 / 0–3 scales'
    cx,cz=-34,49.0
    def dialp(r,a,y=-113.1):
        return(cx+r*math.sin(RAD(a)),y,cz+r*math.cos(RAD(a)))
    for r,m in [(72,ink),(59,line_red)]:
        curve('dial.scale.arc',[dialp(r,-57+114*i/60) for i in range(61)],.29,m,smooth=False)
    for steps,r,m,major in [(50,72,ink,5),(30,59,line_red,5)]:
        for i in range(steps+1):
            a=-57+114*i/steps
            dl=3.1 if i%major==0 else 1.45
            curve('dial.scale.tick',[dialp(r,a),dialp(r-dl,a)],.32 if i%major==0 else .20,m,smooth=False)
    for i in range(11):
        textface('scale.decades',str(i),dialp(65,-57+11.4*i),4.65,ink)
    for i in range(7):
        val=i/2
        label=str(int(val)) if val==int(val) else str(val)
        textface('scale.thirds',label,dialp(52,-57+19*i),3.85,line_red)
    textface('scale.unit','V ~',(-34,-113.2,80),10,ink)
    textface('scale.reading','SINE RMS',(-34,-113.2,70.8),3.5,ink)
    needle=empty('control.needle',(cx,-113.9,cz))
    needle.rotation_euler.y=RAD(34.2)
    needle['angle_at_zero_deg']=-57.; needle['angle_at_full_scale_deg']=57.
    needle['nominal_reading_V']=.8
    vert=[(-.8,0,-4),(.8,0,-4),(.25,0,71),(0,0,73.3),(-.25,0,71)]
    mesh('needle.lacquer',vert,[(0,1,2,3,4)],line_red,parent=needle)
    front('dial.movement.cover',cx,-114,cz,[(0,6.9),(1.35,7.1),(2.3,5.7)],black)
    for z in (47,125.6):
        box('lens.polished_edge',(-34,-113.3,z),(127,.8,.58),nickel,.2)
    textface('panel.title','AC MILLIVOLTMETER',(-102,-106.39,137),6,ink,'LEFT')
    textface('panel.subtitle','ANALOG MEASUREMENT',(-83,-106.4,34.8),2.8,ink,'LEFT')
    box('brand.bug',(-95,-106.45,34.8),(12,.3,2.6),teal,.12)
    textface('range.title','RANGE',(72,-106.41,132.5),5,ink)
    textface('range.volts','VOLTS  /  FULL SCALE',(72,-106.41,125),3.2,ink)
    xr,zr=72,91.0
    front('selector.boss',xr,-106.3,zr,[(0,14),(.55,14.6),(1.1,14.3)],dark_teal)
    knob=empty('knob.range',(xr,-107.2,zr))
    knob['state_angles_deg']=[-120,-90,-60,-30,0,30,60,90,120]
    knob['default_step']=6
    knob.rotation_euler.y=RAD(60)
    kn=lathe('selector.handle',[(0,11.2),(1,12.2),(9,12.2),(11,10.6)],black,parent=knob,sides=80,tooth=.42)
    kn.rotation_euler.z=RAD(-90)
    cap=lathe('selector.top',[(0,10.4),(.8,10),(1,9.5)],grip,(0,-10.8,0),knob)
    cap.rotation_euler.z=RAD(-90)
    box('selector.pointer',(0,-12.15,6.95),(1.15,.45,7.4),ivory,.18,knob)
    labels=['1m','3m','10m','30m','100m','300m','1','3','10']
    for i,t in enumerate(labels):
        a=RAD(-120+i*30)
        def sp(r):return(xr+r*math.sin(a),-106.46,zr+r*math.cos(a))
        curve('selector.tick',[sp(15.7),sp(17.8)],.34,ink,smooth=False)
        textface('selector.scale',t,sp(23.6),4.2,ink)
    # Front connections and power controls.
    for x in (42,):
        port=empty('port.ac_in',(x,-106.3,38.2),angle=-90); bnc_female(port)
        textface('input.label','INPUT',(x+5.2,-106.41,53),4.5,ink)
        textface('input.coax','BNC',(x,-106.41,24.2),3.15,ink)
    front('lamp.surround',87,-106.3,45,[(0,2.85),(.9,2.9),(1.2,2.55)],black)
    front('lamp.lens',87,-107.4,45,[(0,2.1),(.8,2.1),(1.3,1.6)],led)
    box('btn.power',(87,-108.2,32),(13.5,4.3,8.4),black,1)
    textface('power.label','POWER',(87,-106.41,21.5),3.25,ink)
    textface('unit.legend','AC   ~',(-96,-106.4,25.5),3.8,ink,'LEFT')
    textface('dial.legend','0 – 10   /   0 – 3',(-58,-106.4,25.5),3.35,ink,'LEFT')
    # Rear service panel / IEC receptacle.
    box('rear.iec.flange',(-69,104.5,47),(36,4,22),black,2)
    box('rear.iec.recess',(-69,106.6,47),(26,.8,15),ink,2)
    for x,z in [(-75,46),(-63,46),(-69,51)]: box('rear.iec.blade',(x,107.5,z),(1.1,2.2,3.3),nickel,.2)
    for i in range(8): box('rear.vent',(-9+i*6,102.7,107.5),(2.6,1,26),dark_teal,.45)
    for x in (-101,101):
        for z in (23,132): cylinder('rear.fixing',(x,103.4,z),2.2,1.3,nickel,'Y')
    hit=empty('hitbox.instrument',(0,0,76))
    hit.empty_display_type='CUBE'; hit.empty_display_size=1; hit.scale=(.1175,.109,.076)
    hit['purpose']='interaction bounds'
    return col

if MODE=='meter':
    asset=instrument()
    stage([(asset,(0,0,0))],(310,-610,243),(0,-10,72),337,(1100,800),'AC_Millivoltmeter')

def extrusion(n, outline, depth, material, parent, p=(0,0,0), axis='Y', bevel_size=.22):
    if axis=='Y':
        verts=[(x,s*depth/2,z) for s in (-1,1) for x,z in outline]
    else:
        verts=[(s*depth/2,x,z) for s in (-1,1) for x,z in outline]
    m=len(outline)
    faces=[tuple(reversed(range(m))),tuple(range(m,m*2))]
    for i in range(m): faces.append((i,(i+1)%m,m+(i+1)%m,m+i))
    if axis=='Y': faces=[tuple(reversed(face)) for face in faces]
    return bevel(mesh(n,verts,faces,material,p,parent),bevel_size,2)

def crocodile(parent, color, label=''):
    # Both stamped jaws share a local hinge axis. The upper jaw can be picked independently.
    lathe('clip.sleeve',[(0,1.5),(2,2.3),(5.5,2.9),(9,4.2),(12.5,4.7),(15,3.1)],color,parent=parent)
    hinge=empty('hinge.upper_jaw',(15.6,0,0),parent)
    hinge['local_axis']='Y'; hinge['open_angle_deg']=-20.
    top=[(-10,3.0),(-9,5),(-6,5.4),(0,3.25),(7.8,3.0),(14.5,1.7),(16.5,1.3),(16.4,.05)]
    for k in range(8): top.extend([(15.6-k*1.15,.23),(15.0-k*1.15,1.17)])
    top.extend([(6.5,1.75),(2.2,1.75),(1,-1.4),(-1.4,-1.4),(-2.1,1.55),(-8.5,2.5)])
    extrusion('clip.jaw.upper',top,3.4,nickel,hinge)
    lower=[(x+15.6,-z) for x,z in top]
    extrusion('clip.jaw.lower',lower,3.2,nickel,parent)
    cylinder('clip.hinge.pin',(15.6,0,0),1.4,5,nickel,'Y',24,parent)
    for yy in (-2.56,2.56):
        cylinder('clip.hinge.rivet',(15.6,yy,0),1.62,.4,chrome,'Y',24,parent)
    # Soft insulated grasp faces keep the serrated contacts exposed.
    boot=[(-9.7,2.79),(-9.8,4.56),(-9,5.44),(-6.2,5.74),(-1.7,4.02),(-2.4,2.9),(-7.8,3.3)]
    extrusion('clip.jaw.thumb_pad',boot,4.7,color,hinge,bevel_size=.35)
    anchor(parent,'anchor.jaw_contact',(30.5,0,0))
    anchor(parent,'anchor.grip',(9.5,0,0))
    anchor(parent,'anchor.cable_exit',(0,0,0))

def dmm(parent,color,over):
    lathe('probe.flex_boot',[(0,1.45),(2,2.0),(16,3.4),(18.5,4.8)],color,parent=parent)
    for j in range(5):
        x=3+2.45*j; r=2.24+.22*j
        lathe('probe.flex.ring',[(x,r),(x+.5,r+.4),(x+1.3,r+.4),(x+1.6,r)],color,parent=parent)
    lathe('probe.primary_grip',[(15,3.25),(19,5.2),(24,5.5),(30,5.4),(65,6.1),(72,6.45),
                                (75,7.1),(76,9.1),(78.8,9.1),(80,7.1),(82,5.5)],color,parent=parent)
    lathe('probe.overmold',[(23,5.3),(25,5.7),(47,5.75),(62,6.15),(66,6.12)],over,parent=parent)
    for i in range(6):
        x=32+4.2*i; r=5.76+.045*i
        lathe('probe.finger_groove',[(x,r),(x+.4,r+.21),(x+1.1,r+.21),(x+1.45,r)],over,parent=parent)
    lathe('probe.insulated_nose',[(79,5.6),(84,5.1),(98,3.5),(106,2.45),(109,2.33)],color,parent=parent)
    lathe('probe.steel_point',[(108,1.01),(118.8,1.01),(124.5,.06)],chrome,parent=parent)
    for title,x in [('plug_tip',124.5),('grip',51),('cable_exit',0)]: anchor(parent,'anchor.'+title,(x,0,0))

def scope_probe(parent,color):
    lathe('probe.flex',[(0,1.5),(3,2.1),(15,3.25),(19,4.1)],rubber,parent=parent)
    for j in range(5):
        x=3+2.6*j;r=2.12+.23*j
        lathe('probe.flex.rib',[(x,r),(x+.5,r+.42),(x+1.2,r+.42),(x+1.6,r)],rubber,parent=parent)
    lathe('probe.insulation',[(15,3.4),(19,4.8),(22,5.35),(45,5.55),(53,5.9),(62,5.75),
                              (71,5.5),(74,6.5),(77,6.5),(78.8,4.3),(86,4.1),(91,3.45)],grip,parent=parent)
    for x,r in [(22,5.35),(24.4,5.35),(70,5.6),(72,5.9)]:
        lathe('probe.channel_ring',[(x,r),(x+.3,r+.33),(x+1.35,r+.33),(x+1.6,r)],color,parent=parent)
    box('probe.attenuator.recess',(50,0,5.33),(23,5.2,1.05),rubber,.48,parent)
    sw=box('switch.attenuation',(53.7,0,6),(7,3.8,1.8),black,.48,parent)
    sw['step_labels']='1X, 10X'; sw['axis']='local X'; sw['travel_m']=.0074
    for xx in (-1.6,0,1.6):
        box('switch.ridge',(xx,0,.94),(.5,3,.23),grip,.08,sw)
    textface('switch.legend','1X    10X',(49,0,6.0),1.35,paper,top=True,parent=parent)
    lathe('probe.reference_barrel',[(86,4.0),(87,4.35),(91,4.35),(92,3.55)],nickel,parent=parent)
    lathe('probe.nose',[(91,3.52),(98,3.45),(110,2.3),(112,1.8)],black,parent=parent)
    lathe('probe.steel_point',[(111.5,.76),(116.4,.76),(120.2,.05)],chrome,parent=parent)
    for title,x in [('plug_tip',120.2),('ground_contact',89),('grip',57),('cable_exit',0)]:
        anchor(parent,'anchor.'+title,(x,0,0))

def cord(kind, name, color, index):
    begin(name,{'scope':'Passive scope probe with detachable ground clip and BNC plug.',
                'dmm':'DMM pointed probe to 4-mm plug.', 'banana':'Pair of spring-contact banana plugs.',
                'clip':'Insulated crocodile clip to 4-mm plug.', 'coax':'BNC male to BNC male coaxial cable.',
                'breakout':'BNC to dual insulated crocodile clips.'}[kind])
    thick=2.15 if kind in ('coax','breakout') else (1.45 if kind=='scope' else 1.57)
    # Poses share connection conventions but are individually laid out on the work surface.
    delta=(-1 if index else 1)
    first_z={'scope':6.52,'dmm':9.12,'banana':5.16,'clip':5.48,'coax':6.8,'breakout':3.78}[kind]
    second_z=6.8 if kind in ('coax','scope','breakout') else 5.16
    lead_a=(-4,-40-2*index,first_z)
    lead_b=(34,25+4*index,second_z)
    hand=empty('end.A',lead_a,angle=4+4*index)
    other=empty('end.B',lead_b,angle=-8+4*index)
    route=[lead_a,(-18,-41-3*index,first_z-2),(-62,-52-6*index,thick),
           (-110,-52+5*index,thick),(-135-4*index,-21,thick),(-124+5*index,25,thick),
           (-75+6*index,49+delta*4,thick),(-3,60+index*5,thick),(68,57+index*2,thick),
           (94+6*index,33+delta*4,thick),(87+5*index,10+delta*3,thick),(48,2,thick),
           (-16,-4-index*4,thick),(-49,3,thick),(-58,17+index*3,thick),(-45,32+index*2,thick),
           (-14,36+index*5,thick),(12,28+index*5,second_z-1.7),lead_b]
    c=curve('cable.jacket',route,thick,rubber if kind in ('scope','coax','breakout') else color)
    c['outer_diameter_m']=.002*thick
    c['pose']='resting on worktop'
    if kind=='scope':
        scope_probe(hand,color);bnc_male(other,color)
        # Ground lead follows the probe's +Y side and curls forward to the clip.
        for j in (-1,1): box('ground.saddle.tab',(88,j*3.55,0),(3.6,1.38,2.95),black,.34,hand)
        ground=empty('end.ground',(67,-13,5.48),angle=9+index*4)
        krok_start=lead_a[0]+89*math.cos(RAD(4+4*index)),lead_a[1]+89*math.sin(RAD(4+4*index)),first_z
        # Cable leaves the barrel in a broad U, away from the measured tip.
        gx,gy,gz=krok_start
        curve('ground.wire',[(gx,gy+3.8,gz),(gx-6,gy+8,gz-1.3),(gx-26,gy+10,1.05),
                             (gx-44,gy+15,1.05),(gx-47,gy+21,1.05),(gx-40,gy+24,1.5),(57,-14,4),(67,-13,5.48)],1.03,rubber)
        crocodile(ground,black)
    elif kind=='dmm':
        dmm(hand,color,red_grip if color==red else grip); banana(other,color)
    elif kind=='banana':
        banana(hand,color); banana(other,color)
    elif kind=='clip':
        crocodile(hand,color); banana(other,color)
    elif kind=='coax':
        bnc_male(hand,black); bnc_male(other,black)
    elif kind=='breakout':
        bnc_male(other,black)
        lathe('junction.mold',[(0,2.2),(2,3.1),(4,3.7),(15,3.7),(17,3.0)],black,parent=hand)
        for j,cc in [(-1,red),(1,black)]:
            yy=-41+j*12
            grip_base=(61,yy,5.48)
            curve('breakout.branch',[(12,-39+j,4),(23,-38+j*4,2.2),(37,yy-j,1.22),
                                     (49,yy-1,3.5),grip_base],1.22,cc)
            crocodile(empty('end.'+('signal' if j<0 else 'reference'),grip_base,angle=j*6),cc)
    return col

def tee():
    begin('ADAPTER_BNC_T','BNC T junction with two panel-style female ends and a male coupling stem.')
    h=8.2
    lathe('tee.barrel',[(-12,5.1),(-10,5.6),(10,5.6),(12,5.1)],nickel,(0,0,h))
    for side,ang in [(-1,180),(1,0)]:
        bnc_female(empty('end.'+('A' if side<0 else 'B'),(side*10.0,0,h),angle=ang))
    male=empty('end.stem',(0,-2,h),angle=-90)
    lathe('tee.stem',[(0,4.4),(7,4.4),(8,5.6),(10,5.6)],chrome,parent=male)
    lathe('tee.coupling_ring',[(7,5.6),(8,6.35),(12,6.35),(13,5.95)],nickel,parent=male,sides=72,tooth=.27)
    lathe('tee.lip',[(11,5.65),(12.5,6.15),(17.5,6.15),(17.5,5.08),(13,5.08)],chrome,parent=male)
    lathe('tee.insulator',[(11,4.8),(14.2,4.8),(14.2,1)],dielectric,parent=male)
    lathe('tee.pin',[(11,.64),(16.9,.64),(17.6,.27)],gold,parent=male)
    anchor(male,'anchor.plug_tip',(17.6,0,0))
    return col

def rack():
    begin('RACK_PROBE','Three-lane desktop probe rest with soft cradles.')
    for x in (-48,48):
        for y in (-28,28): box('foot',(x,y,2),(18,12,4),rubber,1.5)
    box('base',(0,0,6),(133,82,6.8),teal,3.2)
    box('lower_tray',(0,0,9.45),(113,70,1.1),dark_teal,.5)
    for x,z in [(-41,35),(40,33)]:
        top=[(-37,10),(-37,z+1),(-35,z+4),(-32,z+4)]
        for yy in (-23,0,23):
            top.extend([(yy-8,z+4),(yy-6.5,z+2)])
            for k in range(13):
                a=math.pi+k*math.pi/12
                top.append((yy+6*math.cos(a),z+1+6*math.sin(a)))
            top.extend([(yy+6.5,z+2),(yy+8,z+4)])
        top.extend([(35,z+4),(37,z+1),(37,10)])
        extrusion('cradle.support',top,6.9,ivory,base,(x,0,0),'X',.6)
        for yy in (-23,0,23):
            pp=[(x,yy+6.3*math.cos(math.pi+j*math.pi/14),z+1.4+6.3*math.sin(math.pi+j*math.pi/14)) for j in range(15)]
            for xx in (-1.8,1.8): curve('cradle.rubber_liner',[(px+xx,py,pz) for px,py,pz in pp],1.3,rubber)
    for y,m in [(-23,yellow),(0,blue),(23,grip)]:
        box('lane.index',(-56,y,10.2),(5,10,.8),m,.3)
        empty('anchor.rest',(-1,y,33))
    textface('rack.legend','PROBE  REST',(0,-41.1,6),3.5,paper)
    return col

if MODE=='leads':
    arrangement=[]
    for row,kind in enumerate(['scope','dmm','banana','clip']):
        for i,tint in enumerate(([yellow,blue] if kind=='scope' else [red,black])):
            suffix=(['CH1','CH2'] if kind=='scope' else ['RED','BLACK'])[i]
            item=cord(kind,'LEAD_'+kind.upper()+'_'+suffix,tint,i)
            arrangement.append((item,(-170+i*340,262-row*155,0)))
    arrangement.extend([(cord('coax','LEAD_BNC_PATCH',black,0),(-170,-360,0)),
                        (cord('breakout','LEAD_BNC_BREAKOUT',black,1),(170,-360,0)),
                        (tee(),(32,385,0)), (rack(),(-95,398,0))])
    stage(arrangement,(0,-440,1550),(0,4,0),925,(1400,1400),'Test_Leads')

def bar_between(name, a, b, width, thickness, mat, parent):
    start,end=Vector(a),Vector(b)
    item=box(name,(start+end)*.5,(width,thickness,(end-start).length),mat,min(width,thickness)*.21,parent)
    item.rotation_euler=(end-start).to_track_quat('Z','Y').to_euler()
    return item

def coil_spring(name, a, b, parent):
    start,end=Vector(a),Vector(b)
    axis=(end-start).normalized()
    u=axis.cross(Vector((0,1,0))).normalized()
    w=axis.cross(u)
    points=[start,start+axis*5]
    count=24*12
    for i in range(count+1):
        t=i/count
        ang=24*2*math.pi*t
        mid=start+axis*(7+((end-start).length-14)*t)
        points.append(mid+4.1*(u*math.cos(ang)+w*math.sin(ang)))
    points.extend([end-axis*5,end])
    curve(name,points,.91,nickel,parent,False)

def hinge_plate(parent,sz):
    cylinder('bearing.pivot',(0,0,0),sz,28,teal,'Y',48,parent)
    for y in (-15,15): cylinder('bearing.washer',(0,y,0),sz*.69,2.5,black,'Y',40,parent)
    cylinder('bearing.locknut',(0,17.3,0),sz*.48,3.2,nickel,'Y',6,parent)
    cylinder('bearing.cap',(0,-17.3,0),sz*.46,3.2,nickel,'Y',40,parent)
    b=box('bearing.slot',(0,-19.0,0),(sz*.51,.25,1.0),black,.09,parent)
    b.rotation_euler.y=.52

def lamp():
    begin('LAMP_CLAMP','Articulated spring-balanced task lamp with tabletop screw clamp.')
    col['origin']='desk top at the rear edge, clamping toward -Y'
    col['default_table_thickness_mm']=36
    # Clamp spans the desk edge behind y=0, its rubber top pad grazes z=0.
    box('clamp.top_pad',(0,-17,1),(43,44,2),rubber,.8)
    box('clamp.upper',(0,-11,5.8),(46,65,8.2),teal,2.1)
    box('clamp.spine',(0,12,-22),(46,13,68),teal,2.4)
    box('clamp.lower',(0,-9,-54),(45,55,9),teal,2.1)
    cylinder('clamp.adjust.boss',(0,-21,-54),9,9.5,black)
    spindle=empty('control.clamp_screw',(0,-21,-57))
    spindle['axis']='Z';spindle['travel_mm']=22
    cylinder('clamp.adjust.spindle',(0,0,-2),3.35,40,chrome,parent=spindle)
    for i in range(17):
        cylinder('clamp.thread',(0,0,-19+i*2.12),3.85,.82,nickel,parent=spindle)
    cylinder('clamp.pressure.cup',(0,0,18),11,4,nickel,parent=spindle)
    cylinder('clamp.pressure.pad',(0,0,20),10,2,rubber,parent=spindle)
    cylinder('clamp.crossbar',(0,0,-23),2.45,49,nickel,'X',24,spindle)
    for x in (-24.6,24.6): cylinder('clamp.crossbar.end',(x,0,-23),3.4,3,black,'X',24,spindle)
    swivel=empty('control.base_swivel',(0,-6,10))
    swivel['axis']='Z'
    cylinder('socket.base',(0,0,7),15,14,dark_teal,parent=swivel)
    cylinder('socket.collar',(0,0,14),14.7,3.5,nickel,parent=swivel)
    box('socket.fork',(0,0,26),(20,22,26),teal,3.0,swivel)
    low=empty('control.lower_arm',(0,0,37),swivel); low['axis']='Y'
    hinge_plate(low,12)
    for y in (-8,8):
        bar_between('link.lower.leading',(-6,y,0),(54,y,211),10,4,teal,low)
        bar_between('link.lower.trailing',(11,y,0),(72,y,211),5.5,3.2,nickel,low)
    coil_spring('spring.lower.front',(9,-11,23),(48,-11,157),low)
    coil_spring('spring.lower.rear',(9,11,23),(48,11,157),low)
    curve('wire.lower',[(0,5,-15),(10,6,2),(21,7,42),(52,7,149),(65,8,203)],1.8,rubber,low)
    upper=empty('control.upper_arm',(63,0,211),low);upper['axis']='Y'
    hinge_plate(upper,13)
    end=Vector((-207,-65,141))
    for y in (-8,8):
        bar_between('link.upper.leading',(0,y,0),end+Vector((0,y,0)),11,4,teal,upper)
        bar_between('link.upper.trailing',(3,y,11),end+Vector((3,y,11)),5,3.4,nickel,upper)
    for side in (-10,10):
        coil_spring('spring.upper',(-17,side,12),(-148,-44+side,105),upper)
    curve('wire.upper',[(0,3,-1),(-27,-1,25),(-96,-20,68),(-168,-46,122),(-207,-60,141)],1.8,rubber,upper)
    head=empty('control.shade_hinge',end,upper)
    hinge_plate(head,9.0)
    head['axis']='Y'
    fitting=empty('shade.axis',(-4,-1,0),head)
    fitting.rotation_euler=Vector((-.36,-.46,-.81)).to_track_quat('X','Z').to_euler()
    lathe('shade.socket',[(0,7),(5,10),(11,13),(27,13),(30,16)],black,parent=fitting)
    lathe('shade.neck_trim',[(18,13),(18.8,14),(21.1,14),(22,13)],nickel,parent=fitting)
    profiles=[(21,15),(22,21),(25,22),(33,23),(39,24),(46,28),(59,37),(76,48),(87,55),
              (94,59),(97,60.5),(98,61.6),(100,61.5),(100.8,60.5),(100.3,59.1),
              (97,58.7),(91,55.6),(77,46.6),(60,35.5),(47,26.5),(39,22.4),(24,20.7)]
    shade=lathe('shade.spun_shell',profiles,teal,parent=fitting,sides=96)
    shade.data.materials.append(ivory)
    for poly in shade.data.polygons[96*14:]: poly.material_index=1
    lathe('shade.rolled_lip',[(97.8,60.4),(98.1,61.9),(99.6,62.0),(100.6,60.7)],dark_teal,parent=fitting,sides=96)
    lathe('shade.lamp.socket',[(22,10),(31,12),(42,12)],dielectric,parent=fitting)
    lightmat=material('Lamp · opal glass, daylight', 'FAEFCD', .39)
    p=lightmat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Emission Color'].default_value=(*rgb('FFF3D2'),1)
    p.inputs['Emission Strength'].default_value=.65
    lathe('shade.bulb',[(39,9),(43,12),(48,13),(56,19),(64,21),(71,20),(76,17),(80,11),(82,3),(82.3,0)],
          lightmat,parent=fitting,sides=64)
    box('switch.rocker',(14,0,12.45),(9,7.2,2.5),black,1.1,fitting)
    box('switch.index',(15.8,0,13.8),(.8,3.9,.2),paper,.08,fitting)
    # A native spotlight follows the lamp head and is individually switchable.
    light=bpy.data.lights.new('Task light · warm white','SPOT'); light.energy=2.4
    light.color=(1,.89,.69);light.spot_size=RAD(90);light.spot_blend=.72;light.shadow_soft_size=.025
    o=obj('light.beam',light,(81,0,0),fitting)
    o.rotation_euler.y=-math.pi/2
    return col

def hooks():
    begin('HOOKS_WALL','Wall-mounted service lead rack with three separately removable hanging cable assemblies.')
    col['origin']='center of back mounting face, outward -Y'
    box('mount.rail',(0,-3,0),(438,6,55),teal,3)
    box('mount.return',(0,-6.7,-24.5),(435,5.2,4.8),dark_teal,1.1)
    for x in (-207,207):
        for z in (-16,16): screw(x,-6.1,z)
    for i,(x,label,clr,depth) in enumerate([(-148,'COAX',black,230),(-50,'COMMON',grip,185),
                                            (50,'SIGNAL',red,209),(148,'SPARE',None,0)]):
        box('holder.id_strip',(x,-6.38,16.2),(61,.7,13),paper,.32)
        textface('holder.label',label,(x,-6.81,16.2),6.3,ink)
        cylinder('holder.foot',(x,-7.3,-5),9,2.4,nickel,'Y')
        curve('holder.hook',[(x,-8,-5),(x,-19,-5),(x,-42,-5),(x,-48,-4),(x,-52,-.5),(x,-54,6)],4.1,nickel)
        cylinder('holder.sleeve',(x,-30,-5),4.7,21,black,'Y')
        tip=lathe('holder.end_cap',[(0,3.9),(1,4.5),(5,4.5),(6.4,3.5)],rubber,(x,-53,3.8))
        tip.rotation_euler=Vector((0,-.28,1)).to_track_quat('X','Z').to_euler()
        if clr is None:continue
        group=empty('spare.'+label.lower(),(x,0,0))
        group['pickup']='Complete removable cable'
        start=(-11,-18,-107-i*5)
        end=(19,-40,-157+i*8)
        radius=2.2 if i==0 else 1.65
        pts=[start,(-12,-18,-57),(-7,-18,-10),(0,-18,1.4)]
        # Continuous hand-coiled cable draping down; each lap occupies its own depth on the hook.
        for lap in range(3):
            h=depth-lap*11
            y=-19-6*lap; w=29+3*lap
            pts.extend([(9,y,-13),(w-3,y-2,-67),(w,y-2,-h+47),(w-6,y-1,-h+12),
                        (5,y,-h),(-w+6,y+1,-h+10),(-w,y+1,-h+46),(-w+5,y+1,-72),
                        (-12,y-1,-17),(-3,y-4,-1),(2,y-5,.9)])
        pts.extend([(12,-39,-19),(18,-41,-70),end])
        curve('spare.jacket',pts,radius,clr,group)
        for j,pt in enumerate([start,end]):
            endpart=empty('spare.end',pt,group)
            endpart.rotation_euler.y=RAD(90+(-3 if j==0 else 4))
            if i==0:bnc_male(endpart,black)
            else:banana(endpart,clr)
    return col

if MODE=='furniture':
    items=[(lamp(),(-143,0,98)),(hooks(),(190,163.45,425))]
    stage(items,(540,-1410,670),(-4,37,286),891,(1050,760),'Bench_Lamp_and_Hooks')
