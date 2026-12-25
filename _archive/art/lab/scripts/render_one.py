import bpy, os, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
scene = bpy.context.scene

# args after '--': camera output res_x res_y spp
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
cam_name, fname, rx, ry, spp = args[0], args[1], int(args[2]), int(args[3]), int(args[4])

try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'CUDA'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == 'CUDA')
    scene.cycles.device = 'GPU'
except Exception as e:
    print('GPU setup failed:', e)
    scene.cycles.device = 'CPU'

scene.render.engine = 'CYCLES'
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.010
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.resolution_percentage = 100
scene.render.use_persistent_data = True

cam = bpy.data.objects.get(cam_name)
if cam is None:
    print('MISSING CAMERA', cam_name); sys.exit(2)
scene.camera = cam
scene.render.resolution_x = rx
scene.render.resolution_y = ry
scene.cycles.samples = spp
scene.render.filepath = os.path.join(ROOT, fname)
t = time.time()
bpy.ops.render.render(write_still=True)
print(f'FINAL {fname} {rx}x{ry} spp={spp} in {time.time()-t:.1f}s')
