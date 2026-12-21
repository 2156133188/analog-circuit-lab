"""Export the two editable GW Instek models as lightweight workbench assets."""
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

PROJECT = Path(__file__).resolve().parents[3]
MODELS = PROJECT / "model-source" / "仪器" / "固纬"
OUTPUT = Path(__file__).resolve().parent / "assets" / "instruments"

PRESETS = {
    "GDS-1102A-U": {
        "station": "scope",
        "display_group": "02 · LCD and cursor display",
        "screen": "LCD · display surface",
        "ports": {"CH1": "ch1", "CH2": "ch2"},
        "keys": {
            "CH1 VOLTS/DIV": "scale1", "CH2 VOLTS/DIV": "scale2", "TIME/DIV": "timebase",
            "CH 1": "ch1", "CH 2": "ch2", "Autoset": "auto", "Run/Stop": "run",
            "SINGLE": "single", "FORCE": "force", "CH1 position": "pos1", "CH2 position": "pos2",
        },
    },
    "AFG-2005": {
        "station": "gen",
        "display_group": "05 · LCD and segment display",
        "screen": "LCD · dark smoked window",
        "ports": {"MAIN": "gen"},
        "keys": {
            "Parameter dial": "frequency", "OUTPUT": "genOn", "FREQ": "genFreq",
            "AMPL": "vpp", "FUNC": "waveform", "Enter": "genEnter",
            "Left": "genLeft", "Right": "genRight", "Hz/Vpp": "genUnit",
            "kHz/Vrms": "genKiloRms", "MHz/dBm": "genMegaDbm",
            **{"Digit " + key: "digit" + key for key in "0123456789."},
            "Digit +/-": "digit-",
        },
    },
}


def new_anchor(name, parent, position):
    anchor = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(anchor)
    anchor.parent = parent
    anchor.location = position
    return anchor


def join_parts(parts, name, origin, parent):
    """Join pieces at a stable pivot so one rotary control stays one runtime node."""
    bpy.ops.object.select_all(action="DESELECT")
    first = parts[0]
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = first
    if len(parts) > 1:
        bpy.ops.object.join()
    first.name = name
    translation = first.location - origin
    first.data.transform(Matrix.Translation(translation))
    first.location = origin
    first.parent = parent
    return first


def export(model, preset):
    bpy.ops.wm.open_mainfile(filepath=str(MODELS / (model + ".blend")))
    root = bpy.data.objects[model]
    root["station"] = preset["station"]
    drop = bpy.data.collections[preset["display_group"]]
    surface = bpy.data.objects[preset["screen"]]
    bounds = [surface.matrix_world @ Vector(corner) for corner in surface.bound_box]
    low = [min(c[axis] for c in bounds) for axis in range(3)]
    high = [max(c[axis] for c in bounds) for axis in range(3)]
    screen = new_anchor("Live LCD", root, Vector(((low[0]+high[0])/2, low[1]-.00008, (low[2]+high[2])/2)))
    screen["lcd"] = True
    screen["widthCm"] = (high[0] - low[0]) * 100 - .10
    screen["heightCm"] = (high[2] - low[2]) * 100 - .10
    for part in list(drop.objects):
        if part != surface:
            bpy.data.objects.remove(part, do_unlink=True)

    graph = bpy.context.evaluated_depsgraph_get()
    batches = {"fixed": []}
    pivots = {"fixed": Vector((0, 0, 0))}
    for part in list(bpy.context.scene.objects):
        if part in (root, screen):
            continue
        if part.type == "EMPTY":
            key = preset["ports"].get(part.get("port"))
            if key:
                # The bench uses a frontward socket normal, shared by the front panel.
                part.hide_viewport = False
                part["socketKey"] = key
            else:
                bpy.data.objects.remove(part, do_unlink=True)
            continue

        control = part if part.get("component") else part.parent
        panel_label = control.get("panel_label", control.name.removeprefix("ENCODER · "))
        key = preset["keys"].get(panel_label, "fixed") if control.get("component") else "fixed"
        if key != "fixed":
            pivots[key] = control.matrix_world.translation.copy()
        # Freeze both mesh and lettering without modifying the source blend.
        mesh = bpy.data.meshes.new_from_object(part.evaluated_get(graph))
        mesh.transform(part.matrix_world)
        obj = bpy.data.objects.new(part.name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        batches.setdefault(key, []).append(obj)

    originals = [o for o in root.children_recursive if o.type != "EMPTY"]
    for part in originals:
        bpy.data.objects.remove(part, do_unlink=True)
    for key, parts in batches.items():
        node = join_parts(parts, "Housing & fascia" if key == "fixed" else key, pivots[key], root)
        if key != "fixed":
            node["gameKey"] = key
            node["instrumentControl"] = True
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / (model + ".glb")), export_format="GLB",
        export_extras=True, export_texcoords=False, export_animations=False,
        export_cameras=False, export_lights=False, export_yup=True,
    )


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    for name, data in PRESETS.items():
        export(name, data)