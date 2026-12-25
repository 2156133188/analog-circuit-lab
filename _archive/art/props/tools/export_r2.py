"""
Lane 6 Wave 2: export the R2 training boards from their source blends.

These are the legacy standalone desktop boards (old boards/BOARD_*.glb came
from the same blends); the insertable blue-box course modules live under
kits/. Each board keeps its 接点 anchor empties and component meshes.

Output:
  - apps/lab-next/public/assets/props/boards/r2-<id>.glb
  - art/props/tools/r2-manifest.json

Run:
  blender --background --python art/props/tools/export_r2.py
"""
import bpy
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials
SRC = REPO / "model-source/实验板/实训板R2"
OUT_DIR = REPO / "apps/lab-next/public/assets/props/boards"
MANIFEST = REPO / "art/props/tools/r2-manifest.json"

BOARDS = [
    ("01", "01_常用电子仪器的使用.blend"),
    ("02", "02_单级共射放大电路.blend"),
    ("05", "05_差分放大电路.blend"),
    ("08", "08_运算放大电路的线性应用.blend"),
    ("09", "09_RC 正弦波振荡电路.blend"),
]

EXPORT_KW = dict(
    export_format="GLB",
    use_active_scene=True,
    export_yup=True,
    export_apply=True,
    export_extras=True,
    export_lights=False,
    export_cameras=False,
    export_animations=False,
)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = []
    for bid, blend in BOARDS:
        bpy.ops.wm.open_mainfile(filepath=str(SRC / blend))
        for o in list(bpy.data.objects):
            if o.type in {"LIGHT", "CAMERA", "LIGHT_PROBE"}:
                bpy.data.objects.remove(o, do_unlink=True)
        materials.normalize_all()

        source = list(bpy.data.objects)
        anchors = [o.name for o in source if o.type == "EMPTY"]
        curves = [o for o in source if o.type in {"FONT", "CURVE", "SURFACE"}]
        for ob in curves:
            ob.select_set(True)
        if curves:
            bpy.context.view_layer.objects.active = curves[0]
            bpy.ops.object.convert(target="MESH")

        rel = f"boards/r2-{bid}.glb"
        bpy.ops.export_scene.gltf(filepath=str(OUT_DIR / f"r2-{bid}.glb"), **EXPORT_KW)
        manifest.append({
            "id": f"r2-{bid}",
            "glb": rel,
            "sourceBlend": str((SRC / blend).relative_to(REPO)),
            "anchors": anchors,
            "objects": len(source),
        })
        print("EXPORTED", f"r2-{bid}", rel, "objects", len(source))

    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print("MANIFEST", MANIFEST, "entries", len(manifest))


if __name__ == "__main__":
    main()
