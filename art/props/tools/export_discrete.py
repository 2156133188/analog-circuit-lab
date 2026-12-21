"""
Lane 6 task E (DRAFT — do NOT run until Chief gives the Blender go).

Discrete component package: resistors / capacitors / diode / transistor from
model-source/实验板/散件/components_assets.blend. One Blender process per
component class; no join/merge; no in-process render.

Object prefix map (per 散件/OBJECTS.md and build_components.py; verify names
against the saved blend at go time):
  resistor   : RES_*            (RES_2K4, RES_100K_A, RES_100K_B)
  capacitor  : CAP_*            (CAP_0.01uF_A, CAP_0.01uF_B)
  diode      : DIODE_*          (DIODE_1N4007)
  transistor : TRANSISTOR_*     (TRANSISTOR_9011)
  IC_UA741   : already shipped as chips/uA741.glb — NOT re-exported here.

Leads / probes / banana plugs / patch wires belong to the leads package and are
excluded.

Output:
  apps/lab-next/public/assets/props/discrete/<id>.glb
  art/props/tools/discrete-manifest.json (appended per target)

Usage (after Preflight PASS, blender count 0):
  blender --background --factory-startup -t 4 --python export_discrete.py -- --target resistor
  blender --background --factory-startup -t 4 --python export_discrete.py -- --list
"""
import bpy
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(Path(__file__).parent))
import materials

SRC = REPO / "model-source/实验板/散件/components_assets.blend"
OUT_DIR = REPO / "apps/lab-next/public/assets/props/discrete"
MANIFEST = REPO / "art/props/tools/discrete-manifest.json"

TARGETS = {
    "resistor": {"prefix": "RES_", "type": "resistor"},
    "capacitor": {"prefix": "CAP_", "type": "capacitor"},
    "diode": {"prefix": "DIODE_", "type": "diode"},
    "transistor": {"prefix": "TRANSISTOR_", "type": "transistor"},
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


def parse_target():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if "--target" in argv:
        return argv[argv.index("--target") + 1]
    return None


def main():
    target = parse_target()
    if target is None or target == "--list":
        print("DISCRETE TARGETS:", ", ".join(TARGETS))
        return
    if target not in TARGETS:
        raise SystemExit(f"unknown target {target}; keys: {', '.join(TARGETS)}")

    spec = TARGETS[target]
    bpy.ops.wm.open_mainfile(filepath=str(SRC))

    matched = [o for o in bpy.data.objects if o.name.startswith(spec["prefix"])]
    if not matched:
        raise SystemExit(f"no objects with prefix {spec['prefix']} in {SRC}")

    # Isolate the matched group in a temp scene so the export does not carry
    # other parts / leads / labels / markers.
    temp_scene = bpy.data.scenes.new(f"discrete_{target}")
    coll = bpy.data.collections.new(f"discrete_{target}")
    temp_scene.collection.children.link(coll)
    for o in matched:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)
    bpy.context.window.scene = temp_scene

    materials.normalize_all()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / f"discrete-{target}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), **EXPORT_KW)

    anchors = [o.name for o in matched if o.type == "EMPTY"]
    entry = {
        "id": f"discrete-{target}",
        "type": spec["type"],
        "glb": str(out.relative_to(REPO / "apps/lab-next/public/assets/props")).replace("\\", "/"),
        "anchors": anchors,
        "objects": len(matched),
    }

    # Append/replace manifest entry for this target.
    manifest = []
    if MANIFEST.exists():
        manifest = json.loads(MANIFEST.read_text(encoding="utf8"))
    manifest = [m for m in manifest if m["id"] != entry["id"]]
    manifest.append(entry)
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf8")

    print("EXPORTED", entry["glb"], "objects", entry["objects"], "anchors", len(anchors))


if __name__ == "__main__":
    main()
