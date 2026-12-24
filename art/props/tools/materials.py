"""
Lane 6 shared material normalization (Blender 5.3, headless).

Classifies each material by name keywords and aligns the Principled BSDF
parameters to a consistent physical spec:

  metal   : metallic 0.90, roughness 0.25
  rubber  : metallic 0.00, roughness 0.80
  plastic : metallic 0.00, roughness 0.45
  glass   : metallic 0.00, roughness 0.12, transmission 1.0
  silk    : metallic 0.00, roughness 0.60

Base colors are preserved; only response parameters are tuned.
"""
import bpy

RULES = [
    ("metal",   ["nickel", "brass", "tin", "solder", "gold", "alu", "metal", "contacts", "pin", "post", "bore", "terminal", "jaw", "hinge", "pin "], 0.90, 0.25),
    ("glass",   ["lcd", "glass", "display", "reflective"], 0.00, 0.12),
    ("rubber",  ["rubber", "elastomer", "grip", "pad", "ptfe"], 0.00, 0.80),
    ("silk",    ["print", "ink", "label", "silk", "keycap", "key"], 0.00, 0.60),
    ("plastic", ["abs", "holster", "body", "insulator", "porcelain", "plastic", "flame", "ivory", "base", "pcb", "fr4", "dial", "recess", "charcoal"], 0.00, 0.45),
]


def classify(name):
    n = name.lower()
    for cls, keys, _met, _r in RULES:
        if any(k in n for k in keys):
            return cls
    return "plastic"


def _set(bsdf, key, value):
    socket = bsdf.inputs.get(key)
    if socket is not None:
        socket.default_value = value


def normalize(mat):
    if not mat or not mat.use_nodes:
        return
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        return
    cls = classify(mat.name)
    _met, _r = next((m, r) for c, _k, m, r in RULES if c == cls)
    _set(bsdf, "Metallic", _met)
    _set(bsdf, "Roughness", _r)
    if cls == "glass":
        _set(bsdf, "Transmission Weight", 1.0)
        _set(bsdf, "Alpha", 0.9)
        mat.diffuse_color = (0.8, 0.85, 0.85, 0.9)


def normalize_all():
    for mat in bpy.data.materials:
        normalize(mat)
    return len(bpy.data.materials)
