"""Blender 5.3.1 headless: import a GLB, optionally apply operations, export GLB with EXT_meshopt_compression.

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
        "decimate_protect_angle_deg": 0,
        "triangulate": true
     }
  },
  "texture_urls": {"image name": "path to new png"},   # optional: replace embedded texture bytes
  "export": {"meshopt": true, "extras": true, "apply": false}
}
"""
import json
import sys
from pathlib import Path

import bpy
from mathutils import Matrix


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

    # Texture replacement (PNG bytes swapped via images loaded into Blender).
    for img_name, path in job.get('texture_urls', {}).items():
        img = bpy.data.images.get(img_name)
        if not img:
            # fallback match by basename prefix
            for cand in bpy.data.images:
                if cand.name == img_name or cand.name.startswith(img_name):
                    img = cand
                    break
        if not img:
            print('TEXTURE NOT FOUND', img_name)
            continue
        new_img = bpy.data.images.load(path)
        new_img.name = img.name + '_replacement'
        # Replace pixel content while keeping the image name so exported filename/mime follows it.
        img.source = 'FILE'
        img.filepath = path
        img.reload()
        img.name = img_name
        bpy.data.images.remove(new_img)
        print('TEXTURE REPLACED', img_name)

    default_spec = job.get('default')
    excluded = set(job.get('exclude', []))
    min_tris = int(job.get('min_tris', 0))

    def apply_spec(obj, spec):
        if obj.data.shape_keys:
            print('SKIP_SHAPEKEYS', obj.name)
            return
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        before = sum(len(p.vertices) - 2 for p in obj.data.polygons)

        # Snapshot world-space bbox so we can restore it exactly after decimation
        # (axis-aligned rescale; deviation bounded by the decimation bbox drift, typically < 1 mm for props).
        orig_bbox = None
        if spec.get('restore_bbox'):
            mw0 = obj.matrix_world
            ws = [mw0 @ v.co for v in obj.data.vertices]
            if ws:
                orig_bbox = ([min(c[i] for c in ws) for i in range(3)],
                             [max(c[i] for c in ws) for i in range(3)])

        if spec.get('merge_distance'):
            mod = obj.modifiers.new('opt_merge', 'WELD')
            mod.merge_threshold = float(spec['merge_distance'])
            bpy.ops.object.modifier_apply(modifier=mod.name)

        if spec.get('limited_dissolve_deg'):
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            delimit = set(spec.get('dissolve_delimit', ['MATERIAL', 'SHARP']))
            bpy.ops.mesh.dissolve_limited(
                angle_limit=float(spec['limited_dissolve_deg']) * 3.141592653589793 / 180.0,
                use_dissolve_boundaries=False,
                delimit=delimit,
            )
            bpy.ops.object.mode_set(mode='OBJECT')

        if spec.get('decimate_ratio'):
            mod = obj.modifiers.new('opt_decimate', 'DECIMATE')
            mod.decimate_type = 'COLLAPSE'
            mod.ratio = float(spec['decimate_ratio'])
            mod.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier=mod.name)

        if spec.get('triangulate'):
            mod = obj.modifiers.new('opt_tri', 'TRIANGULATE')
            bpy.ops.object.modifier_apply(modifier=mod.name)

        if orig_bbox is not None and len(obj.data.vertices):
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

        # Remove degenerate/loose leftovers from dissolve steps.
        if spec.get('merge_distance') or spec.get('limited_dissolve_deg'):
            changed = obj.data.validate(verbose=False)
            if changed:
                print('VALIDATE_FIXED', obj.name)
        bpy.context.view_layer.update()
        me = obj.data
        print('OPTIMIZED', obj.name, 'tris', before, '->', sum(len(p.vertices) - 2 for p in me.polygons),
              'verts', len(me.vertices), 'polys', len(me.polygons))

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
