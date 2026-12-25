import bpy, json, os, math

ANCHORS_PATH = r"G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\public\assets\lab\anchors.json"
anchors = json.load(open(ANCHORS_PATH, encoding="utf-8"))

# instance root EMPTY prefix -> anchor id (root placement = slot world transform)
ROOT_PREFIX = {
    "trainer.slot": "TrainerV2_R",
    "psu.slot": "BenchPSU_R",
    "afg.slot": "SignalGen_R",
    "scope.slot": "Oscilloscope_R",
    "millivolt.slot": "Millivoltmeter_R",
    "dmm.slot": "Multimeter_R",
    "chip.tray": "ChipTray_R",
    "chip.clip": "ChipClip_R",
}
# decal sheets: geometry baked at world coords, object origin stays 0; checked nominally
NOMINAL = {"handout.slot", "report.slot"}

objs = list(bpy.data.objects)
def best_root(prefix, ex, ey):
    best_o, best_d = None, 1e9
    for o in objs:
        if o.type == 'EMPTY' and o.name.startswith(prefix):
            w = o.matrix_world.translation
            d = math.hypot(w.x - ex, w.y - ey)
            if d < best_d:
                best_d, best_o = d, o
    return best_o, best_d

tol = 0.02
ok = True
for aid, info in anchors["anchors"].items():
    ex, ey, ez = info["pos"]
    if aid in ROOT_PREFIX:
        o, d = best_root(ROOT_PREFIX[aid], ex, ey)
        if o is None:
            print(f"MISS {aid}: no root"); ok = False; continue
        w = o.matrix_world.translation
        dz = abs(w.z - ez)
        status = "OK" if (d < tol and dz < tol) else "DIFF"
        if status != "OK": ok = False
        print(f"{status} {aid}: exp=({ex:.3f},{ey:.3f},{ez:.3f}) act=({w.x:.3f},{w.y:.3f},{w.z:.3f}) dxy={d:.3f} dz={dz:.3f} [{o.name}]")
    elif aid in NOMINAL:
        print(f"-- {aid}: nominal decal slot (geometry baked at world); exp=({ex:.3f},{ey:.3f},{ez:.3f})")
    else:
        print(f"-- {aid}: seat/camera reference, no mesh root")

print("ANCHOR CHECK:", "PASS" if ok else "FAIL")
