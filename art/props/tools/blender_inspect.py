import bpy, sys, json

paths = [p for p in sys.argv[sys.argv.index('--')+1:]]
for path in paths:
    print('=== FILE', path)
    try:
        bpy.ops.wm.open_mainfile(filepath=path)
    except Exception as e:
        print('OPEN FAIL', e)
        continue
    for o in bpy.data.objects:
        dim = tuple(round(d, 4) for d in o.dimensions)
        print(' -', o.type, repr(o.name), 'dim', dim, 'loc', tuple(round(v,4) for v in o.location))
