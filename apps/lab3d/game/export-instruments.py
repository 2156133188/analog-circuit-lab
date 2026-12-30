"""Export the two editable GW Instek models as lightweight workbench assets."""
import sys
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
            "Measure": "scopeMeasure", "VARIABLE": "scopeVariable", "Cursor": "scopeCursor",
            "Save/Recall": "scopeSaveRecall", "MENU · Trigger": "scopeTrigMenu",
            "Trigger level": "scopeTrigLevel", "Horizontal position": "scopeHPos",
            "MENU · Horizontal": "scopeHMenu",
            **{f"Soft {i}": f"scopeF{i}" for i in range(1, 6)},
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
            "OFST": "genOffset", "DUTY": "genDuty", "%": "genPercent", "Shift": "genShift",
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


def export(model, preset, output):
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
    pushbuttons = {}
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

        control = part
        while control is not None and not control.get("component"):
            control = control.parent
        key = "fixed"
        if control is not None:
            panel_label = control.get("panel_label", control.name.removeprefix("ENCODER · "))
            key = preset["keys"].get(panel_label, "fixed")
        if part != control and any(word in part.name.lower() for word in ("gasket", "seal", "washer", "collar")):
            key = "fixed"
        if key != "fixed":
            pivots[key] = control.matrix_world.translation.copy()
            if control.get("component") == "pushbutton":
                # Source keys press along Blender local +Y, which exports as glTF -Z.
                # Scale the stroke to the cap thickness; the static fascia stays in place.
                axis = (control.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
                depth = (max(c[1] for c in control.bound_box) - min(c[1] for c in control.bound_box))
                stroke_cm = min(.12, depth * 100 * .65)
                pushbuttons[key] = ([axis.x, axis.z, -axis.y], stroke_cm)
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
            if key in pushbuttons:
                node["pressAxis"], node["pressDepthCm"] = pushbuttons[key]
    bpy.ops.export_scene.gltf(
        filepath=str(output / (model + ".glb")), export_format="GLB",
        export_extras=True, export_texcoords=False, export_animations=False,
        export_cameras=False, export_lights=False, export_yup=True,
    )


if __name__ == "__main__":
    # An explicit output directory keeps intermediate GLBs out of the runtime
    # assets while optimize_glb.py and bake_panel_textures.py process them.
    if "--" not in sys.argv or len(sys.argv) != sys.argv.index("--") + 2:
        raise SystemExit("Usage: blender -b --python export-instruments.py -- <staging directory>")
    output = Path(sys.argv[-1]).resolve()
    if output == OUTPUT:
        raise SystemExit("Export to a staging directory before optimizing and baking the runtime GLBs.")
    output.mkdir(parents=True, exist_ok=True)
    for name, data in PRESETS.items():
        export(name, data, output)
