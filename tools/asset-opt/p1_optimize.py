"""Reproducible P1 layer-2 geometry optimization orchestrator (Blender 5.3.1 headless).

Usage:
  python tools/asset-opt/p1_optimize.py [--dry-run] [--only name[,name]] [--blender PATH]

- Runs tools/asset-opt/optimize_glb.py for each spec (write + EXT_meshopt_compression).
- --dry-run writes candidates into a sibling scratch folder instead of overwriting assets.
Run layer-1 scripts first (prune_bench.py, resize_glb_textures.py) on the originals.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'apps' / 'lab3d' / 'game' / 'assets'
BLENDER_DEFAULT = r'E:\SteamLibrary\steamapps\common\Blender\blender.exe'
OPT_SCRIPT = Path(__file__).resolve().parent / 'optimize_glb.py'

# Conservative (protagonist) simplifications.
# Material-aware: all 3D text / silk-screen / scales / faces are 100% protected (0 decimation),
# every decimated hard-surface mesh gets a 30-degree EdgeSplit normal rebuild + lossless meshopt.
TRAINER_PROTECT_MATERIALS = [
    '丝印 / 暖白', '面板 / 海蓝搪漆',
    # small colour-marking / icon / component materials are left untouched as well (tiny cost, zero risk)
    '棕', '红', 'LED / red', 'LED / green', 'LED / yellow',
    'Aluminium • polished bevels', '瓷片电容', '黄铜', 'Aluminium • extruded frame',
    'ABS • graphite sidewalls', 'Nickel • satin contact rims', 'Phenolic • molded black',
    '极性带', 'Carbon • connector bores', '紫', '磷铜',
]
GDS_PROTECT_MATERIALS = ['print', 'blueink', 'plaque', 'face', 'white', 'lcd', 'stripe', 'ivory']
AFG_PROTECT_MATERIALS = ['print', 'blueink', 'plaque', 'face', 'white', 'ivory', 'stripe']

HERO_SPECS = [
    {
        'name': 'trainer',
        'src': ASSETS / 'analog-v2' / 'trainer.glb',
        'ops': {'Analog_V2': {'merge_distance': 0.00001, 'limited_dissolve_deg': 1.0,
                              'decimate_ratio': 0.30, 'triangulate': True,
                              'protect_materials': TRAINER_PROTECT_MATERIALS,
                              'edge_split_deg': 30.0, 'restore_bbox': True}},
        'export': {'meshopt': 'lossless', 'lights': True, 'cameras': True, 'extras': True},
    },
    {
        'name': 'GDS-1102A-U',
        'src': ASSETS / 'instruments' / 'GDS-1102A-U.glb',
        'ops': {'Housing & fascia': {'merge_distance': 0.00001, 'limited_dissolve_deg': 1.0,
                                     'decimate_ratio': 0.5, 'triangulate': True,
                                     'protect_materials': GDS_PROTECT_MATERIALS,
                                     'edge_split_deg': 30.0, 'restore_bbox': True}},
        'export': {'meshopt': 'lossless', 'lights': True, 'cameras': True, 'extras': True},
    },
    {
        'name': 'AFG-2005',
        'src': ASSETS / 'instruments' / 'AFG-2005.glb',
        'ops': {'Housing & fascia': {'merge_distance': 0.00001, 'limited_dissolve_deg': 1.0,
                                     'decimate_ratio': 0.5, 'triangulate': True,
                                     'protect_materials': AFG_PROTECT_MATERIALS,
                                     'edge_split_deg': 30.0, 'restore_bbox': True}},
        'export': {'meshopt': 'lossless', 'lights': True, 'cameras': True, 'extras': True},
    },
]

# Far background dressing: cut 50-65% of triangles, protect tiny text/plaque meshes (<100 tris)
# and all printed-text / fascia / display material slots. Decimated meshes get 30-degree EdgeSplit.
CLASSROOM_OVERRIDES = {
    'ENV_Classroom': 0.35,     # lower ratio offsets the protected exterior-foliage / fragile prop exclusions below
    'CHALK_05': 0.35,          # many small handwriting strokes kept; reduce larger strokes a bit more
    'DOC_Manual': 0.28,        # 3 page-curl leaf meshes keep morph targets untouched; other parts go deeper
    'INS_SCOPE': 0.30,
    'INS_GENERATOR': 0.30,
    'INS_PSU': 0.35,
}
# Objects that decimate badly (non-manifold/degenerate or huge extents) and are kept untouched.
CLASSROOM_EXCLUDE = {
    'ENV_Classroom': ['env.036', 'env.044', 'env.116', 'env.117', 'env.118', 'env.119'],
    'DOC_Terminal': ['terminal.mouse.left.shell', 'terminal.mouse.right.shell', 'terminal.compute.rear'],
    'CHALK_02': ['板书 · 粉笔线.047', '板书 · 粉笔线.050'],
}
CLASSROOM_RECOVERY = {
    'INS_SCOPE': {
        'edge_split_deg': 30.0,
        'protect_materials': ['Printed graphite', 'Instrument fascia | scope', 'Idle display graticule',
                              'Display smoked polycarbonate', 'Keycaps • porcelain'],
    },
    'INS_GENERATOR': {
        'edge_split_deg': 30.0,
        'protect_materials': ['Printed graphite', 'Instrument fascia | gen',
                              'Display smoked polycarbonate', 'Keycaps • porcelain'],
    },
    'INS_PSU': {
        'edge_split_deg': 30.0,
        'protect_materials': ['Printed graphite', 'Instrument fascia | psu', 'Silkscreen pastel',
                              'Display smoked polycarbonate', 'Keycaps • porcelain'],
    },
}
# INS_AC_MILLIVOLT is left at 0 decimation (lossless meshopt pack only) to keep all scale ink/needle safe.
CLASSROOM_ASSETS = [
    'ENV_Classroom', 'INS_SCOPE', 'HOOKS_WALL', 'INS_GENERATOR', 'INS_PSU', 'RACK_PROBE',
    'LAMP_CLAMP', 'DOC_Terminal', 'DOC_Manual',
    'CHALK_01', 'CHALK_02', 'CHALK_05', 'CHALK_08', 'CHALK_09',
]


def build_specs():
    specs = list(HERO_SPECS)
    for name in CLASSROOM_ASSETS:
        ratio = CLASSROOM_OVERRIDES.get(name, 0.4)
        default = {'decimate_ratio': ratio, 'restore_bbox': True}
        default.update(CLASSROOM_RECOVERY.get(name, {}))
        specs.append({
            'name': name,
            'src': ASSETS / 'classroom' / (name + '.glb'),
            'default': default,
            'exclude': CLASSROOM_EXCLUDE.get(name, []),
            'min_tris': 100,
            'export': {'meshopt': 'lossless', 'lights': True, 'cameras': True, 'extras': True},
        })
    return specs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--only', default='')
    ap.add_argument('--blender', default=BLENDER_DEFAULT)
    args = ap.parse_args()
    only = set(x for x in args.only.split(',') if x)
    specs = [s for s in build_specs() if not only or s['name'] in only]

    tmp = Path(tempfile.mkdtemp(prefix='p1-opt-'))
    for spec in specs:
        src = Path(spec['src'])
        if not src.exists():
            print('MISSING', src)
            continue
        dst = tmp / (spec['name'] + '.glb')
        job = {k: v for k, v in spec.items() if k != 'name'}
        job['src'] = str(src)
        job['dst'] = str(dst)
        job.setdefault('export', {'meshopt': True, 'lights': True, 'cameras': True, 'extras': True})
        job_path = tmp / (spec['name'] + '.json')
        job_path.write_text(json.dumps(job, ensure_ascii=False, indent=1), encoding='utf-8')
        print('=== OPTIMIZE', spec['name'], flush=True)
        res = subprocess.run([args.blender, '-b', '--factory-startup', '--python', str(OPT_SCRIPT), '--', str(job_path)],
                             capture_output=True, text=True, encoding='utf-8', errors='replace')
        for line in res.stdout.splitlines():
            if any(k in line for k in ('OPTIMIZED', 'VALIDATE', 'EXPORTED', 'not valid', 'Traceback', 'Error')):
                print('  ', line)
        if res.returncode != 0 or not dst.exists():
            print(res.stderr[-2000:])
            raise SystemExit(f'Blender failed for {spec["name"]}')
        if args.dry_run:
            out_dir = ROOT / 'tools' / 'asset-opt' / 'candidates'
            out_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dst, out_dir / dst.name)
            print('   candidate ->', out_dir / dst.name)
        else:
            shutil.copy2(dst, src)
            print('   replaced', src)


if __name__ == '__main__':
    main()
