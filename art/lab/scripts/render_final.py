import bpy, os, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
scene = bpy.context.scene
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
mode = args[0] if args else 'rest'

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

HERO = [
    # (camera, output, res_x, res_y, samples)
    ('Cam_Main_FP', 'render_fp_main.png', 2560, 1440, 160),
    ('Cam_Main_FP', 'render_fp_main_1080.png', 1920, 1080, 128),
]
REST = [
    ('Cam_Aisle_Forward', 'render_aisle_forward.png', 1920, 1080, 96),
    ('Cam_Bench_Closeup', 'render_bench_closeup.png', 1920, 1080, 112),
    ('Cam_Scope_Closeup', 'render_scope_closeup.png', 1920, 1080, 112),
    ('Cam_TeachingWall', 'render_teaching_wall.png', 1920, 1080, 96),
    ('Cam_Window_Side', 'render_window_side.png', 1920, 1080, 96),
    ('Cam_Overview', 'render_overview.png', 1920, 1080, 96),
]
if mode == 'hero':
    jobs = HERO
elif mode == 'g1':
    jobs = REST[:3]
elif mode == 'g2':
    jobs = REST[3:]
else:
    jobs = REST
for cam_name, fname, rx, ry, spp in jobs:
    cam = bpy.data.objects.get(cam_name)
    if cam is None:
        print('MISSING CAMERA', cam_name); continue
    scene.camera = cam
    scene.render.resolution_x = rx
    scene.render.resolution_y = ry
    scene.cycles.samples = spp
    scene.render.filepath = os.path.join(ROOT, fname)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'FINAL {fname} {rx}x{ry} spp={spp} in {time.time()-t:.1f}s')