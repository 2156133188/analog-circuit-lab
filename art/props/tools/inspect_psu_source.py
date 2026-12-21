"""
Lane 6 PSU source-blend same-model check (DRAFT inspect-only; no export, no render).

Opens model-source/仪器/台面器械/直流电源.blend and dumps its object/extras
summary for comparison against the legacy classroom/INS_PSU.glb (props.psu:
terminals 3, controls 4, negOn missingMesh). Run only after Chief Blender go;
this script writes no GLB and changes no file.

Usage:
  blender --background --factory-startup -t 4 --python inspect_psu_source.py
"""
import bpy
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SRC = REPO / "model-source/仪器/台面器械/直流电源.blend"


def main():
    bpy.ops.wm.open_mainfile(filepath=str(SRC))

    nodes = []
    for o in bpy.data.objects:
        nodes.append({
            "name": o.name,
            "type": o.type,
            "mesh": o.data.name if o.type == "MESH" and o.data else None,
            "extras": dict(o.extras) if o.extras else {},
        })

    summary = {
        "source": str(SRC.relative_to(REPO)),
        "collections": [c.name for c in bpy.data.collections],
        "objectCount": len(nodes),
        "gameKeys": [n["extras"].get("gameKey") for n in nodes if n["extras"].get("gameKey")],
        "socketKeys": [n["extras"].get("socketKey") for n in nodes if n["extras"].get("socketKey")],
        "panelLabels": [n["extras"].get("panel_label") for n in nodes if n["extras"].get("panel_label")],
        "objects": nodes,
    }
    print("PSU_SOURCE_CHECK " + json.dumps(summary, ensure_ascii=False))
    print("EXPECTED legacy: terminals 3 (+/-/GND), controls 4 (voltage/psuOn/negativeVoltage/negOn), negOn missingMesh")


if __name__ == "__main__":
    main()
