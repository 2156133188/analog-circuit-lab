import bpy,sys,math
from pathlib import Path
D=Path(__file__).resolve().parent; sys.path.insert(0,str(D.parent));sys.dont_write_bytecode=True
bpy.ops.wm.read_factory_settings(use_empty=True)
import modelkit as k
from modelkit import box,cyl,wire,bar,lathe
bronze=k.mat('Spring brass',(.56,.36,.11),.32,.72);silver=k.mat('Nickel',(.55,.59,.57),.27,.76);ink=k.mat('Epoxy',(.024,.028,.028),.42);ivory=k.mat('Ceramic',(.81,.79,.68),.45);teal=k.mat('Carrier · petrol',(.063,.226,.189),.4);orange=k.mat('Film lacquer',(.63,.23,.049),.33);blue=k.mat('Resistor lacquer',(.16,.33,.41),.34)
def lib(n):
    c=k.group(n,False);c.asset_mark();return c
def anchor(name,p):
    e=k.obj(name,None,p);e.empty_display_size=.0018
loose=[]
d=lib('SAMPLE_DIODE');loose.append(d)
lathe('Diode epoxy',(0,0,.00162),[(.0012,-.0029),(.00162,-.0025),(.00162,.0025),(.0012,.0029)],ink,28,'X')
cyl('Cathode band',(.0017,0,.00162),.00163,.0008,ivory,'X')
for i,t in [(-1,'A'),(1,'K')]:
    wire('Diode lead '+t,[(i*.0028,0,.0016),(i*.0047,0,.0015),(i*.006,0,.00045),(i*.014,0,.00041)],.0004,silver)
    anchor('contact.'+t,(i*.014,0,.00041))
anchor('grip',(0,0,.00162))
t=lib('SAMPLE_TRANSISTOR');loose.append(t)
n=17;arc=[(.00255*math.cos(j*math.pi/(n-1)),.00255*math.sin(j*math.pi/(n-1))) for j in range(n)]
v=[(x,y,z) for y in [-.0026,.0026] for x,z in arc]
f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(j,n+j,n+(j+1)%n,(j+1)%n) for j in range(n)]
k.bevel(k.mesh('D profile package',v,f,(0,0,0),ink),.00018)
for i in [-1,0,1]:
    wire('Test pin '+str(i+2),[(i*.0013,-.0026,.001),(i*.0013,-.004,.001),(i*.00254,-.006,.0004),(i*.00254,-.013,.00032)],.00028,silver,False)
    anchor('contact.pin'+str(i+2),(i*.00254,-.013,.00032))
anchor('grip',(0,0,.0015))
sh=lib('PART_2PIN_SHUNT');loose.append(sh)
for x in [-.00216,.00216]:box('Moulded wall',(x,0,.0027),(.00064,.00254,.0054),orange,.00012)
for y in [-.00103,.00103]:box('Moulded wall',(0,y,.0027),(.00442,.00048,.0054),orange,.00012)
box('Top cover',(0,0,.00505),(.00458,.0025,.00070),orange,.00012)
for i,x in enumerate([-.00127,.00127]):
    for dx in [-.00055,.00055]:box('Spring leaf',(x+dx,0,.0021),(.00018,.00135,.00365),bronze,.00006)
    anchor('contact.'+str(i+1),(x,0,0))
tool=lib('PART_TRIM_TOOL');loose.append(tool)
lathe('Insulated handle',(0,0,.0036),[(.002,0),(.0034,.002),(.0035,.022),(.0018,.031)],teal,32,'X')
bar('Shaft',(.03,0,.0036),(.055,0,.0036),.0011,ivory);box('Ceramic slot blade',(.057,0,.0036),(.005,.0007,.0019),ivory,.00012);anchor('contact.slot',(.0595,0,.0036))
variants=[]
colors=[k.mat('Band'+str(i),c) for i,c in enumerate([(.14,.05,.02),(.022,.022,.021),(.50,.037,.022),(.72,.23,.032),(.57,.38,.15)])]
for code,label in [('R10K','10 kΩ'),('R22K','22 kΩ'),('C10N','10 nF'),('C22N','22 nF')]:
    c=lib('CARTRIDGE_'+code);variants.append(c);c['marking']=label
    box('Carrier',(0,0,.0015),(.021,.015,.003),teal,.001)
    for i,x in enumerate([-.0068,.0068]):
        box('Contact',(x,0,.00012),(.0027,.006,.00024),bronze,.00012);anchor('contact.'+str(i+1),(x,0,0))
    if code[0]=='R':
        bar('Axial lead',(-.007,0,.0052),(.007,0,.0052),.00035,silver)
        lathe('Resistor',(0,0,.0052),[(.001,-.0045),(.0017,-.0037),(.0017,.0037),(.001,.0045)],blue,24,'X')
        for j,idx in enumerate([0,1,3,4] if code=='R10K' else [2,2,3,4]):cyl('Value band',((j-1.5)*.0018,0,.0052),.00172,.00049,colors[idx],'X')
    else:
        for x in [-.003,.003]:cyl('Lead',(x,0,.0041),.00032,.0022,silver)
        box('Film capacitor',(0,0,.0070),(.010,.004,.006),orange,.001)
    k.text('Marking',label,(0,-.0051,.00304),.00225,ivory);anchor('grip',(0,0,.005))
tray=lib('TRAY_RC_SUBSTITUTIONS');box('Tray base',(0,0,.002),(.123,.036,.004),ink,.0014)
for i,c in enumerate(variants):
    x=(i-1.5)*.029
    for dx in [-.0115,.0115]:box('Slot wall',(x+dx,0,.0045),(.0014,.020,.0036),teal,.00045)
    k.inst('park.'+c.name,c,(x,0,.004));anchor('slot.'+c.name,(x,0,.004));k.text('Stencil',c.name.split('_')[1],(x,-.013,.0041),.0027,ivory)
k.group('Display')
k.inst('Substitution caddy',tray,(0,-.015,0))
for i,c in enumerate(loose):k.inst(c.name,c,((i-1.55)*.045,.050,0))
s=bpy.context.scene;s.world=bpy.data.worlds.new('Diffuse');s.world.color=(.31,.31,.31)
box('Editing backdrop',(0,0,-.003),(.42,.26,.006),k.mat('Bench top',(.20,.24,.215),.51),.004)
k.light('Softbox',(-.18,-.09,.42),(0,0,0),8,.3,(1,.93,.87))
s.camera=k.cam('Inspection camera',(.018,-.12,.23),(0,0,0),44);k.setup(16);s.cycles.device='CPU'
k.save(D/'可取元件与替换件.blend')

