"""Build hand-wired stripboard accessories; run with Blender in background mode."""
import bpy
import json
import math
from mathutils import Vector
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from kits import KITS, ASSETS, ALIASES
sys.path.insert(0, str(HERE.parent / '教材五项/制作脚本'))
import model
from model import Mesh, coll, material

OUT = HERE / 'Blender'
OUT.mkdir(exist_ok=True)
MM = .001
TOP = 6.15

def xyz(x,y,z):
    return (x*MM,y*MM,z*MM)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.length_unit='MILLIMETERS'
    bpy.context.preferences.filepaths.save_version=0
    model.palette()
    for n,h,r,m in [('fen','bd915b',.56,0),('copper','b28154',.38,.65),
                    ('label','e5e5d8',.57,0),('letter','233a3a',.48,0),
                    ('mount','3f555d',.49,.20),('spruce','336c68',.49,0)]:
        model.mats[n]=material(n,h,r,m)
    return [coll(n) for n in ('载架与端子','镀锡孔板与装配','元件','器件标记和插孔编号','点对点焊线')]

def legend(group,text,x,y,z,size=2.2,col='letter'):
    cv=bpy.data.curves.new('印字','FONT')
    cv.body=text; cv.size=MM*size;cv.align_x='CENTER';cv.align_y='CENTER'
    cv.materials.append(model.mats[col])
    obj=bpy.data.objects.new('标签 '+text,cv);group.objects.link(obj);obj.location=xyz(x,y,z)
    return obj

def hole(m,x,y,z,r,n=8):
    # Repeated sub-millimetre copper pads share planar normals in the web mesh.
    def ring(radius):
        return [(x+radius*math.cos(2*math.pi*i/n),y+radius*math.sin(2*math.pi*i/n),z+.025) for i in range(n)]
    m.piece(ring(.78)+ring(r),[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],'copper')
    m.piece(ring(r),[tuple(range(n))],'recess')

def carrier(groups,k):
    base,perf,_,ink,_=groups
    m=Mesh()
    m.box(0,0,1.0,168,88,2.05,'mount',4,.47)
    m.box(0,0,3,161.6,81.5,1,'housing',3,.3)
    for x in (-74,74):
        for y in (-32,32):
            m.spin(x,y,[(.0,3.35),(.6,3.6),(1.6,3.12)],'rubber',16)
    # A front and rear insulating terminal rail, with individual sleeve and plug access.
    for y in (-32.5,32.5):
        m.box(0,y,4.1,150.5,15.6,2.25,'label',1.6,.25)
    m.object('型材底盘与绝缘端子排',base)
    m=Mesh()
    m.box(0,0,4.58,145.5,46.8,1.55,'fen',1.5,.19)
    for col in range(-27,28):
        for row in range(-8,9):
            hole(m,2.54*col,2.54*row,TOP,.45)
    for x in (-70.6,70.6):
        for y in (-21,21):
            m.spin(x,y,[(4.02,1.82),(4.63,1.82)],'brass',6)
            m.spin(x,y,[(TOP,1.52),(TOP+.32,1.70),(TOP+.58,1.20)],'tin',16)
            m.box(x,y,TOP+.59,1.83,.26,.032,'recess',.03,.008)
    m.object('2.54 mm / 铜环万用孔板',perf)
    legend(ink,'ANALOG LAB  /  '+k['course'],-42.8,41.1,3.10,2.1,'label')
    legend(ink,'HAND-WIRED  /  FIXTURE',40.5,41.1,3.10,1.65,'label')

def jack(groups,pt,x,y,top):
    base,_,_,ink,_=groups
    net=pt['net']
    color={'vcc':'red','vee':'blue','gnd':'black','in':'yellow','in1':'yellow','in2':'blue','out':'yellow'}.get(net,'ivory')
    sleeve=Mesh()
    sleeve.spin(x,y,[(top,2.42),(top+.5,2.53),(top+.9,2.34),(top+1.55,2.12),(top+1.55,1.42),(top+.4,1.42)],color,20,cap=False)
    sleeve.spin(x,y,[(top+.33,1.41),(top+1.20,1.42),(top+1.29,1.07),(top+.36,1.02)],'brass',20,cap=False)
    sleeve.spin(x,y,[(top+.16,1.07),(top+.19,1.07)],'recess',14)
    sleeve.object(pt['id']+' · 接线孔',base)
    legend(ink,pt['label'],x,y-4.75,top+.011,2.10)
    pt.update(x=x*MM,y=(top+1.52)*MM,z=-y*MM)

def label_for(part):
    typ=part['component_type'];r=part['ref'];v=part['value']
    if typ in ('res','removable_resistor'):
        v=int(v)
        return r+' '+(('%gM'%(v/1000000)) if v>=1000000 else (('%gk'%(v/1000)) if v>=1000 else str(v)))
    if typ in ('can','film'):return r+' '+v.replace('µ','u')
    return {'K':'K  RE / I','RP':'RP  100R','VD1':'1N4007','VT1':'NPN'}.get(r,r)

def mount(groups,k):
    base,_,parts,ink,wiring=groups
    partlist=k['components']
    cid=k['course']
    layout=len(partlist)
    columns=math.ceil(layout/(1 if cid=='01' else (2 if layout<=14 else 3)))
    rows=math.ceil(layout/columns)
    pins={}
    for idx,data in enumerate(partlist):
        row,col=divmod(idx,columns)
        x=(col-(columns-1)/2)*min(20.32,122/max(1,columns-1)) if cid!='01' else (-25.4,30.48)[idx]
        y=(rows/2-.5-row)*(15.24 if rows>1 else 0)
        kind=data['component_type']; actual='res' if kind=='removable_resistor' else kind
        ref=data['ref']; m=Mesh()
        nets=data['terminals'].split('|')
        if kind=='diode':
            # Cathode stripe is on -X of this particular component mesh.
            nets=list(reversed(nets))
        q={'ref':ref,'value':data['value'],'nets':nets,'color':'ivory','kind':actual}
        leads=m.component(q)
        z=TOP+(.97 if kind=='removable_resistor' else .06)
        obj=m.object(ref,parts,xyz(x,y,z))
        for key in ('ref','component_type','value','terminals'):obj[key]=data[key]
        for (px,py),net in zip(leads,nets):
            normalized=ALIASES[cid].get(net,net)
            pins.setdefault(normalized,[]).append((x+px,y+py,3.89))
        # Printable small flag on the backing directly below the part.
        ly=y-3.8
        if kind in ('knob','toggle'):ly=y-7
        flag=Mesh(); label=label_for(data)
        flag.box(x,ly,TOP+.03,max(6.1,len(label)*1.20+1.15),2.30,.055,'label',.25,.01)
        flag.object(ref+' 纸签',ink)
        legend(ink,label,x,ly,TOP+.092,1.75)
        if kind=='removable_resistor':
            jackbase=Mesh()
            for px in (-5,5):
                jackbase.spin(x+px,y,[(TOP,1.15),(TOP+.9,1.18),(TOP+.9,.56),(TOP+.15,.56)],'brass',14,cap=False)
            jackbase.object('RL 独立拔插触点',parts)
        control={'knob':('zero','dial'),'toggle':('tail','button'),
                 'removable_resistor':('loadResistor','button'),'slide':(ref,'button')}.get(kind)
        if control:
            obj.name='kit_'+cid+'_'+ref
            k['controls'].append(dict(id=control[0],kind=control[1],ref=ref,label=label,
                                      node=obj.name,x=x*MM,y=(z+3.0)*MM,z=-y*MM))
    # Split banks make all test points accessible from the player's side while
    # leaving the chip package and component bodies unobscured in close-up.
    banks=[k['ports'][:math.ceil(len(k['ports'])/2)],k['ports'][math.ceil(len(k['ports'])/2):]]
    for bank_idx,bank in enumerate(banks):
        for j,pt in enumerate(bank):
            step=min(13.5,139/max(len(bank)-1,1))
            x=(j-(len(bank)-1)/2)*step;y=(-31,34)[bank_idx]
            jack(groups,pt,x,y,6.35)
            pins.setdefault(pt['net'],[]).append((x,y,3.89))
    # Underboard point-to-point flying leads follow each real net. Leave the top open.
    paths=Mesh()
    for i,(net,pts) in enumerate(pins.items()):
        color={'vcc':'red','gnd':'black','vee':'blue'}.get(net,'spruce')
        for a,b in zip(pts,pts[1:]):
            ax,ay,az=a;bx,by,bz=b
            lane=3.68-.20*(i%3)
            if abs(ax-bx)+abs(ay-by)<.2:continue
            paths.rod([a,(ax+(bx-ax)*.12,ay+(by-ay)*.12,lane),
                         (ax+(bx-ax)*.89,ay+(by-ay)*.89,lane),b],.20,color,6)
    if paths.v:paths.object('底面点对点绝缘接线',wiring)

def setup_view(width):
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            s=a.spaces.active;s.overlay.show_overlays=False;s.clip_start=.0002
            s.shading.color_type='MATERIAL';s.shading.show_shadows=True
            s.region_3d.view_rotation=Vector((.016,.43,-.87)).to_track_quat('-Z','Y')
            s.region_3d.view_distance=width*1.7;s.region_3d.view_location=(0,0,.005)

def save(name,stem,controls=()):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(stem+'.blend')),compress=True)
    # Runtime geometry gets a single batched static mesh. The editable .blend retains parts and lettering.
    bpy.ops.object.select_all(action='SELECT')
    bpy.context.view_layer.objects.active=next(iter(bpy.context.selected_objects))
    bpy.ops.object.convert(target='MESH')
    for obj in list(bpy.context.selected_objects):
        if obj.name in controls:obj.select_set(False)
    items=bpy.context.selected_objects
    bpy.context.view_layer.objects.active=items[0]
    bpy.ops.object.join()
    bpy.context.active_object.name='kit_'+name+'_fixed'
    bpy.ops.export_scene.gltf(filepath=str(ASSETS/(name+'.glb')),export_format='GLB',
           export_texcoords=False,export_animations=False,export_extras=False,
           export_yup=True,export_cameras=False,export_lights=False)

def dip():
    groups=reset();base,_,_,ink,_=groups
    m=Mesh()
    # Centered on the socket top. Pin 1 is near-left, with 7.62 mm between rows.
    m.box(0,0,.64,9.4,6.32,3.30,'body',.57,.31)
    for i in range(4):
        x=(i-1.5)*2.54
        for s in (-1,1):
            verts=[(x,2.85*s,2.45),(x,3.37*s,2.43),(x,3.81*s,1.98),(x,3.81*s,-1.8)]
            m.rod(verts,.212,'tin',6)
    m.spin(-3.55,-2.16,[(3.942,.44),(3.957,.44)],'gray',18)
    m.rod([(-4.58,.86,3.71),(-4.21,.66,3.85),(-3.98,0,3.86),(-4.21,-.66,3.85),(-4.58,-.86,3.71)],.13,'recess',10)
    m.object('八引脚双列直插封装',base)
    legend(ink,'UA741CN',.27,.26,3.975,1.64,'ink');legend(ink,'DIP-8',.8,-1.39,3.975,.80,'gray')
    setup_view(.028);save('UA741','UQ_µA741_DIP8')

for cid,k in KITS.items():
    print('KIT BUILD',cid,flush=True)
    groups=reset();carrier(groups,k);mount(groups,k);setup_view(.170)
    save(cid,cid+'_'+k['title'],{p['node'] for p in k['controls']})
    (ASSETS/(cid+'.json')).write_text(json.dumps(k,ensure_ascii=False,indent=2),encoding='utf-8')
dip()
