"""Editable classroom fit-out over the approved 8 x 6 m room plan."""
import sys,math,bpy,random
from pathlib import Path
from mathutils import Vector,Matrix
D=Path(__file__).resolve().parent;ROOT=D.parent;sys.path.insert(0,str(ROOT));sys.dont_write_bytecode=True
src=ROOT.parent/'实验室草模评审'/'沉浸细节_v02'/'实验室与工位_沉浸细节.blend'
bpy.ops.wm.open_mainfile(filepath=str(src))
import modelkit as k
from modelkit import box,bar,wire,cyl,lathe,group,text,pi
S=bpy.context.scene;R=pi/180
S.name='模拟电子技术实验室 · 上午课'
old=list(bpy.data.collections);arch,desks,props,devices,views,lesson,paper,views2=old[:8]
def remove(o):bpy.data.objects.remove(o,do_unlink=True)
def recol(o,m):o.data.materials.clear();o.data.materials.append(m)
def coll(n):return group(n)
def newmat(n,c,r,metal=0,g=0,scale=120):return k.mat(n,c,r,metal,g,scale)
wall=newmat('Warm mineral plaster',(.69,.656,.555),.83,0,.055,155)
enamel=newmat('Lower wall · pale sage',(.285,.375,.321),.57,0,.060,146)
trim=newmat('Skirting · charcoal olive',(.081,.106,.091),.47,0,.18,300)
steel=newmat('Frame · enamelled spruce',(.100,.167,.163),.36,.40,.13,490)
dark=newmat('Matte anthracite',(.046,.057,.056),.40,.25,.16,450)
black=newmat('Black rubber',(.019,.025,.025),.65,0,.22,950)
metal=newmat('Brushed aluminium',(.50,.53,.51),.30,.77,.13,700)
cream=newmat('Linen paint',(.72,.70,.59),.49,.12,.07,450)
oak=newmat('Birch plywood end grain',(.43,.28,.15),.40,0,.45,260)
top=newmat('Phenolic laminate',(.171,.200,.181),.33,.09,.12,900)
wood=newmat('Oiled seat · beech',(.40,.215,.090),.40,0,.32,170)
teal=newmat('ESD nitrile · muted green',(.100,.235,.187),.64,0,.19,1250)
ochre=newmat('Brass ochre',(.56,.30,.069),.41,.22,.07,440)
ink=newmat('Sign ink · pine',(.043,.091,.081),.43)
paperwhite=newmat('Lettering · porcelain',(.83,.814,.702),.53)
glass=newmat('Optical glass',(.75,.86,.85),.14)
tree=glass.node_tree;out=tree.nodes.get('Material Output');trans=tree.nodes.new('ShaderNodeBsdfTransparent');mix=tree.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.045
tree.links.new(trans.outputs[0],mix.inputs[1]);tree.links.new(tree.nodes.get('Principled BSDF').outputs[0],mix.inputs[2]);tree.links.new(mix.outputs[0],out.inputs[0])
stone=newmat('Terrazzo · fine basalt and cream chips',(.36,.369,.333),.48,0,.23,580)
tn=stone.node_tree;tc=tn.nodes.new('ShaderNodeTexCoord');v=tn.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=185;tn.links.new(tc.outputs['Object'],v.inputs['Vector'])
r=tn.nodes.new('ShaderNodeValToRGB');rr=r.color_ramp;rr.elements[0].position=.13;rr.elements[0].color=(.11,.121,.114,1);rr.elements[1].position=.76;rr.elements[1].color=(.36,.355,.304,1)
for pos,col in [(.26,(.21,.215,.197)),(.36,(.47,.46,.406)),(.49,(.405,.401,.354))]: e=rr.elements.new(pos);e.color=(*col,1)
tn.links.new(v.outputs['Distance'],r.inputs[0]);tn.links.new(r.outputs[0],tn.nodes.get('Principled BSDF').inputs['Base Color'])
font=bpy.data.fonts.get('Microsoft YaHei Regular') or bpy.data.fonts.load('C:/Windows/Fonts/Deng.ttf')
def sign(t,p,size,m=paperwhite,align='CENTER',rot=(pi/2,0,0)):
    return text('Print · '+t,t,p,size,m,rot,align,font)
def ring(n,pts,rad,m):return wire(n,pts,rad,m,False,True)
for o in list(props.objects):
    if '工作垫' in o.name:recol(o,teal)
    else:remove(o)
for o in list(paper.objects):
    if '后排' not in o.name:remove(o)
for o in list(desks.objects):remove(o)
for o in list(arch.objects):
    if '地面' in o.name:recol(o,stone)
    elif any(t in o.name for t in ['踢脚','顶灯','蓝色玻璃','门扇']):remove(o)
    elif any(t in o.name for t in ['窗框','窗台','窗竖框','窗横框']):recol(o,cream)
    else:recol(o,wall)
for objname in ('窗上墙','窗下墙'):
    side=bpy.data.objects[objname];side.location.y=-.14;side.dimensions.y=3.88
room=coll('ENV 01 · 窗门、墙裙与照明')
for x,y,dx,dy in [(0,2.973,8,.035),(3.968,0,.035,6),(-.515,-2.97,6.96,.035)]:
    box('Durable lower wall finish',(x,y,.575),(dx,dy,1.15),enamel)
    box('Dado top cap',(x,y,1.153),(dx+.008,dy+.008,.012),trim,.002)
    box('Stone skirting',(x,y,.055),(dx+.009,dy+.009,.11),trim,.003)
box('Window wall lower finish',(-3.968,0,.43),(.035,5.96,.86),enamel)
box('Window skirting',(-3.947,0,.055),(.040,6,.11),trim,.003)
for i in range(-3,4):box('Terrazzo divider',(i,0,.00048),(.0022,5.98,.00096),metal)
for j in range(-2,3):box('Terrazzo divider',(0,j,.00061),(7.98,.0022,.001),metal)
# Individually framed sliding panes, rail, keeper, and grip.
for j,(a,b) in enumerate([(-2.062,-1.13),(-1.07,-.01),(.05,1.101),(1.155,1.79)]):
    yy=(a+b)/2;w=b-a
    box('Clear glazing',(-3.983,yy,1.68),(.004,w,1.53),glass)
    for z in [.946,1.719,2.46]:box('Sash runner',(-3.932,yy,z),(.025,w,.017),metal,.002)
    for y in [a+.009,b-.009]:box('Sliding sash',(-3.929,y,1.70),(.028,.021,1.51),metal,.002)
    box('Latch plate',(-3.91,a+.049,1.55),(.015,.037,.078),metal,.003);bar('Latch lever',(-3.905,a+.045,1.57),(-3.875,a+.052,1.527),.0055,dark)
box('Polished stone sill',(-3.88,-.14,.915),(.36,4.23,.032),stone,.005)
for x in [3.05,3.96]:box('Door jamb',(x,-2.969,1.101),(.058,.139,2.20),steel,.003)
box('Door lintel',(3.504,-2.969,2.20),(.964,.139,.062),steel,.003)
door=coll('ENV 02 · 入口与门五金')
# Open leaf faces the inside of the room. Narrow vision panel is an actual opening.
for y,h,w,z in [(-2.528,.94,.885,.47),(-2.528,.23,.885,2.037),(-2.823,.984,.296,1.433),(-2.233,.984,.296,1.433)]:
    box('Door leaf laminate',(3.91,y,z),(.050,w,h),enamel,.004)
box('Door vision glass',(3.91,-2.528,1.433),(.007,.29,.975),glass)
for y in [-2.675,-2.381]:box('Vision frame',(3.878,y,1.433),(.019,.019,1.002),metal,.003)
for z in [.943,1.922]:box('Vision frame',(3.878,-2.528,z),(.019,.31,.022),metal,.003)
box('Brushed kick plate',(3.882,-2.528,.16),(.006,.842,.26),metal,.003)
for z in [.26,1.1,1.94]:cyl('Door hinge knuckle',(3.926,-2.975,z),.009,.091,metal)
cyl('Lever rose',(3.872,-2.176,1.04),.027,.015,metal,'X');wire('Lever handle',[(3.87,-2.176,1.04),(3.827,-2.176,1.04),(3.818,-2.19,1.04),(3.818,-2.28,1.04)],.009,metal)
box('Closer case',(3.853,-2.769,2.05),(.054,.19,.052),metal,.005)
for a,b in [((3.83,-2.82,2.068),(3.64,-2.885,2.13)),((3.64,-2.885,2.13),(3.72,-2.955,2.178))]:bar('Articulated closer',a,b,.009,dark)
# Clock in the free area between the board and the cabinets.
lights=coll('ENV 03 · 固定灯具与板钟')
cx,cz=.86,2.52
lathe('Classroom clock · enamel rim',(cx,2.932,cz),[(.157,0),(.162,.010),(.161,.036),(.151,.046),(.144,.040)],dark,80,'Y')
cyl('Clock dial',(cx,2.887,cz),.146,.003,cream,'Y',84)
for i in range(60):
    a=i*pi/30;rl=.016 if i%5==0 else .006
    q=box('Minute division',(cx+.130*math.sin(a),2.882,cz+.130*math.cos(a)),(.0032 if i%5 else .005,.0008,rl),dark);q.rotation_euler.y=a
for i in [12,3,6,9]:
    a=i*pi/6;sign(str(i),(cx+.104*math.sin(a),2.880,cz+.104*math.cos(a)),.029,dark)
for a,l,radius,m in [(9.16*pi/6,.077,.0041,dark),(10*pi/30,.111,.0028,dark),(37*pi/30,.121,.0012,ochre)]:
    bar('Clock hand',(cx,2.876,cz),(cx+l*math.sin(a),2.876,cz+l*math.cos(a)),radius,m)
cyl('Clock pivot',(cx,2.875,cz),.007,.005,ochre,'Y')
glow=k.mat('Opal diffuser · lit',(.98,.912,.76),.41,emit=1.6)
for x,y in [(-1.8,-1.7),(1.95,-.95),(-1.6,1.3),(2.1,1.25)]:
    for xx in [x-.41,x+.41]:bar('Fixture suspension',(xx,y,3.01),(xx,y,2.915),.004,metal)
    box('LED wraparound housing',(x,y,2.897),(1.17,.178,.041),cream,.007)
    for yy in [y-.046,y+.046]:box('Opal linear diffuser',(x,yy,2.871),(1.107,.052,.021),glow,.009)
for x in [-3,-1.8,-.6,.6,1.8,3]:box('Ceiling T rail',(x,0,3.003),(.012,5.97,.010),cream)
for y in [-2.4,-1.2,0,1.2,2.4]:box('Ceiling T rail',(0,y,3.003),(7.98,.013,.010),cream)
# Undergraduate benches: laminate surface, visible layered edge, adjustable feet and cable tray.
furn=coll('ENV 04 · 实验桌、凳与防静电设施')
def desk(x,y,w,d,num):
    box('Birch laminate core',(x,y,.763),(w,d,.037),oak,.006)
    box('Chem-resistant laminate',(x,y,.781),(w+.001,d+.001,.006),top,.003)
    for z in [.751,.757,.765,.774]:box('Visible veneer line',(x,y-d/2-.0003,z),(w-.012,.0009,.0006),cream,.0002)
    for side in [-1,1]:
        xx=x+side*(w/2-.070)
        for j in [-1,1]:
            yy=y+j*(d/2-.071)
            box('Tubular steel upright',(xx,yy,.391),(.044,.044,.694),steel,.002)
            cyl('Leveling thread',(xx,yy,.037),.011,.027,metal)
            lathe('Adjustable glide',(xx,yy,.002),[(.024,0),(.025,.005),(.021,.02),(.012,.021)],black)
        box('Side apron',(xx,y,.707),(.044,d-.095,.071),steel,.0025)
    for j in [-1,1]:box('Long apron',(x,y+j*(d/2-.072),.713),(w-.13,.036,.060),steel,.002)
    box('Rear stiffener',(x,y+d/2-.071,.377),(w-.15,.032,.038),steel,.002)
    if num:
        box('Badge / desk number',(x-w/2+.149,y-d/2-.002,.764),(.136,.003,.028),steel,.002)
        sign(num,(x-w/2+.149,y-d/2-.004,.764),.0155)
    box('Cable basket',(x,y+d/2-.101,.658),(w*.73,.12,.012),metal,.003)
    for xx in [x-w*.32,x+w*.32]:box('Tray return flanges',(xx,y+d/2-.06,.684),(.017,.021,.049),metal,.002)
def stool(x,y):
    lathe('Seat · bent beech',(x,y,.438),[(.125,0),(.157,.004),(.169,.011),(.170,.022),(.162,.028),(.145,.029),(.092,.022),(.035,.021)],wood,64)
    lathe('Under-seat mounting',(x,y,.396),[(.041,0),(.047,.023),(.082,.031),(.083,.039)],dark)
    for i in range(4):
        a=(i+.5)*pi/2
        p=(x+math.cos(a)*.179,y+math.sin(a)*.179,.018);q=(x+math.cos(a)*.080,y+math.sin(a)*.080,.424)
        bar('Splayed tubular leg',p,q,.0125,metal);cyl('Rubber ferrule',p,.0145,.034,black)
    pts=[(x+math.cos(i*2*pi/48)*.139,y+math.sin(i*2*pi/48)*.139,.182) for i in range(48)]
    ring('Welded foot ring',pts,.007,metal)
desk(-.75,-.91,1.90,.92,'01  /  实验台')
desk(-1.96,1.33,1.70,.78,'02  /  实验台');desk(.43,1.33,1.70,.78,'03  /  实验台')
desk(.55,-.91,.64,.64,'报告台');desk(2.84,.37,1.22,.57,'器材台')
for x,y in [(-.75,-1.72),(-1.98,.66),(.51,.71)]:stool(x,y)
for x,y,w in [(-.76,-.91,1.82),(-1.96,1.33,1.60),(.43,1.33,1.60)]:
    depth=.92 if y<0 else .78;yy=y+depth/2-.035
    box('Rear service channel',(x,yy,.818),(w,.057,.066),steel,.005)
    for xx in [x-w*.40,x+w*.38]:
        for slot in [-.028,.028]:
            box('Surface socket face',(xx+slot,yy-.031,.818),(.047,.006,.045),cream,.0035)
            for sp in [-1,1]:
                o=box('Plug aperture',(xx+slot+sp*.0065,yy-.0345,.814),(.0028,.001,.009),dark,.0006);o.rotation_euler.y=sp*.45
            box('Ground aperture',(xx+slot,yy-.0345,.825),(.0028,.001,.008),dark,.0005)
for x in [-1.46,-.012]:lathe('ESD snap fastener',(x,-.806,.794),[(.005,0),(.0056,.0009),(.0029,.0025)],metal)
# Storage cabinets with upper glazing, adjustable shelves, binders and slotted lower doors.
storage=coll('ENV 05 · 器材储藏与挂线架')
for i,x in enumerate([1.83,2.57,3.31]):
    w=.722;y=2.68
    box('Cabinet toe kick',(x,y,.059),(w-.04,.46,.118),dark,.003)
    for xx in [x-w/2+.01,x+w/2-.01]:box('Steel closet side',(xx,y,1.073),(.020,.49,1.93),steel,.003)
    box('Closet back',(x,y+.236,1.063),(w-.02,.012,1.89),enamel)
    for z in [.122,.92,1.24,1.57,1.995]:box('Adjustable shelf',(x,y,z),(w,.49,.018),cream,.003)
    for j in [-1,1]:
        xx=x+j*.1735
        box('Lower locker door',(xx,y-.257,.526),(.341,.021,.782),enamel,.006)
        for z in [.247,.262,.277,.292]:box('Pressed louver',(xx,y-.271,z),(.145,.005,.003),dark,.001)
        box('Upper glazed door',(xx,y-.252,1.459),(.338,.007,1.02),glass)
        for xt in [-.156,.156]:box('Glazing stile',(xx+xt,y-.262,1.458),(.023,.017,1.03),steel,.002)
        for z in [.956,1.960]:box('Glazing rail',(xx,y-.263,z),(.33,.017,.024),steel,.002)
        for z in [.75,1.32]:wire('Pull handle',[(xx-j*.116,y-.277,z-.035),(xx-j*.116,y-.297,z-.036),(xx-j*.116,y-.299,z+.036),(xx-j*.116,y-.277,z+.035)],.0045,metal)
    for j in range(5 if i<2 else 3):
        xx=x-.225+j*.075
        box('Archive binder',(xx,y-.03,1.39),(.064,.22,.282),[steel,cream,ochre,enamel][(i+j)%4],.003)
        box('Spine label',(xx,y-.143,1.401),(.037,.002,.076),paperwhite,.002)
        cyl('Spine eyelet',(xx,y-.145,1.296),.008,.003,metal,'Y')
    box('Shelf bin',(x+.045,y,1.67),(.41,.26,.17),dark,.006)
    sign(['测量附件','备 用 板','记录档案'][i],(x,2.407,1.91),.020)
for j,(x,t) in enumerate([(2.51,'测量线'),(2.84,'探头'),(3.17,'转接头')]):
    y=.438
    # open-front stackable bins with recovered sloping side cheeks
    box('Parts bin floor',(x,y,.793),(.271,.301,.016),steel,.006)
    box('Bin rear rim',(x,y+.144,.854),(.273,.014,.129),steel,.006)
    for xx in [x-.13,x+.13]:
        yy=.148;pts=[(-yy,0),(yy,0),(yy,.132),(.02,.132),(-.078,.062),(-yy,.050)]
        vv=[(dx,dy,dz) for dx in [-.004,.004] for dy,dz in pts];n=len(pts)
        k.bevel(k.mesh('Pick bin sloped cheek',vv,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(a,(a+1)%n,(a+1)%n+n,a+n) for a in range(n)],(xx,y,.79),steel),.002)
    box('Front grab lip',(x,y-.144,.818),(.26,.012,.048),steel,.004)
    box('Label pocket',(x,y-.152,.821),(.115,.003,.032),metal,.002)
    box('Bin card',(x,y-.154,.821),(.108,.001,.026),paperwhite,.001);sign(t,(x,y-.155,.821),.017,ink)
# Fixed supply trunk and distribution panel along right wall.
services=coll('ENV 06 · 配电、线槽与检修面板')
box('Right wall raceway',(3.931,-.03,.92),(.058,5.81,.085),cream,.003)
for y in [-2.43,-1.22,.01,1.2,2.4]:box('Trunk sleeve',(3.899,y,.92),(.014,.033,.091),metal,.002)
box('Distribution enclosure',(3.877,-1.78,1.65),(.149,.475,.611),enamel,.011)
box('Distribution door',(3.792,-1.78,1.65),(.019,.453,.583),cream,.006)
box('Inspection window',(3.778,-1.78,1.68),(.012,.281,.106),dark,.007)
for j in range(5):box('Breaker toggle',(3.771,-1.88+j*.050,1.675),(.014,.028,.032),steel,.002)
box('Vertical conduit',(3.927,-1.78,1.13),(.04,.053,.43),cream,.004)
sign('实验台配电',(3.78,-1.78,1.81),.037,ink,rot=(pi/2,0,-pi/2))

# Campus through the side windows: a second teaching wing and a small planted courtyard.
outside=coll('ENV 07 · 窗外教学楼与庭院')
brick=newmat('Courtyard · buff brick',(.47,.32,.209),.76,0,.24,9)
skyglass=newmat('Courtyard · reflected sky',(.238,.381,.435),.22,.38,.10,4)
bark=newmat('Plane tree bark',(.21,.163,.109),.83,0,.51,12)
leafm=[newmat('Foliage '+str(i),rgb,.66) for i,rgb in enumerate([(.207,.334,.123),(.162,.251,.091),(.327,.405,.145),(.101,.215,.115),(.288,.357,.135)])]
box('Courtyard turf',(-9,0,-2.5),(16,36,.25),leafm[1],.02)
box('Opposite teaching wing',(-16,0,2.6),(3,31,11),brick,.04)
for z in [-.9,2.25,5.40]:
    box('Stone belt course',(-14.38,0,z-.92),(.25,31,.14),cream,.012)
    for j in range(-7,8):
        y=j*1.97
        box('Window recess',(-14.48,y,z+.11),(.12,1.54,1.76),dark,.018)
        box('Glazed module',(-14.408,y,z+.11),(.05,1.45,1.64),skyglass,.008)
        for yy in [-.70,0,.70]:box('Courtyard mullion',(-14.372,y+yy,z+.11),(.035,.037,1.65),cream)
        box('Exterior sill',(-14.34,y,z-.746),(.23,1.65,.088),cream,.006)
rng=random.Random(32)
for treei,(x,y,bz,h) in enumerate([(-8,-4.2,-2.4,4.2),(-10,.30,-2.40,5.3),(-8.7,4,-2.4,4.6),(-10,7,-2.4,5.6),(-11,-9,-2.4,5.4)]):
    bar('Courtyard trunk',(x,y,bz),(x+.26,y,bz+h*.68),.105,bark)
    verts=[];faces=[];indices=[]
    centers=[]
    for j in range(22):
        angle=rng.random()*2*pi;rr=rng.uniform(.35,1.8)
        xx=x+rr*math.cos(angle);yy=y+rr*math.sin(angle);zz=bz+h+rng.uniform(-1.34,.65)
        branch=(xx,yy,zz);bar('Courtyard branch',(x+.2,y,bz+h*.62),branch,rng.uniform(.016,.039),bark,9)
        centers.append(branch)
    for bx,by,bz2 in centers:
        for j in range(130):
            xx=bx+rng.gauss(0,.30);yy=by+rng.gauss(0,.32);zz=bz2+rng.gauss(0,.22);a=rng.random()*2*pi
            length=rng.uniform(.045,.114);dd=Vector((math.cos(a)*length,math.sin(a)*length,rng.uniform(-.017,.035)));nn=Vector((-dd.y*.39,dd.x*.39,.011));p=Vector((xx,yy,zz));ids=len(verts)
            verts.extend([p-dd,p+nn,p+dd,p-nn]);faces.append((ids,ids+1,ids+2,ids+3));indices.append(rng.randrange(5))
    o=k.mesh('Tree canopy / individual leaves',verts,faces,(0,0,0),leafm[0])
    for m in leafm[1:]:o.data.materials.append(m)
    for f,idx in zip(o.data.polygons,indices):f.material_index=idx
# Pull-out schematic shelf on the left of the student work surface.
k.C=furn
for x in [-1.617,-1.286]:box('Telescoping slide',(x,-1.315,.702),(.015,.526,.018),metal,.002)
box('Sliding reference shelf',(-1.451,-1.469,.706),(.356,.439,.015),oak,.004)
box('Reference shelf laminate',(-1.451,-1.469,.715),(.356,.439,.003),top,.002)
box('Shelf front edge',(-1.451,-1.685,.712),(.356,.011,.025),steel,.003)
# Angled reading rest with enough space to support the whole A4 clip.
ax,ay=-1.541,-.696
for xx in [ax-.09,ax+.09]:
    wire('Reading stand side triangle',[(xx,ay-.137,.786),(xx,ay+.126,.786),(xx,ay+.123,.886),(xx,ay-.137,.786)],.0028,metal,False)
q=box('Punched metal reading rest',(ax,ay,.841),(.209,.286,.004),steel,.003);q.rotation_euler.x=20*R
box('Reading rest toe',(ax,ay-.136,.800),(.218,.014,.013),steel,.002)
# Lighting and useful review cameras.
kt=coll('VIEW · 光源与验收视角')
for o in list(views.objects):
    if o.type=='LIGHT':
        if '侧窗' in o.name:o.data.energy=220
        elif '补光' in o.name:o.data.energy=15
        else:o.data.energy=34
sun=bpy.data.lights.new('斜入窗光','SUN');sun.energy=2.0;sun.angle=R*4.2;sun.color=(1,.84,.625)
so=k.obj('上午窗光',sun,(-8,-2,8));so.rotation_euler=Vector((1,.43,-.69)).to_track_quat('-Z','Y').to_euler()
S.world.use_nodes=True;bg=S.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.65,.79,1,1);bg.inputs[1].default_value=.52
S.view_settings.exposure=-.45
entry=k.cam('V03 · 入口全景',(2.96,-2.74,1.59),(-.68,.45,1.10),21)
seat=k.cam('V03 · 学生入座',(-.73,-2.066,1.31),(-.736,-.726,.883),30)
cover=k.cam('V03 · 封面母图',(1.47,-2.50,1.45),(-1.40,.67,1.17),24)
close=k.cam('V03 · 台面测量位',(-.812,-1.716,1.235),(-.72,-.913,.858),31)
termcam=k.cam('V03 · 交报告',(.18,-1.55,1.18),(.53,-.920,.991),36)
genfocus=k.cam('V03 · 信号源下排接口',(-.936,-1.23,1.035),(-.927,-.817,.853),52)
cabc=k.cam('V03 · 备件柜与附件',(1.36,-1.02,1.40),(2.67,1.63,1.18),26)
S.camera=entry;k.setup(20);S.cycles.device='CPU';S.render.resolution_x=1480;S.render.resolution_y=920
# Asset-library extraction from the original independent parts. Normalize assembly origins
# from the actual chassis, never the loose legacy curve bounds.
def storelegacy(r,code,ref,pos):
    co=group(code,False);co.asset_mark()
    chassis=bpy.data.objects[ref];p=chassis.matrix_world.translation.copy();p.z=pos
    for ob in [r]+list(r.children_recursive):
        for container in list(ob.users_collection):container.objects.unlink(ob)
        co.objects.link(ob)
    r.location-=p;r.empty_display_size=.024
    for o in co.objects:
        if code=='BOARD_02' and o.type=='FONT' and o.data.body.strip()=='01':o.data=o.data.copy();o.data.body='02'
    return co
legacySpec=[('示波器','INS_SCOPE','Instrument chassis',.784),('信号发生器','INS_GENERATOR','Instrument chassis.001',.784),('直流电源','INS_PSU','Instrument chassis.002',.784),('共射实验箱','BOARD_02','Removable-lid flight case lower shell',.794),('数字万用表','INS_DMM','Handheld body',.794)]
libs={}
for n,code,ref,z in legacySpec:
    r=bpy.data.objects[n+' · 现有模型'];libs[code]=storelegacy(r,code,ref,z)
# More useful interfaces: place first-person camera targets and anchors at actual source parts.
for code,selector in [('BOARD_02','jack opening'),('INS_SCOPE','BNC centre contact'),('INS_GENERATOR','BNC centre contact'),('INS_PSU','binding post'),('INS_DMM','socket')]:
    co=libs[code];k.C=co
    for ob in list(co.objects):
        if selector.lower() in ob.name.lower() and ob.type=='MESH':
            ma=ob.parent.matrix_basis @ ob.matrix_basis if ob.parent else ob.matrix_basis
            loc=ma.translation
            e=k.obj('anchor.'+ob.name,None,loc);e.empty_display_size=.002;e['source_mesh']=ob.name
def append_from(path,names):
    with bpy.data.libraries.load(str(path),link=False) as (a,b):
        chosen=[n for n in a.collections if n in names];b.collections=chosen
    for c in b.collections:libs[c.name]=c
    assert set(names)<=set(libs), (path,set(names)-set(libs))
def p(code,x,y,z,rot=0,tilt=0,name=None):
    ob=k.inst(name or code,libs[code],(x,y,z),rot)
    if tilt:ob.rotation_euler.x=tilt*R
    return ob
# Save the room architecture as a separate, editable environment before fitting out the desks.
k.C=kt
matobj=next(o for o in props.objects if '工作垫' in o.name)
matobj.location=(-.497,-1.081,.789);matobj.dimensions=(1.31,.534,.010)
# Prevent unused library assets from appearing in the environment-only file.
S.camera=entry
S.render.filepath='//实验室空间预览.png'
k.save(D/'空间家具与校园窗景.blend')
append_from(ROOT/'02_实验模块'/'实验板与可换元件.blend',['BOARD_01','BOARD_05','BOARD_08','BOARD_09','PART_01_SAMPLE_TRAY','CARD_08_INV','CARD_08_NONINV','CARD_08_SUM','CARD_08_DIFF','CARD_08_INT'])
append_from(ROOT/'03_仪表与线材'/'AC_Millivoltmeter.blend',['INS_AC_MILLIVOLT'])
append_from(ROOT/'03_仪表与线材'/'Test_Leads.blend',['LEAD_SCOPE_CH1','LEAD_SCOPE_CH2','LEAD_DMM_RED','LEAD_DMM_BLACK','LEAD_BANANA_RED','LEAD_BANANA_BLACK','LEAD_CLIP_RED','LEAD_CLIP_BLACK','ADAPTER_BNC_T','LEAD_BNC_PATCH','LEAD_BNC_BREAKOUT','RACK_PROBE'])
append_from(ROOT/'04_任务与记录'/'任务纸本与报告终端.blend',['DOC_Clipboard02','DOC_NotebookOpen','DOC_Pen','DOC_Manual','DOC_Tray','DOC_Terminal']+['DOC_'+pref+n for n in ['01','02','05','08','09'] for pref in ['Task','Record']])
lampfile=ROOT/'03_仪表与线材'/'Bench_Lamp_and_Hooks.blend'
if lampfile.exists():append_from(lampfile,['LAMP_CLAMP','HOOKS_WALL'])
# Swap-ready room state: five separate source collections, one visible per course.
main=coll('STATION · 主桌与后排仪器')
p('INS_PSU',-1.296,-.678,.785)
p('INS_GENERATOR',-.973,-.689,.785,2)
p('INS_SCOPE',-.580,-.667,.785,6)
p('INS_AC_MILLIVOLT',-.205,-.648,.784,-12)
p('INS_DMM',-.327,-1.104,.794,-5)
p('DOC_Terminal',.554,-.902,.784,-23)
p('DOC_NotebookOpen',-1.458,-1.140,.784,-2);p('DOC_Pen',-1.262,-1.158,.784,8)
p('DOC_Manual',-1.211,-.917,.784,0)
p('LEAD_DMM_RED',-.158,-1.154,.794,82)
p('LEAD_DMM_BLACK',.006,-1.149,.794,85)
p('RACK_PROBE',-.034,-.902,.794,2)
# All resting leads are level on the mat; neither a tip nor a free end is embedded in the desk.
p('INS_SCOPE',-2.31,1.46,.784,6);p('INS_GENERATOR',-1.70,1.45,.784)
p('INS_PSU',.858,1.45,.784,-16);p('INS_SCOPE',.27,1.46,.784,11)
p('BOARD_05',-2.04,1.219,.784,-3);p('BOARD_09',.53,1.208,.784,-4)
p('LEAD_SCOPE_CH1',-2.57,1.11,.784,3);p('LEAD_SCOPE_CH2',-.106,1.168,.784,17)

# Place spare coils and adapters in actual open bins, on top of the bin floor.
p('LEAD_BANANA_RED',2.51,.433,.805,88);p('LEAD_BANANA_BLACK',2.50,.43,.817,87)
p('LEAD_SCOPE_CH1',2.84,.433,.805,89);p('ADAPTER_BNC_T',3.16,.423,.804,-20);p('LEAD_BNC_BREAKOUT',3.17,.433,.806,89)
p('DOC_Tray',1.83,2.64,1.250);p('PART_01_SAMPLE_TRAY',2.58,2.56,1.249)
p('BOARD_01',1.83,2.64,1.579);p('BOARD_08',3.30,2.64,1.248)
if 'LAMP_CLAMP' in libs:
    p('LAMP_CLAMP',-1.694,-.691,.784,90)
    p('LAMP_CLAMP',1.14,1.718,.784,19)
    p('HOOKS_WALL',3.945,.46,1.64,-90)
# Recessed line along back of benches carries power to the instruments.
for x,y in [(-1.296,-.56),(-.973,-.512),(-.580,-.590),(-.205,-.527)]:
    wire('Rear AC cord',[(x,y,.823),(x+.017,y+.025,.800),(x+.030,-.467,.791),(x+.046,-.442,.769),(x+.046,-.449,.678)],.0035,black)
# Separate the original board chalk strokes from permanent dust, tray and frame.
v2ink=group('CHALK_02',False)
for o in list(lesson.objects):
    if o.name.startswith(('板书','原理图连接点')):
        lesson.objects.unlink(o);v2ink.objects.link(o)
libs['CHALK_02']=v2ink
chalkfile=ROOT/'04_任务与记录'/'五实验黑板板书.blend'
if chalkfile.exists():append_from(chalkfile,['CHALK_01','CHALK_05','CHALK_08','CHALK_09'])
cs={}
for num in ['01','02','05','08','09']:
    co=coll('COURSE '+num+' · 板卡、讲义与板书');cs[num]=co
    p('BOARD_'+num,-.822,-1.074,.794)
    if num=='02':p('DOC_Clipboard02',ax,ay,.844,0,20)
    else:p('DOC_Task'+num,ax,ay,.844,0,20)
    p('DOC_Record'+num,-1.45,-1.525,.717)
    if 'CHALK_'+num in libs:p('CHALK_'+num,0,0,0)
    if num=='01':p('PART_01_SAMPLE_TRAY',-1.071,-1.276,.794)
    if num=='08':
        for j,variant in enumerate(['NONINV','SUM','DIFF','INT']):p('CARD_08_'+variant,-.990+j*.099,-1.250,.794)
    co.hide_render=co.hide_viewport=num!='02'
S.camera=entry;S.render.filepath='//05_装配预览/01_入口与实验室.png'
for ob in bpy.context.selected_objects:ob.select_set(False)
bpy.context.view_layer.update()
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        sp=ar.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL';sp.shading.type='SOLID'
S['active_course']='02';S['course_switch']='Enable matching COURSE collection for viewport and render; disable previous COURSE collection.'
exec((D/'工位探头与课程.py').read_text(encoding='utf-8-sig'),globals())
k.save(ROOT/'模拟电子技术实验室_总装.blend')


