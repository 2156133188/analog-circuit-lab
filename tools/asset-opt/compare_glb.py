"""Compare two GLB files for node names, hierarchy, transforms, extras, materials, extensions, bbox."""
import json
import sys
import struct
from pathlib import Path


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
    return j, b, len(data)


def node_sig(j):
    out = {}
    for n in j.get('nodes', []):
        out[n.get('name', '')] = {
            'children': [j['nodes'][c].get('name', '') for c in n.get('children', [])],
            'translation': n.get('translation'),
            'rotation': n.get('rotation'),
            'scale': n.get('scale'),
            'matrix': n.get('matrix'),
            'extras': n.get('extras'),
            'mesh': j['meshes'][n['mesh']].get('name') if 'mesh' in n else None,
            'camera': n.get('camera'),
            'extensions': n.get('extensions'),
        }
    return out


def main():
    a, b = sys.argv[1], sys.argv[2]
    ja, ba, sa = read_glb(a)
    jb, bb, sb = read_glb(b)
    na, nb = node_sig(ja), node_sig(jb)
    print(f'bytes: {sa} -> {sb}')
    missing = sorted(set(na) - set(nb))
    added = sorted(set(nb) - set(na))
    print('node names: orig', len(na), 'new', len(nb), 'missing', missing, 'added', added)
    diffs = []
    for name in sorted(set(na) & set(nb)):
        for k in ('children', 'translation', 'rotation', 'scale', 'matrix', 'extras', 'extensions'):
            if na[name][k] != nb[name][k]:
                diffs.append((name, k, na[name][k], nb[name][k]))
    print('node diffs:', len(diffs))
    for d in diffs[:30]:
        print('  DIFF', d)
    print('materials:', len(ja.get('materials', [])), '->', len(jb.get('materials', [])))
    ma = {(m.get('name')): m for m in ja.get('materials', [])}
    mb = {(m.get('name')): m for m in jb.get('materials', [])}
    print('materials missing:', sorted(set(ma) - set(mb)), 'added:', sorted(set(mb) - set(ma)))
    mdiffs = 0
    for name in sorted(set(ma) & set(mb)):
        if ma[name] != mb[name]:
            mdiffs += 1
            if mdiffs <= 8:
                print('  MATERIAL DIFF', name)
                print('    orig:', json.dumps(ma[name], ensure_ascii=False)[:400])
                print('    new :', json.dumps(mb[name], ensure_ascii=False)[:400])
    print('material diffs:', mdiffs)
    print('extensionsUsed:', ja.get('extensionsUsed'), '->', jb.get('extensionsUsed'))
    print('extensionsRequired:', ja.get('extensionsRequired'), '->', jb.get('extensionsRequired'))
    print('images:', len(ja.get('images', [])), '->', len(jb.get('images', [])))


main()
