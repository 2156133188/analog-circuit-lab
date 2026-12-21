import sys, math, bpy
from pathlib import Path
D=Path(__file__).resolve().parent;sys.path.insert(0,str(D.parent))
bpy.ops.wm.read_factory_settings(use_empty=True)
import modelkit as k
from modelkit import box,cyl,lathe,bar,wire,text,pi,group
s=bpy.context.scene
black=k.mat('Carbon · injection ABS',(.023,.030,.032),.38,grain=.21,scale=1300)
dark=k.mat('Chassis · graphite enamel',(.085,.12,.123),.36,.35,.16,640)
cream=k.mat('Enclosure · warm stone',(.63,.65,.59),.36,.13,.1)
green=k.mat('Solder mask · bottle green',(.019,.155,.106),.32,.24,.12,1100)
edge=k.mat('FR4 · laminated edge',(.37,.23,.065),.56)
metal=k.mat('Contacts · nickel',(.56,.61,.63),.24,.85)
gold=k.mat('PTH · brass',(.63,.35,.072),.3,.75)
white=k.mat('Legend · chalk white',(.9,.91,.833),.48)
yellow=k.mat('Legend · maize',(.90,.64,.19),.45)
red=k.mat('Positive · carmine',(.56,.046,.036),.32)
blue=k.mat('Negative · cobalt',(.039,.17,.40),.38)
teal=k.mat('Shunt · jade',(.047,.33,.27),.4)
cer=k.mat('Film · polyester',(.62,.254,.052),.33)
res=k.mat('Axial · blue lacquer',(.19,.41,.51),.32)
track=k.mat('Mask over trace',(.043,.23,.155),.32,.35)
brown=k.mat('Brown band',(.17,.064,.026))
silver=k.mat('Tolerance ring',(.68,.45,.17),.29,.50)
cn=bpy.data.fonts.load('C:/Windows/Fonts/Dengb.ttf')
font=bpy.data.fonts.load('C:/Windows/Fonts/bahnschrift.ttf')
def lab(t,x,y,z=.0229,size=.0039,m=white,a='CENTER'):
    return text('silk.'+t,t,(x,y,z),size,m,align=a,font=cn if any(ord(c)>127 for c in t) else font)
def pin(n,x,y,z):
    o=k.obj(n,None,(x,y,z));o.empty_display_size=.003;o['insertion_axis_local']='-Z';return o
def stud(x,y):
    lathe('Fastener.M3',(x,y,.023),[(.003,0),(.0034,.001),(.0028,.0019)],metal)
    for a in [0,pi/2]:
        q=box('Philips recess',(x,y,.02495),(.0037,.00058,.00012),dark,.00015);q.rotation_euler.z=a
def jack(t,x,y,m):
    # Radial profile with recessed sleeve and visible insulation.
    lathe('socket.'+t,(x,y,.0226),[(.0068,0),(.0072,.0011),(.0065,.0041),(.0044,.0042),(.0040,.0016)],m)
    lathe('Sleeve.'+t,(x,y,.0226),[(.00395,.0017),(.00365,.0023),(.00215,.0023),(.00202,-.0007)],metal)
    cyl('Contact bore',(x,y,.02248),.00198,.00010,black)
    lab(t,x,y+.0107,m=white);pin('port.'+t,x,y,.0248)
def tp(t,x,y):
    lathe('testpoint.'+t,(x,y,.0227),[(.003,0),(.003,.0014),(.002,.002)],cream)
    wire('test hook '+t,[(x-.001,y,.024),(x-.0012,y,.028),(x+.0012,y,.028),(x+.001,y,.024)],.00046,metal)
    lab(t,x,y-.006);pin('tp.'+t,x,y,.028)
def axial(x,y,index=1):
    for dx in [-.007,.007]:
        cyl('Plated solder dome',(x+dx,y,.02285),.0015,.0005,metal)
    wire('Bent tinned leads',[(x-.007,y,.023),(x-.007,y,.026),(x-.005,y,.0272),(x+.005,y,.0272),(x+.007,y,.026),(x+.007,y,.023)],.00036,metal)
    lathe('Through-hole resistor',(x,y,.0272),[(.0008,-.0045),(.00147,-.0038),(.00165,-.0028),(.0015,0),(.00165,.0028),(.00147,.0038),(.0008,.0045)],res,24,'X')
    for i,m in enumerate([brown,black,red,silver]):cyl('Value band',(x+(-2.6+i*1.65)*.001,y,.0272),.00166,.00055,m,'X',24)
    if index:lab('R'+str(index),x,y-.0058,size=.0033)
def transistor(x,y,t):
    for i in [-1,0,1]:bar('TO92 pin',(x+i*.00255,y,.023),(x+i*.00145,y,.030),.00031,metal)
    # Round-backed, flat-faced small-signal package.
    pts=[(.00325*math.cos(i*pi/14),.00325*math.sin(i*pi/14)-.0014) for i in range(15)]
    v=[(a,b,z) for z in [0,.0050] for a,b in pts];n=len(pts)
    k.bevel(k.mesh('TO92 flat face '+t,v,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],(x,y,.030),black),.0004)
    lab(t,x,y-.007)
def cap(x,y,t,electro=False):
    for dx in [-.0025,.0025]:cyl('Capacitor pin',(x+dx,y,.024),.00032,.003,metal)
    if electro:
        lathe('Sleeved electrolyte',(x,y,.025),[(.004,0),(.0043,.0008),(.004,.002),(.004,.010),(.0038,.012)],dark)
        cyl('Scored aluminium crown',(x,y,.037),.00355,.00020,metal)
        for a in [0,pi/2]:
            o=box('Pressure scoring',(x,y,.03712),(.0046,.00028,.0001),dark);o.rotation_euler.z=a
    else:
        box('Film capacitor',(x,y,.0295),(.010,.005,.009),cer,.0012);lab('104',x,y,.0341,.00265,black)
    lab(t,x,y-.007)
def dip(x,y,name='U1',z=.02285):
    box('IC socket '+name,(x,y,z+.002),(.014,.012,.004),dark,.0007)
    for side in [-1,1]:
        for i in range(4):
            xx=x+(i-1.5)*.00254
            wire('DIP lead',[(xx,y+side*.0055,z),(xx,y+side*.0054,z+.0021),(xx,y+side*.0034,z+.0043)],.00033,metal,False)
    box('DIP-8 '+name,(x,y,z+.0047),(.011,.0074,.0034),black,.00055)
    cyl('Pin 1 dot',(x-.0036,y-.0021,z+.00643),.00046,.00010,cream)
    lab(name,x,y,z+.00662,.0028,cream)
def header(x,y,n=4):
    box('header strip',(x,y,.0242),(n*.00254,.00265,.003),black,.0003)
    for i in range(n):box('Square header pin',(x+(i-(n-1)/2)*.00254,y,.0276),(.00062,.00062,.0046),gold)
def toggle(x,y,t):
    box('SPDT body',(x,y,.027),(.016,.009,.008),metal,.001)
    box('switch track',(x,y,.0312),(.011,.005,.00065),black,.0005)
    o=box('switch.'+t,(x-.003,y,.0333),(.005,.0044,.0043),black,.0005);o['travel_m']=.006
    lab(t,x,y-.009);pin('switch_axis.'+t,x,y,.03)
def trimmer(x,y,t):
    box('Cermet potentiometer',(x,y,.028),(.011,.011,.0105),blue,.0007)
    o=cyl('trim.'+t,(x,y,.0335),.00365,.0022,cream)
    box('driver slot',(x,y,.03464),(.0055,.00078,.0001),dark)
    lab(t,x,y-.009)
def blockline(x0,y0,x1,y1,z=.0227):
    wire('silk.zone frame',[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],.00028,white,False,True)
def base(num,title,sub):
    c=group('BOARD_'+num,False);c['design_status']='Generic course proxy; verify against school board before electrical mapping.';c.asset_mark()
    for x in [-.137,.137]:
        for y in [-.081,.081]:lathe('Non-slip foot',(x,y,0),[(.007,0),(.0078,.002),(.006,.004)],black)
    box('Folded chassis',(0,0,.0115),(.325,.217,.017),dark,.005)
    box('Perimeter lip',(0,0,.019),(.323,.215,.006),cream,.003)
    box('FR4 fibreglass edge',(0,0,.0211),(.312,.204,.0028),edge,.002)
    box('PCB solder mask',(0,0,.02245),(.3118,.2038,.00032),green,.0018)
    for x in [-.149,.149]:
        for y in [-.095,.095]:stud(x,y)
    lab(num,-.138,.077,size=.016,m=yellow,a='LEFT')
    lab(title,-.110,.080,size=.010,m=white,a='LEFT')
    lab(sub,-.109,.069,size=.004,m=white,a='LEFT')
    wire('title rule',[(-.14,.061,.02275),(.14,.061,.02275)],.00046,yellow,False)
    lab('ANALOG  /  ELECTRONICS',.138,.080,size=.004,a='RIGHT')
    lab('TEACHING  MODULE',.138,.073,size=.0034,a='RIGHT')
    # Fine routed traces and via pads confined to the component field.
    for i in range(9):
        x=-.094+i*.018; y=.020-i%3*.004
        pts=[(x-.009,y+.007,.02266),(x,y+.007,.02266),(x+.005,y+.002,.02266),(x+.005,y-.006,.02266)]
        wire('covered copper',pts,.00049,track,False)
        for px,py,pz in (pts[0],pts[-1]):
            cyl('Exposed via',(px,py,pz),.00085,.00012,gold,seg=12)
    return c
c1=base('01','常用电子仪器的使用','SIGNAL BREAKOUT   /   COMPONENT IDENTIFICATION')
for x,t,m in [(-.115,'SIG',yellow),(-.078,'COM',black),(.052,'A',red),(.105,'B',blue)]:jack(t,x,.020,m)
blockline(-.140,-.079,-.030,-.011);blockline(-.020,-.079,.14,-.011)
lab('元件放置区',-.085,-.026,size=.006,m=yellow)
axial(-.101,-.054,0);transistor(-.071,-.056,'Q');cap(-.048,-.055,'C')
lab('三脚器件测试',.057,-.026,size=.0058,m=yellow)
for i in range(3):jack(str(i+1),.010+i*.047,-.058,[red,teal,blue][i])
c5=base('05','差分放大电路','DIFFERENTIAL PAIR   /   CURRENT SOURCE')
for x,t,m in [(-.127,'+V',red),(-.092,'0V',black),(.092,'0V B',black),(.127,'-V',blue)]:jack(t,x,.030,m)
for side in [-1,1]:
    idx=1 if side==-1 else 2
    jack('IN'+str(idx),side*.124,-.021,yellow);jack('OUT'+str(idx),side*.124,-.071,teal)
    transistor(side*.046,.005,'Q'+str(idx));axial(side*.078,.014,idx);axial(side*.077,-.020,idx+2)
    for j,label in enumerate(['B','C','E']):tp(label+str(idx),side*(.035+.021*j),-.054)
transistor(0,.012,'Q3');tp('TAIL',0,-.013);toggle(0,-.044,'TAIL SEL');lab('差分对',0,.044,size=.006,m=yellow)
modes=[('INV','反相比例'),('NONINV','同相比例'),('SUM','加法'),('DIFF','减法'),('INT','积分')]
mods=[]
for i,(code,zh) in enumerate(modes):
    c=group('CARD_08_'+code,False);c.asset_mark();mods.append(c)
    box('Configuration FR4',(0,0,.001),(.083,.043,.002),edge,.001)
    box('Config mask',(0,0,.00204),(.0829,.0429,.00020),dark,.001)
    for dx in [-.031,.031]:
        cyl('card fixing',(dx,.016,.0024),.0016,.00040,metal)
    lab(code,0,.012,.0022,.006,yellow);lab(zh,0,.0043,.0022,.0041)
    for j in range(2 if i<2 else 3):
        x=-.021+j*.015
        box('passive terminations',(x,-.006,.00305),(.008,.003,.0018),metal,.00035)
        box('precision film' if i!=4 or j else 'integrating capacitor',(x,-.006,.00345),(.0058,.0031,.0021),black if i!=4 or j else cer,.00034)
    for j in range(8):box('Gold finger',(j*.005-.0175,-.017,.0022),(.003,.007,.00013),gold,.0002)
c8=base('08','运算放大电路的线性应用','OPERATIONAL AMPLIFIER   /   INTERCHANGEABLE FEEDBACK')
for x,t,m in [(-.12,'+V',red),(-.084,'0V',black),(-.048,'-V',blue),(.105,'OUT',teal)]:jack(t,x,.028,m)
for i,x in enumerate([-.118,-.08]):jack('IN'+str(i+1),x,-.060,yellow)
dip(-.062,-.013);axial(-.09,-.009,1);axial(-.093,-.027,2);cap(-.032,-.018,'C1')
for xx in [.010,.10]:box('Daughtercard guide',(xx,-.036,.026),(.005,.051,.008),black,.001)
box('Edge connector',(.055,-.059,.025),(.085,.007,.006),black,.0008)
k.inst('installed feedback card · INV',mods[0],(.055,-.034,.026));pin('anchor.config',.055,-.034,.026)
lab('配置插片',.054,.005,size=.0054,m=yellow)
c9=base('09','RC 正弦波振荡电路','RC NETWORK   /   AMPLIFIER   /   FEEDBACK')
for x,t,m in [(-.124,'+V',red),(-.092,'0V',black),(.092,'FB',blue),(.124,'OUT',teal)]:jack(t,x,.032,m)
for j in range(2):
    x=-.105+j*.038
    transistor(x,.004,'Q'+str(j+1))
    for i,tag in enumerate('BCE'):tp(tag+str(j+1),x,-.019-i*.020)
for x,t in [(-.018,'R1'),(.017,'R2'),(.052,'C1'),(.087,'C2')]:
    box('Removable part socket '+t,(x,-.025,.025),(.023,.017,.006),black,.0014)
    mod=group('PART_09_'+t,False);mod.asset_mark()
    box('Component carrier',(0,0,.0015),(.021,.015,.003),cream,.001)
    if t[0]=='R':
        bar('Silver axial lead',(-.008,0,.004),(.008,0,.004),.00055,metal)
        lathe('Resistor cartridge',(0,0,.004),[(.0013,-.005),(.002,-.004),(.002,.004),(.0013,.005)],res,24,'X')
        for j,m in enumerate([brown,black,red,silver]):cyl('band',((j-1.5)*.002,0,.004),.00203,.00050,m,'X',20)
    else:box('Film capacitor',(0,0,.006),(.012,.005,.007),cer,.001)
    k.C=c9;k.inst('swap.'+t,mod,(x,-.025,.028));lab(t,x,-.039)
lab('RC 选频网络',.040,.003,size=.0052,m=yellow)
toggle(.039,-.064,'LOOP');trimmer(.108,-.064,'GAIN');tp('RETURN',-.004,-.065)
# Standalone loose teaching samples and a swappable module caddy.
samples=group('PART_01_SAMPLE_TRAY',False);samples.asset_mark()
box('Parts dish',(0,0,.002),(.116,.059,.004),cream,.002)
for x in [-.0565,0,.0565]:box('Dividers',(x,0,.006),(.002,.059,.010),cream,.0008)
for y in [-.028,.028]:box('Lips',(0,y,.006),(.115,.002,.010),cream,.0008)
for i in range(2):
    x=-.028;y=.010-i*.022
    bar('Diode axial lead',(x-.019,y,.0048),(x+.019,y,.0048),.0004,metal)
    cyl('Axial diode body',(x,y,.0057),.00155,.0067,black,'X')
    cyl('Cathode band',(x+.002,y,.0057),.00157,.00075,cream,'X')
for i in range(2):
    x=.022+.014*i;y=.011-i*.016
    box('Loose three-lead sample',(x,y,.0062),(.0055,.005,.0038),black,.0013)
    for j in [-1,0,1]:bar('Separated TO92 lead',(x+j*.0011,y-.001,.006),(x+j*.0024,y-.013,.0046),.00032,metal)
# Each source collection has its geometry at a bottom-centred local origin.
exec((D/'夹具与板卡细节.py').read_text(encoding='utf-8-sig'),globals())
stage=group('Catalog display');assets=[c1,c5,c8,c9]
for i,c in enumerate(assets):k.inst('Display '+c.name,c,((i%2-.5)*.355,(.5-i//2)*.25,.0005))
for i,c in enumerate(mods):k.inst('Display '+c.name,c,((i-2)*.100,-.290,.001))
box('Catalog backing',(0,-.025,-.021),(20,20,.04),k.mat('Backdrop',(.094,.115,.119)))
k.light('Broadbox',(-.3,-.2,1.2),(0,0,0),39,.9,(1,.95,.86))
k.light('Edgebox',(.6,.5,.7),(0,0,0),26,.6,(.79,.89,1))
camera=k.cam('Four course modules',(.03,-.43,1.16),(0,-.025,0),49);s.camera=camera;k.setup(16)
s.render.resolution_x=1400;s.render.resolution_y=1020
s.world=bpy.data.worlds.new('Studio fill');s.world.color=(.36,.36,.36)
s.cycles.device='CPU';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.48
k.save(D/'实验板与可换元件.blend')
k.render(camera,D.parent/'05_装配预览'/'04_四组新实验模块.png',1500,1100)


