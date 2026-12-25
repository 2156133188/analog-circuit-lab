import bpy, sys
path = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.open_mainfile(filepath=path)
for o in bpy.data.objects:
    print('OBJ', o.type, repr(o.name), 'dim', tuple(round(d,4) for d in o.dimensions), 'loc', tuple(round(v,4) for v in o.location), 'rot', tuple(round(v,3) for v in o.rotation_euler))
    if o.type == 'FONT':
        print('  TEXT:', repr(o.data.body), 'size', o.data.size, 'align', o.data.align_x, o.data.align_y)
    if o.data and hasattr(o.data, 'materials'):
        print('  MATS:', [m.name if m else None for m in o.data.materials])
print('--- materials ---')
for m in bpy.data.materials:
    print(m.name, 'use_nodes', m.use_nodes)
