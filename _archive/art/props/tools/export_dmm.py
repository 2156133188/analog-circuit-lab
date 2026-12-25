"""
Lane 6 task B (single-task Blender job): DMM button extras completion.

Opens 数字万用表.blend, keeps the four front-panel buttons mapped to gameKeys:
  Function button       -> dmmHold  (HOLD silk)
  Function button.001   -> dmmRange (RANGE silk)
  Function button.002   -> dmmRel   (REL silk)
  Function button.003   -> dmmHz    (Hz silk)

Then normalizes materials and exports props/instruments/dmm.glb.

Run (after resource-guard Preflight PASS):
  blender --background --factory-startup -t 4 --python export_dmm.py
"""
import bpy
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials

SRC = REPO / "model-source/仪器/台面器械/数字万用表.blend"
OUT = REPO / "apps/lab-next/public/assets/props/instruments/dmm.glb"

BUTTON_GAMEKEY = {
    "Function button": "dmmHold",
    "Function button.001": "dmmRange",
    "Function button.002": "dmmRel",
    "Function button.003": "dmmHz",
}

EXPORT_KW = dict(
    export_format="GLB",
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
    export_yup=True,
)


def main():
    bpy.ops.wm.open_mainfile(filepath=str(SRC))
    for o in list(bpy.data.objects):
        if o.type in {"LIGHT", "CAMERA", "LIGHT_PROBE"}:
            bpy.data.objects.remove(o, do_unlink=True)

    materials.normalize_all()

    for obj in bpy.data.objects:
        if obj.name in BUTTON_GAMEKEY:
            obj["gameKey"] = BUTTON_GAMEKEY[obj.name]
            obj["station"] = "dmm"

    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT), **EXPORT_KW)
    mapped = [f"{n}={k}" for n, k in BUTTON_GAMEKEY.items()]
    print("EXPORTED instruments/dmm.glb", "buttons:", ", ".join(mapped))


if __name__ == "__main__":
    main()
