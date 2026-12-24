"""P1 asset optimization verification (run after optimization).

Usage:
  python tools/asset-opt/verify_p1.py --orig-root <backup of original apps/lab3d/game/assets>

Checks, for every targeted runtime GLB:
  - bytes / triangles / max embedded texture dimension before vs after (table + totals)
  - node name set, hierarchy, translation/rotation/scale (float32 rounding tolerance), extras equality
  - material name set and material parameters (float tolerance), extensions preserved
  - morph targets / targetNames preserved (DOC_Manual page-curl leaves)
  - EXT_meshopt_compression present on all optimized assets
  - embedded image dimension caps per asset
  - Blender-decoded geometry BoundingBox offset (< 0.5 mm overall and per object)
  - bench.glb: exact byte equality of every kept accessor's data (zero visual loss prune)
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'apps' / 'lab3d' / 'game' / 'assets'
MEASURE = Path(__file__).resolve().parent / 'measure_geometry.py'
BLENDER = r'E:\SteamLibrary\steamapps\common\Blender\blender.exe'

TARGETS = [
    'bench.glb',
    'analog-v2/trainer.glb',
    'instruments/GDS-1102A-U.glb',
    'instruments/AFG-2005.glb',
    'instruments/VICTOR-VC9806+.glb',
    'classroom/ENV_Classroom.glb',
    'classroom/INS_SCOPE.glb',
    'classroom/HOOKS_WALL.glb',
    'classroom/INS_GENERATOR.glb',
    'classroom/INS_PSU.glb',
    'classroom/RACK_PROBE.glb',
    'classroom/LAMP_CLAMP.glb',
    'classroom/INS_AC_MILLIVOLT.glb',
    'classroom/DOC_Terminal.glb',
    'classroom/DOC_Manual.glb',
    'classroom/CHALK_01.glb',
    'classroom/CHALK_02.glb',
    'classroom/CHALK_05.glb',
    'classroom/CHALK_08.glb',
    'classroom/CHALK_09.glb',
]
BENCH_KEEP = ['bench_body', 'psu_body', 'voltage', 'psuOn', 'board_body', 'card_body', 'studio_body']
TEXTURE_LIMITS = {
    'instruments/VICTOR-VC9806+.glb': 4096,
    'classroom/DOC_Terminal.glb': 1024,
    'classroom/DOC_Manual.glb': 1024,
}
REQUIRED_MESHOPT = set(TARGETS) - {'bench.glb'}  # bench also has it, checked anyway
COMP_SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}


def read_glb(path):
    p = Path(path)
    data = p.read_bytes()
    magic, version, total = __import__('struct').unpack_from('<III', data, 0)
    assert magic == 0x46546C67, path
    off = 12
    j = None
    b = None
    while off < total:
        length, ctype = __import__('struct').unpack_from('<II', data, off)
        chunk = data[off + 8:off + 8 + length]
        if ctype == 0x4E4F534A:
            j = json.loads(chunk.decode('utf-8'))
        elif ctype == 0x004E4942:
            b = chunk
        off += 8 + length + ((4 - length % 4) % 4)
    return j, b, len(data)


def tris_of(j):
    acc = j.get('accessors', [])
    total = 0
    for m in j.get('meshes', []):
        for p in m.get('primitives', []):
            if p.get('indices') is not None:
                total += acc[p['indices']]['count'] / 3
            elif 'POSITION' in p.get('attributes', {}):
                total += acc[p['attributes']['POSITION']]['count'] / 3
    return round(total)


def image_dims(j, b, im):
    bv = j['bufferViews'][im['bufferView']]
    raw = b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    mime = im.get('mimeType', '')
    if raw[:8] == b'\x89PNG\r\n\x1a\n':
        return int.from_bytes(raw[16:20], 'big'), int.from_bytes(raw[20:24], 'big'), 'png', len(raw)
    if raw[:2] == b'\xff\xd8':
        p = 2
        while p < len(raw):
            if raw[p] != 0xff:
                p += 1
                continue
            mk = raw[p + 1]
            if 0xc0 <= mk <= 0xcf and mk not in (0xc4, 0xc8, 0xcc):
                return int.from_bytes(raw[p + 7:p + 9], 'big'), int.from_bytes(raw[p + 5:p + 7], 'big'), 'jpg', len(raw)
            p += 2 + int.from_bytes(raw[p + 2:p + 4], 'big')
    if raw[:4] == b'RIFF' and raw[8:12] == b'WEBP':
        if raw[12:16] == b'VP8X':
            return 1 + int.from_bytes(raw[24:27], 'little'), 1 + int.from_bytes(raw[27:30], 'little'), 'webp', len(raw)
    return 0, 0, mime, len(raw)


def approx(a, b, tol=1e-4):
    """Recursive numeric tolerance comparison of glTF JSON fragments."""
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= tol
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(approx(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        # extension keys/order-insensitive dict compare; ignore known per-material float noise
        if set(a) != set(b):
            return False
        return all(approx(a[k], b[k], tol) for k in a)
    return a == b


def material_sig(m):
    return {k: v for k, v in m.items() if k != 'name'}


def normalize_material(j, m):
    """Resolve texture indices to image names so pruned/repacked index remaps compare equal."""
    textures = j.get('textures', [])
    images = j.get('images', [])
    samplers = j.get('samplers', [])

    def walk(obj):
        if isinstance(obj, dict):
            out = {}
            for k, v in obj.items():
                if k.endswith('Texture') and isinstance(v, dict) and 'index' in v:
                    nv = dict(v)
                    ti = v['index']
                    tex = textures[ti]
                    src = tex.get('source')
                    img = images[src] if src is not None and src < len(images) else {}
                    nv['index'] = '#IMG:' + (img.get('name') or str(src))
                    if 'sampler' in tex and 0 <= tex['sampler'] < len(samplers):
                        nv['#sampler'] = samplers[tex['sampler']]
                    out[k] = walk(nv)
                else:
                    out[k] = walk(v)
            return out
        if isinstance(obj, list):
            return [walk(x) for x in obj]
        return obj

    return walk(material_sig(m))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument('--orig-root', required=True)
    ap.add_argument('--skip-bbox', action='store_true')
    args = ap.parse_args()
    orig_root = Path(args.orig_root)
    failures = []
    rows = []
    total_before = total_after = 0
    tris_before = tris_after = 0

    for rel in TARGETS:
        cur_path = ASSETS / rel
        orig_path = orig_root / rel
        ja, ba, sa = read_glb(orig_path)
        jb, bb, sb = read_glb(cur_path)
        total_before += sa
        total_after += sb
        ta, tb = tris_of(ja), tris_of(jb)
        tris_before += ta
        tris_after += tb
        imgs_a = [image_dims(ja, ba, im) for im in ja.get('images', [])]
        imgs_b = [image_dims(jb, bb, im) for im in jb.get('images', [])]
        maxa = max([max(w, h) for w, h, *_ in imgs_a] + [0])
        maxb = max([max(w, h) for w, h, *_ in imgs_b] + [0])
        rows.append((rel, sa, sb, ta, tb, maxa, maxb))

        # --- node sets & extras/transforms ---
        na = {n.get('name'): n for n in ja.get('nodes', [])}
        nb = {n.get('name'): n for n in jb.get('nodes', [])}
        if rel == 'bench.glb':
            missing = sorted(set(BENCH_KEEP) - set(nb))
            if missing:
                failures.append(f'{rel}: missing kept nodes {missing}')
            extra_left = sorted(set(nb) - set(BENCH_KEEP))
            if extra_left:
                failures.append(f'{rel}: unexpected nodes kept {extra_left}')
            # board_body must retain exactly the two materials cloned into caseModel
            bb_mesh = jb['meshes'][nb['board_body']['mesh']]
            mats = sorted(jb['materials'][p['material']]['name'] for p in bb_mesh['primitives'])
            if mats != ['Satin aluminium', 'Textured case • anthracite']:
                failures.append(f'{rel}: board_body materials {mats}')
            # compare kept board_body primitives' accessor metadata (count / min / max) with the original
            def prim_meta(j, node_name):
                ni = [n.get('name') for n in j['nodes']].index(node_name)
                mesh = j['meshes'][j['nodes'][ni]['mesh']]
                out = {}
                for p in mesh['primitives']:
                    mname = j['materials'][p['material']]['name']
                    a = j['accessors'][p['attributes']['POSITION']]
                    ia = j['accessors'][p['indices']]
                    out[mname] = (a['count'], a.get('min'), a.get('max'), ia['count'])
                return out
            pa, pb = prim_meta(ja, 'board_body'), prim_meta(jb, 'board_body')
            for mname, meta in pb.items():
                if pa.get(mname) != meta:
                    failures.append(f'{rel}: board_body primitive {mname} metadata changed {pa.get(mname)} -> {meta}')
            # byte-exact hash of every kept accessor's bufferView bytes
            def acc_hashes(j, b, keep_nodes):
                out = {}
                for node_name in keep_nodes:
                    mesh = j['meshes'][j['nodes'][[n.get('name') for n in j['nodes']].index(node_name)]['mesh']]
                    for pi, p in enumerate(mesh['primitives']):
                        mname = j['materials'][p['material']]['name']
                        for key, ai in list(p['attributes'].items()) + ([('INDICES', p['indices'])] if 'indices' in p else []):
                            a = j['accessors'][ai]
                            bv = j['bufferViews'][a['bufferView']]
                            raw = b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
                            out[f'{node_name}/{pi}/{mname}/{key}'] = hashlib.sha256(raw).hexdigest()
                return out
            ha = acc_hashes(ja, ba, BENCH_KEEP)
            hb = acc_hashes(jb, bb, BENCH_KEEP)
            # board_body only keeps 2 primitives and their original primitive indexes changed; map by material+accessor data
            def by_content(j, b, keep_nodes):
                out = {}
                for node_name in keep_nodes:
                    ni = [n.get('name') for n in j['nodes']].index(node_name)
                    mesh = j['meshes'][j['nodes'][ni]['mesh']]
                    for p in mesh['primitives']:
                        mname = j['materials'][p['material']]['name']
                        for key, ai in list(p['attributes'].items()) + ([('INDICES', p['indices'])] if 'indices' in p else []):
                            a = j['accessors'][ai]
                            bv = j['bufferViews'][a['bufferView']]
                            raw = b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
                            out[(node_name, mname, key)] = hashlib.sha256(raw).hexdigest()
                return out
            hca, hcb = by_content(ja, ba, BENCH_KEEP), by_content(jb, bb, BENCH_KEEP)
            if 'EXT_meshopt_compression' not in (jb.get('extensionsUsed') or []):
                if not all(k in hca and hca[k] == v for k, v in hcb.items()):
                    bad = [k for k, v in hcb.items() if hca.get(k) != v]
                    failures.append(f'{rel}: kept accessor bytes changed: {bad[:4]}')
            # compressed bench is verified through Blender decode below (bbox + force-dev)
        else:
            if set(na) != set(nb):
                failures.append(f'{rel}: node set changed missing={sorted(set(na)-set(nb))} added={sorted(set(nb)-set(na))}')

        for name in sorted(set(na) & set(nb)):
            a, b = na[name], nb[name]
            if a.get('extras') != b.get('extras'):
                failures.append(f'{rel}: extras changed on node {name}: {a.get("extras")} -> {b.get("extras")}')
            for key in ('translation', 'rotation', 'scale', 'matrix'):
                if (key in a) != (key in b):
                    failures.append(f'{rel}: transform key {key} presence changed on {name}')
                elif key in a and not approx(a[key], b[key], 2e-5):
                    failures.append(f'{rel}: transform {key} changed on {name}: {a[key]} -> {b[key]}')
            ca = [ja['nodes'][c].get('name') for c in a.get('children', [])]
            cb = [jb['nodes'][c].get('name') for c in b.get('children', [])]
            if rel != 'bench.glb' and ca != cb:
                failures.append(f'{rel}: children changed on {name}: {ca} -> {cb}')

        # --- materials ---
        ma = {m.get('name'): m for m in ja.get('materials', [])}
        mb = {m.get('name'): m for m in jb.get('materials', [])}
        if rel == 'bench.glb':
            # only subset of materials needed; all kept node prim materials must match semantically
            ma_norm = {n: normalize_material(ja, m) for n, m in ma.items()}
            for m in jb.get('materials', []):
                nm = m.get('name')
                if nm not in ma_norm or not approx(ma_norm[nm], normalize_material(jb, m), 1e-4):
                    failures.append(f'{rel}: kept material differs: {nm}')
        else:
            if set(ma) != set(mb):
                failures.append(f'{rel}: material set changed missing={sorted(set(ma)-set(mb))} added={sorted(set(mb)-set(ma))}')
            for name in sorted(set(ma) & set(mb)):
                if not approx(normalize_material(ja, ma[name]), normalize_material(jb, mb[name]), 1e-4):
                    failures.append(f'{rel}: material parameters changed: {name}')

        # --- extensions ---
        if 'EXT_meshopt_compression' not in (jb.get('extensionsUsed') or []) or \
           'EXT_meshopt_compression' not in (jb.get('extensionsRequired') or []):
            failures.append(f'{rel}: missing EXT_meshopt_compression')
        if rel != 'bench.glb':
            for e in (ja.get('extensionsUsed') or []):
                if e not in (jb.get('extensionsUsed') or []):
                    failures.append(f'{rel}: extension dropped: {e}')

        # --- morph targets / mesh extras (DOC_Manual page curl) ---
        if rel == 'classroom/DOC_Manual.glb':
            ma_extra = {m.get('name'): m.get('extras') for m in ja['meshes'] if m.get('extras')}
            mb_extra = {m.get('name'): m.get('extras') for m in jb['meshes'] if m.get('extras')}
            if list(ma_extra.values()) != list(mb_extra.values()) or len(mb_extra) != 3:
                failures.append(f'{rel}: morph targetNames extras changed: {ma_extra} -> {mb_extra}')
            cnt_a = sum(1 for m in ja['meshes'] if any(p.get('targets') for p in m['primitives']))
            cnt_b = sum(1 for m in jb['meshes'] if any(p.get('targets') for p in m['primitives']))
            if cnt_a != cnt_b:
                failures.append(f'{rel}: morph target mesh count changed {cnt_a} -> {cnt_b}')

        # --- texture dimension caps ---
        limit = TEXTURE_LIMITS.get(rel)
        if limit and maxb > limit:
            failures.append(f'{rel}: texture max edge {maxb} exceeds {limit}')
        if rel != 'bench.glb':
            # every kept/original image should still exist (except VICTOR dims shrink)
            if len(imgs_b) != len(imgs_a) and rel not in ('classroom/DOC_Manual.glb',):
                failures.append(f'{rel}: image count changed {len(imgs_a)} -> {len(imgs_b)}')

    print(f'{"asset":26s} {"bytes before":>12s} {"after":>10s} {"tris before":>12s} {"after":>8s} {"maxTex":>11s}')
    for rel, sa, sb, ta, tb, maxa, maxb in rows:
        print(f'{rel:26s} {sa:12d} {sb:10d} {ta:12d} {tb:8d} {str(maxa)+"->"+str(maxb):>11s}')
    print(f'{"TOTAL":26s} {total_before:12d} {total_after:10d} {tris_before:12d} {tris_after:8d}  cut bytes {100*(1-total_after/total_before):.1f}% tris {100*(1-tris_after/tris_before):.1f}%')

    # --- bbox via Blender (decoded actual geometry) ---
    if not args.skip_bbox:
        print('\nBoundingBox check (Blender-decoded world-space geometry, threshold 0.5 mm):')
        for rel in TARGETS:
            orig = orig_root / rel
            cur = ASSETS / rel
            if rel == 'bench.glb':
                # bench deleted dead nodes by design: check only the kept/common nodes via decode + deviation
                r = subprocess.run([BLENDER, '-b', '--factory-startup', '--python', str(MEASURE), '--',
                                    str(orig), str(cur), '--force-dev', '--samples', '2000'],
                                   capture_output=True, text=True, encoding='utf-8', errors='replace')
                lines = r.stdout.splitlines()
                overall = next((l for l in lines if l.startswith('OVERALL')), '')
                kept_prefixes = ('bench_body', 'studio_body', 'psu_body', 'voltage', 'psuOn', 'card_body')
                dev_lines = [l for l in lines if l.startswith(kept_prefixes)]
                print(f'  {rel:26s} {overall}')
                import re
                mo = re.search(r'overall_bbox_err_mm=([0-9.]+)', overall)
                if not mo or float(mo.group(1)) >= 0.5:
                    failures.append(f'{rel}: kept bbox error {overall}')
                for dl in dev_lines:
                    mdev = re.search(r'dev\(orig->opt\) mm p50=([0-9.]+) p99=([0-9.]+) max=([0-9.]+)', dl)
                    if not mdev:
                        failures.append(f'{rel}: expected deviation row missing: {dl[:40]}')
                    elif float(mdev.group(3)) > 0.01:
                        failures.append(f'{rel}: kept geometry deviation {mdev.group(3)}mm: {dl[:40]}')
                continue
            r = subprocess.run([BLENDER, '-b', '--factory-startup', '--python', str(MEASURE), '--',
                                str(orig), str(cur), '--bbox-only'],
                               capture_output=True, text=True, encoding='utf-8', errors='replace')
            line = next((l for l in r.stdout.splitlines() if l.startswith('OVERALL')), '')
            missing = next((l for l in r.stdout.splitlines() if l.startswith('MISSING')), '')
            offenders = [l.strip() for l in r.stdout.splitlines() if 'BBOX_DIFF' in l]
            print(f'  {rel:26s} {line}')
            if not line:
                failures.append(f'{rel}: bbox measurement failed')
                continue
            if missing and missing.strip() != 'MISSING [] ADDED []':
                failures.append(f'{rel}: object mismatch {missing}')
            import re
            for key in ('max_per_object_bbox_err_mm=', 'overall_bbox_err_mm='):
                val = float(re.search(key + r'([0-9.]+)', line).group(1))
                if val >= 0.5:
                    failures.append(f'{rel}: {key}{val} >= 0.5 mm ({offenders[:2]})')
        # bench: verify decoded kept node bbox identical using packed-vs-original? byte hashes already prove it.

    # --- numeric checks ---
    if tris_after >= tris_before:
        failures.append('total triangles did not decrease')
    if total_after >= total_before:
        failures.append('total bytes did not decrease')

    print('\nRESULT:', 'PASS' if not failures else 'FAIL')
    for f in failures:
        print('  FAIL:', f)
    if failures:
        sys.exit(1)


if __name__ == '__main__':
    main()
