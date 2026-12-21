import bpy, math, os, csv
from mathutils import Vector
from math import radians, sin, cos
ROOT=os.path.dirname(os.path.abspath(__file__))
CSV=os.path.join(ROOT,'reference_socket_candidates.csv')
# scene reset
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for data in (bpy.data.materials,bpy.data.curves,bpy.data.meshes,bpy.data.cameras,bpy.data.lights,bpy.data.fonts):
    pass
# materials
def material(name,color,metallic=0,rough=.35,trans=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1); bs.inputs['Metallic'].default_value=metallic; bs.inputs['Roughness'].default_value=rough
    if 'Transmission' in bs.inputs: bs.inputs['Transmission'].default_value=trans
    return m
BLUE=material('Enamel · deep instrument blue',(.0035,.035,.12),.02,.36)
BLUE_DARK=material('Inset blue zones',(.006,.064,.13),.08,.34)
SILK=material('Warm ivory silkscreen',(.92,.87,.73),.05,.42)
ALU=material('Extruded aluminium frame',(.48,.51,.54),.9,.23)
CASE=material('Dark anodized case',(.055,.068,.075),.72,.32)
NI=material('Nickel plated jack bodies',(.56,.47,.34),.88,.22)
JACK_DARK=material('Jack inner wells',(.012,.016,.02),.08,.29)
BLACK=material('Black phenolic',(.018,.022,.025),.05,.3)
KNOB=material('Black ribbed knob',(.024,.028,.032),.08,.28)
RES_BODY=material('Blue axial resistor coating',(.045,.34,.52),.08,.3)
RES_BAND=[material('Resistor band '+str(i),c,0,.3) for i,c in enumerate([(.28,.10,.025),(.72,.22,.035),(.79,.68,.42),(.65,.49,.13),(.55,.07,.04)])]
CAP_BODY=material('Electrolytic capacitor sleeve',(.055,.065,.062),.1,.32)
CAP_TOP=material('Capacitor aluminium scored top',(.53,.54,.50),.76,.24)
CERAMIC=material('Ceramic disc capacitor amber',(.82,.40,.035),.05,.27)
TO92=material('TO-92 transistor epoxy',(.025,.029,.03),.05,.24)
LED_RED=material('Red LED lens',(.68,.015,.02),.1,.19,.18)
LED_GREEN=material('Green LED lens',(.025,.48,.11),.08,.2,.16)
LED_YELLOW=material('Amber LED lens',(.76,.53,.025),.08,.2,.12)
WHITE=material('Indicator diffuser',(.82,.80,.70),.15,.24)
# font, use Windows Microsoft YaHei if available
FONT=None
for fp in [r'C:\Windows\Fonts\msyh.ttc',r'C:\Windows\Fonts\msyh.ttf',r'C:\Windows\Fonts\simhei.ttf']:
    if os.path.exists(fp):
        try: FONT=bpy.data.fonts.load(fp); break
        except: pass
W,H=1.25,1.02
# surface z coordinates; front = +Z
panel_top=.015

def cube(name,loc,dim,mat,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=dim; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel>0:
        b=o.modifiers.new('Manufactured edge radius','BEVEL'); b.width=bevel; b.segments=3
        o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    o.data.materials.append(mat); return o

def cyl(name,loc,r,depth,mat,axis='Z',verts=32):
    rot=(0,0,0) if axis=='Z' else ((0,radians(90),0) if axis=='X' else (radians(90),0,0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    bevel=o.modifiers.new('Small turned edge','BEVEL'); bevel.width=min(r*.14,.0025); bevel.segments=2
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); return o

def torus(name,loc,major,minor,mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=32,minor_segments=8,location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(mat); return o

def line(name,pts,mat=SILK,thick=.0015,z=.0344):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.resolution_u=1; cu.bevel_depth=thick; cu.resolution_u=2; cu.bevel_resolution=1
    sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p,(x,y) in zip(sp.points,pts): p.co=(x,y,z,1)
    ob=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(ob); ob.data.materials.append(mat); return ob

def text(name,body,x,y,size=.014,align='CENTER',rot=0,z=.0344,mat=SILK):
    cu=bpy.data.curves.new(name,'FONT'); cu.body=body; cu.size=size; cu.align_x=align; cu.align_y='CENTER'; cu.extrude=.0003; cu.bevel_depth=.00012
    if FONT: cu.font=FONT
    ob=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(ob); ob.location=(x,y,z); ob.rotation_euler=(0,0,radians(rot)); ob.data.materials.append(mat); return ob

def P(px,py):
    # calibrated to the corrected wide board photo, original crop bounds x=112..1555/y=28..1208
    return ((px-833.5)/1443*W, (618-py)/1180*H)
def silkline(n,coords,*args):
    if len(args)==1: return line(n,[P(x,y) for x,y in coords],SILK,args[0]*.5,.0344)
    if len(args)>=3: return line(n,coords,args[0],args[1]*.5,.0344)
    return line(n,[P(x,y) for x,y in coords],SILK,.00065,.0344)
def label(n,s,x,y,size=14,rot=0,align='CENTER'):
    xx,yy=P(x,y); return text(n,s,xx,yy,size/1180*H,align,rot,.0344)
# aluminum carry case + panel
cube('CASE_LOWER_BASIN',(0,0,-.055),(W+.115,H+.115,.14),CASE,.025)
cube('CASE_INNER_BED',(0,0,-.005),(W+.025,H+.025,.045),ALU,.01)
cube('BLUE_ENAMEL_FACE',(0,0,.021),(W,H,.026),BLUE,.006)
# perimeter rails extruded aluminum
for x in [-W/2-.035,W/2+.035]: cube('ALUMINIUM_SIDE_EXTRUSION',(x,0,.0),(.05,H+.13,.105),ALU,.012)
for y in [-H/2-.035,H/2+.035]: cube('ALUMINIUM_END_EXTRUSION',(0,y,.0),(W+.12,.05,.105),ALU,.012)
# edge sealing and retaining lip
for x in [-W/2-.008,W/2+.008]: cube('BLACK_GASKET_SIDE',(x,0,.012),(.009,H+.035,.021),BLACK,.003)
for y in [-H/2-.008,H/2+.008]: cube('BLACK_GASKET_END',(0,y,.012),(W+.035,.009,.021),BLACK,.003)
# frame screws in corners and along sides
for i,x in enumerate([-.61,.0,.61]):
    for y in [-.51,.51]:
        cyl(f'CASE_FASTENER_{i}_{y}',(x,y,.059),.006,.003,NI); line(f'FASTENER_SLOT_{i}_{y}',[(x-.002,y),(x+.002,y)],BLACK,.0007,.061)
for y in [-.36,0,.36]:
    for x in [-.642,.642]: cyl(f'CASE_SIDE_FASTENER_{x}_{y}',(x,y,.055),.005,.003,NI)
# Printed zone lines follow the segmented panel boundaries visible in the corrected
# overview and detail photographs. The earlier continuous grid crossed unrelated zones.
segments={
    'D01':[(115,352),(1545,352)],
    'D02':[(115,533),(1545,533)],
    'D03':[(115,680),(1545,680)],
    'D04':[(115,965),(1545,965)],
    'D05':[(723,34),(723,352)],
    'D06':[(1157,34),(1157,352)],
    'D07':[(1450,34),(1450,352)],
    'D08':[(435,352),(435,533)],
    'D09':[(807,352),(807,533)],
    'D10':[(973,352),(973,533)],
    'D11':[(1090,352),(1090,533)],
    'D12':[(1291,352),(1291,533)],
    'D13':[(435,680),(435,965)],
    'D14':[(854,680),(854,965)],
    'D15':[(1100,680),(1100,965)],
    'D16':[(435,965),(435,1170)],
    'D17':[(807,965),(807,1170)],
    'D18':[(1360,965),(1360,1170)],
}
for name,coords in segments.items(): silkline(f'ZONE_BORDER_{name}',coords,.0017)
# Add a thin inner board margin
silkline('PANEL_MARGIN',[(126,43),(1545,43),(1545,1170),(126,1170),(126,43)],.0017)
# titles and high-value component labels. Printed schema traced as smooth white paths and text.
for name,s,x,y,size in [
 ('TITLE_SINGLE','单管/负反馈两级放大器',365,45,18),('TITLE_RC','RC串并联选频网络振荡器',834,44,18),('TITLE_OTL','低频OTL功率放大器',1209,44,18),
 ('TITLE_EF','射极跟随器',160,345,19),('TITLE_DIFF','差动放大器',490,345,19),('TITLE_AC','交流信号源',764,496,15),('TITLE_RECT','整流电路',886,496,15),('TITLE_FILTER','滤波稳压电路',1045,496,15),('TITLE_SP','扬声器',1272,496,15),
 ('TITLE_PARTS','电子元件插座区',722,667,15),('TITLE_PWR','直流稳压电源',442,1110,17),('TITLE_POT','电位器',1129,1110,17),('TITLE_BRAND','模拟电路实验系统',730,1175,22)]: label(name,s,x,y,size)
# trace/schematic helpers in pixel coordinates
def trace(n,coords,th=1.4): silkline(n,coords,th/1180*H)
def resistor_symbol(n,x1,y1,x2,y2,val,vertical=False):
    if not vertical:
        mid=(x1+x2)/2; span=(x2-x1)*.3
        trace(n+'_wire',[(x1,y1),(mid-span,y1),(mid+span,y1),(x2,y2)])
        silkline(n+'_box',[P(mid-span,y1-5),P(mid+span,y1-5),P(mid+span,y1+5),P(mid-span,y1+5),P(mid-span,y1-5)],SILK,.0012,.0344)
        label(n+'_value',val,mid,y1-11,10)
    else:
        mid=(y1+y2)/2; span=(y2-y1)*.3
        trace(n+'_wire',[(x1,y1),(x1,mid-span),(x2,mid+span),(x2,y2)])
        silkline(n+'_box',[P(x1-5,mid-span),P(x1+5,mid-span),P(x1+5,mid+span),P(x1-5,mid+span),P(x1-5,mid-span)],SILK,.0012,.0344)
        label(n+'_value',val,x1+12,mid,10,90)
def component_lead(n,a,b): trace(n,[(a[0],a[1]),(b[0],b[1])],.9)
# fixed component meshes placed in local photo-relative pixel coordinates
def axial_res(n,px,py,val='10K',orient='H',length=24):
    x,y=P(px,py); axis='X' if orient=='H' else 'Y'; dx=length/1443*W/2
    # Body center and two exposed leads
    cyl(n+'_body',(x,y,.051),.0045,.020,RES_BODY,axis,20)
    if orient=='H':
        cyl(n+'_leadL',(x-dx-.006,y,.051),.0012,2*dx*.55,NI,'X',12); cyl(n+'_leadR',(x+dx+.006,y,.051),.0012,2*dx*.55,NI,'X',12)
        for j,off in enumerate([-.004,-.0015,.002]): cyl(n+f'_band{j}',(x+off,y,.051),.0047,.0015,RES_BAND[j%len(RES_BAND)],'X',20)
        label(n+'_value',val,px,py-9,9)
    else:
        cyl(n+'_leadT',(x,y+dx+.006,.051),.0012,2*dx*.55,NI,'Y',12); cyl(n+'_leadB',(x,y-dx-.006,.051),.0012,2*dx*.55,NI,'Y',12)
        for j,off in enumerate([-.004,-.0015,.002]): cyl(n+f'_band{j}',(x,y+off,.051),.0047,.0015,RES_BAND[j%len(RES_BAND)],'Y',20)
        label(n+'_value',val,px+10,py,9,90)
def electrolytic(n,px,py,val='10uF',rpx=11):
    x,y=P(px,py); r=max(.009,rpx/1443*W)
    cyl(n+'_sleeve',(x,y,.057),r,.027,CAP_BODY,'Z',32); cyl(n+'_top',(x,y,.072),r*.92,.003,CAP_TOP,'Z',32)
    line(n+'_top_score',[(x-r*.42,y),(x+r*.42,y)],NI,.0006,.074)
    label(n+'_value',val,px,py-16,9)
def ceramic(n,px,py,val='0.01uF'):
    x,y=P(px,py); bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=10,radius=1,location=(x,y,.056)); o=bpy.context.object; o.name=n+'_disc'; o.scale=(.009,.011,.006); o.data.materials.append(CERAMIC)
    cyl(n+'_leadL',(x-.012,y,.052),.0009,.025,NI,'X',12); cyl(n+'_leadR',(x+.012,y,.052),.0009,.025,NI,'X',12); label(n+'_value',val,px,py-13,9)
def transistor(n,px,py,code='9011'):
    x,y=P(px,py); bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=1,location=(x,y,.058)); o=bpy.context.object;o.name=n+'_TO92_body';o.scale=(.011,.007,.012);o.data.materials.append(TO92)
    for i,dx in enumerate([-.006,0,.006]): cyl(n+f'_lead{i}',(x+dx,y-.013,.047),.00085,.025,NI,'Y',12)
    label(n+'_mark',code,px,py-18,9)
def variable(n,px,py,value='10K',large=False):
    x,y=P(px,py); r=.031 if large else .023; size=.064 if large else .048
    cube(n+'_metal_trimmer',(x,y,.047),(size,size,.014),ALU,.004)
    for dx in [-size*.38,size*.38]:
      for dy in [-size*.38,size*.38]: cyl(n+f'_mount_{dx}_{dy}',(x+dx,y+dy,.056),.0025,.003,BLUE_DARK)
    cyl(n+'_base',(x,y,.061),r*1.15,.012,BLACK)
    # ribbed knob shaft and cap
    cyl(n+'_shaft',(x,y,.079),r*.58,.027,KNOB)
    cyl(n+'_top',(x,y,.095),r*.64,.004,BLACK)
    line(n+'_pointer',[(x,y),(x,y+r*.55)],SILK,.001,.098)
    for i in range(12):
      a=2*math.pi*i/12; cyl(n+f'_grip{i}',(x+math.cos(a)*r*.58,y+math.sin(a)*r*.58,.081),.0014,.018,BLACK)
    label(n+'_value',value,px,py-33 if large else py-27,10)
def switch(n,px,py,kind='slide'):
    x,y=P(px,py)
    if kind=='rocker':
      cube(n+'_bezel',(x,y,.051),(.060,.040,.012),BLACK,.004); cube(n+'_rocker',(x,y,.059),(.046,.028,.013),BLACK,.004)
      label(n+'_I','I',px,py-3,10); label(n+'_O','O',px,py+8,10)
    else:
      cube(n+'_bezel',(x,y,.05),(.060,.026,.012),ALU,.004); cube(n+'_track',(x,y,.058),(.050,.016,.008),BLACK,.003); cube(n+'_slider',(x,y,.066),(.025,.016,.012),NI,.003)
# sockets, use detected coordinates and produce all individual port structures + center empties
centers=[]
with open(CSV,encoding='utf-8-sig') as f:
    rd=csv.DictReader(f)
    for row in rd: centers.append((float(row['image_x_px']),float(row['image_y_px']),float(row['radius_px'])))
# remove round non-port items at known controls/cap positions via radius or proximity
exclude=[(54,70,42),(307,70,40),(750,79,42),(1082,100,44),(1182,103,44),(1403,78,30),(71,1087,48),(194,1090,48),(900,1090,50),(1055,1090,48),(1205,1090,48),(1364,1090,48),(505,582,35),(550,457,38),(1110,139,28),(1242,155,30),(1277,265,24),(782,386,28),(915,445,26),(1104,453,28),(1290,441,30),(1000,405,26)]
# Keep true hole candidates. Hough rounds sometimes detect knobs/caps, skip candidates in listed zones.
port_count=0
for px,py,rpx in centers:
    if any((px-x)**2+(py-y)**2 < rr*rr for x,y,rr in exclude): continue
    x,y=P(px,py); rad=max(.0065,min(.0115,rpx/1443*W*1.05))
    cyl(f'PORT_{port_count:03d}_barrel',(x,y,.035),rad*.72,.018,BLACK,'Z',24)
    cyl(f'PORT_{port_count:03d}_shoulder',(x,y,.044),rad,.006,NI,'Z',32)
    torus(f'PORT_{port_count:03d}_rolled_lip',(x,y,.048),rad*.72,rad*.17,NI)
    cyl(f'PORT_{port_count:03d}_bore',(x,y,.049),rad*.40,.002,JACK_DARK,'Z',24)
    # concentric inner contact
    cyl(f'PORT_{port_count:03d}_contact',(x,y,.050),rad*.16,.002,NI,'Z',16)
    bpy.ops.object.empty_add(type='PLAIN_AXES',location=(x,y,.058)); e=bpy.context.object; e.name=f'PORT_{port_count:03d}_INSERT_CENTER'; e.empty_display_size=.009
    port_count+=1
# Major active controls and hardware locations, with image-derived positions.
for args in [('CTRL_RP1',160,70,'100K',True),('CTRL_RP2',420,70,'100K',True),('CTRL_RC_RP',862,79,'10K',False),('CTRL_OTL_RP1',1218,100,'10K',False),('CTRL_OTL_RP2',1314,103,'1K',False),('CTRL_EF_RP',171,421,'500K',False)]: variable(*args)
for px,py,val in [(900,1090,'1K'),(1055,1090,'10K'),(1205,1090,'100K'),(1364,1090,'1M')]: variable('CTRL_POT_'+val,px,py,val,True)
variable('CTRL_DIFF_RP',530,451,'10K',False)
switch('CTRL_FEEDBACK_MODE',217,294,'slide'); switch('CTRL_DIFF_K',509,556,'slide'); switch('CTRL_OTL_MODE',1120,52,'slide'); switch('CTRL_MAIN_POWER',1403,72,'rocker'); switch('CTRL_COMPONENT_ON',1400,1086,'slide')
# power controls and indicator lamps
for n,px,py in [('PWR_ADJ_POS',176,1087),('PWR_ADJ_NEG',293,1087)]:
  x,y=P(px,py); cyl(n+'_nut',(x,y,.045),.032,.015,NI); cyl(n+'_shaft',(x,y,.072),.022,.052,NI,'Z',32); cyl(n+'_knob',(x,y,.105),.033,.045,KNOB,'Z',32); cyl(n+'_end',(x,y,.13),.031,.008,WHITE)
# LED lamps with colored lens and chrome collar
for i,(px,py,ma,lab) in enumerate([(275,1034,LED_RED,'+5V'),(432,1035,LED_GREEN,'-5V'),(515,1034,LED_GREEN,'-12V'),(674,1037,LED_YELLOW,'+12V'),(266,268,LED_RED,'LED')]):
  x,y=P(px,py); cyl('LED_'+lab+'_collar',(x,y,.043),.012,.006,NI); bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1,location=(x,y,.053)); o=bpy.context.object;o.name='LED_'+lab+'_lens';o.scale=(.010,.010,.010);o.data.materials.append(ma)
# slide controls in visible functional circuits
for name,px,py in [('K_DIFF',509,556),('OTL_ENABLE',1120,52)]: pass
# Resistor and capacitor groups. Coordinates follow the full-panel print; each sits on its depicted two-terminal pads.
res_data=[
# single-stage / negative feedback two stages
('R_S',160,155,'10K','H'),('R_B1',271,81,'100K','V'),('R_C1',341,107,'2.4K','V'),('R_B2',285,242,'20K','V'),('R_F1',247,198,'100','H'),('R_E1',334,252,'1K','V'),('R_B3',471,81,'81K','V'),('R_C2',531,111,'10K','V'),('R_B4',468,244,'10K','V'),('R_E2',531,243,'1K','V'),('R_L',557,204,'2.4K','V'),('R_F',335,299,'82K','H'),
# RC oscillator
('RC_R1',627,76,'16K','V'),('RC_R2',641,237,'16K','V'),('RC_R3',724,269,'1.2K','H'),('RC_R4',799,273,'15K','V'),('RC_R5',860,273,'420','H'),('RC_R6',912,274,'82','H'),('RC_R7',1002,270,'5.1K','H'),('RC_R8',933,73,'39K','V'),('RC_R9',1000,74,'51K','V'),('RC_R10',925,224,'100K','V'),('RC_R11',837,239,'1M','V'),('RC_R12',1004,160,'5.1K','V'),
# low frequency OTL
('OTL_R1',1154,80,'510','H'),('OTL_RB1',1102,195,'33K','V'),('OTL_RB2',1116,245,'1K','V'),('OTL_RC1',1224,122,'680','H'),('OTL_R2',1241,251,'2.4K','V'),('OTL_RE1',1173,291,'100','H'),
# emitter follower
('EF_RS',75,487,'2K','H'),('EF_RE',160,562,'2.7K','V'),('EF_RB',112,382,'10K','V'),
# differential amplifier
('D_RB1',382,421,'10K','H'),('D_RB2',382,543,'10K','H'),('D_R3',355,466,'510','V'),('D_R4',355,522,'510','V'),('D_RC1',472,379,'10K','V'),('D_RC2',554,379,'10K','V'),('D_RE1',471,603,'10K','V'),('D_RE2',556,603,'5.1K','V'),
# passive banks along lower area
('BANK_10K',160,672,'10K','H'),('BANK_2K_A',255,672,'2K','H'),('BANK_2K_B',350,672,'2K','H'),('BANK_100K',160,714,'100K','H'),('BANK_1K',160,757,'1K','H'),('BANK_5K1',160,800,'5.1K','H'),('BANK_9K1',160,842,'9.1K','H'),('BANK_240R_A',255,917,'240Ω/2W','H'),('BANK_240R_B',350,917,'240Ω/2W','H'),
('BANK2_10K',490,672,'10K','H'),('BANK2_20K_A',590,672,'20K','H'),('BANK2_20K_B',690,672,'20K','H'),('BANK2_100K',490,714,'100K','H'),('BANK2_2K4',490,757,'2.4K','H'),('BANK2_5K1',490,800,'5.1K','H'),('BANK2_6K2',490,842,'6.2K','H'),('BANK2_2K7',590,842,'2.7K','H'),('BANK2_1M',690,842,'1M','H'),
('BANK3_1K',660,672,'1K','H'),('BANK3_51R',660,757,'51Ω','H'),('BANK3_15K',660,800,'15K','H'),('BANK3_22K',660,842,'22K','H'),
]
for n,x,y,v,o in res_data: axial_res(n,x,y,v,o,22 if o=='H' else 17)
# capacitors/resistors physically mounted in amplifier and oscillator regions
for n,x,y,v in [('C1',226,155,'10uF'),('C2',380,119,'10uF'),('CE1',348,245,'100uF'),('C3',518,158,'10uF'),('CE2',555,234,'100uF'),('RC_C1',652,135,'10uF'),('RC_C2',835,137,'10uF'),('RC_C3',958,145,'10uF'),('OTL_C1',1099,85,'100uF'),('OTL_C2',1185,249,'100uF'),('OTL_CO',1265,141,'1000uF'),('EF_C1',155,493,'10uF'),('EF_C2',244,565,'10uF'),('D_C1',502,563,'10uF'),('D_C2',555,444,'10uF')]: electrolytic(n,x,y,v,11)
for n,x,y,v in [('RC_C0',625,145,'0.01uF'),('RC_C4',766,81,'0.01uF'),('BANK_C0',128,896,'10uF'),('BANK_C1',232,896,'100uF'),('BANK_C2',348,896,'0.01uF'),('BANK_C3',448,896,'0.047uF'),('BANK_C4',553,896,'0.01uF')]: ceramic(n,x,y,v)
# transistor packages at their board positions
for n,x,y,code in [('V1',338,167,'9011'),('V2',460,169,'9011'),('RC_V1',834,168,'9011'),('RC_V2',965,165,'9011'),('OTL_V1',1175,202,'9011'),('OTL_V2',1250,220,'9012'),('OTL_V3',1305,92,'9013'),('EF_V1',188,495,'9011'),('D_V1',465,463,'9011'),('D_V2',553,466,'9011'),('D_V3',595,579,'9011')]: transistor(n,x,y,code)
# DIP sockets in component value blocks, open sockets with pins numbered and IC body inserted where the actual photo shows a chip

def dip_socket(name,px,py,pins=8):
    x,y=P(px,py); width=.095 if pins<=8 else .14; height=.043
    cube(name+'_phenolic_body',(x,y,.047),(width,height,.022),BLACK,.003)
    # rim and central notch
    cube(name+'_socket_rim',(x,y,.060),(width+.008,height+.008,.004),NI,.002)
    cube(name+'_body_top',(x,y,.063),(width,height,.004),BLACK,.001)
    # pins each side
    n=pins//2
    for side in [-1,1]:
        for i in range(n):
            yy=y+(i-(n-1)/2)*height/n
            xx=x+side*(width/2+.004)
            cyl(name+f'_pin_{side}_{i+1}',(xx,yy,.045),.0024,.022,NI,'Z',12)
            label(name+f'_num_{side}_{i+1}',str(i+1 if side==-1 else pins-i),px+(side*(width/2+.017)/W*1443),py-(yy-y)/H*1180,8)
    cube(name+'_IC_PACKAGE',(x,y,.072),(width*.66,height*.42,.012),TO92,.002)
    # notch dimple
    cyl(name+'_notch',(x-width*.32,y,.079),.003,.002,SILK)
dip_socket('DIP8_SINGLE',182,778,8); dip_socket('DIP8_DIFF',492,778,8); dip_socket('DIP14',925,778,14); dip_socket('DIP16',1267,778,16)
# bottom small component sockets and special parts. These are functional fitted component positions on the real box.
for n,x,y,v in [('C_220UF_1',814,700,'220uF'),('C_220UF_2',814,741,'220uF'),('C_33UF',814,819,'33uF'),('C_100UF',814,867,'100uF'),('C_470UF',814,913,'470uF')]: electrolytic(n,x,y,v,11)
for n,x,y in [('D1',810,850),('D2',861,850)]:
    # axial glass diode with cathode band
    xx,yy=P(x,y); cyl(n+'_body',(xx,yy,.054),.004,.024,WHITE,'X',18); cyl(n+'_cathode',(xx+.006,yy,.054),.0043,.002,BLACK,'X',18)
    cyl(n+'_leadL',(xx-.018,yy,.054),.0008,.022,NI,'X',10); cyl(n+'_leadR',(xx+.018,yy,.054),.0008,.022,NI,'X',10)
# Large rectifier and 7805 package in power section
xx,yy=P(920,410); cube('BRIDGE_RECTIFIER_BODY',(xx,yy,.050),(.038,.038,.025),BLACK,.004)
for i,lab in enumerate(['~','+','-','~']): label('BRIDGE_'+lab,lab,920+(i-1.5)*20,426,10)
xx,yy=P(1046,338); cube('REGULATOR_7805_CASE',(xx,yy,.055),(.046,.029,.020),BLACK,.004)
for i in range(3): cube('REGULATOR_7805_LEAD_'+str(i),(xx+(i-1)*.019,yy-.023,.048),(.003,.027,.003),NI,.001)
label('REGULATOR_7805_LABEL','7805',1046,338,12)
# transformer approximate visible winding block in AC source area
xx,yy=P(730,407); cube('AC_TRANSFORMER_CORE',(xx,yy,.047),(.055,.115,.022),ALU,.004)
for i in range(5):
    y=yy+(i-2)*.02; line('TRANSFORMER_WINDING_'+str(i),[(xx-.021,y),(xx-.005,y+.007),(xx+.005,y-.007),(xx+.021,y)],SILK,.001,.062)
# speaker mounting pattern, terminal posts represented by individually placed holes from photo, with grill/membrane outline
x,y=P(1277,410); torus('SPEAKER_SILK_RING',(x,y,.034),.071,.0015,SILK)
# main title silk, voltage labels, fixed-value controls, and handwritten scale arcs
for n,s,x,y,size in [('POWER_TITLE','总电源',1404,21,13),('SW_ON','开',1405,25,10),('SW_OFF','关',1405,105,10),('POT_TITLE','电位器',1130,1134,14),('ADJ_TITLE','直流可调电源',135,1136,14),('REG_TITLE','直流稳压电源',478,1136,14),('MODEL','V2.0',1528,1162,10)]: label(n,s,x,y,size)
# meter/output markings
for n,s,x,y in [('LAB_12A','+12V',668,1037),('LAB_5A','+5V',270,1037),('LAB_M5','-5V',432,1037),('LAB_M12','-12V',515,1037),('LAB_GND1','GND',350,1037),('LAB_GND2','GND',595,1037),('LAB_GND3','GND',350,1080)]: label(n,s,x,y,11)
# schematic linework top zone: two-stage feedback, RC oscillator, OTL. Clean hand-drawn from observed topology.
# single-stage and feedback two-stage network
for name,coords in [
('SS_TOP',[ (165,77),(265,77),(265,135),(344,135),(344,92),(435,92),(435,137),(522,137),(522,78),(574,78)]),
('SS_BASE',[(132,271),(248,271),(338,271),(436,271),(552,271),(567,271)]),
('SS_INPUT',[(131,155),(226,155),(226,185),(338,185),(338,154)]),
('SS_INTER',[(338,185),(437,185),(437,168),(518,168),(518,185)]),
('SS_OUT',[(518,168),(559,168),(559,255)]),
('SS_FEEDBACK',[(260,196),(260,271)]),
('RC_TOP',[(629,68),(733,68),(733,90),(837,90),(837,68),(934,68),(1004,68)]),
('RC_BASE',[(627,287),(728,287),(835,287),(934,287),(1039,287)]),
('RC_LOOP',[(652,136),(732,136),(732,193),(835,193),(835,136),(937,136),(937,190),(1005,190)]),
('RC_OUT',[(1007,82),(1020,82),(1020,260),(1007,260)]),
('OTL_TOP',[(1087,62),(1167,62),(1167,95),(1260,95),(1260,69),(1328,69)]),
('OTL_BASE',[(1095,294),(1176,294),(1260,294),(1340,294)]),
('OTL_MID',[(1104,168),(1176,168),(1176,207),(1260,207),(1260,168),(1334,168)]),
('OTL_OUT',[(1340,73),(1340,286)])]: trace(name,coords,1.6)
# mid row schematic pathways and board output/input routes
for n,coords in [
('EF_TOP',[(54,383),(125,383),(125,451),(196,451),(196,482)]),('EF_BASE',[(27,600),(176,600),(281,600)]),('EF_SIGNAL',[(22,492),(86,492),(86,522),(178,522),(178,492),(264,492)]),
('DIFF_TOP',[(346,375),(490,375),(558,375),(630,375)]),('DIFF_BASE',[(347,603),(467,603),(553,603),(634,603)]),('DIFF_LOOP',[(470,415),(470,464),(510,464),(510,494),(555,494),(555,415)]),
('PSU_AC',[(704,418),(758,418),(758,370),(872,370),(872,418),(907,418)]),('PSU_DC',[(909,418),(972,418),(972,380),(1048,380),(1048,418),(1100,418)]),
('SPK_TOP',[(1175,374),(1272,374),(1341,374)]),('SPK_BOT',[(1175,463),(1272,463),(1341,463)])]: trace(n,coords,1.4)
# Basic symbols and silk legends for bridge/transformer, supplies and resistive banks
# bridge diamond
silkline('BRIDGE_DIAMOND',[P(866,385),P(890,410),P(866,435),P(842,410),P(866,385)],SILK,.0015,.0344)
# transformer symbol/windings
for i in range(4):
    cx=722; cy=373+i*17; xx,yy=P(cx,cy); torus('TRANSFORMER_COIL_'+str(i),(xx,yy,.034),.009,.0012,SILK)
# zone labels for pad banks and commonly visible values
for i,(v,x) in enumerate([('10K',30),('2K',130),('2K',223),('1K',670),('51Ω',670),('15K',670)]): label('SILK_BANK_'+str(i),v,x,682+i*48,9)
# numbers around DIP socket zone, row labels and symbol legends
for n,s,x,y in [('IC8','8P',180,770),('IC8D','8P',490,770),('IC14','14P',924,742),('IC16','16P',1265,742),('MIC','MIC',1178,410),('SPEAKER','8Ω/0.5W',1277,333),('AC220','AC220V',712,355),('DCPLUS','DC+',1100,375),('DCMINUS','DC-',960,440)]: label(n,s,x,y,11)
# shell side latches, corners, and rear supports
for side in [-1,1]:
    x=side*(W/2+.071)
    for y in [-.37,0,.37]:
      cube(f'CASE_LATCH_{side}_{y}',(x,y,-.018),(.025,.045,.062),ALU,.006)
      cube(f'CASE_LATCH_SLOT_{side}_{y}',(x+side*.014,y,-.018),(.004,.018,.028),BLACK,.002)
# table ground for preview
TABLE=material('Neutral studio surface',(.028,.042,.052),0,.48)
cube('STUDIO_TABLE',(0,0,-.155),(2.5,2.0,.045),TABLE,.025)
# create front orthographic camera and preview lighting
def aim(obj,pt): obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,0,3.1)); cam=bpy.context.object; cam.name='CAM_FRONT'; cam.data.type='ORTHO'; cam.data.ortho_scale=1.78; aim(cam,(0,0,.01)); bpy.context.scene.camera=cam
for name,loc,energy,size in [('KEY',(0,0,2.8),500,2.2),('FILL',(-1.2,.7,2.4),180,1.8),('RIM',(1.0,-.6,2.5),120,1.5)]:
    bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object;l.name=name;l.data.energy=energy;l.data.shape='DISK';l.data.size=size;aim(l,(0,0,.01))
scene=bpy.context.scene; scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1800;scene.render.resolution_y=1450;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.filepath=os.path.join(ROOT,'01_正视检查.png');scene.render.film_transparent=False;scene.world.color=(.012,.018,.024);scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.5
# pack font assets for transfer
try: bpy.ops.file.pack_all()
except: pass
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'模电实验箱_实体模型_R2.blend'));bpy.ops.render.render(write_still=True)
# also save a second camera variant for 3/4 inspection
bpy.ops.object.camera_add(location=(1.55,-1.9,1.9)); cam2=bpy.context.object;cam2.name='CAM_3Q';cam2.data.type='ORTHO';cam2.data.ortho_scale=1.95;aim(cam2,(0,0,.01));scene.camera=cam2;scene.render.resolution_x=1800;scene.render.resolution_y=1450;scene.render.filepath=os.path.join(ROOT,'02_三分之四检查.png');bpy.ops.render.render(write_still=True)
scene.camera=cam
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'模电实验箱_实体模型_R2.blend'))
print('Ports built:',port_count,'objects:',len(bpy.data.objects))

