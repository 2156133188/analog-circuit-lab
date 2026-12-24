"""Blender 5.3.1 headless: import a GLB, apply optional mesh ops, recover hard-surface normals, export GLB with EXT_meshopt_compression.

Usage:
  blender.exe -b --factory-startup --python tools/asset-opt/optimize_glb.py -- <job.json>

job.json:
{
  "src": "...", "dst": "...",
  "ops": {
     "<object name>": {
        "merge_distance": 0.00001,
        "limited_dissolve_deg": 1.0,
        "decimate_ratio": 0.45,
        "protect_materials": ["丝印 / 暖白", "面板 / 海蓝搪漆"],   # optional: faces with these materials get 0 decimation
        "material_ratios": {"镀镍接线座": 0.5},                    # optional per-material decimation overrides
        "edge_split_deg": 30,                                     # clear custom normals + EdgeSplit hard edges
        "restore_bbox": true,
        "triangulate": true
     }
  },
  "default": { ...same spec fields applied to all MESH objects... },
  "exclude": ["obj1"],
  "min_tris": 100,
  "export": {"meshopt": "lossless", "extras": true}
}
"""
import json
import math
import sys
from pathlib import Path

import bpy


def main():
    argv = sys.argv
    job_path = argv[argv.index('--') + 1]
    job = json.loads(Path(job_path).read_text(encoding='utf-8-sig'))
    src = job['src']
    dst = job['dst']
    ops = job.get('ops', {})
    export_cfg = job.get('export', {})

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    bpy.context.view_layer.update()

    # Print object inventory for logs / verification.
    stats = {}
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH':
            me = obj.data
            tris = sum(len(p.vertices) - 2 for p in me.polygons)
            stats[obj.name] = {'verts': len(me.vertices), 'polys': len(me.polygons), 'tris': tris,
                               'materials': [m.name if m else None for m in me.materials]}
    print('INVENTORY', json.dumps(stats, ensure_ascii=False))

    default_spec = job.get('default')
    excluded = set(job.get('exclude', []))
    min_tris = int(job.get('min_tris', 0))

    def material_names(obj):
        return [m.name if m else '' for m in obj.data.materials]

    def run_ops(part, spec, mat_name=None):
        """Apply Weld / Limited Dissolve / Decimate / Triangulate to one (single-material) mesh object."""
        ratio = None
        if spec.get('decimate_ratio'):
            ratio = float(spec['decimate_ratio'])
            if mat_name is not None and spec.get('material_ratios') and mat_name in spec['material_ratios']:
                ratio = float(spec['material_ratios'][mat_name])
        bpy.ops.object.select_all(action='DESELECT')
        part.select_set(True)
        bpy.context.view_layer.objects.active = part

        if spec.get('merge_distance'):
            mod = part.modifiers.new('opt_merge', 'WELD')
            mod.merge_threshold = float(spec['merge_distance'])
            bpy.ops.object.modifier_apply(modifier=mod.name)

        if spec.get('limited_dissolve_deg'):
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            delimit = set(spec.get('dissolve_delimit', ['MATERIAL', 'SHARP']))
            try:
                bpy.ops.mesh.dissolve_limited(
                    angle_limit=float(spec['limited_dissolve_deg']) * math.pi / 180.0,
                    use_dissolve_boundaries=False,
                    delimit=delimit,
                )
            finally:
                bpy.ops.object.mode_set(mode='OBJECT')

        if ratio is not None and ratio < 1.0:
            mod = part.modifiers.new('opt_decimate', 'DECIMATE')
            mod.decimate_type = 'COLLAPSE'
            mod.ratio = ratio
            mod.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier=mod.name)

        if spec.get('triangulate'):
            mod = part.modifiers.new('opt_tri', 'TRIANGULATE')
            bpy.ops.object.modifier_apply(modifier=mod.name)

    def restore_world_bbox(obj, orig_bbox):
        if orig_bbox is None or not len(obj.data.vertices):
            return
        mw = obj.matrix_world
        inv = mw.inverted()
        ws = [mw @ v.co for v in obj.data.vertices]
        mn = [min(c[i] for c in ws) for i in range(3)]
        mx = [max(c[i] for c in ws) for i in range(3)]
        omin, omax = orig_bbox
        scale = [1.0, 1.0, 1.0]
        oc = [(omin[i] + omax[i]) * 0.5 for i in range(3)]
        nc = [(mn[i] + mx[i]) * 0.5 for i in range(3)]
        for i in range(3):
            osize = omax[i] - omin[i]
            nsize = mx[i] - mn[i]
            if osize > 1e-7 and nsize > 1e-7:
                r = osize / nsize
                if 0.5 <= r <= 2.0:
                    scale[i] = r
                else:
                    print('RESTORE_BBOX_SKIP_AXIS', obj.name, i, 'ratio', round(r, 3))
        if scale != [1.0, 1.0, 1.0]:
            for v in obj.data.vertices:
                w = mw @ v.co
                for i in range(3):
                    if scale[i] != 1.0:
                        w[i] = oc[i] + (w[i] - nc[i]) * scale[i]
                v.co = inv @ w
            obj.data.update()

    def recover_hard_normals(obj, spec):
        angle_deg = float(spec.get('edge_split_deg', 30.0))
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        if bpy.context.mode != 'OBJECT':
            bpy.ops.object.mode_set(mode='OBJECT')
        if spec.get('clear_custom_normals', True):
            try:
                bpy.ops.mesh.customdata_custom_splitnormals_clear()
            except Exception as e:
                print('CLEAR_NORMALS_ERR', obj.name, e)
        if spec.get('smooth_all_faces', False):
            me = obj.data
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            me.update()
        mod = obj.modifiers.new('opt_edge_split', 'EDGE_SPLIT')
        mod.use_edge_angle = True
        mod.split_angle = math.radians(angle_deg)
        mod.use_edge_sharp = bool(spec.get('use_edge_sharp', True))
        bpy.ops.object.modifier_apply(modifier=mod.name)

    def apply_spec(obj, spec):
        if obj.data.shape_keys:
            print('SKIP_SHAPEKEYS', obj.name)
            return
        orig_obj_name = obj.name
        orig_mesh_name = obj.data.name
        before = sum(len(p.vertices) - 2 for p in obj.data.polygons)

        orig_bbox = None
        if spec.get('restore_bbox'):
            mw0 = obj.matrix_world
            ws = [mw0 @ v.co for v in obj.data.vertices]
            if ws:
                orig_bbox = ([min(c[i] for c in ws) for i in range(3)],
                             [max(c[i] for c in ws) for i in range(3)])

        protect = spec.get('protect_materials')
        if protect is not None:
            protect_set = set(protect)
            mats = material_names(obj)
            unprotected = [m for m in mats if m and m not in protect_set]
            if not unprotected:
                print('SKIP_ALL_PROTECTED', obj.name, mats)
                return
            # Split the multi-material mesh by material slot; decimate only unprotected parts,
            # then join back so protected text/panel faces stay byte-faithful (0 decimation).
            bpy.ops.object.select_all(action='DESELECT')
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            existing = set(bpy.data.objects)
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            bpy.ops.mesh.separate(type='MATERIAL')
            bpy.ops.object.mode_set(mode='OBJECT')
            parts = [obj] + [o for o in bpy.data.objects if o not in existing and o.type == 'MESH']
            decimated = []
            for part in parts:
                pm = material_names(part)
                if pm and len(pm) == 1 and pm[0] in protect_set:
                    continue
                run_ops(part, spec, pm[0] if len(pm) == 1 else None)
                decimated.append((part.name, pm[0] if len(pm) == 1 else ','.join(pm),
                                  sum(len(p.vertices) - 2 for p in part.data.polygons)))
            bpy.ops.object.select_all(action='DESELECT')
            for part in parts:
                part.select_set(True)
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.join()
            obj.name = orig_obj_name
            obj.data.name = orig_mesh_name
            print('MATERIAL_SPLIT', obj.name, 'protected=', len([m for m in mats if m in protect_set]),
                  'decimated_parts=', [f'{m}:{t}' for _, m, t in decimated])
        else:
            mats = material_names(obj)
            run_ops(obj, spec, mats[0] if len(mats) == 1 else None)

        obj.name = orig_obj_name
        obj.data.name = orig_mesh_name

        restore_world_bbox(obj, orig_bbox)

        if spec.get('edge_split_deg'):
            recover_hard_normals(obj, spec)

        # Remove degenerate/loose leftovers from dissolve steps.
        if spec.get('merge_distance') or spec.get('limited_dissolve_deg'):
            changed = obj.data.validate(verbose=False)
            if changed:
                print('VALIDATE_FIXED', obj.name)
        bpy.context.view_layer.update()
        me = obj.data
        after = sum(len(p.vertices) - 2 for p in me.polygons)
        print('OPTIMIZED', obj.name, 'tris', before, '->', after,
              'verts', len(me.vertices), 'polys', len(me.polygons),
              'mats', len(me.materials))

    for name, spec in ops.items():
        obj = bpy.data.objects.get(name)
        if obj is None:
            print('OBJECT NOT FOUND', name)
            continue
        if obj.type != 'MESH':
            continue
        apply_spec(obj, spec)

    if default_spec:
        for obj in list(bpy.context.scene.objects):
            if obj.type != 'MESH' or obj.name in ops or obj.name in excluded:
                continue
            tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
            if tris < min_tris:
                continue
            apply_spec(obj, default_spec)

    Path(dst).parent.mkdir(parents=True, exist_ok=True)
    mode = export_cfg.get('meshopt', 'lossless')
    use_builtin_meshopt = mode == 'builtin_exp'
    use_lossless_pack = mode in (True, 'lossless')
    export_target = dst + '.raw.glb' if use_lossless_pack else dst
    bpy.ops.export_scene.gltf(
        filepath=export_target,
        export_format='GLB',
        export_extras=bool(export_cfg.get('extras', True)),
        export_yup=True,
        export_apply=False,
        export_image_format='AUTO',
        export_materials='EXPORT',
        export_meshopt_compression_enable=use_builtin_meshopt,
        export_meshopt_extension='EXT_meshopt_compression',
        export_cameras=bool(export_cfg.get('cameras', True)),
        export_lights=bool(export_cfg.get('lights', True)),
    )
    if use_lossless_pack:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import meshopt_pack
        meshopt_pack.pack(export_target, dst, verbose=True)
        try:
            Path(export_target).unlink()
        except OSError:
            pass
    print('EXPORTED', dst, Path(dst).stat().st_size)


main()
