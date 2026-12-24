"""Lossless GLB pruner for bench.glb (P1 layer 1).

Removes only nodes that are provably dead at runtime (removed by prepareWorkbench/prepareRoom in
apps/lab3d/game/main.js), and keeps every kept node's JSON (name/transform/extras), mesh, primitive,
accessor bytes, material and texture byte-for-byte identical. No re-encoding, zero visual loss.

Run:  python tools/asset-opt/prune_bench.py [src] [dst]
"""
import json
import struct
import sys
from pathlib import Path

# Node names removed at runtime before/after room load (see main.js prepareWorkbench/prepareRoom):
# - scope/gen/dmm stations are replaced by instruments/*.glb (instruments[name] -> removeFromParent)
# - all station==='board' nodes are removed after board_body's caseModel clone
# - room/lamp bodies are replaced by ENV_Classroom.glb + LAMP_CLAMP.glb (roomParts)
DELETE_NODES = [
    'room_body',
    'scope_body', 'ch1', 'pos1', 'scale1', 'ch2', 'pos2', 'scale2', 'timebase', 'auto', 'run', 'single',
    'gen_body', 'vpp', 'frequency', 'genOn',
    'dmm_body', 'dmmMode',
    'rb', 'rc', 'load', 'rsOpen',
    'lamp_body',
]
# Kept nodes (verified referenced):
#   psu_body/voltage/psuOn  -> workbench PSU station (+ negative clone)
#   board_body              -> only materials matching /Textured case|Satin aluminium/ are cloned into
#                              caseModel and reused by loadBoard for course 05 (原实验箱外壳)
#   studio_body/bench_body/card_body -> kept per safety instruction; removed when ENV_Classroom loads
KEEP_NODES = ['bench_body', 'psu_body', 'voltage', 'psuOn', 'board_body', 'card_body', 'studio_body']
# board_body primitives actually cloned into caseModel by main.js:
BOARD_KEEP_MATERIAL_RE = ('Textured case', 'Satin aluminium')


def read_glb(path):
    data = Path(path).read_bytes()
    magic, version, total = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67, path
    off = 12
    j = None
    b = None
    while off < total:
        length, ctype = struct.unpack_from('<II', data, off)
        chunk = data[off + 8:off + 8 + length]
        if ctype == 0x4E4F534A:
            j = json.loads(chunk.decode('utf-8'))
        elif ctype == 0x004E4942:
            b = chunk
        off += 8 + length + ((4 - length % 4) % 4)
    return j, b


def write_glb(path, j, b):
    js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((4 - len(js) % 4) % 4)
    b += b'\x00' * ((4 - len(b) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(b)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(js), 0x4E4F534A)
    out += js
    out += struct.pack('<II', len(b), 0x004E4942)
    out += b
    Path(path).write_bytes(bytes(out))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    src = sys.argv[1] if len(sys.argv) > 1 else 'apps/lab3d/game/assets/bench.glb'
    dst = sys.argv[2] if len(sys.argv) > 2 else src
    j, b = read_glb(src)

    nodes = j['nodes']
    by_name = {n.get('name'): i for i, n in enumerate(nodes)}
    kept_node_indices = [by_name[n] for n in KEEP_NODES if n in by_name]
    assert len(kept_node_indices) == len(KEEP_NODES), (by_name.keys(), KEEP_NODES)

    # 1. Filter board_body primitives to those cloned into caseModel.
    kept_mesh_indices = set()
    kept_primitives = {}
    for ni in kept_node_indices:
        n = nodes[ni]
        if 'mesh' not in n:
            continue
        mi = n['mesh']
        mesh = j['meshes'][mi]
        if n.get('name') == 'board_body':
            prims = [p for p in mesh['primitives']
                     if any(j['materials'][p['material']]['name'].startswith(prefix)
                            for prefix in BOARD_KEEP_MATERIAL_RE)]
            assert len(prims) == 2, [j['materials'][p['material']]['name'] for p in mesh['primitives']]
            mesh['primitives'] = prims
        kept_mesh_indices.add(mi)

    # 2. Collect used accessors from kept primitives.
    used_accessors = set()
    for mi in kept_mesh_indices:
        for p in j['meshes'][mi]['primitives']:
            for v in p.get('attributes', {}).values():
                used_accessors.add(v)
            if 'indices' in p:
                used_accessors.add(p['indices'])
            for t in p.get('targets', []):
                used_accessors.update(t.values())

    # 3. Collect used materials from kept primitives.
    used_materials = set()
    for mi in kept_mesh_indices:
        for p in j['meshes'][mi]['primitives']:
            if 'material' in p:
                used_materials.add(p['material'])

    # 4. Collect texture references from kept materials (including extension objects).
    used_textures = set()

    def collect_tex(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if k.endswith('Texture') and isinstance(v, dict) and 'index' in v:
                    used_textures.add(v['index'])
                else:
                    collect_tex(v)
        elif isinstance(obj, list):
            for v in obj:
                collect_tex(v)

    for mi in used_materials:
        collect_tex(j['materials'][mi])

    textures = j.get('textures', [])
    used_images = {textures[t]['source'] for t in used_textures if 'source' in textures[t]}
    used_samplers = {textures[t]['sampler'] for t in used_textures if 'sampler' in textures[t]}

    # 5. Collect bufferViews from used accessors/images.
    accessors = j.get('accessors', [])
    used_bv = set()
    for a in used_accessors:
        acc = accessors[a]
        if 'bufferView' in acc:
            used_bv.add(acc['bufferView'])
        if 'sparse' in acc:
            used_bv.add(acc['sparse']['indices']['bufferView'])
            used_bv.add(acc['sparse']['values']['bufferView'])
    images = j.get('images', [])
    for im in used_images:
        if 'bufferView' in images[im]:
            used_bv.add(images[im]['bufferView'])

    # 6. Rebuild buffer with only used bufferViews (keep bytes and alignment exactly).
    old_bvs = j.get('bufferViews', [])
    new_bvs = []
    new_bin = bytearray()
    bv_map = {}
    for old_i in sorted(used_bv):
        bv = dict(old_bvs[old_i])
        off = bv.get('byteOffset', 0)
        ln = bv['byteLength']
        chunk = b[off:off + ln]
        pad = (4 - len(new_bin) % 4) % 4
        new_bin += b'\x00' * pad
        bv['byteOffset'] = len(new_bin)
        new_bin += chunk
        bv_map[old_i] = len(new_bvs)
        new_bvs.append(bv)
    new_bin += b'\x00' * ((4 - len(new_bin) % 4) % 4)

    def remap_list(vals, mapping):
        return [mapping[v] for v in vals]

    # 7. Remap accessors.
    new_accessors = []
    acc_map = {}
    for old_i in sorted(used_accessors):
        acc = dict(accessors[old_i])
        if 'bufferView' in acc:
            acc['bufferView'] = bv_map[acc['bufferView']]
        if 'sparse' in acc:
            acc['sparse'] = json.loads(json.dumps(acc['sparse']))
            acc['sparse']['indices']['bufferView'] = bv_map[acc['sparse']['indices']['bufferView']]
            acc['sparse']['values']['bufferView'] = bv_map[acc['sparse']['values']['bufferView']]
        acc_map[old_i] = len(new_accessors)
        new_accessors.append(acc)

    # 8. Remap materials, textures, images, samplers.
    new_materials = []
    mat_map = {}
    for old_i in sorted(used_materials):
        mat_map[old_i] = len(new_materials)
        new_materials.append(j['materials'][old_i])

    def remap_tex_refs(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if k.endswith('Texture') and isinstance(v, dict) and 'index' in v:
                    v['index'] = tex_map[v['index']]
                else:
                    remap_tex_refs(v)
        elif isinstance(obj, list):
            for v in obj:
                remap_tex_refs(v)

    new_textures = []
    tex_map = {}
    for old_i in sorted(used_textures):
        tex = dict(textures[old_i])
        if 'source' in tex:
            tex['source'] = img_map_marker = None  # build image map first below
        tex_map[old_i] = len(new_textures)
        new_textures.append(tex)

    new_images = []
    img_map = {}
    for old_i in sorted(used_images):
        im = dict(images[old_i])
        if 'bufferView' in im:
            im['bufferView'] = bv_map[im['bufferView']]
        img_map[old_i] = len(new_images)
        new_images.append(im)
    for tex in new_textures:
        pass

    # Fill texture source/sampler remaps from original indices.
    new_textures = []
    for old_i in sorted(used_textures):
        src_tex = textures[old_i]
        tex = dict(src_tex)
        if 'source' in src_tex:
            tex['source'] = img_map[src_tex['source']]
        new_textures.append(tex)
    new_samplers = []
    samp_map = {}
    for old_i in sorted(used_samplers):
        samp_map[old_i] = len(new_samplers)
        new_samplers.append(j.get('samplers', [])[old_i])
    for tex in new_textures:
        if 'sampler' in tex:
            tex['sampler'] = samp_map[tex['sampler']]
    for mi in range(len(new_materials)):
        remap_tex_refs(new_materials[mi])

    # 9. Remap kept meshes/accessors/materials.
    new_meshes = []
    mesh_map = {}
    for old_i in sorted(kept_mesh_indices):
        mesh = j['meshes'][old_i]
        mesh_map[old_i] = len(new_meshes)
        new_meshes.append(mesh)
    for mesh in new_meshes:
        for p in mesh['primitives']:
            for k, v in list(p.get('attributes', {}).items()):
                p['attributes'][k] = acc_map[v]
            if 'indices' in p:
                p['indices'] = acc_map[p['indices']]
            if 'material' in p:
                p['material'] = mat_map[p['material']]
            for t in p.get('targets', []):
                for k, v in list(t.items()):
                    t[k] = acc_map[v]

    # 10. Nodes: keep only kept root nodes, reindex.
    node_map = {}
    new_nodes = []
    for old_i in sorted(kept_node_indices):
        node = dict(nodes[old_i])
        if 'mesh' in node:
            node['mesh'] = mesh_map[node['mesh']]
        node_map[old_i] = len(new_nodes)
        new_nodes.append(node)

    new_scene = dict(j['scenes'][j.get('scene', 0)])
    new_scene['nodes'] = [node_map[i] for i in j['scenes'][j.get('scene', 0)].get('nodes', []) if i in node_map]
    new_scene['name'] = new_scene.get('name', 'Scene')

    new_j = {
        'asset': j['asset'],
        'scene': 0,
        'scenes': [new_scene],
        'nodes': new_nodes,
        'meshes': new_meshes,
        'accessors': new_accessors,
        'bufferViews': new_bvs,
        'buffers': [{'byteLength': len(new_bin)}],
    }
    if new_materials:
        new_j['materials'] = new_materials
    if new_textures:
        new_j['textures'] = new_textures
    if new_images:
        new_j['images'] = new_images
    if new_samplers:
        new_j['samplers'] = new_samplers
    # preserve other top-level keys (extensionsUsed etc.) filtered
    if 'extensionsUsed' in j:
        blob = json.dumps({k: v for k, v in new_j.items() if k != 'asset'}, ensure_ascii=False)
        kept_ext = [e for e in j['extensionsUsed'] if f'"{e}"' in blob]
        if kept_ext:
            new_j['extensionsUsed'] = kept_ext
    if j.get('extensionsRequired'):
        new_j['extensionsRequired'] = j['extensionsRequired']

    write_glb(dst, new_j, bytes(new_bin))

    # Report
    def count_tris(jj):
        total = 0
        for m in jj['meshes']:
            for p in m['primitives']:
                if 'indices' in p:
                    total += round(jj['accessors'][p['indices']]['count'] / 3)
                elif 'POSITION' in p.get('attributes', {}):
                    total += round(jj['accessors'][p['attributes']['POSITION']]['count'] / 3)
        return total

    old_tris = count_tris(j)
    new_tris = count_tris(new_j)
    print(f'PRUNED {src} -> {dst}')
    print(f'  bytes {len(Path(src).read_bytes())} -> {len(Path(dst).read_bytes())}')
    print(f'  tris  {old_tris} -> {new_tris}')
    print(f'  nodes kept: {[n.get("name") for n in new_nodes]}')
    print(f'  materials kept: {[m.get("name") for m in new_materials]}')
    print(f'  images kept: {[im.get("name") for im in new_images]}')


if __name__ == '__main__':
    main()
