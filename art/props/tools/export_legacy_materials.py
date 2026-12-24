"""
Lane 6 task D (DRAFT — do NOT run until Chief gives the Blender go).

Legacy copied GLB material normalization. Discipline (RESOURCE_POLICY §6 v2):
  - one Blender process per asset, selected with --target <key>;
  - no join / merge across assets, no in-process render;
  - props.json node IDs / extras must be preserved; only Principled response
    parameters are tuned (materials.normalize_all).

Source preference: model-source blend when present; otherwise import the legacy
lab3d GLB and normalize it in place. Entries marked VERIFY must be compared
against the legacy GLB node/extras set before overwriting the props GLB.

Usage (after Preflight PASS, blender count 0):
  blender --background --factory-startup -t 4 --python export_legacy_materials.py -- --target <key>
  blender --background --factory-startup -t 4 --python export_legacy_materials.py -- --list

Registry keys (14 legacy GLBs currently on disk; the "18 件" in the queue note
may additionally cover 教材五项 boards / 数电V2 once scope is confirmed):
"""
import bpy
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials

OLD = REPO / "apps/lab3d/game/assets"
PROPS = REPO / "apps/lab-next/public/assets/props"

REGISTRY = {
    "trainer": {
        "blend": REPO / "model-source/实验箱/模电V2/模拟电路实验系统_V2.0.blend",
        "legacy": OLD / "analog-v2/trainer.glb",
        "out": PROPS / "trainer.glb",
        "verify": "trainer ports/controls 354/15 must match props.json after export",
    },
    "case": {
        "blend": REPO / "model-source/仪器/台面器械/共射实验箱.blend",
        "legacy": OLD / "real-case/case.glb",
        "out": PROPS / "case.glb",
        "verify": "case ports/controls/indicators 348/23/25 must match",
    },
    "scope": {
        "blend": REPO / "model-source/仪器/固纬/GDS-1102A-U.blend",
        "legacy": OLD / "instruments/GDS-1102A-U.glb",
        "out": PROPS / "instruments/scope.glb",
        "verify": "scope controls 11 / terminals 2",
    },
    "afg": {
        "blend": REPO / "model-source/仪器/固纬/AFG-2005.blend",
        "legacy": OLD / "instruments/AFG-2005.glb",
        "out": PROPS / "instruments/afg.glb",
        "verify": "afg controls 23 / terminals 1",
    },
    "psu": {
        "blend": REPO / "model-source/仪器/台面器械/直流电源.blend",
        "legacy": OLD / "classroom/INS_PSU.glb",
        "out": PROPS / "instruments/psu.glb",
        "verify": "CHECK same-model: blend 13 MB vs legacy GLB; terminals 3, controls 4 (negOn missingMesh) before overwriting",
    },
    "millivolt": {
        "blend": REPO / "model-source/实验室/场景与道具/03_仪表与线材/AC_Millivoltmeter.blend",
        "legacy": OLD / "classroom/INS_AC_MILLIVOLT.glb",
        "out": PROPS / "instruments/millivolt.glb",
        "verify": "millivolt range knob + needle + INPUT terminal",
    },
    "kit-01": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/01_分线和样品夹.blend",
        "legacy": OLD / "real-case/kits/01.glb",
        "out": PROPS / "kits/01.glb",
        "verify": "kit 01 nodes 7, components VD1/VT1",
    },
    "kit-02": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/02_分压偏置共射级.blend",
        "legacy": OLD / "real-case/kits/02.glb",
        "out": PROPS / "kits/02.glb",
        "verify": "kit 02 nodes 10, control 1, components 11",
    },
    "kit-05": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/05_匹配差分对与尾电流源.blend",
        "legacy": OLD / "real-case/kits/05.glb",
        "out": PROPS / "kits/05.glb",
        "verify": "kit 05 nodes 13, controls 2, components 15",
    },
    "kit-08": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/08_运放无源反馈与输入附件.blend",
        "legacy": OLD / "real-case/kits/08.glb",
        "out": PROPS / "kits/08.glb",
        "verify": "kit 08 nodes 32, controls 2; components Cdiff, boardParts 12",
    },
    "kit-09": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/09_双管放大与文氏桥.blend",
        "legacy": OLD / "real-case/kits/09.glb",
        "out": PROPS / "kits/09.glb",
        "verify": "kit 09 nodes 17, components 17",
    },
    "kit-ua741": {
        "blend": REPO / "model-source/实验板/蓝箱课程套件/Blender/UQ_µA741_DIP8.blend",
        "legacy": OLD / "real-case/kits/UA741.glb",
        "out": PROPS / "kits/UA741.glb",
        "verify": "archive-only GLB, not referenced by props.json; keep as-is unless product asks",
    },
    "tray-sample": {
        "blend": None,
        "legacy": OLD / "classroom/PART_01_SAMPLE_TRAY.glb",
        "out": PROPS / "trays/sample-tray.glb",
        "verify": "no source blend; legacy GLB import + material normalize only",
    },
    "tray-rc": {
        "blend": None,
        "legacy": OLD / "classroom/TRAY_RC_SUBSTITUTIONS.glb",
        "out": PROPS / "trays/rc-substitution.glb",
        "verify": "no source blend; legacy GLB import + material normalize only",
    },
}

EXPORT_KW = dict(
    export_format="GLB",
    use_active_scene=True,
    export_yup=True,
    export_apply=True,
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
)


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    target = None
    source = "registry"
    if "--target" in argv:
        target = argv[argv.index("--target") + 1]
    if "--source" in argv:
        source = argv[argv.index("--source") + 1]
    return target, source


def strip_scene_extras():
    for o in list(bpy.data.objects):
        if o.type in {"LIGHT", "CAMERA", "LIGHT_PROBE"}:
            bpy.data.objects.remove(o, do_unlink=True)


def main():
    target, source = parse_args()
    if target is None or target == "--list":
        print("REGISTRY KEYS:")
        for k, e in REGISTRY.items():
            src = e["blend"] if e["blend"] and e["blend"].exists() else e["legacy"]
            print(f"  {k}: {src} -> {e['out']}")
        return

    if target not in REGISTRY:
        raise SystemExit(f"unknown target {target}; keys: {', '.join(REGISTRY)}")

    entry = REGISTRY[target]
    use_blend = entry["blend"] and entry["blend"].exists() and source != "legacy"
    if use_blend:
        bpy.ops.wm.open_mainfile(filepath=str(entry["blend"]))
    else:
        # Legacy GLB fallback: fresh empty scene, import, normalize in place.
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(entry["legacy"]))

    strip_scene_extras()
    materials.normalize_all()

    entry["out"].parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(entry["out"]), **EXPORT_KW)
    print("EXPORTED", entry["out"].relative_to(PROPS), "| verify:", entry["verify"])


if __name__ == "__main__":
    main()
