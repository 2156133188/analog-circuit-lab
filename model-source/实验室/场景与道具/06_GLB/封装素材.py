"""Write a portable art-only delivery with a file inventory, verify every embedded glTF and zip entry."""
from pathlib import Path
import json,zipfile,struct,hashlib,os
root=Path(__file__).resolve().parents[1];bundle=root.parent/(root.name+'.zip')
def relative(p):
    return p.relative_to(root).as_posix()
def checkglb(p):
    raw=p.read_bytes();magic,v,n=struct.unpack_from('<4sII',raw)
    assert magic==b'glTF' and v==2 and n==len(raw),p
    size,typ=struct.unpack_from('<I4s',raw,12);assert typ==b'JSON'
    data=json.loads(raw[20:20+size]); assert data.get('meshes') and data.get('nodes'),p
    assert all('uri' not in item for item in data.get('images',[])+data.get('buffers',[])),p
    return {'文件':relative(p),'节点':len(data['nodes']),'网格':len(data['meshes']),'材质':len(data.get('materials',[])),'字节数':n}
blends=sorted(root.rglob('*.blend'))
gfiles=sorted((root/'06_GLB').rglob('*.glb')); glbs=[checkglb(p) for p in gfiles]
ids={p.stem for p in gfiles}
required={'BOARD_01','BOARD_02','BOARD_05','BOARD_08','BOARD_09','INS_SCOPE','INS_PSU','INS_DMM','INS_GENERATOR','INS_AC_MILLIVOLT','DOC_Terminal','RACK_PROBE','RACK_DUAL_SUPPLY','CHALK_02','TRAY_RC_SUBSTITUTIONS','SAMPLE_TRANSISTOR','SAMPLE_DIODE'}
assert required<=ids,sorted(required-ids)
assert any(p.parent.name=='01_空间与家具' for p in gfiles)
assert len(blends)>=8 and len(gfiles)>=60,(len(blends),len(gfiles))
previews=sorted(p for p in root.rglob('*.png') if '校样' not in p.stem)
index=root/'素材索引.json'
meta={'名称':'模拟电子技术实验室 · Blender 建模资产 v03','打开':'模拟电子技术实验室_总装.blend','场景选择':'Blender 顶栏 Scene 下拉可切换 01、02、05、08、09；实验板、任务纸、记录页和黑板同步更换。','单位':'Blender 米制、Z 向上；GLB 米制、Y 向上。','建模依据':'保留已认可的房间布局及已有示波器、发生器、电源、万用表、共射实验箱。按五项课程的操作与纸本要求建立其余器材。学校实物型号、原理图与端口映射待实物校核。RC 替换件标注为本版通用样件。','可编辑工程':[relative(p) for p in blends],'各类GLB':glbs,'已有素材预览':[relative(p) for p in previews]}
index.write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
files=blends+gfiles+previews+[index]
part=bundle.with_suffix('.partial')
with zipfile.ZipFile(part,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
    for p in files:z.write(p,root.name+'/'+relative(p))
with zipfile.ZipFile(part,'r') as z:
    assert len(z.namelist())==len(files) and z.testzip() is None
os.replace(part,bundle)
print('ARCHIVE',bundle, 'blends',len(blends),'glbs',len(glbs),'preview',len(previews),'entries',len(files),'bytes',bundle.stat().st_size)

