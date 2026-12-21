import bpy,sys
from pathlib import Path
from mathutils import Matrix
D=Path(__file__).resolve().parent;ROOT=D.parent;sys.path.insert(0,str(ROOT));sys.dont_write_bytecode=True
import modelkit as k
s=bpy.context.scene
assert 'TRAY_RC_SUBSTITUTIONS' not in bpy.data.collections,'Run this pass on the fresh room assembly.'
path=ROOT/'02_实验模块'/'可取元件与替换件.blend'
with bpy.data.libraries.load(str(path),link=False) as (src,dst): dst.collections=[x for x in src.collections if x.startswith(('SAMPLE_','PART_','TRAY_','CARTRIDGE_'))]
assets={c.name:c for c in dst.collections}
for num in ['01','02','05','08','09']:
    co=next(c for c in bpy.data.collections if c.name.startswith('COURSE '+num));k.C=co
    if num=='01':
        sampletray=bpy.data.collections['PART_01_SAMPLE_TRAY']
        for o in list(sampletray.objects):
            if any(t in o.name for t in ('Diode axial lead','Axial diode body','Cathode band','Loose three-lead sample','Separated TO92 lead')):bpy.data.objects.remove(o,do_unlink=True)
        k.C=sampletray
        for x,y,id in [(-.027,-.011,'SAMPLE_DIODE'),(-.027,.012,'SAMPLE_DIODE'),(.019,.01,'SAMPLE_TRANSISTOR'),(.039,.003,'SAMPLE_TRANSISTOR')]:k.inst(id,assets[id],(x,y,.004))
    if num=='09':
        k.inst('RC · 备用 R/C',assets['TRAY_RC_SUBSTITUTIONS'],(-.846,-1.251,.794),1)
        k.inst('RC · 陶瓷调节棒',assets['PART_TRIM_TOOL'],(-.700,-1.239,.794),-8)
    if num=='08':k.inst('Feedback jumper',assets['PART_2PIN_SHUNT'],(-.760,-1.212,.794))
frame=bpy.data.materials['Frame · enamelled spruce'];metal=bpy.data.materials['Brushed aluminium'];rubber=bpy.data.materials['Black rubber']
rack=k.group('RACK_DUAL_SUPPLY',False);rack.asset_mark()
for xx in [-.116,.116]:
    for yy in [-.115,.115]:
        k.cyl('Rack cushion',(xx,yy,.0025),.009,.005,rubber)
        k.box('Rack leg',(xx,yy,.100),(.012,.012,.190),metal,.0013)
    k.box('Side bracing',(xx,0,.174),(.013,.238,.017),frame,.0015)
k.box('Second supply deck',(0,0,.199),(.246,.253,.008),frame,.003)
for i in range(5):k.box('Ribbed contact pad',(0,-.077+i*.038,.204),(.210,.008,.002),rubber,.0008)
for num in ['05','08']:
    k.C=next(c for c in bpy.data.collections if c.name.startswith('COURSE '+num));k.inst('Second supply support',rack,(-1.296,-.678,.784));k.inst('Isolated second DC supply',bpy.data.collections['INS_PSU'],(-1.296,-.678,.989))
# Update amber and ivory paper seat planes so their bottom surfaces actually contact the reading support.
for num in ['01','02','05','08','09']:
    co=next(c for c in bpy.data.collections if c.name.startswith('COURSE '+num))
    for o in co.objects:
        if o.instance_collection and o.instance_collection.name.startswith(('DOC_Task','DOC_Clipboard')):o.location.z=.8432
# Cabinet top of shelf is at 1.579 m.Two binders, currently on same shelf as standing records, move into the empty bay.
station=next(c for c in bpy.data.collections if c.name.startswith('STATION'))
for ob in station.objects:
    ident=getattr(ob.instance_collection,'name','')
    if ident=='DOC_Tray':ob.location=(1.82,2.64,.929)
    if ident=='BOARD_08':ob.location=(3.31,2.63,.929)
    if ident=='BOARD_01':ob.location=(1.83,2.62,.998) if False else (2.57,2.63,.929)
    if ident=='PART_01_SAMPLE_TRAY':ob.location=(3.06,2.61,.929)
# Keep the mat snap studs on the revised rubber footprint, clear of the instrument rails.
for o in bpy.data.objects:
    if o.name.startswith('ESD snap fastener') and o.location.x< -1.4:o.location.x=-1.132;o.location.y=-.833
for sc in bpy.data.scenes:
    sc.camera=bpy.data.objects['V03 · 学生入座'];sc.render.filepath='//05_装配预览/'
# Render cards share a single fixed quarter-overhead camera across all five setups.
k.C=next(c for c in s.collection.children if c.name.startswith('VIEW ·'))
k.cam('V03 · 实验选择样片',(-.760,-1.48,1.36),(-.835,-1.064,.805),49)
fix=ROOT/'03_仪表与线材'/'校正旧仪表.py'
if fix.exists():exec(compile(fix.read_text(encoding='utf-8-sig'),str(fix),'exec'),{'__name__':'__main__','__file__':str(fix)})
k.save(ROOT/'模拟电子技术实验室_总装.blend')
