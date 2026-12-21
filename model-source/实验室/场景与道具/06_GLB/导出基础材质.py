"""Carry Blender procedural-material base colors into the portable glTF fallback."""
from pathlib import Path
import bpy,json,struct
root=Path(bpy.data.filepath).parent
palette={m.name:list(m.diffuse_color) for m in bpy.data.materials}
count=0
for p in (root/'06_GLB').rglob('*.glb'):
    raw=p.read_bytes()
    n=struct.unpack_from('<I',raw,12)[0];data=json.loads(raw[20:20+n]);changed=False
    for m in data.get('materials',[]):
        name=m.get('name','').removeprefix('ENV ');color=palette.get(name);pbr=m.setdefault('pbrMetallicRoughness',{})
        if color and 'baseColorFactor' not in pbr and 'baseColorTexture' not in pbr and name in bpy.data.materials:
            src=bpy.data.materials[name];bs=next((n for n in src.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if src.node_tree else None
            if bs and bs.inputs['Base Color'].is_linked:
                pbr['baseColorFactor']=[min(1,max(v,0)) for v in color[:3]]+[1];changed=True
        if name=='Optical glass' and not pbr.get('baseColorTexture'):
            pbr['baseColorFactor']=[.76,.87,.84,.09];m['alphaMode']='BLEND';m['doubleSided']=True;changed=True
    if changed:
        txt=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode();txt+=b' '*(-len(txt)%4);chunks=struct.pack('<I4s',len(txt),b'JSON')+txt+raw[20+n:]
        p.write_bytes(struct.pack('<4sII',b'glTF',2,len(chunks)+12)+chunks);count+=1
print('MATERIAL FALLBACK',count)
