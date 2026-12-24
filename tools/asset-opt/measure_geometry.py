"""Measure geometry fidelity between two GLBs inside Blender (headless).

Usage:
  blender.exe -b --factory-startup --python tools/asset-opt/measure_geometry.py -- <orig.glb> <opt.glb> [--ports geometry.json] [--samples 4000]

Prints per-object bbox delta (mm) and vertex->surface deviation percentiles (mm).
"""
import json
import random
import sys

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree


def parse_args():
    argv = sys.argv
    args = argv[argv.index('--') + 1:]
    ports = None
    samples = 4000
    bbox_only = False
    force_dev = False
    rest = []
    i = 0
    while i < len(args):
        if args[i] == '--ports':
            ports = args[i + 1]
            i += 2
        elif args[i] == '--samples':
            samples = int(args[i + 1])
            i += 2
        elif args[i] == '--bbox-only':
            bbox_only = True
            i += 1
        elif args[i] == '--force-dev':
            force_dev = True
            i += 1
        else:
            rest.append(args[i])
            i += 1
    return rest[0], rest[1], ports, samples, bbox_only, force_dev


def load_scene(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    bpy.context.view_layer.update()
    out = {}
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH':
            continue
        me = obj.data
        mw = obj.matrix_world
        n = len(me.vertices)
        co = np.empty(n * 3, dtype=np.float32)
        me.vertices.foreach_get('co', co)
        co = co.reshape(n, 3)
        # world transform (4x4 numpy)
        M = np.array(mw, dtype=np.float64)
        w = co.astype(np.float64) @ M[:3, :3].T + M[:3, 3]
        polys = [tuple(p.vertices) for p in me.polygons]
        # world-space verts for BVH
        out[obj.name] = {'co': w.astype(np.float32), 'polys': polys,
                         'min': w.min(axis=0), 'max': w.max(axis=0),
                         'tris': sum(len(p) - 2 for p in polys)}
    return out


def main():
    orig_path, opt_path, ports_path, samples, bbox_only, force_dev = parse_args()
    orig = load_scene(orig_path)
    opt = load_scene(opt_path)
    print(f'OBJECTS orig={len(orig)} opt={len(opt)}')
    missing = sorted(set(orig) - set(opt))
    added = sorted(set(opt) - set(orig))
    print('MISSING', missing, 'ADDED', added)

    rng = random.Random(1234)
    worst_bbox = 0.0
    gmin_a = gmin_b = None
    gmax_a = gmax_b = None
    for name in sorted(orig):
        if name not in opt:
            continue
        a, b = orig[name], opt[name]
        if gmin_a is None:
            gmin_a, gmax_a = a['min'].copy(), a['max'].copy()
            gmin_b, gmax_b = b['min'].copy(), b['max'].copy()
        else:
            gmin_a, gmax_a = np.minimum(gmin_a, a['min']), np.maximum(gmax_a, a['max'])
            gmin_b, gmax_b = np.minimum(gmin_b, b['min']), np.maximum(gmax_b, b['max'])
        dmin = (b['min'] - a['min']) * 1000.0
        dmax = (b['max'] - a['max']) * 1000.0
        bbox_err = max(np.abs(dmin).max(), np.abs(dmax).max())
        worst_bbox = max(worst_bbox, bbox_err)
        if bbox_only:
            if bbox_err > 0.5:
                print(f'  BBOX_DIFF {name[:38]:38s} err_mm={bbox_err:.3f} tris {a["tris"]}->{b["tris"]}')
            continue
        line = f'{name[:38]:38s} tris {a["tris"]:7d}->{b["tris"]:7d}  bbox_err_mm={bbox_err:.4f}'
        if (a['tris'] != b['tris'] or force_dev) and b['tris'] > 200:
            va, vb = a['co'], b['co']
            pa, pb = a['polys'], b['polys']
            na = len(va)
            k = min(samples, na)
            idx = rng.sample(range(na), k)
            bvh_a = BVHTree.FromPolygons([tuple(v) for v in vb], pb, all_triangles=True)
            bvh_b = BVHTree.FromPolygons([tuple(v) for v in va], pa, all_triangles=True)
            d1 = []
            for i in idx:
                hit = bvh_a.find_nearest(tuple(va[i]))
                if hit:
                    d1.append(hit[3])
            nb = len(vb)
            k2 = min(samples, nb)
            idx2 = rng.sample(range(nb), k2)
            d2 = []
            for i in idx2:
                hit = bvh_b.find_nearest(tuple(vb[i]))
                if hit:
                    d2.append(hit[3])
            d1 = np.array(d1) * 1000.0
            d2 = np.array(d2) * 1000.0
            line += (f'  dev(orig->opt) mm p50={np.percentile(d1,50):.3f} p99={np.percentile(d1,99):.3f} max={d1.max():.3f}'
                     f'  dev(opt->orig) p50={np.percentile(d2,50):.3f} p99={np.percentile(d2,99):.3f} max={d2.max():.3f}')
        print(line)

    if gmin_a is not None:
        gerr = max(np.abs(gmin_b - gmin_a).max(), np.abs(gmax_b - gmax_a).max()) * 1000.0
        print(f'OVERALL max_per_object_bbox_err_mm={worst_bbox:.4f} overall_bbox_err_mm={gerr:.4f}')

    if ports_path:
        geo = json.load(open(ports_path, encoding='utf-8'))
        ports = geo['ports']
        name = 'Analog_V2'
        if name in orig and name in opt:
            bvh_b = BVHTree.FromPolygons([tuple(v) for v in opt[name]['co']], opt[name]['polys'], all_triangles=True)
            bvh_a = BVHTree.FromPolygons([tuple(v) for v in orig[name]['co']], orig[name]['polys'], all_triangles=True)
            worst = 0.0
            worst_orig = 0.0
            missing_hit = 0
            for p in ports:
                # geometry.json is glTF space; Blender import converts Y-up -> Z-up: (x, y, z)gltf -> (x, -z, y)
                pt = (p['x'], -p['z'], p['y'])
                ha = bvh_a.find_nearest(pt)
                hb = bvh_b.find_nearest(pt)
                if ha:
                    worst_orig = max(worst_orig, ha[3] * 1000.0)
                if hb:
                    worst = max(worst, hb[3] * 1000.0)
                else:
                    missing_hit += 1
            print(f'PORTS {len(ports)} worst_dist_to_orig_surface={worst_orig:.3f}mm worst_dist_to_opt_surface={worst:.3f}mm nohit={missing_hit}')


main()
