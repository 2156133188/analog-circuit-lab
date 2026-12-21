"""Generate the editable metric asset library in Blender 5.3.
Run 纸面印刷.py with regular Python/Pillow and a scratch directory, then pass
the same directory to Blender after --. With no argument, uses AE_Docprints_r3 in TEMP.
"""
import bpy
from math import sin,cos,pi,exp
from mathutils import Vector
from pathlib import Path
import sys, tempfile, importlib.util
sys.dont_write_bytecode=True

BASE=Path(__file__).resolve().parent
TEX=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path(tempfile.gettempdir())/'AE_Docprints_r3'
OUT=BASE/'任务纸本与报告终端.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='全套资产'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
source={}
gallery=bpy.data.collections.new('展示摆位')
scene.collection.children.link(gallery)
current=gallery

def mesh(name,verts,faces,mat):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);current.objects.link(o)
    if mat:m.materials.append(mat)
    return o

def material(name,color,rough=.5,metal=0):
    m=bpy.data.materials.get(name)
    if m:return m
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=[int(color[i:i+2],16)/255 for i in (1,3,5)]
    rgb=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb]
    m.diffuse_color=(*rgb,1)
    p=m.node_tree.nodes.get('Principled BSDF')
    for k,val in [('Base Color',(*rgb,1)),('Roughness',rough),('Metallic',metal)]:p.inputs[k].default_value=val
    return m

def grain(m,dist,scale=850):
    nt=m.node_tree
    tc=nt.nodes.new('ShaderNodeTexCoord');noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=2
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=dist;bump.inputs['Strength'].default_value=.28
    nt.links.new(tc.outputs['Object'],noise.inputs['Vector'])
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'],nt.nodes.get('Principled BSDF').inputs['Normal'])

def printmat(key):
    name='印刷 · '+key
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=material(name,'#eeeadd',.83 if key!='terminal' else .36)
    nt=m.node_tree; tex=nt.nodes.new('ShaderNodeTexImage');img=bpy.data.images.load(str(TEX/(key+'.png')));img.name=key
    img.pack();img.filepath='//印刷/'+key+'.png';tex.image=img
    bs=nt.nodes.get('Principled BSDF')
    nt.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if key=='terminal':
        nt.links.new(tex.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.44
    return m

def box(name,xyz,dims,mat,bevel=0):
    x,y,z=[v/2 for v in dims]
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    o=mesh(name,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat);o.location=xyz
    if bevel:
        b=o.modifiers.new('Edge radius','BEVEL');b.width=bevel;b.segments=3
        b.harden_normals=True
        norm=o.modifiers.new('Face normals','WEIGHTED_NORMAL');norm.keep_sharp=True
    return o

def tube(name,points,radius,mat,cyclic=False):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=3;c.bevel_depth=radius;c.bevel_resolution=3;c.use_fill_caps=True
    s=c.splines.new('POLY');s.points.add(len(points)-1)
    for p,v in zip(s.points,points):p.co=(*v,1)
    s.use_cyclic_u=cyclic
    o=bpy.data.objects.new(name,c);current.objects.link(o);c.materials.append(mat);return o

def empty(name,xyz):
    o=bpy.data.objects.new(name,None);current.objects.link(o);o.empty_display_size=.008;o.location=xyz;return o

def quad(name,verts,mat):
    o=mesh(name,verts,[(0,1,2,3)],mat);m=o.data
    uv=m.uv_layers.new(name='Print UV')
    for i,v in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=v
    return o

def start(key):
    global current
    current=bpy.data.collections.new('DOC_'+key);source[key]=current
    current.asset_mark();current.asset_data.author='模拟电子技术实验室'
    current.asset_data.description='可编辑米制桌面资产，页顶 +Y，正面 −Y'
    current['origin']='bottom center';current['units']='m'
    return current

def inst(key,xyz,rotz=0,parent=None):
    c=source[key];o=bpy.data.objects.new('展陈 · '+key,None);(parent or gallery).objects.link(o)
    o.instance_type='COLLECTION';o.instance_collection=c;o.empty_display_size=.016;o.location=xyz;o.rotation_euler.z=rotz;return o

def page(name,w,h,z,mat,cx=0,cy=0,warp=None,thick=.00015,hinge=None,turn=False):
    nx,ny=18,12
    verts=[];faces=[];uvs=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny
            verts.append(((u-.5)*w,(v-.5)*h,warp(u,v) if warp else 0));uvs.append((u,v))
    for j in range(ny):
        for i in range(nx):
            k=j*(nx+1)+i
            faces.append((k,k+1,k+nx+2,k+nx+1))
    o=mesh(name,verts,faces,mat);o.data.materials.append(ivory)
    o.location=(cx,cy,z)
    if hinge:
        o.parent=hinge;o.location=(cx-hinge.location.x,cy-hinge.location.y,z-hinge.location.z)
    lay=o.data.uv_layers.new(name='Page face · 0–1')
    for p in o.data.polygons:
        p.use_smooth=True
        for l in p.loop_indices:lay.data[l].uv=uvs[o.data.loops[l].vertex_index]
    sol=o.modifiers.new('纸张厚度','SOLIDIFY');sol.thickness=thick;sol.offset=-1;sol.material_offset=1;sol.material_offset_rim=1
    if turn:
        o.shape_key_add(name='Basis')
        key=o.shape_key_add(name='掀起右下页角')
        key.value=0.0
        for i,v in enumerate(key.data):
            u,s=uvs[i];inset=max(0,u-.48)*max(0,.57-s)
            v.co.z+=.33*w*inset*inset*7
            v.co.x-=.09*w*inset
    return o

def boundpage(i):
    return lambda u,v:.00015*(.5+.5*sin(i*.8+v*4))*u*u+.00018*((u-.5)**2+(v-.5)**2)

def axislathe(name,profile,mat,axis='y',origin=(0,0,0),n=40):
    vertices=[];faces=[]
    for pos,r in profile:
        for j in range(n):
            a=j*2*pi/n
            if axis=='y':vertices.append((r*cos(a),pos,-r*sin(a)))
            elif axis=='x':vertices.append((pos,r*cos(a),r*sin(a)))
            else:vertices.append((r*cos(a),r*sin(a),pos))
    for k in range(len(profile)-1):
        for j in range(n):
            a=k*n+j;b=k*n+(j+1)%n;faces.append((a,b,b+n,a+n))
    faces += [tuple(reversed(range(n))),tuple(range(len(vertices)-n,len(vertices)))]
    o=mesh(name,vertices,faces,mat);o.location=origin
    for p in list(o.data.polygons)[:-2]:p.use_smooth=True
    return o

ivory=material('纸张 · 象牙白','#e7e1cf',.88)
trim=material('纸块 · 裁口','#e9e0c9',.88)
card=material('板纸芯','#b39d77',.84)
amber=material('任务夹 · 琥珀织纹','#a56736',.58)
green=material('封套 · 墨青织物','#284e50',.67)
ribbon=material('绦带 · 朱红','#ae593e',.66)
chrome=material('亮铬镀层','#d4d7cd',.23,.88)
dark=material('防滑零件','#34454b',.55)
metal=material('托盘 · 喷粉蓝灰','#486266',.46,.38)
grain(amber,.00019,1100);grain(green,.0002,1200)
titles={'01':'常用电子仪器的使用','02':'单级共射放大电路','05':'差分放大电路','08':'运算放大电路的线性应用','09':'RC 正弦波振荡电路'}
for i,k in enumerate(titles):
    for key,label in [('Task','实验任务单'),('Record','原理与数据记录')]:
        start(key+k).asset_data.description='实验 '+k+' · '+titles[k]+' · '+label
        o=page(key.lower()+'.'+k+'.paper',.210,.297,.00017,printmat(key.lower()+k),warp=boundpage(i),turn=True)
        o['course']=titles[k]

start('Clipboard02')
box('clip.back.cover',(0,0,.00165),(.236,.320,.0033),amber,.0014)
box('clip.board.core',(0,0,.00345),(.233,.316,.0016),card,.0007)
box('clip.folio.face',(0,0,.00455),(.234,.318,.00115),amber,.00055)
for x in (-.1115,-.1085):box('clip.hinge.score',(x,0,.00511),(.0005,.304,.00023),card,.0001)
for n in range(4):
    page('clip.leaf.'+str(n),.2095,.295,.00545+n*.00024,ivory,cx=.002+sin(n)*.00048,cy=-.003+cos(n)*.00075,warp=boundpage(n))
clippage=page('clip.task.insert',.210,.297,.00672,printmat('task02'),cx=.002,cy=-.003,warp=boundpage(1),turn=True)
box('clip.spring.back.plate',(.002,.135,.0077),(.087,.026,.0036),chrome,.0017)
axislathe('clip.hinge.pin',[(-.045,.0025),(.045,.0025)],chrome,'x',(.002,.143,.0115))
for x in (-.038,.038):
    axislathe('clip.rivet.'+str(x),[(0,.0034),(.0007,.0037),(.0019,.0027)],chrome,'z',(x+.002,.145,.0092))
for k in (-1,1):
    xx=.002+k*.037
    tube('clip.spring.finger',[(xx,.144,.0115),(xx+k*.003,.139,.013),(xx+k*.003,.128,.0105),(xx+k*.001,.123,.0084)],.0012,chrome)
# Stamped clamping jaw with a rolled leading edge and small rubber pads.
section=[(.121,.0079),(.1204,.0094),(.122,.0110),(.127,.0127),(.131,.0146),(.137,.014),(.139,.0122),(.136,.0116),(.130,.012)]
verts=[(x,y,z) for x in (-.044,.048) for y,z in section];n=len(section)
faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
jaw=mesh('clip.stamped.jaw',verts,faces,chrome)
edge=jaw.modifiers.new('Rolled edge','BEVEL');edge.width=.00059;edge.segments=3
for x in (-.037,.041):
    box('clip.nonmarking.tip',(x,.1214,.0079),(.014,.0041,.0023),dark,.0011)
# Fold-back hanging loop stays inside the folder outline.
tube('clip.hanging.loop',[(-.015,.139,.014),(-.015,.150,.017),(-.012,.154,.017),(0,.157,.017),(.013,.154,.017),(.016,.150,.017),(.016,.139,.014)],.00125,chrome)
empty('anchor.clip.grip',(0,-.131,.004))

start('NotebookOpen')
box('notebook.fabric.cover',(0,0,.0013),(.277,.194,.0026),green,.00117)
box('notebook.spun.spine',(0,0,.0024),(.008,.194,.0038),green,.0016)
for side,sg in [('left',-1),('right',1)]:
    cx=sg*.0685;ww=.131
    for i in range(6):
        # Nested signatures produce a tiered edge and a gently arched gutter.
        z=.0039+i*.00098
        def curve(u,v,sg=sg,i=i):
            t=u if sg<0 else 1-u
            return .0013*sin(pi*t)+.0008*(i/5)*sin(pi*t)-.00035*t**8+.00018*cos(6*v)*t
        page('notebook.signature.'+side+str(i),ww-(5-i)*.00018,.187-(5-i)*.00022,z,trim if i%2==0 else ivory,cx=cx,warp=curve,thick=.001)
    hinge=empty('hinge.notebook.'+side,(-.003 if sg<0 else .003,0,.00885))
    page('notebook.leaf.'+side,ww,.187,.00912,printmat('note_'+side),cx=cx,warp=curve,hinge=hinge,turn=True)
# Flat woven marker exits the bottom of the central sewing channel.
marker=mesh('notebook.bookmark',[(-.003,-.081,.003),(.002,-.081,.003),(.009,-.105,.001),(.006,-.102,.001),(.003,-.105,.001)],[(0,1,2,3,4)],ribbon)
s=marker.modifiers.new('织带厚度','SOLIDIFY');s.thickness=.0004
for y in (-.065,-.036,.036,.065):tube('notebook.sewn.thread',[(-.0023,y,.0086),(0,y+.0005,.0091),(.0023,y,.0086)],.00033,trim)

start('Manual')
box('manual.lower.cover',(0,0,.00105),(.146,.205,.0021),green,.0009)
box('manual.bound.paper',(0,0,.0076),(.140,.198,.011),trim,.0011)
for i in range(5):page('manual.signature.'+str(i),.140,.198,.0037+i*.00185,ivory,cx=.0005,thick=.00037)
for i in range(3):
    z=.01335+i*.00034;hinge=empty('hinge.manual.leaf.'+str(i),(-.068,0,z))
    page('manual.leaf.'+str(i),.140,.1978,z,printmat('manual'+str(2-i)),hinge=hinge,turn=True)
hinge=empty('hinge.manual.cover',(-.0715,0,.0146))
o=box('manual.front.case',(.0715,0,.0008),(.146,.205,.0016),green,.00062);o.parent=hinge
o=page('manual.front.print',.1447,.2035,.01624,printmat('manual'),hinge=hinge,thick=.00012)
coveredge=box('manual.bookcloth.spine',(-.071,0,.0083),(.003,.204,.014),green,.0014)
# Corner tab fixed to the page block, its tip projects beyond the cut edge.
box('manual.index.marker',(.053,-.100,.0078),(.007,.009,.0007),ribbon,.00032)

start('Pen')
penink=material('笔身 · 靛蓝漆','#254e65',.28,.24)
rubber=material('笔握 · 热塑橡胶','#343e41',.55)
brass=material('笔 · 拉丝镍','#b6bbad',.29,.75)
axis=(0,0,.0058)
axislathe('pen.ink.tip',[(-.071,.00027),(-.0688,.00075),(-.066,.0008)],chrome,origin=axis)
axislathe('pen.nose',[(-.067,.00074),(-.064,.0017),(-.055,.00415),(-.053,.0043)],brass,origin=axis)
axislathe('pen.ribbed.grip',[(-.054,.004),(-.052,.0046),(-.047,.0053),(-.027,.00565),(-.020,.0053),(-.019,.0049)],rubber,origin=axis)
for i in range(7):
    y=-.048+i*.0032;r=.00515+min(1,i*.27)*.00037
    axislathe('pen.siping',[(y-.00035,r),(y,r+.00019),(y+.00035,r)],dark,origin=axis)
axislathe('pen.body',[(-.020,.00495),(-.018,.0052),(.036,.00495),(.055,.00451),(.061,.00415)],penink,origin=axis)
for y,r in ((-.018,.0052),(.051,.00468),(.060,.0043)):
    axislathe('pen.barrel.trim',[(y-.0008,r),(y-.0003,r+.00019),(y+.00065,r)],brass,origin=axis)
axislathe('pen.click.plunger',[(.059,.0032),(.0683,.00313),(.070,.0026),(.0706,.0017)],brass,origin=axis)
clip=mesh('pen.folded.pocket.clip',[(-.0023,.058,.0100),(.0023,.058,.0100),(-.0024,.053,.0134),(.0024,.053,.0134),(-.0019,.026,.0135),(.0019,.026,.0135),(-.00155,.024,.0114),(.00155,.024,.0114)],[(0,1,3,2),(2,3,5,4),(4,5,7,6)],chrome)
s=clip.modifiers.new('冲压钢片','SOLIDIFY');s.thickness=.00063
e=clip.modifiers.new('抛光边缘','BEVEL');e.width=.0003;e.segments=3

start('Tray')
box('tray.bottom',(0,0,.007),(.237,.314,.0036),metal,.00165)
for x in (-.101,.101):
    for y in (-.135,.135):axislathe('tray.pad',[(0,.008),(.0007,.009),(.0049,.009),(.0056,.0077)],dark,'z',(x,y,0))
# Smooth longitudinal rails dip toward the front so a paper stack is easy to grip.
def sideheight(y):
    t=max(0,min(1,(y+.152)/.108));return .024+.035*t*t*(3-2*t)
for sg in (-1,1):
    path=[(sg*.120,-.154+i*.306/36,sideheight(-.154+i*.306/36)) for i in range(37)]
    tube('tray.powder.rim',path,.0019,metal)
    for i in range(16):
        y=-.144+i*.019
        tube('tray.side.weld',[(sg*.115,y,.0086),(sg*.116,y,.015),(sg*.120,y,sideheight(y))],.00086,metal)
    for z in (.017,.026,.035,.044):
        rail=[p for p in path if p[2]>z+.001]
        if rail:tube('tray.longitudinal.wire',[(x,y,z) for x,y,_ in rail],.00072,metal)
for y,z in [(-.154,.024),(.152,.059)]:
    tube('tray.crossbar',[(-.120,y,z),(.120,y,z)],.0019,metal)
    for i in range(15):
        x=-.112+i*.016
        tube('tray.end.weld',[(x,y*.98,.0085),(x,y,z)],.00081,metal)
    for zz in (.017,.027,.038,.047):
        if zz<z-.003:tube('tray.end.crosswire',[(-.119,y,zz),(.119,y,zz)],.0007,metal)
# One slim report sleeve rests inside the removable tray.
sleeve=material('收纳 · 牛皮纸封套','#ae9673',.79)
box('tray.report.sleeve',(0,0,.0098),(.219,.299,.002),sleeve,.00085)
page('tray.front.report',.21,.292,.01148,printmat('record02'),warp=boundpage(5),turn=True)
empty('anchor.tray.front',(0,-.15,.025))

start('Terminal')
spec=importlib.util.spec_from_file_location('terminal_geometry',BASE/'terminal_geometry.py')
term=importlib.util.module_from_spec(spec);spec.loader.exec_module(term)
term.build_terminal(dict(box=box,mesh=mesh,tube=tube,material=material,quad=quad,empty=empty,printmat=printmat))

# Editable source collections have their own scenes; the overview uses collection instances.
for key,asset in source.items():
    editor=bpy.data.scenes.new('单件 · '+key)
    editor.unit_settings.system='METRIC';editor.collection.children.link(asset)
    editor.world=scene.world

for i,k in enumerate(titles):
    inst('Task'+k,(-.59+i*.288,.472,0));inst('Record'+k,(-.59+i*.288,.134,0))
for name,xyz,ang in [('Clipboard02',(-.61,-.294,0),-.07),('NotebookOpen',(-.337,-.30,0),.055),('Pen',(-.164,-.30,0),-.11),
                     ('Manual',(-.045,-.255,0),.035),('Tray',(.188,-.29,0),.025),('Terminal',(.581,-.359,0),.055)]:
    inst(name,xyz,ang)
current=gallery
surface=material('陈列 · 实验台面','#9caaa2',.66)
box('陈列台',(0,.01,-.017),(1.69,1.34,.033),surface,.014)
world=bpy.data.worlds.new('棚光');scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.80,.85,.87,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.28
def area(name,pos,power,size,color):
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=color
    o=bpy.data.objects.new(name,data);gallery.objects.link(o);o.location=pos;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('柔光 · 左侧',(-1.2,-.4,1.8),55,1.3,(1,.94,.85));area('柔光 · 右侧',(.9,.45,1.4),33,1.0,(.81,.89,1))
def camera(name,loc,target,extent):
    d=bpy.data.cameras.new(name);d.type='ORTHO';d.ortho_scale=extent;d.clip_start=.001
    o=bpy.data.objects.new(name,d);gallery.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
scene.camera=camera('相机 · 纸本与终端',(0,-1.06,2.75),(0,.010,.025),1.99)
camera('相机 · 实验二纸本',(-.575,-.620,.78),(-.588,-.285,.001),.37)
camera('相机 · 提交终端',(.72,-.92,.53),(.565,-.368,.19),.55)
scene.render.resolution_x=1750;scene.render.resolution_y=1100;scene.render.resolution_percentage=100
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        sp=a.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.shading.color_type='MATERIAL';sp.shading.type='MATERIAL';sp.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True)
print('SAVED',OUT, len(source),'assets;',len(bpy.data.images),'images')

