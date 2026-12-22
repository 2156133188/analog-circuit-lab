# -*- coding: utf-8 -*-
"""
AAA-style Digital Electronics Lab -- Blender 5.3 procedural build script
Run: blender -b -P build_scene.py
Units: meters, Z up. Room interior: x 0..13, y 0..10.4, z 0..3.6
"""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Matrix, Euler
from math import radians, sin, cos, pi

ROOT = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(ROOT, "textures")
random.seed(20261221)

# ------------------------------------------------------------------ reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0

COL = None
PROTO = None

def set_col(name):
    global COL
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        scene.collection.children.link(c)
    COL = c
    return c

def link_col(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

# ------------------------------------------------------------------ materials
def principled(name, color, metallic=0.0, roughness=0.5, coat=0.0, coat_rough=0.05,
               emission=None, strength=0.0, alpha=1.0, transmission=0.0, ior=1.45,
               specular=0.5, sheen=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    b.inputs["IOR"].default_value = ior
    if "Specular IOR Level" in b.inputs: b.inputs["Specular IOR Level"].default_value = specular
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = coat_rough
    if "Transmission Weight" in b.inputs: b.inputs["Transmission Weight"].default_value = transmission
    if "Sheen Weight" in b.inputs: b.inputs["Sheen Weight"].default_value = sheen
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
    if emission is not None:
        b.inputs["Emission Color"].default_value = (*emission, 1.0)
        b.inputs["Emission Strength"].default_value = strength
    m.diffuse_color = (*color, alpha)
    return m

def pbr_noise_mat(name, color, roughness=0.5, metallic=0.0, coat=0.0, noise_scale=8.0,
                  bump_strength=0.08, color_var=0.03, rough_var=0.08, distance=0.02, sheen=0.0):
    """Principled material with subtle procedural noise in colour / roughness / bump."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    out = nt.nodes.get("Material Output"); b = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = noise_scale
    noise.inputs["Detail"].default_value = 4.0; noise.inputs["Roughness"].default_value = 0.55
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    # colour variation via MixRGB
    mix = nt.nodes.new("ShaderNodeMixRGB"); mix.blend_type = 'MIX'
    mix.inputs["Color1"].default_value = (max(0, color[0]-color_var), max(0, color[1]-color_var), max(0, color[2]-color_var), 1)
    mix.inputs["Color2"].default_value = (min(1, color[0]+color_var), min(1, color[1]+color_var), min(1, color[2]+color_var), 1)
    nt.links.new(noise.outputs["Fac"], mix.inputs["Fac"])
    nt.links.new(mix.outputs["Color"], b.inputs["Base Color"])
    # roughness variation
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.3; mr.inputs["From Max"].default_value = 0.7
    mr.inputs["To Min"].default_value = max(0.02, roughness - rough_var)
    mr.inputs["To Max"].default_value = min(1.0, roughness + rough_var)
    nt.links.new(noise.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.06
    if "Sheen Weight" in b.inputs and sheen > 0:
        b.inputs["Sheen Weight"].default_value = sheen
        if "Sheen Roughness" in b.inputs: b.inputs["Sheen Roughness"].default_value = 0.55
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = distance
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (*color, 1)
    m["flat_color"] = list(color); m["flat_rough"] = roughness; m["flat_metal"] = metallic
    return m

def mat_floor():
    m = bpy.data.materials.get("M_floor")
    if m: return m
    m = bpy.data.materials.new("M_floor"); m.use_nodes = True
    nt = m.node_tree; out = nt.nodes.get("Material Output"); b = nt.nodes.get("Principled BSDF")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], comb.inputs["X"]); nt.links.new(sep.outputs["Y"], comb.inputs["Y"])
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.0; brick.squash = 1.0
    brick.inputs["Color1"].default_value = (0.085, 0.092, 0.105, 1)   # 0.8m dark epoxy tiles
    brick.inputs["Color2"].default_value = (0.072, 0.078, 0.090, 1)
    brick.inputs["Mortar"].default_value = (0.025, 0.027, 0.032, 1)
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Brick Width"].default_value = 0.80
    brick.inputs["Row Height"].default_value = 0.80
    brick.inputs["Mortar Size"].default_value = 0.004
    brick.inputs["Mortar Smooth"].default_value = 0.15
    brick.inputs["Bias"].default_value = 0.0
    nt.links.new(comb.outputs["Vector"], brick.inputs["Vector"])
    # subtle mottled dirty variation
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 2.6
    noise.inputs["Detail"].default_value = 6.0; noise.inputs["Roughness"].default_value = 0.6
    nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMixRGB"); mix.blend_type = 'MULTIPLY'; mix.inputs["Fac"].default_value = 0.35
    nt.links.new(brick.outputs["Color"], mix.inputs["Color1"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25; ramp.color_ramp.elements[0].color = (0.45, 0.47, 0.52, 1)
    ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix.inputs["Color2"])
    nt.links.new(mix.outputs["Color"], b.inputs["Base Color"])
    # roughness variation: polished worn floor
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.25; mr.inputs["From Max"].default_value = 0.75
    mr.inputs["To Min"].default_value = 0.18; mr.inputs["To Max"].default_value = 0.42
    nt.links.new(noise.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = 0.0
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = 0.25; b.inputs["Coat Roughness"].default_value = 0.12
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.10
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (0.08, 0.085, 0.1, 1)
    m["flat_color"] = [0.086, 0.092, 0.106]; m["flat_rough"] = 0.30; m["flat_metal"] = 0.0
    return m

def mat_wood(name="M_wood_door", c1=(0.20, 0.055, 0.035), c2=(0.11, 0.027, 0.018), scale=6.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0, 7.0, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 5.0; noise.inputs["Roughness"].default_value = 0.6
    noise.inputs["Distortion"].default_value = 1.2
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.32; ramp.color_ramp.elements[0].color = (*c2, 1)
    ramp.color_ramp.elements[1].position = 0.70; ramp.color_ramp.elements[1].color = (*c1, 1)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.36
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = 0.35; b.inputs["Coat Roughness"].default_value = 0.12
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.12; bump.inputs["Distance"].default_value = 0.01
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (*c1, 1)
    m["flat_color"] = list(c1); m["flat_rough"] = 0.36; m["flat_metal"] = 0.0
    return m

def mat_chalkboard():
    m = bpy.data.materials.get("M_chalkboard")
    if m: return m
    m = bpy.data.materials.new("M_chalkboard"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 6.0, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 4.0
    noise.inputs["Detail"].default_value = 8.0; noise.inputs["Roughness"].default_value = 0.7
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.inputs["Color1"].default_value = (0.025, 0.115, 0.082, 1)
    mix.inputs["Color2"].default_value = (0.045, 0.195, 0.140, 1)
    nt.links.new(noise.outputs["Fac"], mix.inputs["Fac"])
    nt.links.new(mix.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.84
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.08; bump.inputs["Distance"].default_value = 0.004
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (0.03, 0.15, 0.11, 1)
    m["flat_color"] = [0.034, 0.148, 0.106]; m["flat_rough"] = 0.84; m["flat_metal"] = 0.0
    return m

def mat_image(name, path, emission_strength=0.0, roughness=0.5, coat=0.0, metallic=0.0, base_mix=1.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    img = bpy.data.images.load(path, check_existing=True)
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = 'Cubic'; tex.extension = 'EXTEND'
    if base_mix > 0:
        nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = (0.01, 0.01, 0.015, 1)
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Metallic"].default_value = metallic
    if coat > 0 and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.05
    if emission_strength > 0:
        nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emission_strength
    return m

# ---- material palette
M_FLOOR = mat_floor()
M_WALL = pbr_noise_mat("M_wall_plaster", (0.83, 0.845, 0.84), roughness=0.78, noise_scale=6.0, bump_strength=0.04, color_var=0.015, rough_var=0.05)
M_WALL_LOW = pbr_noise_mat("M_wall_lower", (0.74, 0.77, 0.76), roughness=0.62, noise_scale=5.0, bump_strength=0.03, color_var=0.012)
M_CEILING = pbr_noise_mat("M_ceiling", (0.86, 0.86, 0.84), roughness=0.86, noise_scale=4.0, bump_strength=0.03, color_var=0.01)
M_BEAM = principled("M_beam", (0.86, 0.865, 0.85), roughness=0.8)
M_SKIRT = principled("M_skirting", (0.52, 0.54, 0.55), roughness=0.38, coat=0.2)
M_TEAL = pbr_noise_mat("M_teal_laminate", (0.018, 0.33, 0.285), roughness=0.34, coat=0.20, noise_scale=3.0, bump_strength=0.015, color_var=0.022, rough_var=0.05, distance=0.002)
M_BENCH_WHITE = pbr_noise_mat("M_bench_white", (0.72, 0.74, 0.735), roughness=0.42, coat=0.15, noise_scale=12.0, bump_strength=0.015, color_var=0.015, rough_var=0.06, distance=0.002)
M_BENCH_DOOR = principled("M_bench_door", (0.755, 0.775, 0.77), roughness=0.38, coat=0.25, coat_rough=0.12)
M_BENCH_SEAM = principled("M_bench_seam", (0.20, 0.215, 0.22), roughness=0.55)
M_SHELF = pbr_noise_mat("M_shelf_white", (0.78, 0.795, 0.785), roughness=0.38, coat=0.25, noise_scale=10.0, bump_strength=0.012, color_var=0.012)
M_COLUMN = principled("M_column_white", (0.80, 0.815, 0.80), roughness=0.34, coat=0.3, coat_rough=0.10)
M_ALU = principled("M_alu", (0.72, 0.74, 0.77), metallic=0.92, roughness=0.26)
M_ALU_BRUSH = pbr_noise_mat("M_alu_brushed", (0.68, 0.70, 0.73), metallic=0.9, roughness=0.30, noise_scale=45.0, bump_strength=0.05, color_var=0.025, rough_var=0.05, distance=0.001)
M_CHROME = principled("M_chrome", (0.82, 0.84, 0.86), metallic=1.0, roughness=0.10)
M_BRASS = principled("M_brass", (0.72, 0.57, 0.26), metallic=0.9, roughness=0.25)
M_RUBBER = pbr_noise_mat("M_rubber_black", (0.018, 0.018, 0.020), roughness=0.62, noise_scale=30.0, bump_strength=0.08, color_var=0.008, rough_var=0.05, distance=0.002)
M_BLACK = principled("M_black_plastic", (0.026, 0.027, 0.030), roughness=0.34, coat=0.2)
M_CHARCOAL = principled("M_charcoal", (0.055, 0.060, 0.068), roughness=0.42)
M_DARKGREY = principled("M_dark_grey", (0.13, 0.14, 0.155), roughness=0.40)
M_SCREENBLACK = principled("M_screen_bezel", (0.018, 0.018, 0.022), roughness=0.22, coat=0.3)
M_GREY_OSC = pbr_noise_mat("M_osc_grey", (0.60, 0.62, 0.64), roughness=0.36, coat=0.25, noise_scale=20.0, bump_strength=0.02, color_var=0.02, rough_var=0.05, distance=0.002)
M_ORANGE = pbr_noise_mat("M_dmm_orange", (0.93, 0.33, 0.035), roughness=0.36, coat=0.35, noise_scale=18.0, bump_strength=0.03, color_var=0.03, rough_var=0.04, distance=0.002)
M_ORANGE_DARK = principled("M_dmm_orange_dark", (0.62, 0.18, 0.015), roughness=0.45)
M_BLUE_CASE = pbr_noise_mat("M_case_blue", (0.018, 0.095, 0.42), roughness=0.30, coat=0.45, noise_scale=10.0, bump_strength=0.025, color_var=0.015, rough_var=0.04, distance=0.002)
M_BLUE_DARK = principled("M_case_blue_dark", (0.010, 0.045, 0.20), roughness=0.42)
M_BLUE_PANEL = principled("M_bb_panel", (0.78, 0.80, 0.77), roughness=0.46)
M_BLUE_POT = principled("M_trim_pot_blue", (0.03, 0.16, 0.62), roughness=0.35, coat=0.2)
M_GREEN_BOARD = principled("M_pcb_green", (0.015, 0.17, 0.075), roughness=0.34, coat=0.3)
M_WIRE_YELLOW = principled("M_wire_yellow", (0.87, 0.60, 0.035), roughness=0.36, coat=0.18)
M_WIRE_GREEN = principled("M_wire_green", (0.035, 0.50, 0.13), roughness=0.38, coat=0.15)
M_WIRE_RED = principled("M_wire_red", (0.72, 0.045, 0.030), roughness=0.36, coat=0.18)
M_WIRE_BLUE = principled("M_wire_blue", (0.035, 0.19, 0.68), roughness=0.36, coat=0.18)
M_WIRE_WHITE = principled("M_wire_white", (0.84, 0.85, 0.84), roughness=0.38, coat=0.12)
M_CHIP = principled("M_chip_black", (0.022, 0.022, 0.026), roughness=0.32)
M_CERAMIC = principled("M_ceramic", (0.82, 0.83, 0.80), roughness=0.38)
M_LED_RED = principled("M_led_red", (0.9, 0.04, 0.02), roughness=0.25, emission=(1.0, 0.05, 0.02), strength=5.0)
M_LED_GREEN = principled("M_led_green", (0.04, 0.9, 0.12), roughness=0.25, emission=(0.08, 1.0, 0.18), strength=5.0)
M_LED_YELLOW = principled("M_led_yellow", (0.95, 0.7, 0.03), roughness=0.25, emission=(1.0, 0.68, 0.05), strength=4.0)
M_SEG_RED = principled("M_seg_red", (0.8, 0.03, 0.01), roughness=0.3, emission=(1.0, 0.10, 0.03), strength=7.0)
M_7SEG_OFF = principled("M_seg_off", (0.09, 0.02, 0.015), roughness=0.35)
M_SCREEN_GLASS = principled("M_osc_screen", (0.008, 0.045, 0.035), roughness=0.12, coat=0.6, emission=(0.015, 0.11, 0.075), strength=0.8)
M_TRACE = principled("M_osc_trace", (0.15, 0.9, 0.35), roughness=0.25, emission=(0.20, 1.0, 0.42), strength=8.0)
M_GRID = principled("M_osc_grid", (0.06, 0.26, 0.17), roughness=0.3, emission=(0.05, 0.35, 0.20), strength=1.0)
M_LCD = principled("M_lcd", (0.47, 0.56, 0.46), roughness=0.16, coat=0.5, emission=(0.20, 0.27, 0.20), strength=0.25)
M_LCD_INK = principled("M_lcd_ink", (0.015, 0.03, 0.02), roughness=0.4)
M_BLACKBOARD = mat_chalkboard()
M_WOOD_DOOR = mat_wood()
M_WOOD_FRAME = mat_wood("M_wood_frame", c1=(0.16, 0.042, 0.028), c2=(0.075, 0.018, 0.012), scale=7.0)
M_ERASER_WOOD = principled("M_eraser_wood", (0.45, 0.28, 0.13), roughness=0.55)
M_FELT = principled("M_felt", (0.045, 0.045, 0.05), roughness=0.95, sheen=0.5)
M_CHALK = pbr_noise_mat("M_chalk_white", (0.91, 0.92, 0.89), roughness=0.92, noise_scale=80.0, bump_strength=0.12, color_var=0.02, rough_var=0.03, distance=0.001)
M_CHALK_Y = principled("M_chalk_yellow", (0.88, 0.78, 0.36), roughness=0.92)
M_EMIT_COOL = principled("M_led_tube_cool", (0.78, 0.94, 1.0), roughness=0.3, emission=(0.60, 0.89, 1.0), strength=5.5)
M_EMIT_WARM = principled("M_led_tube_warm", (1.0, 0.96, 0.86), roughness=0.3, emission=(1.0, 0.95, 0.84), strength=8.0)
M_LAMP_HOUSING = principled("M_lamp_housing", (0.80, 0.81, 0.82), metallic=0.45, roughness=0.34)
M_WINDOW_FRAME = principled("M_window_frame", (0.10, 0.105, 0.115), metallic=0.55, roughness=0.34)
M_WINDOW_SILL = principled("M_window_sill", (0.72, 0.73, 0.72), roughness=0.32, coat=0.2)
M_NIGHT = mat_image("M_window_night", os.path.join(TEX, "tex_night.png"), emission_strength=1.45, roughness=0.06, coat=0.8, base_mix=0.0)
M_SLIDE = mat_image("M_slide_ppt", os.path.join(TEX, "tex_slide.png"), emission_strength=1.9, roughness=0.35, coat=0.2, base_mix=1.0)
M_CASE_LABEL = mat_image("M_case_label", os.path.join(TEX, "tex_case_label.png"), emission_strength=0.0, roughness=0.30, coat=0.45, base_mix=1.0)
M_POSTER1 = mat_image("M_poster1", os.path.join(TEX, "tex_poster1.png"), emission_strength=0.0, roughness=0.42, coat=0.25, base_mix=1.0)
M_POSTER2 = mat_image("M_poster2", os.path.join(TEX, "tex_poster2.png"), emission_strength=0.0, roughness=0.42, coat=0.25, base_mix=1.0)
M_WARNING = mat_image("M_warning_sign", os.path.join(TEX, "tex_warning.png"), emission_strength=0.0, roughness=0.35, coat=0.35, base_mix=1.0)
M_EXIT = mat_image("M_exit_sign", os.path.join(TEX, "tex_exit.png"), emission_strength=2.3, roughness=0.35, coat=0.3, base_mix=0.3)
M_SCREEN = principled("M_screen_white", (0.88, 0.90, 0.92), roughness=0.42, coat=0.18)
M_WHITE_PLASTIC = principled("M_white_plastic", (0.88, 0.89, 0.87), roughness=0.32, coat=0.25)
M_SOCKET = principled("M_socket_white", (0.90, 0.90, 0.88), roughness=0.28, coat=0.3)
M_SOCKET_HOLE = principled("M_socket_hole", (0.045, 0.048, 0.052), roughness=0.5)
M_PAPER = pbr_noise_mat("M_paper", (0.86, 0.86, 0.83), roughness=0.62, noise_scale=60.0, bump_strength=0.04, color_var=0.015, rough_var=0.05, distance=0.001)
M_PAPER_INK = principled("M_paper_ink", (0.08, 0.12, 0.20), roughness=0.55)
M_PAPER_RED = principled("M_paper_red", (0.42, 0.08, 0.07), roughness=0.55)
M_HANDOUT = mat_image("M_handout", os.path.join(TEX, "tex_handout.png"), emission_strength=0.0, roughness=0.58, coat=0.05, base_mix=1.0)
M_COAT = pbr_noise_mat("M_coat_brown", (0.082, 0.042, 0.021), roughness=0.88, sheen=0.15, noise_scale=45.0, bump_strength=0.26, color_var=0.018, rough_var=0.05, distance=0.004)
M_COAT_DARK = principled("M_coat_strap", (0.030, 0.017, 0.010), roughness=0.78, sheen=0.12)
M_PACK_NAVY = pbr_noise_mat("M_pack_navy", (0.032, 0.050, 0.115), roughness=0.78, sheen=0.55, noise_scale=38.0, bump_strength=0.20, color_var=0.012, rough_var=0.05, distance=0.003)
M_PACK_DARK = principled("M_pack_trim", (0.02, 0.024, 0.036), roughness=0.62)
M_TOOLBOX_YELLOW = principled("M_toolbox_yellow", (0.90, 0.60, 0.035), roughness=0.32, coat=0.35)
M_TOOLBOX_SEAM = principled("M_toolbox_seam", (0.55, 0.33, 0.015), roughness=0.42)
M_LAPTOP_ALU = pbr_noise_mat("M_laptop_alu", (0.62, 0.65, 0.69), metallic=0.88, roughness=0.28, noise_scale=50.0, bump_strength=0.03, color_var=0.02, rough_var=0.04, distance=0.001)
M_BOTTLE = principled("M_bottle_green", (0.12, 0.62, 0.30), roughness=0.10, coat=0.6, transmission=0.45, ior=1.42, alpha=0.72)
M_BOTTLE_CAP = principled("M_bottle_cap", (0.78, 0.82, 0.80), roughness=0.35)
M_BOTTLE_LABEL = principled("M_bottle_label", (0.82, 0.86, 0.78), roughness=0.45)
M_RED_EXT = pbr_noise_mat("M_extinguisher_red", (0.60, 0.035, 0.025), roughness=0.32, coat=0.45, noise_scale=20.0, bump_strength=0.03, color_var=0.015, rough_var=0.04, distance=0.002)
M_YELLOW_SAFETY = principled("M_safety_yellow", (0.92, 0.66, 0.04), roughness=0.38, coat=0.2)
M_FABRIC_STOOL = pbr_noise_mat("M_stool_vinyl", (0.022, 0.022, 0.025), roughness=0.46, coat=0.18, noise_scale=70.0, bump_strength=0.12, color_var=0.006, rough_var=0.05, distance=0.002)
M_FAN_DARK = principled("M_fan_dark", (0.015, 0.018, 0.02), roughness=0.6)
M_CONDUIT = principled("M_conduit_grey", (0.56, 0.58, 0.59), metallic=0.35, roughness=0.36)
M_SKI_BASE = principled("M_bench_kick", (0.095, 0.10, 0.105), roughness=0.5)
M_SILVER_CASE = principled("M_sliver_alu", (0.70, 0.72, 0.74), metallic=0.85, roughness=0.28)
M_CREAM = pbr_noise_mat("M_mv_cream", (0.82, 0.80, 0.72), roughness=0.40, coat=0.18, noise_scale=14.0, bump_strength=0.015, color_var=0.015, rough_var=0.05, distance=0.002)
M_MAT = pbr_noise_mat("M_antistatic_mat", (0.105, 0.145, 0.135), roughness=0.55, coat=0.0, noise_scale=22.0, bump_strength=0.03, color_var=0.012, rough_var=0.06, distance=0.002)
M_PSU_PANEL = principled("M_psu_panel", (0.16, 0.17, 0.185), roughness=0.38, coat=0.15)
M_POST_RED = principled("M_post_red", (0.62, 0.05, 0.04), roughness=0.30, coat=0.25)
M_POST_BLACK = principled("M_post_black", (0.05, 0.05, 0.055), roughness=0.32, coat=0.2)

# ------------------------------------------------------------------ geometry helpers
def _finish(obj, mat, col=None, smooth=False):
    (col or COL).objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    if smooth:
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
        obj.data.update()
    return obj

def _add_bevel(obj, width, segments=2):
    md = obj.modifiers.new("Bevel", "BEVEL")
    md.width = width; md.segments = segments; md.limit_method = 'ANGLE'; md.angle_limit = radians(38)
    md.miter_outer = 'MITER_ARC'
    try: md.harden_normals = True
    except Exception: pass
    wn = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    wn.keep_sharp = True; wn.weight = 50
    # bevel requires smooth polygons for nice rounded highlights
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()
    return obj

def make_box(name, sx, sy, sz, loc=(0, 0, 0), mat=None, rot=(0, 0, 0), bevel=0.0, segs=2, col=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc; obj.rotation_euler = rot
    _finish(obj, mat, col, smooth=False)
    if bevel > 0:
        _add_bevel(obj, bevel, segs)
    return obj

def make_boxes(name, boxes, mat=None, col=None, bevel=0.0, segs=2, smooth=False):
    """boxes: list of (sx,sy,sz,x,y,z) or (sx,sy,sz,x,y,z,rz_deg)"""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for item in boxes:
        sx, sy, sz, x, y, z = item[:6]
        rz = item[6] if len(item) > 6 else 0.0
        res = bmesh.ops.create_cube(bm, size=1.0)
        R = Matrix.Rotation(radians(rz), 4, 'Z') if abs(rz) > 1e-9 else None
        for v in res['verts']:
            v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
            if R is not None:
                v.co = R @ v.co
            v.co.x += x; v.co.y += y; v.co.z += z
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    _finish(obj, mat, col, smooth=smooth)
    if bevel > 0:
        _add_bevel(obj, bevel, segs)
    return obj

def make_cyl(name, r, h, loc=(0, 0, 0), mat=None, rot=(0, 0, 0), segs=32, axis='Z', bevel=0.0, bsegs=1, col=None, r2=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs,
                          radius1=r, radius2=(r if r2 is None else r2), depth=h)
    if axis == 'X':
        Rm = Matrix.Rotation(radians(90), 4, 'Y')
    elif axis == 'Y':
        Rm = Matrix.Rotation(radians(-90), 4, 'X')
    else:
        Rm = None
    for v in bm.verts:
        if Rm is not None: v.co = Rm @ v.co
    for f in bm.faces:
        f.smooth = (len(f.verts) == 4)
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc; obj.rotation_euler = rot
    _finish(obj, mat, col, smooth=False)
    if bevel > 0:
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
        _add_bevel(obj, bevel, bsegs)
    return obj

def make_cyl_between(name, p1, p2, r, mat, segs=16, col=None, bevel=0.0):
    p1 = Vector(p1); p2 = Vector(p2); d = p2 - p1; L = d.length
    mid = (p1 + p2) / 2
    obj = make_cyl(name, r, L, loc=mid, mat=mat, segs=segs, col=col, bevel=bevel)
    # align local Z to direction
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return obj

def make_sphere(name, r, loc=(0, 0, 0), mat=None, segs=24, rings=14, scale=(1, 1, 1), col=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r)
    for v in bm.verts:
        v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z *= scale[2]
    for f in bm.faces: f.smooth = True
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh); obj.location = loc
    return _finish(obj, mat, col, smooth=False)

def make_torus(name, R, r, loc=(0, 0, 0), mat=None, rot=(0, 0, 0), segs=36, rings=12, col=None):
    verts = []; faces = []
    for i in range(segs):
        a = 2 * pi * i / segs
        for j in range(rings):
            b = 2 * pi * j / rings
            x = (R + r * cos(b)) * cos(a); y = (R + r * cos(b)) * sin(a); z = r * sin(b)
            verts.append((x, y, z))
    for i in range(segs):
        for j in range(rings):
            a = i * rings + j; b = ((i + 1) % segs) * rings + j
            c = ((i + 1) % segs) * rings + (j + 1) % rings; d = i * rings + (j + 1) % rings
            faces.append((a, b, c, d))
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh); obj.location = loc; obj.rotation_euler = rot
    return _finish(obj, mat, col)

def make_curve(name, pts, radius, mat, col=None, cyclic=False, kind='BEZIER', res=3, res_u=10):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = res; cu.resolution_u = res_u
    if kind == 'POLY':
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): sp.points[i].co = (p[0], p[1], p[2], 1.0)
    else:
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            bp = sp.bezier_points[i]; bp.co = p
            bp.handle_left_type = 'AUTO'; bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = cyclic
    cu.materials.append(mat)
    obj = bpy.data.objects.new(name, cu)
    (col or COL).objects.link(obj)
    return obj

def make_text(name, body, size, loc, mat, rot=(radians(90), 0, 0), extrude=0.003, align_x='CENTER', align_y='CENTER', col=None, font=None, shear=0.0):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body; cu.size = size; cu.extrude = extrude
    cu.align_x = align_x; cu.align_y = align_y; cu.shear = shear
    if font is not None: cu.font = font
    cu.materials.append(mat)
    obj = bpy.data.objects.new(name, cu); obj.location = loc; obj.rotation_euler = rot
    (col or COL).objects.link(obj)
    return obj

def make_decal(name, center, right, up, width, height, mat, col=None):
    c = Vector(center); r = Vector(right).normalized(); u = Vector(up).normalized()
    hw, hh = width / 2, height / 2
    p = [c - r * hw - u * hh, c + r * hw - u * hh, c + r * hw + u * hh, c - r * hw + u * hh]
    mesh = bpy.data.meshes.new(name); mesh.from_pydata([tuple(v) for v in p], [], [(0, 1, 2, 3)])
    uv = mesh.uv_layers.new(name="UVMap")
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    mesh.update()
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    (col or COL).objects.link(obj)
    return obj

def add_area_light(name, loc, rot, size, power, color=(1, 1, 1), size_y=None, spread=None, col=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = power; ld.color = color
    if size_y is None:
        ld.shape = 'DISK'; ld.size = size
    else:
        ld.shape = 'RECTANGLE'; ld.size = size; ld.size_y = size_y
    if spread is not None:
        try: ld.spread = radians(spread)
        except Exception: pass
    ob = bpy.data.objects.new(name, ld); ob.location = loc; ob.rotation_euler = rot
    (col or COL).objects.link(ob)
    return ob

def add_point_light(name, loc, power, color=(1, 1, 1), radius=0.05, col=None):
    ld = bpy.data.lights.new(name, 'POINT'); ld.energy = power; ld.color = color; ld.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, ld); ob.location = loc
    (col or COL).objects.link(ob)
    return ob

def _catmull(pts, samples):
    P = [Vector(p) for p in pts]; n = len(P); out = []
    for i in range(n - 1):
        p0 = P[max(i - 1, 0)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(i + 2, n - 1)]
        for k in range(samples):
            t = k / samples
            pt = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)
            out.append(pt)
    out.append(P[-1])
    return out

def make_tube(name, pts, radius, mat, col=None, sides=8, samples=7, kind='smooth'):
    """Export-friendly swept tube mesh (Catmull-Rom centreline by default)."""
    C = _catmull(pts, samples) if kind == 'smooth' else [Vector(p) for p in pts]
    n = len(C)
    # tangents
    T = []
    for i in range(n):
        if i == 0: t = C[1] - C[0]
        elif i == n - 1: t = C[-1] - C[-2]
        else: t = C[i + 1] - C[i - 1]
        if t.length < 1e-9: t = Vector((1, 0, 0))
        T.append(t.normalized())
    ref = Vector((0, 0, 1)) if abs(T[0].z) < 0.9 else Vector((1, 0, 0))
    N = (ref - T[0] * ref.dot(T[0])).normalized()
    verts = []; faces = []
    for i in range(n):
        if i > 0:
            N = (N - T[i] * N.dot(T[i]))
            if N.length < 1e-6:
                ref = Vector((0, 0, 1)) if abs(T[i].z) < 0.9 else Vector((1, 0, 0))
                N = ref - T[i] * ref.dot(T[i])
            N.normalize()
        B = T[i].cross(N).normalized()
        for k in range(sides):
            a = 2 * pi * k / sides
            verts.append(tuple(C[i] + radius * (cos(a) * N + sin(a) * B)))
    for i in range(n - 1):
        for k in range(sides):
            a = i * sides + k; b = i * sides + (k + 1) % sides
            c = (i + 1) * sides + (k + 1) % sides; d = (i + 1) * sides + k
            faces.append((a, b, c, d))
    faces.append(tuple(reversed(range(0, sides))))
    faces.append(tuple(range((n - 1) * sides, n * sides)))
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    bm = bmesh.new(); bm.from_mesh(mesh); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(mesh); bm.free()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    (col or COL).objects.link(obj)
    if mat is not None: mesh.materials.append(mat)
    return obj

# seven segment patterns (a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle)
SEG_MAP = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd',
    '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd', '-': 'g', ' ': ''
}
def seven_seg_boxes(text, cx, cy, z, digit_w=0.010, digit_h=0.020, thick=0.0022, gap=0.004, plane='XY'):
    """returns boxes list for digits laid along +X centred at (cx,cy), each tuple (sx,sy,sz,x,y,z).
    plane='XY': lying flat (top view); plane='XZ': standing facing -Y (lcd on appliances)."""
    boxes = []
    n = len(text); total_w = n * digit_w + (n - 1) * gap
    x0 = cx - total_w / 2
    for idx, ch in enumerate(text):
        dx0 = x0 + idx * (digit_w + gap)
        segs = SEG_MAP.get(ch, '')
        xl = dx0; xr = dx0 + digit_w; xm = dx0 + digit_w / 2
        yb = cy - digit_h / 2; ym = cy; yt = cy + digit_h / 2
        def add_h(xa, xb, yy):
            if plane == 'XY': boxes.append((xb - xa, thick, thick, (xa + xb) / 2, yy, z))
            else: boxes.append((xb - xa, thick, thick, (xa + xb) / 2, z, yy))
        def add_v(xx, ya, yb_):
            if plane == 'XY': boxes.append((thick, yb_ - ya, thick, xx, (ya + yb_) / 2, z))
            else: boxes.append((thick, thick, yb_ - ya, xx, z, (ya + yb_) / 2))
        m = 0.0012
        if 'a' in segs: add_h(xl + m, xr - m, yt)
        if 'd' in segs: add_h(xl + m, xr - m, yb)
        if 'g' in segs: add_h(xl + m, xr - m, ym)
        if 'f' in segs: add_v(xl, ym + m, yt - m)
        if 'b' in segs: add_v(xr, ym + m, yt - m)
        if 'e' in segs: add_v(xl, yb + m, ym - m)
        if 'c' in segs: add_v(xr, yb + m, ym - m)
    return boxes

print("helpers + materials ready")

# ================================================================== 1. ARCHITECTURE
set_col("01_Architecture")
LX, LY, H = 13.0, 10.4, 3.6

make_box("Floor", LX + 0.4, LY + 0.4, 0.12, loc=(LX / 2, LY / 2, -0.06), mat=M_FLOOR)
make_box("Wall_Teach", LX + 0.4, 0.16, H, loc=(LX / 2, LY + 0.08, H / 2), mat=M_WALL)
make_box("Wall_Near", LX + 0.4, 0.16, H, loc=(LX / 2, -0.08, H / 2), mat=M_WALL)
make_box("Wall_Left", 0.16, LY, H, loc=(-0.08, LY / 2, H / 2), mat=M_WALL)
make_box("Ceiling", LX + 0.4, LY + 0.4, 0.12, loc=(LX / 2, LY / 2, H + 0.06), mat=M_CEILING)

# Right wall (x=13) built from segments so windows and side door are real openings
def rw_seg(name, y0, y1, z0, z1):
    make_box(name, 0.16, y1 - y0, z1 - z0, loc=(13.0 + 0.08, (y0 + y1) / 2, (z0 + z1) / 2), mat=M_WALL)

for i, (y0, y1) in enumerate([(0.0, 0.50), (1.70, 2.10), (3.52, 3.74), (5.16, 5.38),
                               (6.80, 7.02), (8.44, 8.66), (10.08, 10.40)]):
    rw_seg(f"Wall_Right_Pier_{i}", y0, y1, 0.0, H)
rw_seg("Wall_Right_DoorHeader", 0.50, 1.70, 2.19, H)
for i, (y0, y1) in enumerate([(2.10, 3.52), (3.74, 5.16), (5.38, 6.80), (7.02, 8.44), (8.66, 10.08)]):
    rw_seg(f"Wall_Right_Spandrel_{i}", y0, y1, 0.0, 0.98)
    rw_seg(f"Wall_Right_Header_{i}", y0, y1, 3.02, H)

# window reveals / interior wall thickness returns (white painted)
for i, wy in enumerate([2.81, 4.45, 6.09, 7.73, 9.37]):
    for side in (-1, 1):
        make_box(f"Window_Reveal_V_{i}_{side}", 0.16, 0.025, 2.06, loc=(13.06, wy + side * 0.715, 2.0), mat=M_WALL)
    make_box(f"Window_Reveal_T_{i}", 0.16, 1.45, 0.025, loc=(13.06, wy, 3.02), mat=M_WALL)
    make_box(f"Window_Reveal_B_{i}", 0.16, 1.45, 0.025, loc=(13.06, wy, 0.985), mat=M_WALL)

# Ceiling beams (beveled, coffered ceiling)
set_col("01_Architecture")
for i, by in enumerate([1.40, 3.90, 6.40, 8.90]):
    make_box(f"Ceiling_Beam_Long_{i}", LX, 0.30, 0.34, loc=(LX / 2, by, 3.43), mat=M_BEAM, bevel=0.028, segs=3)
for i, bx in enumerate([3.30, 6.70, 10.10]):
    make_box(f"Ceiling_Beam_Cross_{i}", 0.26, LY, 0.26, loc=(bx, LY / 2, 3.47), mat=M_BEAM, bevel=0.022, segs=2)

# Skirting boards with door gaps
sk = []
sk.append((LX, 0.028, 0.105, LX / 2, 0.014, 0.0525))               # near wall
sk.append((0.43, 0.028, 0.105, 0.215, LY - 0.014, 0.0525))        # teach wall left of door
sk.append((LX - 1.47, 0.028, 0.105, 1.47 + (LX - 1.47) / 2, LY - 0.014, 0.0525))
sk.append((0.028, LY, 0.105, 0.014, LY / 2, 0.0525))              # left wall
sk.append((0.028, 0.50, 0.105, LX - 0.014, 0.25, 0.0525))         # right wall before door
sk.append((0.028, LY - 1.70, 0.105, LX - 0.014, 1.70 + (LY - 1.70) / 2, 0.0525))
make_boxes("Skirting", sk, M_SKIRT, bevel=0.006, segs=2)

# Left wall bulletin boards / posters
make_decal("Poster_Safety", (0.0168, 7.15, 1.78), (0, 1, 0), (0, 0, 1), 1.02, 1.38, M_POSTER1)
make_decal("Poster_Timetable", (0.0168, 8.55, 1.86), (0, 1, 0), (0, 0, 1), 0.92, 0.644, M_POSTER2)
# thin aluminium poster frames
for py, pz, ph in [(7.15, 1.78, 1.40), (8.55, 1.86, 0.664)]:
    make_box(f"Poster_Back_{py}", 0.014, 1.07, ph, loc=(0.009, py, pz), mat=M_ALU_BRUSH, bevel=0.004, segs=1)

# Near wall notice board (visible if camera turns around)
make_box("NearWall_Board_Frame", 2.26, 0.02, 1.21, loc=(10.4, 0.02, 1.9), mat=M_ALU_BRUSH, bevel=0.008, segs=2)
make_box("NearWall_Board_Blue", 2.20, 0.025, 1.15, loc=(10.4, 0.036, 1.9), mat=principled("M_board_blue", (0.055, 0.16, 0.36), roughness=0.45), bevel=0.012, segs=2)
make_boxes("NearWall_Board_Lines", [(1.85 - 0.26 * i, 0.004, 0.014, 10.4, 0.052, 2.32 - 0.15 * i) for i in range(7)], M_PAPER, col=COL)

print("architecture shell ready")

# ================================================================== 2. DOORS & WINDOWS
set_col("03_Doors_Windows")

# ---- 2.1 5 night windows on right wall
for i, wy in enumerate([2.81, 4.45, 6.09, 7.73, 9.37]):
    # night-city glass panel (facing -X into the room)
    make_decal(f"Window_NightGlass_{i}", (13.052, wy, 2.0), (0, -1, 0), (0, 0, 1), 1.44, 2.06, M_NIGHT)
    # dark aluminium frame: outer members + transom + centre mullion
    fr = []
    fr.append((0.085, 0.060, 2.08, 12.995, wy - 0.710, 2.00))
    fr.append((0.085, 0.060, 2.08, 12.995, wy + 0.710, 2.00))
    fr.append((0.085, 1.480, 0.060, 12.995, wy, 0.985))
    fr.append((0.085, 1.480, 0.060, 12.995, wy, 3.030))
    fr.append((0.075, 1.420, 0.045, 12.998, wy, 2.530))
    fr.append((0.075, 0.045, 2.060, 12.998, wy, 2.00))
    make_boxes(f"Window_Frame_{i}", fr, M_WINDOW_FRAME, bevel=0.010, segs=2)
    # inner beveled sash profiles
    sash = []
    for s in (-1, 1):
        sash.append((0.035, 0.030, 0.90, 12.965, wy + s * 0.360, 1.455))
        sash.append((0.035, 0.030, 0.44, 12.965, wy + s * 0.360, 2.785))
    make_boxes(f"Window_Sash_{i}", sash, M_WINDOW_FRAME, bevel=0.008, segs=2)
    # stone sill with rounded edge
    make_box(f"Window_Sill_{i}", 0.20, 1.62, 0.042, loc=(12.925, wy, 0.955), mat=M_WINDOW_SILL, bevel=0.014, segs=3)
    # roller blind housing, end caps and pull cord
    make_box(f"Blind_Housing_{i}", 0.115, 1.56, 0.105, loc=(12.938, wy, 3.095), mat=principled("M_blind_housing", (0.78, 0.79, 0.77), roughness=0.44, coat=0.1), bevel=0.020, segs=3)
    make_boxes(f"Blind_EndCaps_{i}", [(0.122, 0.035, 0.115, 12.935, wy - 0.785, 3.095), (0.122, 0.035, 0.115, 12.935, wy + 0.785, 3.095)], M_GREY_OSC, bevel=0.010, segs=2)
    make_cyl(f"Blind_Cord_{i}", 0.0038, 0.98, loc=(12.878, wy + 0.56, 2.57), mat=M_WHITE_PLASTIC, segs=10)
    make_cyl(f"Blind_CordPull_{i}", 0.013, 0.052, loc=(12.878, wy + 0.56, 2.05), mat=M_WHITE_PLASTIC, segs=14, bevel=0.004)
    # window handle on centre mullion
    make_box(f"Window_Handle_{i}", 0.045, 0.028, 0.090, loc=(12.925, wy + 0.06, 1.72), mat=M_ALU_BRUSH, bevel=0.010, segs=2)
    make_cyl(f"Window_HandleNeck_{i}", 0.010, 0.055, loc=(12.888, wy + 0.06, 1.74), mat=M_ALU_BRUSH, segs=16, axis='X', bevel=0.004)
    make_box(f"Window_HandleLever_{i}", 0.018, 0.030, 0.105, loc=(12.872, wy + 0.06, 1.685), mat=M_ALU_BRUSH, bevel=0.007, segs=2)

# ---- 2.2 Side door on right wall (x=13, y .50..1.70)
set_col("03_Doors_Windows")
make_boxes("DoorSide_Frame", [
    (0.085, 0.065, 2.26, 12.955, 0.515, 1.13), (0.085, 0.065, 2.26, 12.955, 1.685, 1.13),
    (0.085, 1.235, 0.065, 12.955, 1.10, 2.212)], M_WOOD_FRAME, bevel=0.012, segs=2)
make_box("DoorSide_Leaf", 0.065, 1.045, 2.135, loc=(12.955, 1.10, 1.092), mat=M_WOOD_DOOR, bevel=0.016, segs=3)
for nm, zc, hh in [("U", 1.56, 0.86), ("L", 0.58, 0.64)]:
    make_box(f"DoorSide_Panel_{nm}", 0.020, 0.74, hh, loc=(12.914, 1.10, zc), mat=principled("M_wood_panel", (0.235, 0.065, 0.042), roughness=0.33, coat=0.45, coat_rough=0.10), bevel=0.022, segs=4)
make_box("DoorSide_Kick", 0.012, 0.96, 0.21, loc=(12.917, 1.10, 0.125), mat=M_BRASS, bevel=0.005, segs=2)
# handle assembly (axis x)
make_cyl("DoorSide_Rose", 0.034, 0.020, loc=(12.904, 1.48, 1.03), mat=M_CHROME, segs=32, axis='X', bevel=0.007, bsegs=3)
make_cyl("DoorSide_Neck", 0.015, 0.060, loc=(12.872, 1.48, 1.03), mat=M_CHROME, segs=24, axis='X', bevel=0.005)
make_box("DoorSide_Lever", 0.022, 0.145, 0.028, loc=(12.842, 1.417, 1.032), mat=M_CHROME, bevel=0.011, segs=4)
make_cyl("DoorSide_Lock", 0.017, 0.018, loc=(12.904, 1.48, 0.905), mat=M_BRASS, segs=24, axis='X', bevel=0.004)
make_boxes("DoorSide_Hinges", [(0.030, 0.028, 0.115, 12.902, 0.585, z) for z in (0.34, 1.09, 1.84)], M_BRASS, bevel=0.006, segs=2)

# Exit sign + wall switch on right wall
make_box("ExitSign_Housing", 0.036, 0.475, 0.185, loc=(12.945, 1.10, 2.46), mat=M_DARKGREY, bevel=0.012, segs=2)
make_decal("ExitSign_Face", (12.926, 1.10, 2.46), (0, -1, 0), (0, 0, 1), 0.44, 0.1584, M_EXIT)
make_box("SwitchSide_Plate", 0.022, 0.10, 0.10, loc=(12.99, 1.82, 1.32), mat=M_WHITE_PLASTIC, bevel=0.008, segs=2)
make_box("SwitchSide_Rocker", 0.012, 0.062, 0.062, loc=(12.972, 1.82, 1.32), mat=M_SOCKET, bevel=0.004, segs=2)
make_boxes("SwitchSide_Screws", [(0.005, 0.008, 0.008, 12.978, 1.82, 1.356), (0.005, 0.008, 0.008, 12.978, 1.82, 1.284)], M_DARKGREY)

# ---- 2.3 Front door on teaching wall (x 0.43..1.47, y=10.4)
set_col("03_Doors_Windows")
make_boxes("DoorFront_Frame", [
    (0.068, 0.085, 2.26, 0.40, 10.365, 1.13), (0.068, 0.085, 2.26, 1.50, 10.365, 1.13),
    (1.17, 0.085, 0.068, 0.95, 10.365, 2.214)], M_WOOD_FRAME, bevel=0.012, segs=2)
make_box("DoorFront_Leaf", 1.045, 0.065, 2.135, loc=(0.95, 10.355, 1.092), mat=M_WOOD_DOOR, bevel=0.016, segs=3)
for nm, zc, hh in [("U", 1.56, 0.86), ("L", 0.58, 0.64)]:
    make_box(f"DoorFront_Panel_{nm}", 0.74, 0.020, hh, loc=(0.95, 10.314, zc), mat=principled("M_wood_panel", (0.235, 0.065, 0.042), roughness=0.33, coat=0.45, coat_rough=0.10), bevel=0.022, segs=4)
make_box("DoorFront_Kick", 0.96, 0.012, 0.21, loc=(0.95, 10.318, 0.125), mat=M_BRASS, bevel=0.005, segs=2)
make_cyl("DoorFront_Rose", 0.034, 0.020, loc=(1.36, 10.306, 1.03), mat=M_CHROME, segs=32, axis='Y', bevel=0.007, bsegs=3)
make_cyl("DoorFront_Neck", 0.015, 0.060, loc=(1.36, 10.274, 1.03), mat=M_CHROME, segs=24, axis='Y', bevel=0.005)
make_box("DoorFront_Lever", 0.145, 0.022, 0.028, loc=(1.288, 10.244, 1.032), mat=M_CHROME, bevel=0.011, segs=4)
make_cyl("DoorFront_Lock", 0.017, 0.018, loc=(1.36, 10.306, 0.905), mat=M_BRASS, segs=24, axis='Y', bevel=0.004)
make_boxes("DoorFront_Hinges", [(0.028, 0.030, 0.115, 0.478, 10.312, z) for z in (0.34, 1.09, 1.84)], M_BRASS, bevel=0.006, segs=2)
make_box("DoorFront_Closer", 0.25, 0.065, 0.065, loc=(1.20, 10.302, 2.045), mat=M_ALU_BRUSH, bevel=0.016, segs=3)
make_box("DoorFront_CloserArm", 0.44, 0.022, 0.022, loc=(0.94, 10.298, 2.035), mat=M_GREY_OSC, bevel=0.006, segs=2)
make_box("SwitchFront_Plate", 0.10, 0.022, 0.10, loc=(1.82, 10.386, 1.32), mat=M_WHITE_PLASTIC, bevel=0.008, segs=2)
make_box("SwitchFront_Rocker", 0.062, 0.012, 0.062, loc=(1.82, 10.370, 1.32), mat=M_SOCKET, bevel=0.004, segs=2)
make_boxes("SwitchFront_Screws", [(0.008, 0.005, 0.008, 1.82, 10.373, 1.356), (0.008, 0.005, 0.008, 1.82, 10.373, 1.284)], M_DARKGREY)

print("doors + windows ready")

# ================================================================== 3. TEACHING WALL
set_col("02_TeachingWall")
# ---- 3.1 blackboard + aluminium frame + chalk tray + chalk + eraser + chalk writing
make_box("Blackboard_Surface", 4.44, 0.055, 1.34, loc=(7.85, 10.345, 1.62), mat=M_BLACKBOARD, bevel=0.008, segs=2)
make_boxes("Blackboard_Frame", [
    (4.62, 0.055, 0.052, 7.85, 10.352, 2.335), (4.62, 0.055, 0.052, 7.85, 10.352, 0.905),
    (0.052, 0.055, 1.378, 5.592, 10.352, 1.62), (0.052, 0.055, 1.378, 10.108, 10.352, 1.62)], M_ALU_BRUSH, bevel=0.014, segs=3)
# corner brackets on frame
make_boxes("Blackboard_CornerCaps", [(0.075, 0.060, 0.075, x, 10.348, z) for x in (5.585, 10.115) for z in (0.900, 2.340)], M_ALU_BRUSH, bevel=0.012, segs=2)
make_box("ChalkTray", 4.44, 0.115, 0.028, loc=(7.85, 10.300, 0.940), mat=M_ALU_BRUSH, bevel=0.008, segs=2)
make_box("ChalkTray_Lip", 4.44, 0.018, 0.042, loc=(7.85, 10.248, 0.958), mat=M_ALU_BRUSH, bevel=0.007, segs=2)
# chalk sticks
chalk_specs = [(6.82, 10.285, 0.962, 0.062, 12), (6.96, 10.292, 0.962, 0.046, -24), (7.10, 10.278, 0.962, 0.034, 38),
               (8.20, 10.286, 0.962, 0.052, 70), (9.04, 10.292, 0.962, 0.058, 5), (9.16, 10.280, 0.962, 0.036, -35)]
for i, (cx, cy, cz, ln, rz) in enumerate(chalk_specs):
    mat = M_CHALK_Y if i == 3 else M_CHALK
    make_cyl(f"Chalk_{i}", 0.0072, ln, loc=(cx, cy, cz), mat=mat, segs=14, axis='X', rot=(0, 0, radians(rz)))
# board eraser
make_box("Eraser_Handle", 0.125, 0.048, 0.028, loc=(8.85, 10.277, 0.982), mat=M_ERASER_WOOD, bevel=0.010, segs=3)
make_box("Eraser_Felt", 0.125, 0.048, 0.014, loc=(8.85, 10.277, 0.956), mat=M_FELT, bevel=0.003, segs=1)
# chalk writing (3D extruded text) on board front y=10.316
# chalk lesson title (analog: single-stage common-emitter amplifier)
make_text("Chalk_Text_Title", "单级共射放大电路", 0.130, (7.85, 10.315, 2.16), M_CHALK, extrude=0.0025, shear=0.06)
# left column: amplifier equations and bias notes
make_text("Chalk_Text_Au", "Au = -β(Rc∥RL)/rbe", 0.098, (6.55, 10.315, 1.90), M_CHALK, extrude=0.0022, shear=0.06)
make_text("Chalk_Text_IC", "IC = β · IB", 0.095, (6.55, 10.315, 1.64), M_CHALK, extrude=0.0022, shear=0.08)
make_text("Chalk_Text_Q", "Q 点:  IB  IC  UCE", 0.088, (6.55, 10.315, 1.40), M_CHALK_Y, extrude=0.002, shear=0.06)
make_text("Chalk_Text_Comp", "C1  C2  RE  Rc", 0.082, (6.55, 10.315, 1.16), M_CHALK, extrude=0.002, shear=0.06)
# transistor sketch: circle + base bar + collector/emitter/base leads
make_torus("Chalk_TrCircle", 0.160, 0.0048, loc=(7.78, 10.314, 1.62), mat=M_CHALK, rot=(radians(90), 0, 0), segs=28, rings=8)
make_curve("Chalk_TrBaseBar", [(7.70, 10.314, 1.50), (7.70, 10.314, 1.74)], 0.0050, M_CHALK, kind='POLY', res=2)
make_curve("Chalk_TrBase", [(7.70, 10.314, 1.62), (7.52, 10.314, 1.62)], 0.0050, M_CHALK, kind='POLY', res=2)
make_curve("Chalk_TrColl", [(7.82, 10.314, 1.70), (8.02, 10.314, 1.86)], 0.0050, M_CHALK, kind='POLY', res=2)
make_curve("Chalk_TrEmit", [(7.82, 10.314, 1.54), (8.02, 10.314, 1.38)], 0.0050, M_CHALK, kind='POLY', res=2)
make_text("Chalk_TrB", "b", 0.080, (7.46, 10.315, 1.62), M_CHALK, extrude=0.0018)
make_text("Chalk_TrC", "c", 0.080, (8.08, 10.315, 1.88), M_CHALK, extrude=0.0018)
make_text("Chalk_TrE", "e", 0.080, (8.08, 10.315, 1.34), M_CHALK, extrude=0.0018)
make_text("Chalk_Text_BJT", "β = IC / IB", 0.082, (7.55, 10.315, 1.06), M_CHALK, extrude=0.0018, shear=0.06)
# right side: input / output sine waveforms with axis and labels
make_curve("Chalk_WaveAxis", [(8.50, 10.314, 1.65), (9.80, 10.314, 1.65)], 0.0035, M_CHALK, kind='POLY', res=2)
# input sine (upper trace)
wvi = []
for k in range(33):
    t = k / 32.0
    wvi.append((8.55 + 1.20 * t, 10.314, 1.86 + 0.085 * sin(t * 2 * pi * 2)))
make_tube("Chalk_WaveVi", wvi, 0.0048, M_CHALK, sides=6, kind='poly')
# output sine (lower trace, 180° inverted for common-emitter stage)
wvo = []
for k in range(33):
    t = k / 32.0
    wvo.append((8.55 + 1.20 * t, 10.314, 1.42 - 0.085 * sin(t * 2 * pi * 2)))
make_tube("Chalk_WaveVo", wvo, 0.0048, M_CHALK_Y, sides=6, kind='poly')
make_text("Chalk_LabelVi", "vi", 0.078, (8.40, 10.315, 1.86), M_CHALK, extrude=0.0018)
make_text("Chalk_LabelVo", "vo", 0.078, (8.40, 10.315, 1.42), M_CHALK_Y, extrude=0.0018)
# chalk dust smudges near tray (very subtle)
for i in range(7):
    x = 6.0 + i * 0.55 + random.uniform(-0.1, 0.1)
    make_box(f"Chalk_DustSmudge_{i}", random.uniform(0.20, 0.45), 0.001, random.uniform(0.015, 0.03), loc=(x, 10.3162, 1.005 + random.uniform(-0.005, 0.005)), mat=M_CHALK_Y if i % 4 == 0 else M_CHALK)

# ---- 3.2 projection screen + real PPT slide (emissive textured panel)
set_col("02_TeachingWall")
make_box("Screen_Case", 2.56, 0.125, 0.115, loc=(4.15, 10.320, 2.885), mat=M_WHITE_PLASTIC, bevel=0.024, segs=4)
make_boxes("Screen_CaseCaps", [(0.05, 0.135, 0.125, 4.15 - 1.28, 10.318, 2.885), (0.05, 0.135, 0.125, 4.15 + 1.28, 10.318, 2.885)], M_ALU_BRUSH, bevel=0.012, segs=2)
make_box("Screen_Surface", 2.40, 0.020, 1.80, loc=(4.15, 10.360, 1.90), mat=M_SCREEN, bevel=0.006, segs=2)
make_decal("Screen_SlidePPT", (4.15, 10.344, 1.90), (1, 0, 0), (0, 0, 1), 2.30, 1.725, M_SLIDE)
make_box("Screen_BottomBar", 2.44, 0.042, 0.034, loc=(4.15, 10.342, 0.990), mat=M_CHARCOAL, bevel=0.010, segs=2)
make_boxes("Screen_SideBorders", [(0.022, 0.022, 1.78, 4.15 - 1.20, 10.342, 1.90), (0.022, 0.022, 1.78, 4.15 + 1.20, 10.342, 1.90)], M_CHARCOAL)

# ---- 3.3 ceiling-mounted projector
set_col("02_TeachingWall")
make_cyl("Proj_MountPlate", 0.070, 0.018, loc=(4.15, 8.90, 3.591), mat=M_WHITE_PLASTIC, segs=32, bevel=0.004)
make_cyl("Proj_Pole", 0.020, 0.52, loc=(4.15, 8.90, 3.33), mat=M_WHITE_PLASTIC, segs=20)
make_cyl("Proj_PoleCollar", 0.028, 0.05, loc=(4.15, 8.90, 3.56), mat=M_ALU_BRUSH, segs=20, bevel=0.005)
make_box("Proj_Bracket", 0.12, 0.11, 0.036, loc=(4.15, 8.90, 3.075), mat=M_GREY_OSC, bevel=0.010, segs=2)
make_box("Proj_Body", 0.39, 0.33, 0.115, loc=(4.15, 8.90, 3.00), mat=principled("M_projector", (0.82, 0.83, 0.82), roughness=0.34, coat=0.25), bevel=0.026, segs=4)
make_box("Proj_TopCover", 0.34, 0.27, 0.012, loc=(4.15, 8.90, 3.062), mat=M_WHITE_PLASTIC, bevel=0.005, segs=2)
# vents on side
make_boxes("Proj_VentsSide", [(0.007, 0.14, 0.008, 3.957, 8.90, 2.966 + k * 0.016) for k in range(5)], M_CHARCOAL)
make_boxes("Proj_VentsBack", [(0.14, 0.007, 0.008, 4.19, 9.068, 2.966 + k * 0.016) for k in range(5)], M_CHARCOAL)
# lens barrel toward +y (screen)
make_cyl("Proj_LensRing", 0.058, 0.072, loc=(4.02, 9.085, 2.995), mat=M_DARKGREY, segs=36, axis='Y', bevel=0.008, bsegs=2)
make_cyl("Proj_LensBarrel", 0.044, 0.045, loc=(4.02, 9.125, 2.995), mat=M_CHARCOAL, segs=36, axis='Y', bevel=0.004)
make_cyl("Proj_LensGlass", 0.037, 0.012, loc=(4.02, 9.150, 2.995), mat=principled("M_proj_lens", (0.02, 0.06, 0.13), roughness=0.04, coat=0.8, emission=(0.10, 0.25, 0.55), strength=2.5), segs=36, axis='Y')
make_curve("Proj_Cable", [(4.22, 9.00, 3.05), (4.27, 9.02, 3.15), (4.24, 9.00, 3.31), (4.20, 8.96, 3.46), (4.17, 8.92, 3.585)], 0.011, M_RUBBER)

# ---- 3.4 four wall-mounted speakers
set_col("02_TeachingWall")
def build_speaker(x, z=3.02, y=10.255):
    make_box(f"Speaker_Body_{x}", 0.34, 0.25, 0.25, loc=(x, y, z), mat=M_RUBBER, bevel=0.028, segs=4)
    make_box(f"Speaker_Baffle_{x}", 0.292, 0.018, 0.202, loc=(x, y - 0.126, z), mat=M_CHARCOAL, bevel=0.010, segs=2)
    # perforated grille suggested by fine horizontal slats + badge
    make_boxes(f"Speaker_GrilleSlats_{x}", [(0.270, 0.006, 0.007, x, y - 0.137, z - 0.078 + k * 0.0195) for k in range(9)], M_BLACK)
    make_box(f"Speaker_Badge_{x}", 0.060, 0.010, 0.014, loc=(x, y - 0.140, z + 0.082), mat=M_ALU_BRUSH, bevel=0.004, segs=2)
    # driver cone hint behind baffle
    make_cyl(f"Speaker_Driver_{x}", 0.070, 0.006, loc=(x, y - 0.136, z), mat=M_BLACK, segs=28, axis='Y')
for sx in (1.90, 5.90, 8.70, 11.00):
    build_speaker(sx)

# ---- 3.5 exhaust fan top right of teaching wall
set_col("02_TeachingWall")
fx, fy, fz = 12.35, 10.36, 3.16
make_box("Fan_Frame", 0.48, 0.070, 0.48, loc=(fx, fy, fz), mat=principled("M_fan_frame", (0.78, 0.79, 0.78), roughness=0.42, coat=0.15), bevel=0.022, segs=3)
make_cyl("Fan_DarkCavity", 0.175, 0.022, loc=(fx, fy - 0.032, fz), mat=M_FAN_DARK, segs=48, axis='Y')
make_torus("Fan_RimRing", 0.176, 0.016, loc=(fx, fy - 0.044, fz), mat=M_ALU_BRUSH, rot=(radians(90), 0, 0), segs=48, rings=12)
make_cyl("Fan_Hub", 0.050, 0.034, loc=(fx, fy - 0.044, fz), mat=M_GREY_OSC, segs=28, axis='Y', bevel=0.008, bsegs=2)
for k in range(4):
    ang = radians(20 + k * 90)
    bx = fx + 0.065 * cos(ang); bz = fz + 0.065 * sin(ang)
    make_box(f"Fan_Blade_{k}", 0.225, 0.012, 0.070, loc=(bx, fy - 0.042, bz), mat=principled("M_fan_blades", (0.22, 0.23, 0.24), roughness=0.35, coat=0.25), rot=(0, radians(28), ang), bevel=0.018, segs=3)
make_torus("Fan_GuardRing1", 0.105, 0.0055, loc=(fx, fy - 0.060, fz), mat=M_ALU_BRUSH, rot=(radians(90), 0, 0), segs=40, rings=8)
make_torus("Fan_GuardRing2", 0.160, 0.0055, loc=(fx, fy - 0.060, fz), mat=M_ALU_BRUSH, rot=(radians(90), 0, 0), segs=44, rings=8)
make_boxes("Fan_GuardSpokes", [(0.34, 0.005, 0.006, fx, fy - 0.060, fz), (0.006, 0.005, 0.34, fx, fy - 0.060, fz), (0.006, 0.005, 0.34, fx, fy - 0.060, fz, 45), (0.34, 0.005, 0.006, fx, fy - 0.060, fz, 45)], M_ALU_BRUSH)

# ---- 3.6 electrical distribution cabinet with warning sign + conduits
set_col("02_TeachingWall")
cx, cy, cz = 11.55, 10.255, 1.69
make_box("ElecCabinet_Body", 0.62, 0.26, 1.02, loc=(cx, cy, cz), mat=principled("M_cabinet_grey", (0.53, 0.55, 0.56), metallic=0.45, roughness=0.34, coat=0.25), bevel=0.022, segs=3)
make_box("ElecCabinet_DoorSeam", 0.012, 0.008, 0.90, loc=(cx, cy - 0.131, cz), mat=M_BENCH_SEAM)
make_box("ElecCabinet_Lock", 0.024, 0.026, 0.13, loc=(cx + 0.035, cy - 0.138, cz), mat=M_CHROME, bevel=0.006, segs=2)
make_boxes("ElecCabinet_Hinges", [(0.020, 0.026, 0.075, cx - 0.30, cy - 0.136, z) for z in (cz - 0.24, cz + 0.24)], M_BRASS, bevel=0.005)
make_boxes("ElecCabinet_Louvers", [(0.22, 0.008, 0.014, cx + 0.11, cy - 0.134, cz - 0.36 + k * 0.037) for k in range(10)], M_CHARCOAL)
# yellow warning sign decal on front face
make_decal("ElecCabinet_WarningSign", (cx, cy - 0.1335, 2.045), (1, 0, 0), (0, 0, 1), 0.20, 0.20, M_WARNING)
# conduits up to ceiling + junction box
for dx in (-0.13, 0.13):
    make_cyl(f"ElecCabinet_Conduit_{dx}", 0.019, 1.42, loc=(cx + dx, 10.385, 2.90), mat=M_CONDUIT, segs=18, bevel=0.003)
    make_cyl(f"ElecCabinet_ConduitClamp_{dx}", 0.026, 0.035, loc=(cx + dx, 10.385, 2.36), mat=M_ALU_BRUSH, segs=18, axis='Y')
make_box("ElecCabinet_JunctionBox", 0.14, 0.075, 0.115, loc=(cx, 10.365, 2.53), mat=M_CONDUIT, bevel=0.014, segs=2)

print("teaching wall ready")

# ================================================================== 4. CEILING LIGHTING
set_col("04_Ceiling_Lights")
lamp_rows_y = [0.65, 2.65, 5.15, 7.65]
lamp_cols_x = [2.0, 5.0, 8.0, 11.0]
for j, ly in enumerate(lamp_rows_y):
    for i, lx in enumerate(lamp_cols_x):
        # suspended linear LED fixture, long axis along X
        make_box(f"Lamp_Housing_{i}_{j}", 1.30, 0.105, 0.052, loc=(lx, ly, 3.105), mat=M_LAMP_HOUSING, bevel=0.016, segs=3)
        make_box(f"Lamp_Diffuser_{i}_{j}", 1.22, 0.078, 0.018, loc=(lx, ly, 3.071), mat=M_EMIT_WARM, bevel=0.006, segs=2)
        make_boxes(f"Lamp_EndCaps_{i}_{j}", [(0.028, 0.112, 0.058, lx - 0.652, ly, 3.105), (0.028, 0.112, 0.058, lx + 0.652, ly, 3.105)], M_LAMP_HOUSING, bevel=0.006, segs=2)
        for sx in (-0.52, 0.52):
            make_cyl(f"Lamp_Rod_{i}_{j}_{sx}", 0.0085, 0.47, loc=(lx + sx, ly, 3.355), mat=M_ALU_BRUSH, segs=14)
            make_cyl(f"Lamp_Anchor_{i}_{j}_{sx}", 0.036, 0.015, loc=(lx + sx, ly, 3.592), mat=M_LAMP_HOUSING, segs=24, bevel=0.004)
        # physical area light just under diffuser (main illumination)
        add_area_light(f"Light_Lamp_{i}_{j}", (lx, ly, 3.055), (0, 0, 0), 1.15, 12.5, color=(1.0, 0.945, 0.86), size_y=0.34, spread=140)

# ================================================================== 5. LAB BENCHES
set_col("05_Benches")
TOPZ = 0.7875
SHELFZ = 1.12
ROWS = [1.45, 3.90, 6.35, 8.80]
COL_X = [1.05, 3.23, 5.41, 7.59, 9.77, 11.95]
BAY_X = [2.14, 4.32, 6.50, 8.68, 10.86]

for r, yc in enumerate(ROWS):
    # table top & under-frame
    make_box(f"BenchTop_{r}", 11.24, 1.62, 0.058, loc=(6.5, yc, 0.7585), mat=M_TEAL, bevel=0.024, segs=4)
    # thin dark edge banding under top
    make_box(f"BenchTop_EdgeBand_{r}", 11.16, 1.54, 0.012, loc=(6.5, yc, 0.726), mat=M_BENCH_SEAM, bevel=0.004, segs=1)
    # base cabinet carcass
    make_box(f"BenchBase_{r}", 10.98, 1.43, 0.68, loc=(6.5, yc, 0.365), mat=M_BENCH_WHITE, bevel=0.016, segs=3)
    make_box(f"BenchKick_{r}", 10.86, 1.34, 0.055, loc=(6.5, yc, 0.0275), mat=M_SKI_BASE, bevel=0.004, segs=1)
    # end panels
    make_boxes(f"BenchEndPanels_{r}", [(0.036, 1.47, 0.72, 1.00, yc, 0.37), (0.036, 1.47, 0.72, 12.00, yc, 0.37)], M_BENCH_DOOR, bevel=0.012, segs=2)

    # doors, drawers, handles on both long sides
    for sign in (-1, 1):
        doors = []; drawers = []; handles_d = []; handles_w = []
        ybase = yc + sign * 0.715
        yd = ybase + sign * 0.011
        yh = ybase + sign * 0.029
        for bx in BAY_X:
            for side in (-1, 1):
                xc = bx + side * 0.497
                doors.append((0.962, 0.022, 0.505, xc, yd, 0.325, 0))
                drawers.append((0.962, 0.022, 0.088, xc, yd, 0.628, 0))
                # door vertical pull near centre seam
                handles_d.append((0.016, 0.022, 0.125, xc - side * 0.395, yh, 0.49, 0))
                handles_w.append((0.165, 0.022, 0.016, xc, yh, 0.628, 0))
        make_boxes(f"BenchDoors_{r}_{sign}", doors, M_BENCH_DOOR, bevel=0.013, segs=2)
        make_boxes(f"BenchDrawers_{r}_{sign}", drawers, M_BENCH_DOOR, bevel=0.009, segs=2)
        make_boxes(f"BenchHandlesDoor_{r}_{sign}", handles_d, M_CHROME, bevel=0.006, segs=2)
        make_boxes(f"BenchHandlesDrawer_{r}_{sign}", handles_w, M_CHROME, bevel=0.006, segs=2)
        # dark recess strips between drawers/doors
        strips = []
        for bx in BAY_X:
            strips.append((1.93, 0.010, 0.012, bx, ybase + sign * 0.005, 0.570))
            strips.append((1.93, 0.010, 0.012, bx, ybase + sign * 0.005, 0.086))
        make_boxes(f"BenchSeamStrips_{r}_{sign}", strips, M_BENCH_SEAM)

    # upper shelf
    make_box(f"Shelf_{r}", 11.24, 0.56, 0.055, loc=(6.5, yc, 1.0925), mat=M_SHELF, bevel=0.018, segs=3)
    make_boxes(f"Shelf_EdgeTrim_{r}", [(11.10, 0.018, 0.020, 6.5, yc - 0.286, 1.076), (11.10, 0.018, 0.020, 6.5, yc + 0.286, 1.076)], M_BENCH_WHITE, bevel=0.006, segs=2)

    # columns + socket panels
    for c, cx in enumerate(COL_X):
        make_box(f"Column_{r}_{c}", 0.22, 0.56, 0.30, loc=(cx, yc, 0.9225), mat=M_COLUMN, bevel=0.018, segs=3)
        make_boxes(f"Column_Label_{r}_{c}", [(0.085, 0.010, 0.026, cx, yc - 0.285, 0.955), (0.085, 0.010, 0.026, cx, yc + 0.285, 0.955)], M_PAPER)
        for sign in (-1, 1):
            make_box(f"SocketPlate_{r}_{c}_{sign}", 0.122, 0.014, 0.100, loc=(cx, yc + sign * 0.287, 0.868), mat=M_SOCKET, bevel=0.010, segs=2)
            # two outlet modules
            mods = []
            slots = []
            for ox in (-0.031, 0.031):
                mods.append((0.052, 0.006, 0.066, cx + ox, yc + sign * 0.294, 0.868))
                # 2-pin top slots
                slots.append((0.0045, 0.004, 0.015, cx + ox - 0.010, yc + sign * 0.297, 0.880))
                slots.append((0.0045, 0.004, 0.015, cx + ox + 0.010, yc + sign * 0.297, 0.880))
                # 3-pin bottom slots (horizontal + two slanted)
                slots.append((0.024, 0.004, 0.007, cx + ox, yc + sign * 0.297, 0.851))
                slots.append((0.0045, 0.004, 0.012, cx + ox - 0.009, yc + sign * 0.297, 0.860, 0))
                slots.append((0.0045, 0.004, 0.012, cx + ox + 0.009, yc + sign * 0.297, 0.860, 0))
            make_boxes(f"SocketModules_{r}_{c}_{sign}", mods, M_WHITE_PLASTIC, bevel=0.004, segs=1)
            make_boxes(f"SocketSlots_{r}_{c}_{sign}", slots, M_SOCKET_HOLE)

    # under-shelf LED strips (cyan-white) + area lights -> signature glowing work surfaces
    for sign in (-1, 1):
        ly = yc + sign * 0.238
        make_box(f"UnderShelf_Housing_{r}_{sign}", 10.56, 0.052, 0.026, loc=(6.5, ly, 1.052), mat=M_ALU_BRUSH, bevel=0.006, segs=2)
        make_box(f"UnderShelf_Diffuser_{r}_{sign}", 10.46, 0.032, 0.012, loc=(6.5, ly, 1.034), mat=M_EMIT_COOL, bevel=0.004, segs=1)
        add_area_light(f"Light_UnderShelf_{r}_{sign}", (6.5, yc + sign * 0.252, 1.029), (0, 0, 0), 10.2, 2.9, color=(0.55, 0.88, 1.0), size_y=0.075, spread=110)

    # cable trunking under the bench top (full length both sides)
    for sign in (-1, 1):
        make_box(f"Trunking_{r}_{sign}", 11.0, 0.055, 0.070, loc=(6.5, yc + sign * 0.60, 0.715), mat=M_COLUMN, bevel=0.008, segs=2)
        make_box(f"Trunking_Lid_{r}_{sign}", 10.9, 0.012, 0.012, loc=(6.5, yc + sign * 0.60, 0.750), mat=M_BENCH_WHITE, bevel=0.004, segs=1)

print("ceiling lights + benches ready")

# ================================================================== 6. EQUIPMENT PROTOTYPES
PROTO_COL = bpy.data.collections.new("_PROTOTYPES")

def build_proto(name, builder):
    global COL
    old = COL
    before = set(PROTO_COL.objects)
    root = bpy.data.objects.new(name + "_root", None)
    PROTO_COL.objects.link(root)
    COL = PROTO_COL
    try:
        builder()
    finally:
        COL = old
    parts = [o for o in PROTO_COL.objects if o not in before and o is not root]
    return root, parts

def new_proto_root(name):
    root = bpy.data.objects.new(name + "_root", None)
    PROTO_COL.objects.link(root)
    return root

def instance_proto(root, parts, placements, target_col_name, prefix):
    target = set_col(target_col_name)
    for idx, pl in enumerate(placements):
        x, y, z = pl[0], pl[1], pl[2]
        rz = pl[3] if len(pl) > 3 else 0.0
        rx = pl[4] if len(pl) > 4 else 0.0
        ry = pl[5] if len(pl) > 5 else 0.0
        nr = root.copy(); nr.name = f"{prefix}_R{idx:02d}"
        nr.location = (x, y, z); nr.rotation_euler = (radians(rx), radians(ry), radians(rz))
        target.objects.link(nr)
        for p in parts:
            c = p.copy(); c.name = f"{prefix}_{p.name}_{idx:02d}"
            c.parent = nr
            target.objects.link(c)

# ---------- 6.1 closed EL experiment case  (0.52 x 0.36 x 0.108), origin at bottom centre
def build_closed_case():
    new_proto_root("ClosedCase")
    make_box("cc_Body", 0.52, 0.36, 0.104, loc=(0, 0, 0.054), mat=M_BLUE_CASE, bevel=0.020, segs=4)
    # dark lower seam band
    make_box("cc_Seam", 0.524, 0.364, 0.008, loc=(0, 0, 0.073), mat=M_BLUE_DARK, bevel=0.004, segs=2)
    # brushed aluminium rim around the top lid edge
    rim = [
        (0.512, 0.014, 0.020, 0, -0.176, 0.101), (0.512, 0.014, 0.020, 0, 0.176, 0.101),
        (0.014, 0.338, 0.020, -0.255, 0, 0.101), (0.014, 0.338, 0.020, 0.255, 0, 0.101)]
    make_boxes("cc_TopRim", rim, M_ALU_BRUSH, bevel=0.004, segs=2)
    # corner protectors (top + bottom)
    caps = []; rivets = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z in (0.012, 0.100):
                caps.append((0.040, 0.040, 0.024, sx * 0.248, sy * 0.168, z))
                rivets.append((0.008, 0.008, 0.006, sx * 0.256, sy * 0.183, z + 0.002))
                rivets.append((0.008, 0.008, 0.006, sx * 0.265, sy * 0.171, z + 0.002))
    make_boxes("cc_CornerCaps", caps, M_ALU_BRUSH, bevel=0.008, segs=2)
    make_boxes("cc_Rivets", rivets, M_CHROME, bevel=0.002, segs=1)
    # top label decal
    make_decal("cc_Label", (0, 0, 0.1068), (1, 0, 0), (0, 1, 0), 0.430, 0.258, M_CASE_LABEL)
    # raised frame border around label (thin trim)
    lab_trim = [
        (0.452, 0.008, 0.004, 0, -0.137, 0.1072), (0.452, 0.008, 0.004, 0, 0.137, 0.1072),
        (0.008, 0.282, 0.004, -0.226, 0, 0.1072), (0.008, 0.282, 0.004, 0.226, 0, 0.1072)]
    make_boxes("cc_LabelTrim", lab_trim, M_ALU_BRUSH, bevel=0.002, segs=1)
    # carrying handle on -Y side
    make_boxes("cc_HandleMounts", [(0.045, 0.028, 0.055, -0.055, -0.180, 0.058), (0.045, 0.028, 0.055, 0.055, -0.180, 0.058)], M_ALU_BRUSH, bevel=0.008, segs=2)
    make_box("cc_HandleBar", 0.150, 0.024, 0.024, loc=(0, -0.200, 0.058), mat=M_CHARCOAL, bevel=0.010, segs=3)
    # twin toggle latches
    for sx in (-1, 1):
        make_box(f"cc_LatchBase_{sx}", 0.052, 0.016, 0.062, loc=(sx * 0.165, -0.183, 0.062), mat=M_ALU_BRUSH, bevel=0.006, segs=2)
        make_box(f"cc_LatchLever_{sx}", 0.036, 0.018, 0.034, loc=(sx * 0.165, -0.196, 0.072), mat=M_CHROME, bevel=0.007, segs=2)
        make_box(f"cc_LatchKey_{sx}", 0.010, 0.006, 0.014, loc=(sx * 0.165, -0.206, 0.062), mat=M_BLACK, bevel=0.002, segs=1)
    # rear hinges
    make_boxes("cc_Hinges", [(0.055, 0.018, 0.026, sx * 0.13, 0.184, 0.068) for sx in (-1, 1)], M_ALU_BRUSH, bevel=0.005, segs=2)
    # rubber feet
    feet = [(0.032, 0.032, 0.006, sx * 0.22, sy * 0.14, 0.003) for sx in (-1, 1) for sy in (-1, 1)]
    make_boxes("cc_Feet", feet, M_RUBBER, bevel=0.004, segs=2)

CC_ROOT, CC_PARTS = build_proto("ClosedCase", build_closed_case)

# ---------- 6.2 digital storage oscilloscope (0.30 x 0.16 x 0.195 incl. feet)
def build_oscilloscope():
    new_proto_root("Oscilloscope")
    # feet
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_cyl(f"osc_Foot_{sx}_{sy}", 0.016, 0.012, loc=(sx * 0.118, sy * 0.050, 0.006), mat=M_RUBBER, segs=20, bevel=0.003)
    # textured casing
    make_box("osc_Body", 0.300, 0.160, 0.186, loc=(0, 0, 0.100), mat=M_GREY_OSC, bevel=0.018, segs=4)
    # top & side cooling grooves
    gr = []
    for k in range(7):
        gr.append((0.22, 0.005, 0.006, 0, -0.062 + k * 0.0205, 0.1925))
    make_boxes("osc_TopVents", gr, M_DARKGREY)
    sv = []
    for sx in (-1, 1):
        for k in range(6):
            sv.append((0.006, 0.12, 0.006, sx * 0.1508, 0, 0.062 + k * 0.017))
    make_boxes("osc_SideVents", sv, M_DARKGREY)
    # front panel (charcoal) & screen bezel
    make_box("osc_FrontPanel", 0.282, 0.012, 0.172, loc=(0, -0.082, 0.101), mat=M_CHARCOAL, bevel=0.008, segs=2)
    make_box("osc_ScreenBezel", 0.168, 0.014, 0.118, loc=(-0.054, -0.090, 0.120), mat=M_SCREENBLACK, bevel=0.012, segs=3)
    make_box("osc_ScreenGlass", 0.150, 0.006, 0.100, loc=(-0.054, -0.098, 0.120), mat=M_SCREEN_GLASS, bevel=0.004, segs=2)
    # graticule grid
    gl = []
    gx0, gx1 = -0.054 - 0.072, -0.054 + 0.072
    gz0, gz1 = 0.120 - 0.048, 0.120 + 0.048
    for k in range(7):
        gx = gx0 + (gx1 - gx0) * k / 6
        gl.append((0.0013, 0.0008, 0.096, gx, -0.1015, 0.120))
    for k in range(5):
        gz = gz0 + (gz1 - gz0) * k / 4
        gl.append((0.144, 0.0008, 0.0013, -0.054, -0.1015, gz))
    make_boxes("osc_Grid", gl, M_GRID)
    # glowing sine trace
    tr = []
    for k in range(31):
        t = k / 30.0
        tr.append((-0.054 - 0.070 + 0.140 * t, -0.1032, 0.120 + 0.032 * sin(t * 2 * pi * 1.75 + 0.25)))
    make_tube("osc_Trace", tr, 0.0017, M_TRACE, sides=6, kind='poly')
    # soft screen glow plate behind glass
    make_box("osc_ScreenGlow", 0.140, 0.002, 0.092, loc=(-0.054, -0.095, 0.120), mat=M_LCD, bevel=0.002, segs=1)
    # knobs 3 x 2 + pointer ticks
    for ki, (kx, kz) in enumerate([(0.052, 0.154), (0.096, 0.154), (0.052, 0.108), (0.096, 0.108), (0.052, 0.062), (0.096, 0.062)]):
        make_cyl(f"osc_KnobSkirt_{ki}", 0.021, 0.012, loc=(kx, -0.092, kz), mat=M_BLACK, segs=28, axis='Y', bevel=0.004, bsegs=2)
        make_cyl(f"osc_KnobCap_{ki}", 0.014, 0.020, loc=(kx, -0.101, kz), mat=M_DARKGREY, segs=24, axis='Y', bevel=0.005, bsegs=2)
        ang = radians(35 * ki - 60)
        make_box(f"osc_KnobMark_{ki}", 0.003, 0.004, 0.014, loc=(kx + 0.008 * sin(ang), -0.112, kz + 0.008 * cos(ang)), mat=M_WHITE_PLASTIC, rot=(0, -ang, 0))
        # ticks ring (4 marks)
        ticks = []
        for tk in range(5):
            a = radians(tk * 270 / 4 - 135)
            rr = 0.027
            ticks.append((0.0022, 0.002, 0.006, kx + rr * sin(a), -0.1002, kz + rr * cos(a), math.degrees(-a)))
        make_boxes(f"osc_KnobTicks_{ki}", ticks, M_WHITE_PLASTIC)
    # 3 BNC connectors bottom right of panel
    for bi, bx in enumerate((0.050, 0.086, 0.122)):
        make_cyl(f"osc_BNC_Barrel_{bi}", 0.0115, 0.026, loc=(bx, -0.100, 0.050), mat=M_ALU_BRUSH, segs=24, axis='Y', bevel=0.003)
        make_cyl(f"osc_BNC_Hole_{bi}", 0.0070, 0.006, loc=(bx, -0.114, 0.050), mat=M_BLACK, segs=20, axis='Y')
        make_cyl(f"osc_BNC_Pin_{bi}", 0.0026, 0.010, loc=(bx, -0.114, 0.050), mat=M_BRASS, segs=12, axis='Y')
    # push buttons row under screen
    for bi, bx in enumerate((-0.118, -0.090, -0.062, -0.034)):
        make_box(f"osc_Btn_{bi}", 0.022, 0.014, 0.017, loc=(bx, -0.094, 0.048), mat=M_GREY_OSC, bevel=0.005, segs=2)
        make_box(f"osc_BtnFace_{bi}", 0.015, 0.005, 0.010, loc=(bx, -0.102, 0.048), mat=M_WHITE_PLASTIC, bevel=0.002, segs=1)
    # power LED + logo plate
    make_cyl("osc_PowerLED", 0.0045, 0.006, loc=(-0.129, -0.091, 0.176), mat=M_LED_GREEN, segs=14, axis='Y')
    make_box("osc_Badge", 0.050, 0.005, 0.012, loc=(-0.054, -0.0895, 0.184), mat=M_ALU_BRUSH, bevel=0.002, segs=1)
    # rear power cord
    make_tube("osc_PowerCord", [(0.085, 0.080, 0.060), (0.105, 0.120, 0.030), (0.125, 0.165, 0.007), (0.175, 0.205, 0.005), (0.230, 0.220, 0.005)], 0.0046, M_RUBBER, sides=7, samples=6)

OSC_ROOT, OSC_PARTS = build_proto("Oscilloscope", build_oscilloscope)

# ---------- 6.3 orange digital multimeter
def build_multimeter():
    new_proto_root("Multimeter")
    make_box("mm_Holster", 0.112, 0.192, 0.032, loc=(0, 0, 0.017), mat=M_ORANGE_DARK, bevel=0.016, segs=4)
    make_box("mm_Body", 0.102, 0.182, 0.036, loc=(0, 0, 0.020), mat=M_ORANGE, bevel=0.018, segs=4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_box(f"mm_Bumper_{sx}_{sy}", 0.020, 0.036, 0.034, loc=(sx * 0.054, sy * 0.074, 0.017), mat=M_RUBBER, bevel=0.010, segs=3)
    make_box("mm_Face", 0.076, 0.126, 0.005, loc=(0, -0.008, 0.040), mat=M_CHARCOAL, bevel=0.006, segs=2)
    # LCD
    make_box("mm_LCD_Frame", 0.062, 0.042, 0.005, loc=(0, 0.026, 0.0415), mat=M_SCREENBLACK, bevel=0.004, segs=2)
    make_box("mm_LCD", 0.055, 0.034, 0.004, loc=(0, 0.026, 0.0432), mat=M_LCD, bevel=0.002, segs=1)
    segs = seven_seg_boxes("12.6".replace('.', ''), 0.0, 0.026, 0.0458, digit_w=0.0090, digit_h=0.019, thick=0.0018, gap=0.0045, plane='XY')
    # decimal point
    segs.append((0.0022, 0.0022, 0.0018, 0.0068, 0.0172, 0.0458))
    make_boxes("mm_LCD_Ink", segs, M_LCD_INK)
    # rotary dial
    make_cyl("mm_Dial_Base", 0.026, 0.012, loc=(0, -0.044, 0.046), mat=M_BLACK, segs=36, bevel=0.005, bsegs=3)
    make_cyl("mm_Dial_Cap", 0.018, 0.010, loc=(0, -0.044, 0.055), mat=M_DARKGREY, segs=32, bevel=0.004, bsegs=2)
    make_box("mm_Dial_Pointer", 0.0032, 0.026, 0.0026, loc=(0, -0.044, 0.0608), mat=M_WHITE_PLASTIC, rot=(0, 0, radians(-32)), bevel=0.001, segs=1)
    ticks = []
    for tk in range(10):
        a = radians(tk * 30)
        rr = 0.0335
        ticks.append((0.0022, 0.0060, 0.0020, rr * sin(a), -0.044 + rr * cos(a), 0.0448, -math.degrees(a)))
    make_boxes("mm_Dial_Ticks", ticks, M_WHITE_PLASTIC)
    # buttons
    for bi, bx in enumerate((-0.022, 0.0, 0.022)):
        make_box(f"mm_Btn_{bi}", 0.014, 0.011, 0.007, loc=(bx, -0.004, 0.044), mat=M_YELLOW_SAFETY if bi == 1 else M_GREY_OSC, bevel=0.003, segs=2)
    # input jacks at bottom edge
    for ji, (jx, mat) in enumerate(((-0.019, M_LED_RED), (0.019, M_BLACK))):
        make_cyl(f"mm_Jack_{ji}", 0.0060, 0.008, loc=(jx, -0.090, 0.036), mat=M_ALU_BRUSH, segs=18, bevel=0.002)
        make_cyl(f"mm_JackHole_{ji}", 0.0032, 0.006, loc=(jx, -0.090, 0.041), mat=M_BLACK, segs=14)
    # test leads (red + black), curving out to the bench
    red_pts = [(-0.019, -0.090, 0.034), (-0.026, -0.118, 0.018), (-0.048, -0.150, 0.006), (-0.088, -0.172, 0.0048), (-0.132, -0.182, 0.0046), (-0.172, -0.166, 0.0046), (-0.198, -0.146, 0.0046)]
    blk_pts = [(0.019, -0.090, 0.034), (0.028, -0.116, 0.018), (0.052, -0.146, 0.006), (0.088, -0.165, 0.0048), (0.120, -0.186, 0.0046), (0.160, -0.192, 0.0046), (0.192, -0.176, 0.0046)]
    make_tube("mm_LeadRed", red_pts, 0.0031, M_RED_EXT, sides=7, samples=7)
    make_tube("mm_LeadBlack", blk_pts, 0.0031, M_RUBBER, sides=7, samples=7)
    # probe handles at ends
    make_cyl("mm_ProbeRed", 0.0065, 0.065, loc=(-0.212, -0.132, 0.0085), mat=M_RED_EXT, segs=16, axis='X', rot=(0, 0, radians(35)), bevel=0.002)
    make_cyl("mm_ProbeRedTip", 0.0022, 0.032, loc=(-0.252, -0.162, 0.0075), mat=M_BRASS, segs=12, axis='X', rot=(0, 0, radians(35)))
    make_cyl("mm_ProbeBlack", 0.0065, 0.065, loc=(0.206, -0.160, 0.0085), mat=M_RUBBER, segs=16, axis='X', rot=(0, 0, radians(20)), bevel=0.002)
    make_cyl("mm_ProbeBlackTip", 0.0022, 0.032, loc=(0.246, -0.176, 0.0075), mat=M_ALU_BRUSH, segs=12, axis='X', rot=(0, 0, radians(20)))

MM_ROOT, MM_PARTS = build_proto("Multimeter", build_multimeter)

# ---------- 6.3b dual-channel DC bench supply (0.30 x 0.17 x 0.135)
def build_psu():
    new_proto_root("PSU")
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_box(f"psu_Foot_{sx}_{sy}", 0.030, 0.030, 0.008, loc=(sx * 0.12, sy * 0.055, 0.004), mat=M_RUBBER, bevel=0.004, segs=1)
    make_box("psu_Body", 0.300, 0.170, 0.128, loc=(0, 0, 0.070), mat=M_GREY_OSC, bevel=0.016, segs=4)
    make_box("psu_Panel", 0.284, 0.012, 0.112, loc=(0, -0.086, 0.071), mat=M_PSU_PANEL, bevel=0.008, segs=2)
    # two LED meter windows (CH1 / CH2)
    for ci, cx in enumerate((-0.075, 0.075)):
        make_box(f"psu_MeterBezel_{ci}", 0.105, 0.008, 0.046, loc=(cx, -0.094, 0.100), mat=M_SCREENBLACK, bevel=0.005, segs=2)
        make_box(f"psu_MeterGlass_{ci}", 0.092, 0.004, 0.034, loc=(cx, -0.099, 0.100), mat=M_LCD, bevel=0.002, segs=1)
        # red readout bars
        bars = []
        for b in range(4):
            bars.append((0.010, 0.003, 0.020, cx - 0.030 + b * 0.020, -0.102, 0.100))
        make_boxes(f"psu_MeterDigits_{ci}", bars, M_LED_RED)
    # two adjustment knobs
    for ki, (kx, kz) in enumerate(((-0.075, 0.052), (0.075, 0.052))):
        make_cyl(f"psu_KnobSkirt_{ki}", 0.020, 0.012, loc=(kx, -0.094, kz), mat=M_BLACK, segs=28, axis='Y', bevel=0.004, bsegs=2)
        make_cyl(f"psu_KnobCap_{ki}", 0.013, 0.018, loc=(kx, -0.103, kz), mat=M_DARKGREY, segs=24, axis='Y', bevel=0.005, bsegs=2)
    # binding posts: CH1 red/black, CH2 red/black
    posts = [(-0.105, M_POST_RED), (-0.055, M_POST_BLACK), (0.055, M_POST_BLACK), (0.105, M_POST_RED)]
    for pi, (px, pmat) in enumerate(posts):
        make_cyl(f"psu_PostBase_{pi}", 0.010, 0.010, loc=(px, -0.096, 0.026), mat=pmat, segs=20, axis='Y', bevel=0.003)
        make_cyl(f"psu_PostTop_{pi}", 0.006, 0.012, loc=(px, -0.104, 0.026), mat=M_BRASS, segs=16, axis='Y')
    # power switch + LED
    make_box("psu_Switch", 0.026, 0.010, 0.020, loc=(-0.128, -0.094, 0.100), mat=M_BLACK, bevel=0.004, segs=1)
    make_cyl("psu_LED", 0.0045, 0.006, loc=(0.128, -0.094, 0.100), mat=M_LED_GREEN, segs=14, axis='Y')
    # panel silkscreen labels
    make_text("psu_Label_CH1", "CH1", 0.016, (-0.075, -0.100, 0.118), M_PAPER)
    make_text("psu_Label_CH2", "CH2", 0.016, (0.075, -0.100, 0.118), M_PAPER)
    make_text("psu_Label_V1", "V/A", 0.013, (-0.075, -0.100, 0.030), M_PAPER)
    make_text("psu_Label_V2", "V/A", 0.013, (0.075, -0.100, 0.030), M_PAPER)
    # rear power cord
    make_tube("psu_PowerCord", [(0.09, 0.080, 0.060), (0.11, 0.120, 0.030), (0.14, 0.155, 0.007)], 0.0046, M_RUBBER, sides=7, samples=5)

PSU_ROOT, PSU_PARTS = build_proto("PSU", build_psu)

# ---------- 6.3c function / signal generator (0.26 x 0.15 x 0.115)
def build_afg():
    new_proto_root("AFG")
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_box(f"afg_Foot_{sx}_{sy}", 0.026, 0.026, 0.008, loc=(sx * 0.10, sy * 0.050, 0.004), mat=M_RUBBER, bevel=0.004, segs=1)
    make_box("afg_Body", 0.260, 0.150, 0.110, loc=(0, 0, 0.061), mat=M_GREY_OSC, bevel=0.015, segs=4)
    make_box("afg_Panel", 0.246, 0.012, 0.096, loc=(0, -0.076, 0.062), mat=M_PSU_PANEL, bevel=0.007, segs=2)
    # LCD
    make_box("afg_LCDBezel", 0.110, 0.008, 0.052, loc=(-0.045, -0.084, 0.078), mat=M_SCREENBLACK, bevel=0.005, segs=2)
    make_box("afg_LCD", 0.098, 0.004, 0.040, loc=(-0.045, -0.089, 0.078), mat=M_LCD, bevel=0.002, segs=1)
    # waveform buttons: sine / square / triangle
    for bi, bx in enumerate((-0.095, -0.055, -0.015)):
        make_box(f"afg_WaveBtn_{bi}", 0.028, 0.012, 0.016, loc=(bx, -0.084, 0.036), mat=M_DARKGREY, bevel=0.004, segs=1)
    # frequency knob
    make_cyl("afg_KnobSkirt", 0.021, 0.012, loc=(0.075, -0.086, 0.066), mat=M_BLACK, segs=28, axis='Y', bevel=0.004, bsegs=2)
    make_cyl("afg_KnobCap", 0.014, 0.018, loc=(0.075, -0.095, 0.066), mat=M_DARKGREY, segs=24, axis='Y', bevel=0.005, bsegs=2)
    # BNC output
    make_cyl("afg_BNC_Barrel", 0.0115, 0.024, loc=(0.105, -0.092, 0.036), mat=M_ALU_BRUSH, segs=24, axis='Y', bevel=0.003)
    make_cyl("afg_BNC_Hole", 0.0070, 0.006, loc=(0.105, -0.105, 0.036), mat=M_BLACK, segs=20, axis='Y')
    make_cyl("afg_BNC_Pin", 0.0026, 0.010, loc=(0.105, -0.105, 0.036), mat=M_BRASS, segs=12, axis='Y')
    make_cyl("afg_LED", 0.0045, 0.006, loc=(0.115, -0.084, 0.096), mat=M_LED_GREEN, segs=14, axis='Y')
    # panel silkscreen labels
    make_text("afg_Label_Wave", "SINE", 0.014, (-0.055, -0.092, 0.018), M_PAPER)
    make_text("afg_Label_Out", "OUT", 0.013, (0.105, -0.100, 0.058), M_PAPER)

AFG_ROOT, AFG_PARTS = build_proto("AFG", build_afg)

# ---------- 6.3d analogue AC millivoltmeter (0.23 x 0.17 x 0.13)
def build_mv():
    new_proto_root("MV")
    make_box("mv_Body", 0.230, 0.170, 0.120, loc=(0, 0, 0.065), mat=M_CREAM, bevel=0.016, segs=4)
    make_box("mv_Panel", 0.216, 0.012, 0.104, loc=(0, -0.086, 0.066), mat=M_WHITE_PLASTIC, bevel=0.008, segs=2)
    # round dial
    make_cyl("mv_DialFace", 0.058, 0.006, loc=(-0.025, -0.094, 0.082), mat=M_PAPER, segs=36, axis='Y', bevel=0.002)
    # arc ticks
    ticks = []
    for tk in range(11):
        a = radians(210 - tk * 24)
        rr = 0.046
        ticks.append((0.0022, 0.003, 0.006, -0.025 + rr * cos(a), -0.098, 0.082 + rr * sin(a), -math.degrees(a)))
    make_boxes("mv_DialTicks", ticks, M_BLACK)
    # needle
    make_curve("mv_Needle", [(-0.025, -0.100, 0.082), (0.006, -0.100, 0.112)], 0.0026, M_POST_RED, kind='POLY', res=2)
    make_cyl("mv_Pivot", 0.006, 0.006, loc=(-0.025, -0.100, 0.082), mat=M_BLACK, segs=18, axis='Y')
    # zero knob + input posts
    make_cyl("mv_ZeroKnob", 0.014, 0.014, loc=(0.078, -0.094, 0.050), mat=M_DARKGREY, segs=22, axis='Y', bevel=0.004)
    for pi, (px, pmat) in enumerate(((-0.020, M_POST_RED), (0.030, M_POST_BLACK))):
        make_cyl(f"mv_Post_{pi}", 0.010, 0.010, loc=(px, -0.096, 0.024), mat=pmat, segs=20, axis='Y', bevel=0.003)
    make_text("mv_Label_Unit", "mV", 0.017, (0.020, -0.100, 0.060), M_BLACK)

MV_METER_ROOT, MV_METER_PARTS = build_proto("MV", build_mv)

# ---------- 6.3e anti-static bench mat (0.58 x 0.42 x 0.004)
def build_mat():
    new_proto_root("Mat")
    make_box("mat_Slab", 0.580, 0.420, 0.004, loc=(0, 0, 0.002), mat=M_MAT, bevel=0.008, segs=2)

MAT_ROOT, MAT_PARTS = build_proto("Mat", build_mat)

# ---------- 6.3f component / chip tray with a few DIP chips
def build_chip_tray():
    new_proto_root("ChipTray")
    make_box("tray_Base", 0.160, 0.120, 0.010, loc=(0, 0, 0.005), mat=M_WHITE_PLASTIC, bevel=0.006, segs=2)
    walls = [
        (0.160, 0.010, 0.020, 0, -0.055, 0.016), (0.160, 0.010, 0.020, 0, 0.055, 0.016),
        (0.010, 0.100, 0.020, -0.075, 0, 0.016), (0.010, 0.100, 0.020, 0.075, 0, 0.016)]
    make_boxes("tray_Walls", walls, M_WHITE_PLASTIC, bevel=0.004, segs=1)
    # DIP chips inside
    for ci, (cx, cy, ang) in enumerate(((-0.035, -0.015, 0), (0.020, 0.010, 12), (0.030, -0.028, -8))):
        make_box(f"tray_Chip_{ci}", 0.040, 0.018, 0.008, loc=(cx, cy, 0.016), mat=M_CHIP, rot=(0, 0, radians(ang)), bevel=0.002, segs=1)
        pins = []
        for px in (-0.012, 0.0, 0.012):
            pins.append((0.003, 0.006, 0.003, cx + px, cy - 0.012, 0.014))
            pins.append((0.003, 0.006, 0.003, cx + px, cy + 0.012, 0.014))
        make_boxes(f"tray_ChipPins_{ci}", pins, M_ALU_BRUSH)

TRAY_ROOT, TRAY_PARTS = build_proto("ChipTray", build_chip_tray)

# ---------- 6.3g chip puller / clip resting on the mat
def build_chip_clip():
    new_proto_root("ChipClip")
    # two slim arms joined at the top grip, splayed tips
    make_box("clip_ArmL", 0.010, 0.075, 0.006, loc=(-0.012, -0.012, 0.006), mat=M_BLUE_POT, rot=(0, 0, radians(-10)), bevel=0.003, segs=1)
    make_box("clip_ArmR", 0.010, 0.075, 0.006, loc=(0.012, -0.012, 0.006), mat=M_BLUE_POT, rot=(0, 0, radians(10)), bevel=0.003, segs=1)
    make_box("clip_Grip", 0.034, 0.016, 0.008, loc=(0, 0.028, 0.006), mat=M_CHARCOAL, bevel=0.004, segs=1)
    make_box("clip_TipL", 0.008, 0.014, 0.005, loc=(-0.020, -0.052, 0.005), mat=M_CHROME, bevel=0.002, segs=1)
    make_box("clip_TipR", 0.008, 0.014, 0.005, loc=(0.020, -0.052, 0.005), mat=M_CHROME, bevel=0.002, segs=1)

CLIP_ROOT, CLIP_PARTS = build_proto("ChipClip", build_chip_clip)

# ---------- 6.4 open experiment case with breadboard, TTL chips, jumper wires & component tray
random.seed(777001)
def build_breadboard():
    new_proto_root("Breadboard")
    # base & tray
    make_box("bb_Base", 0.52, 0.36, 0.056, loc=(0, 0, 0.028), mat=M_BLUE_CASE, bevel=0.014, segs=4)
    make_boxes("bb_TopRim", [
        (0.520, 0.012, 0.016, 0, -0.176, 0.055), (0.520, 0.012, 0.016, 0, 0.176, 0.055),
        (0.012, 0.340, 0.016, -0.256, 0, 0.055), (0.012, 0.340, 0.016, 0.256, 0, 0.055)], M_ALU_BRUSH, bevel=0.005, segs=2)
    # corner protectors
    caps = [(0.040, 0.040, 0.022, sx * 0.248, sy * 0.168, 0.011) for sx in (-1, 1) for sy in (-1, 1)]
    make_boxes("bb_CornerCaps", caps, M_ALU_BRUSH, bevel=0.008, segs=2)
    # component tray (right side)
    make_box("bb_TrayBottom", 0.140, 0.300, 0.008, loc=(0.176, 0, 0.061), mat=M_SILVER_CASE, bevel=0.003, segs=2)
    walls = [
        (0.008, 0.300, 0.042, 0.246, 0, 0.082), (0.008, 0.300, 0.042, 0.106, 0, 0.082),
        (0.140, 0.008, 0.042, 0.176, 0.146, 0.082), (0.140, 0.008, 0.042, 0.176, -0.146, 0.082)]
    make_boxes("bb_TrayWalls", walls, M_SILVER_CASE, bevel=0.004, segs=2)
    # spare bits inside tray
    make_boxes("bb_TrayChips", [(0.040, 0.018, 0.014, 0.150, 0.085, 0.073), (0.036, 0.016, 0.012, 0.200, 0.020, 0.072), (0.044, 0.018, 0.012, 0.168, -0.075, 0.071)], M_CHARCOAL, bevel=0.003, segs=2)
    make_tube("bb_TrayWireRed", [(0.140, 0.115, 0.070), (0.170, 0.128, 0.095), (0.208, 0.105, 0.100), (0.225, 0.078, 0.070)], 0.0028, M_WIRE_RED, sides=6, samples=6)
    make_tube("bb_TrayWireYellow", [(0.132, 0.052, 0.069), (0.156, 0.070, 0.090), (0.196, 0.060, 0.095), (0.228, 0.042, 0.070)], 0.0028, M_WIRE_YELLOW, sides=6, samples=6)
    make_cyl("bb_TrayScrewdriver", 0.0058, 0.095, loc=(0.210, -0.118, 0.072), mat=M_ORANGE, segs=16, axis='Y', bevel=0.002)
    # main prototyping panel
    make_box("bb_Panel", 0.322, 0.302, 0.014, loc=(-0.078, 0, 0.064), mat=M_BLUE_PANEL, bevel=0.004, segs=2)
    # ---- ICs (black DIP packages) + pins
    chips = [(-0.205, 0.105, 0.062, 0.026), (-0.132, 0.108, 0.046, 0.020), (-0.075, 0.108, 0.046, 0.020),
             (-0.010, 0.110, 0.052, 0.022), (-0.205, 0.045, 0.046, 0.020), (-0.150, 0.045, 0.062, 0.026),
             (-0.086, 0.045, 0.046, 0.020), (-0.022, 0.048, 0.046, 0.020),
             (-0.205, -0.022, 0.052, 0.022), (-0.140, -0.022, 0.046, 0.020), (-0.076, -0.022, 0.052, 0.022), (-0.012, -0.022, 0.046, 0.020)]
    chip_boxes = []; pins = []; notch = []
    for (cx, cy, w, d) in chips:
        chip_boxes.append((w, d, 0.016, cx, cy, 0.079))
        notch.append((0.009, 0.010, 0.003, cx - w / 2 + 0.005, cy, 0.0865))
        n = int((w - 0.010) / 0.019) + 1
        for k in range(n):
            px = cx - w / 2 + 0.008 + k * (w - 0.016) / max(1, n - 1)
            for sy in (-1, 1):
                pins.append((0.008, 0.008, 0.004, px, cy + sy * (d / 2 + 0.003), 0.0765))
                pins.append((0.006, 0.003, 0.014, px, cy + sy * (d / 2 + 0.0045), 0.070, 0))
    make_boxes("bb_Chips", chip_boxes, M_CHIP, bevel=0.003, segs=2)
    make_boxes("bb_ChipNotches", notch, M_DARKGREY)
    make_boxes("bb_ChipPins", pins, M_ALU_BRUSH)
    # ---- two 7-seg LED displays (red, lit)
    for di, dx in enumerate((0.022, 0.062)):
        make_box(f"bb_7SegBg_{di}", 0.034, 0.048, 0.016, loc=(dx, 0.112, 0.079), mat=M_7SEG_OFF, bevel=0.003, segs=2)
        segs = seven_seg_boxes("8", dx, 0.112, 0.0880, digit_w=0.012, digit_h=0.034, thick=0.0030, gap=0.0, plane='XY')
        # tweak mapping: boxes are (sx,sy,sz) in plane XY so set thin z
        segs2 = [(b[0] * 0.42, b[1] * 0.86, 0.002, b[3], b[4], 0.0880) for b in segs]
        make_boxes(f"bb_7SegLit_{di}", segs2, M_SEG_RED)
    # ---- electrolytic capacitors
    for ci, (cx, cy) in enumerate([(-0.238, 0.148), (-0.220, 0.148), (-0.202, 0.148), (-0.238, -0.142), (-0.218, -0.142)]):
        make_cyl(f"bb_Cap_{ci}", 0.0088, 0.030, loc=(cx, cy, 0.086), mat=M_CHARCOAL, segs=20, bevel=0.002, bsegs=2)
        make_cyl(f"bb_CapTop_{ci}", 0.0076, 0.0022, loc=(cx, cy, 0.102), mat=M_ALU_BRUSH, segs=18)
        make_box(f"bb_CapStripe_{ci}", 0.004, 0.016, 0.002, loc=(cx + 0.0055, cy, 0.080), mat=M_ALU_BRUSH)
    # ---- blue trim potentiometers
    for pi, (cx, cy) in enumerate([(0.056, 0.030), (0.056, -0.020)]):
        make_box(f"bb_Pot_{pi}", 0.018, 0.018, 0.012, loc=(cx, cy, 0.078), mat=M_BLUE_POT, bevel=0.003, segs=2)
        make_cyl(f"bb_PotShaft_{pi}", 0.0045, 0.008, loc=(cx, cy, 0.087), mat=M_ALU_BRUSH, segs=16, bevel=0.001)
        make_box(f"bb_PotSlot_{pi}", 0.009, 0.0018, 0.001, loc=(cx, cy, 0.0912), mat=M_DARKGREY)
    # ---- crystal cans + slide switches + resistors
    make_boxes("bb_Crystals", [(0.016, 0.008, 0.008, -0.188, 0.008, 0.075), (0.012, 0.007, 0.007, -0.045, 0.076, 0.075)], M_ALU_BRUSH, bevel=0.003, segs=2)
    for si, (cx, cy) in enumerate([(0.020, -0.052), (0.044, -0.052), (0.020, -0.082), (0.044, -0.082)]):
        make_box(f"bb_Switch_{si}", 0.018, 0.011, 0.008, loc=(cx, cy, 0.076), mat=M_CHARCOAL, bevel=0.002, segs=2)
        make_box(f"bb_SwitchAct_{si}", 0.008, 0.006, 0.007, loc=(cx + 0.003, cy, 0.082), mat=M_ALU_BRUSH, bevel=0.002, segs=1)
    res = []
    for k in range(10):
        rx = -0.222 + k * 0.019
        res.append((0.013, 0.0046, 0.0046, rx, 0.155, 0.075, 0))
    make_boxes("bb_Resistors", res, M_CERAMIC, bevel=0.002, segs=2)
    # ---- indicator LEDs along top edge
    led_specs = [(-0.062, 0.142, M_LED_RED), (-0.045, 0.142, M_LED_RED), (-0.028, 0.142, M_LED_RED),
                 (-0.004, 0.142, M_LED_GREEN), (0.010, 0.142, M_LED_GREEN), (-0.078, 0.142, M_LED_YELLOW), (-0.090, 0.142, M_LED_YELLOW)]
    for li, (lx, ly, lm) in enumerate(led_specs):
        make_cyl(f"bb_LED_{li}", 0.0042, 0.015, loc=(lx, ly, 0.079), mat=lm, segs=16, bevel=0.0015)
        make_cyl(f"bb_LEDBase_{li}", 0.0055, 0.004, loc=(lx, ly, 0.073), mat=M_ALU_BRUSH, segs=16)
    # ---- binding posts (4 colours) bottom-left edge
    for bi, (bx, mat) in enumerate([(-0.225, M_LED_RED), (-0.205, M_BLACK), (-0.185, M_LED_YELLOW), (-0.165, M_LED_GREEN)]):
        make_cyl(f"bb_Post_{bi}", 0.0062, 0.020, loc=(bx, -0.135, 0.080), mat=M_ALU_BRUSH, segs=18, bevel=0.002)
        make_cyl(f"bb_PostNut_{bi}", 0.0082, 0.007, loc=(bx, -0.135, 0.091), mat=mat, segs=20, bevel=0.002)
    # ---- 38 colourful jumper wires arcing between IC rows
    wire_cols = [M_WIRE_YELLOW] * 15 + [M_WIRE_GREEN] * 11 + [M_WIRE_RED] * 6 + [M_WIRE_BLUE] * 4 + [M_WIRE_WHITE] * 2
    random.shuffle(wire_cols)
    for wi, wm in enumerate(wire_cols):
        x1 = random.uniform(-0.228, -0.105); y1 = random.uniform(-0.118, 0.112)
        x2 = random.uniform(-0.055, 0.066); y2 = random.uniform(-0.118, 0.112)
        h = random.uniform(0.040, 0.090)
        dxm = (x1 + x2) / 2 + random.uniform(-0.018, 0.018)
        dym = (y1 + y2) / 2 + random.uniform(-0.015, 0.015)
        pts = [(x1, y1, 0.0745), (x1 + (x2 - x1) * 0.22, y1 + (y2 - y1) * 0.20, 0.0745 + h * 0.82),
               (dxm, dym, 0.0745 + h), (x1 + (x2 - x1) * 0.78, y1 + (y2 - y1) * 0.80, 0.0745 + h * 0.80),
               (x2, y2, 0.0745)]
        make_tube(f"bb_Jumper_{wi:02d}", pts, 0.0025, wm, sides=6, samples=6)

BB_ROOT, BB_PARTS = build_proto("Breadboard", build_breadboard)
print("equipment prototypes ready")

# ---------- 6.5 station layout: V2 trainer + instruments per bay (analog bench)
# Per station: anti-static mat up front with the V2 trainer; chip tray + chip clip on the mat;
# millivoltmeter and DMM beside the trainer; PSU / AFG / oscilloscope along the rear edge by the shelf.
random.seed(4242)
pl = {"trainer": [], "psu": [], "afg": [], "scope": [], "mv": [], "dmm": [], "tray": [], "mat": [], "clip": []}
for r, yc in enumerate(ROWS):
    for side in (-1, 1):
        fy = yc + side * 0.62          # outer row (student edge)
        ry = yc + side * 0.36          # inner row (clear of the central shelf overhang)
        rz = 180.0 if side == 1 else 0.0
        for bx in BAY_X:
            pl["mat"].append((bx - 0.30, fy, TOPZ, rz))
            pl["trainer"].append((bx - 0.30, fy, TOPZ + 0.004, rz))
            pl["tray"].append((bx - 0.80, fy, TOPZ, rz))
            pl["clip"].append((bx - 0.30, fy - side * 0.10, TOPZ + 0.004, rz))
            pl["mv"].append((bx + 0.15, fy, TOPZ, rz))
            pl["dmm"].append((bx + 0.66, fy, TOPZ, rz))
            pl["psu"].append((bx - 0.62, ry, TOPZ, rz))
            pl["afg"].append((bx - 0.10, ry, TOPZ, rz))
            pl["scope"].append((bx + 0.45, ry, TOPZ, rz))

instance_proto(CC_ROOT, CC_PARTS, pl["trainer"], "06_Instruments", "TrainerV2")
instance_proto(PSU_ROOT, PSU_PARTS, pl["psu"], "06_Instruments", "BenchPSU")
instance_proto(AFG_ROOT, AFG_PARTS, pl["afg"], "06_Instruments", "SignalGen")
instance_proto(OSC_ROOT, OSC_PARTS, pl["scope"], "06_Instruments", "Oscilloscope")
instance_proto(MV_METER_ROOT, MV_METER_PARTS, pl["mv"], "06_Instruments", "Millivoltmeter")
instance_proto(MM_ROOT, MM_PARTS, pl["dmm"], "06_Instruments", "Multimeter")
instance_proto(TRAY_ROOT, TRAY_PARTS, pl["tray"], "06_Instruments", "ChipTray")
instance_proto(MAT_ROOT, MAT_PARTS, pl["mat"], "06_Instruments", "BenchMat")
instance_proto(CLIP_ROOT, CLIP_PARTS, pl["clip"], "06_Instruments", "ChipClip")
print(f"stations: {len(pl['trainer'])}; psu={len(pl['psu'])} afg={len(pl['afg'])} scope={len(pl['scope'])} mv={len(pl['mv'])} dmm={len(pl['dmm'])} tray={len(pl['tray'])}")

# ================================================================== 7. STOOLS & PROPS
# ---------- 7.1 lab stool prototype (0.33 dia, seat top z=0.49)
def build_stool():
    new_proto_root("Stool")
    # fabric cushion with piping
    make_cyl("st_Seat", 0.165, 0.058, loc=(0, 0, 0.461), mat=M_FABRIC_STOOL, segs=40, bevel=0.024, bsegs=4)
    make_torus("st_SeatPipe", 0.158, 0.008, loc=(0, 0, 0.436), mat=M_RUBBER, segs=36, rings=10)
    # seat pan + gas cylinder + bellows
    make_cyl("st_Pan", 0.150, 0.024, loc=(0, 0, 0.420), mat=M_BLACK, segs=32, bevel=0.006)
    make_cyl("st_GasUpper", 0.026, 0.150, loc=(0, 0, 0.335), mat=M_CHROME, segs=24, bevel=0.004)
    make_cyl("st_Bellows", 0.034, 0.060, loc=(0, 0, 0.392), mat=M_RUBBER, segs=24, bevel=0.008, bsegs=3)
    make_cyl("st_GasLower", 0.031, 0.250, loc=(0, 0, 0.185), mat=M_CHARCOAL, segs=24, bevel=0.004)
    # foot ring + spokes
    make_torus("st_FootRing", 0.135, 0.011, loc=(0, 0, 0.215), mat=M_CHROME, segs=40, rings=10)
    for k in range(3):
        a = radians(30 + k * 120)
        make_cyl(f"st_FootSpoke_{k}", 0.006, 0.112, loc=(0.082 * cos(a), 0.082 * sin(a), 0.215), mat=M_CHROME, segs=14, axis='X', rot=(0, 0, a))
    # five-star base with casters
    for k in range(5):
        a = radians(18 + k * 72)
        ax, ay = cos(a), sin(a)
        make_box(f"st_Arm_{k}", 0.170, 0.042, 0.028, loc=(0.085 * ax, 0.085 * ay, 0.064), mat=M_ALU_BRUSH, rot=(0, 0, a), bevel=0.010, segs=3)
        make_cyl(f"st_ArmCap_{k}", 0.027, 0.048, loc=(0.165 * ax, 0.165 * ay, 0.060), mat=M_RUBBER, segs=20, axis='Z', bevel=0.008, bsegs=2)
        # caster fork + wheel
        make_box(f"st_Fork_{k}", 0.042, 0.034, 0.050, loc=(0.165 * ax, 0.165 * ay, 0.038), mat=M_ALU_BRUSH, rot=(0, 0, a), bevel=0.006, segs=2)
        make_cyl(f"st_Wheel_{k}", 0.026, 0.032, loc=(0.165 * ax, 0.165 * ay, 0.026), mat=M_RUBBER, segs=24, axis='X', rot=(0, 0, a + radians(90)), bevel=0.006, bsegs=2)
        make_cyl(f"st_WheelHub_{k}", 0.011, 0.036, loc=(0.165 * ax, 0.165 * ay, 0.026), mat=M_ALU_BRUSH, segs=16, axis='X', rot=(0, 0, a + radians(90)))

STOOL_ROOT, STOOL_PARTS = build_proto("Stool", build_stool)

# placements along 5 aisles; leave one gap where the coat is draped
COAT_STOOL_POS = (5.66, 2.70, 0.0)
random.seed(9911)
stool_pl = []
for aisle_y in [0.46, 2.70, 5.12, 7.58, 9.98]:
    xs = [1.32, 2.78, 4.22, 5.66, 7.10, 8.56, 9.98, 11.42]
    for k, sx in enumerate(xs):
        if random.random() < 0.10:
            continue
        px = sx + random.uniform(-0.24, 0.24); py = aisle_y + random.uniform(-0.10, 0.10)
        if abs(px - COAT_STOOL_POS[0]) < 0.50 and abs(aisle_y - COAT_STOOL_POS[1]) < 0.25:
            continue
        stool_pl.append((px, py, 0.0, random.uniform(0, 360)))
stool_pl.append((COAT_STOOL_POS[0], COAT_STOOL_POS[1], 0.0, 25.0))
instance_proto(STOOL_ROOT, STOOL_PARTS, stool_pl, "07_Stools", "Stool")
print(f"stools: {len(stool_pl)}")

# ---------- 7.1b static mesh merge (P2, bmesh)
# 严禁 bpy.ops.object.join()（后台模式会导致构建中止不落盘）。这里用自定义 bmesh
# 把允许分区内的静态、非交互重复网格合并为更少对象：顶点烘焙到世界坐标，保留材质槽、
# UV/法线。受契约/锚点语义保护的对象（仪器、训练箱、套件、黑板、讲义、芯片托盘、
# 锚点相关）不参与合并；相机/灯/曲线/字体不参与。
MERGE_COLS = {
    "01_Architecture", "03_Doors_Windows", "04_Ceiling_Lights",
    "05_Benches", "07_Stools", "08_Props",
}
MERGE_PROTECT_PREFIX = (
    "Poster_", "NearWall_Board", "Paper_", "Sheet_", "Handout", "Report",
    "Chalk_", "Screen_", "Proj_", "Speaker_", "Fan_", "ElecCabinet_",
    "Blackboard_", "ChalkTray",
)

def _merge_is_protected(ob):
    if ob.type != 'MESH':
        return True
    if not any(c.name in MERGE_COLS for c in ob.users_collection):
        return True
    return any(ob.name.startswith(p) for p in MERGE_PROTECT_PREFIX)

def _copy_mesh_into_bm(bm, ob, mat_map, mats, uv_layer):
    me = ob.data
    mw = ob.matrix_world
    vmap = {}
    for v in me.vertices:
        vmap[v.index] = bm.verts.new(mw @ v.co)
    for m in me.materials:
        if m.name not in mat_map:
            mat_map[m.name] = len(mats)
            mats.append(m)
    uv_active = me.uv_layers.active if me.uv_layers.active else None
    for p in me.polygons:
        face = bm.faces.new([vmap[i] for i in p.vertices])
        if me.materials:
            face.material_index = mat_map[me.materials[p.material_index].name]
        if uv_active is not None:
            for li, loop in zip(p.loop_indices, face.loops):
                loop[uv_layer].uv = uv_active.data[li].uv
    bm.normal_update()

def _emit_merged_object(bm, base_name, mats, collection):
    out_mesh = bpy.data.meshes.new("Merged_" + base_name)
    bm.to_mesh(out_mesh)
    bm.free()
    for m in mats:
        out_mesh.materials.append(m)
    out_ob = bpy.data.objects.new("Merged_" + base_name, out_mesh)
    collection.objects.link(out_ob)
    return out_ob

def bake_shared_modifiers():
    """按 mesh datablock 把评估网格（含修改器）固化一次；工位实例共享同一 datablock，
    导出 glTF 时多 node 引用同一 mesh，避免修改器导致逐实例评估网格扇出。锚点矩阵不变。"""
    dg = bpy.context.evaluated_depsgraph_get()
    seen = set()
    for ob in list(bpy.data.objects):
        if ob.type != 'MESH':
            continue
        old = ob.data
        if old.name in seen:
            continue
        seen.add(old.name)
        ev = ob.evaluated_get(dg)
        new = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
        new.name = old.name + "_applied"
        slot_names = [m.name for m in new.materials]
        for m in old.materials:
            if m.name not in slot_names:
                new.materials.append(m)
        users = [o for o in bpy.data.objects if o.type == 'MESH' and o.data == old]
        for u in users:
            u.data = new
        for mod in list(ob.modifiers):
            ob.modifiers.remove(mod)
        if old.users == 0:
            bpy.data.meshes.remove(old)

def merge_static_meshes():
    allowed = [o for o in scene.objects if not _merge_is_protected(o)]

    # phase 1: merge objects that share the same mesh datablock (deterministic prototype repeats)
    by_data = {}
    for o in allowed:
        by_data.setdefault(o.data, []).append(o)
    g1 = 0; singles = 0
    for me, group in by_data.items():
        if len(group) < 2:
            singles += 1
            continue
        bm = bmesh.new(); mat_map = {}; mats = []
        uv_layer = bm.loops.layers.uv.new("UVMap")
        for ob in group:
            _copy_mesh_into_bm(bm, ob, mat_map, mats, uv_layer)
        _emit_merged_object(bm, me.name, mats, group[0].users_collection[0])
        for ob in group:
            bpy.data.objects.remove(ob, do_unlink=True)
        g1 += 1

    # phase 2: combine remaining single-off static meshes grouped by material
    leftovers = [o for o in scene.objects if not _merge_is_protected(o)]
    by_mat = {}
    for o in leftovers:
        key = o.data.materials[0].name if o.data.materials else "none"
        by_mat.setdefault(key, []).append(o)
    g2 = 0
    for mat_name, group in by_mat.items():
        if len(group) < 2:
            continue
        bm = bmesh.new(); mat_map = {}; mats = []
        uv_layer = bm.loops.layers.uv.new("UVMap")
        for ob in group:
            _copy_mesh_into_bm(bm, ob, mat_map, mats, uv_layer)
        _emit_merged_object(bm, "Env_" + mat_name, mats, group[0].users_collection[0])
        for ob in group:
            bpy.data.objects.remove(ob, do_unlink=True)
        g2 += 1
    print(f"MERGE: phase1 datablock groups={g1} single-off phase2 groups={g2} leftover singles={singles}")

# ---------- 7.2 props: papers, pens, toolboxes, coat, backpack, laptop, bottles, extinguisher
set_col("08_Props")

def rotated_axes(angle_deg):
    a = radians(angle_deg)
    return (cos(a), sin(a), 0), (-sin(a), cos(a), 0)

# papers & notebooks on shelf tops / free tabletop spots
def sheet(name, cx, cy, cz, w, h, angle, mat):
    r, u = rotated_axes(angle)
    make_decal(name, (cx, cy, cz), r, u, w, h, mat)

sheet("Paper_Shelf_0", 2.35, 3.86, SHELFZ + 0.0014, 0.21, 0.297, 8, M_PAPER)
sheet("Paper_Shelf_0b", 2.40, 3.89, SHELFZ + 0.0026, 0.21, 0.297, -4, M_HANDOUT)
sheet("Paper_Shelf_0c", 2.72, 3.72, SHELFZ + 0.0018, 0.21, 0.297, 22, M_PAPER)
sheet("Paper_Table_1", 8.30, 3.90 - 0.62, TOPZ + 0.0014, 0.297, 0.21, 5, M_HANDOUT)
sheet("Paper_Table_1b", 8.36, 3.90 - 0.585, TOPZ + 0.0026, 0.297, 0.21, -3, M_PAPER)
sheet("Paper_Table_1c", 8.72, 3.90 - 0.53, TOPZ + 0.0014, 0.21, 0.297, 34, M_PAPER_RED)
# canonical anchor station (row yc=3.90, side +1, bay x=6.50): handout + report sheets
sheet("Paper_Bench_Handout", 5.55, 4.52, TOPZ + 0.0014, 0.21, 0.297, -6, M_HANDOUT)
sheet("Paper_Bench_Report", 7.34, 4.52, TOPZ + 0.0014, 0.297, 0.21, 4, M_PAPER)
sheet("Paper_Shelf_2", 6.55, 6.28, SHELFZ + 0.0014, 0.21, 0.297, -12, M_HANDOUT)
sheet("Paper_Shelf_2b", 6.62, 6.32, SHELFZ + 0.0026, 0.21, 0.297, 6, M_PAPER)
sheet("Paper_Shelf_2c", 10.05, 6.40, SHELFZ + 0.0014, 0.297, 0.21, 14, M_HANDOUT)
sheet("Paper_Table_2", 2.52, 6.35 + 0.62, TOPZ + 0.0014, 0.297, 0.21, -4, M_HANDOUT)
sheet("Paper_Table_2b", 2.58, 6.35 + 0.585, TOPZ + 0.0026, 0.297, 0.21, 5, M_PAPER)
sheet("Paper_Shelf_3", 5.68, 8.84, SHELFZ + 0.0014, 0.21, 0.297, 17, M_HANDOUT)
sheet("Paper_Shelf_3b", 5.64, 8.80, SHELFZ + 0.0026, 0.21, 0.297, 3, M_PAPER)
sheet("Paper_Shelf_3c", 5.98, 8.92, SHELFZ + 0.0018, 0.297, 0.21, -21, M_PAPER)
sheet("Paper_Shelf_0d", 9.96, 1.48, SHELFZ + 0.0014, 0.21, 0.297, -7, M_PAPER)
sheet("Paper_Shelf_0e", 9.92, 1.52, SHELFZ + 0.0026, 0.21, 0.297, 11, M_HANDOUT)
# notebooks as thin boxes (pages + cover + elastic band)
def notebook(name, cx, cy, bz, w, h, th, angle, cover):
    make_box(name + "_Pages", w - 0.006, h - 0.006, th, loc=(cx, cy, bz + th / 2), mat=M_PAPER, rot=(0, 0, radians(angle)), bevel=0.002, segs=1)
    make_box(name + "_Cover", w, h, 0.0035, loc=(cx, cy, bz + th + 0.0018), mat=cover, rot=(0, 0, radians(angle)), bevel=0.002, segs=2)
    make_box(name + "_Back", w, h, 0.0035, loc=(cx, cy, bz + 0.0018), mat=cover, rot=(0, 0, radians(angle)), bevel=0.002, segs=2)
    make_box(name + "_Band", 0.012, h, 0.004, loc=(cx + 0.055 * cos(radians(angle)), cy + 0.055 * sin(radians(angle)), bz + th + 0.0042), mat=M_BLACK, rot=(0, 0, radians(angle)), bevel=0.001, segs=1)

notebook("Notebook_0", 8.98, 8.82, SHELFZ + 0.001, 0.155, 0.215, 0.014, -8, M_BENCH_SEAM)
notebook("Notebook_1", 3.70, 1.46, SHELFZ + 0.001, 0.145, 0.205, 0.012, 14, M_PACK_NAVY)
notebook("Notebook_2", 10.52, 3.88, SHELFZ + 0.001, 0.16, 0.225, 0.016, -16, M_TEAL)
notebook("Notebook_3", 2.95, 6.34, SHELFZ + 0.001, 0.15, 0.21, 0.011, 6, M_RED_EXT)

# pens and pencil on papers
def pen(name, x, y, z, angle, length=0.145, mat=M_BLUE_DARK, r=0.0042):
    a = radians(angle)
    make_cyl(name, r, length, loc=(x, y, z), mat=mat, segs=12, axis='X', rot=(0, 0, a), bevel=0.0012)
    make_cyl(name + "_Tip", r * 0.55, 0.022, loc=(x + (length / 2 + 0.011) * cos(a), y + (length / 2 + 0.011) * sin(a), z), mat=M_ALU_BRUSH, segs=10, axis='X', rot=(0, 0, a))
pen("Pen_0", 2.18, 3.66, SHELFZ + 0.006, -52, mat=M_BLUE_DARK)
pen("Pen_1", 8.46, 3.31, TOPZ + 0.006, 28, mat=M_CHROME)
pen("Pen_2", 6.42, 6.19, SHELFZ + 0.006, 76, mat=M_BLACK)
pen("Pen_3", 2.68, 6.92, TOPZ + 0.006, -18, mat=M_BLUE_DARK)
pen("Marker_4", 2.86, 3.80, SHELFZ + 0.008, 62, length=0.125, mat=M_BLACK, r=0.0065)

# ---- yellow toolbox stack on shelf row2 (prominent in main view)
def toolbox(name, cx, cy, bz, L, W, H):
    # body
    make_box(f"{name}_Body", L, W, H * 0.70, loc=(cx, cy, bz + H * 0.35), mat=M_TOOLBOX_YELLOW, bevel=0.016, segs=3)
    # lid
    make_box(f"{name}_Lid", L * 1.015, W * 1.03, H * 0.34, loc=(cx, cy, bz + H * 0.83), mat=M_TOOLBOX_YELLOW, bevel=0.018, segs=3)
    make_box(f"{name}_Seam", L * 1.02, W * 1.035, H * 0.055, loc=(cx, cy, bz + H * 0.655), mat=M_TOOLBOX_SEAM)
    # corner ribs
    ribs = []
    for sx in (-1, 1):
        ribs.append((0.018, W * 1.02, H * 0.58, cx + sx * (L / 2 - 0.010), cy, bz + H * 0.36))
    for sy in (-1, 1):
        ribs.append((L * 1.012, 0.018, H * 0.58, cx, cy + sy * (W / 2 - 0.010), bz + H * 0.36))
    make_boxes(f"{name}_Ribs", ribs, M_TOOLBOX_YELLOW, bevel=0.005, segs=2)
    # handle + latches
    make_box(f"{name}_Handle", L * 0.34, 0.028, 0.022, loc=(cx, cy, bz + H + 0.022), mat=M_CHARCOAL, bevel=0.009, segs=2)
    for sx in (-1, 1):
        make_box(f"{name}_HandlePost_{sx}", 0.026, 0.030, 0.036, loc=(cx + sx * L * 0.17, cy, bz + H + 0.006), mat=M_TOOLBOX_SEAM, bevel=0.006, segs=2)
        make_box(f"{name}_Latch_{sx}", 0.036, 0.016, 0.070, loc=(cx + sx * L * 0.27, cy - W / 2 - 0.006, bz + H * 0.70), mat=M_CHROME, bevel=0.007, segs=2)
    make_box(f"{name}_Label", L * 0.30, 0.006, H * 0.16, loc=(cx + L * 0.14, cy - W / 2 - 0.002, bz + H * 0.45), mat=M_PAPER, bevel=0.002, segs=1)

toolbox("Toolbox_A_bottom", 8.45, 6.33, SHELFZ, 0.50, 0.235, 0.185)
toolbox("Toolbox_A_top", 8.44, 6.35, SHELFZ + 0.185, 0.42, 0.205, 0.150)
toolbox("Toolbox_B_bottom", 8.42, 6.36, SHELFZ + 0.185 + 0.150, 0.33, 0.175, 0.125)
toolbox("Toolbox_C_bottom", 1.55, 8.88, SHELFZ, 0.46, 0.225, 0.175)
toolbox("Toolbox_C_top", 1.56, 8.86, SHELFZ + 0.175, 0.38, 0.195, 0.135)

# ---- brown jacket draped over a stool
cx, cy = COAT_STOOL_POS[0], COAT_STOOL_POS[1]
make_box("Coat_Top", 0.42, 0.37, 0.075, loc=(cx, cy, 0.527), mat=M_COAT, bevel=0.036, segs=4)
# hanging front & back panels
make_box("Coat_FrontPanel", 0.36, 0.045, 0.36, loc=(cx, cy - 0.185, 0.355), mat=M_COAT, bevel=0.026, segs=4)
make_box("Coat_BackPanel", 0.38, 0.045, 0.30, loc=(cx + 0.02, cy + 0.185, 0.385), mat=M_COAT_DARK, bevel=0.026, segs=4)
# sleeves (tubes hanging down the sides)
make_tube("Coat_Sleeve_L", [(cx - 0.20, cy - 0.05, 0.50), (cx - 0.235, cy - 0.10, 0.42), (cx - 0.225, cy - 0.135, 0.30), (cx - 0.195, cy - 0.150, 0.235), (cx - 0.165, cy - 0.165, 0.215)], 0.052, M_COAT, sides=10, samples=6)
make_tube("Coat_Sleeve_R", [(cx + 0.20, cy - 0.03, 0.50), (cx + 0.235, cy - 0.07, 0.41), (cx + 0.245, cy - 0.085, 0.29), (cx + 0.225, cy - 0.095, 0.225), (cx + 0.205, cy - 0.11, 0.215)], 0.052, M_COAT_DARK, sides=10, samples=6)
# collar and shoulder folds
make_torus("Coat_Collar", 0.095, 0.030, loc=(cx, cy - 0.055, 0.565), mat=M_COAT_DARK, rot=(radians(16), 0, 0), segs=28, rings=10)
make_box("Coat_Placket", 0.032, 0.022, 0.34, loc=(cx + 0.03, cy - 0.211, 0.352), mat=M_COAT_DARK, bevel=0.010, segs=2)
for k in range(3):
    make_cyl(f"Coat_Button_{k}", 0.011, 0.007, loc=(cx + 0.03, cy - 0.224, 0.43 - k * 0.075), mat=M_CHARCOAL, segs=14, axis='Y', bevel=0.002)
# a few soft fold tubes over the top
make_tube("Coat_Fold1", [(cx - 0.17, cy - 0.08, 0.555), (cx - 0.03, cy - 0.14, 0.570), (cx + 0.12, cy - 0.11, 0.558)], 0.032, M_COAT, sides=8, samples=7)
make_tube("Coat_Fold2", [(cx - 0.13, cy + 0.11, 0.555), (cx + 0.02, cy + 0.15, 0.566), (cx + 0.15, cy + 0.09, 0.550)], 0.035, M_COAT_DARK, sides=8, samples=7)

# ---- backpacks
def backpack(name, cx, cy, bz, rot_deg=0.0, scale=1.0):
    # upright soft bag; modelled around local centre then placed with rotation about Z via parent-less approx: use rot z on boxes
    # main body
    make_box(f"{name}_Body", 0.285, 0.155, 0.40, loc=(cx, cy, bz + 0.205), mat=M_PACK_NAVY, rot=(0, 0, radians(rot_deg)), bevel=0.058, segs=5)
    # front pocket & zips
    a = radians(rot_deg); nx, ny = sin(a), -cos(a)  # local -Y direction in world
    px, py = cx + nx * 0.085, cy + ny * 0.085
    make_box(f"{name}_Pocket", 0.215, 0.060, 0.21, loc=(px, py, bz + 0.155), mat=M_PACK_NAVY, rot=(0, 0, a), bevel=0.034, segs=4)
    make_box(f"{name}_Zip1", 0.200, 0.010, 0.010, loc=(px + nx * 0.031, py + ny * 0.031, bz + 0.245), mat=M_ALU_BRUSH, rot=(0, 0, a), bevel=0.004, segs=1)
    make_box(f"{name}_Zip2", 0.185, 0.010, 0.008, loc=(cx + nx * 0.073, cy + ny * 0.073, bz + 0.355), mat=M_ALU_BRUSH, rot=(0, 0, a), bevel=0.003, segs=1)
    make_box(f"{name}_Patch", 0.085, 0.012, 0.055, loc=(px + nx * 0.037, py + ny * 0.037, bz + 0.175), mat=M_PACK_DARK, rot=(0, 0, a), bevel=0.010, segs=2)
    # top grab handle
    make_torus(f"{name}_Handle", 0.045, 0.011, loc=(cx, cy, bz + 0.425), mat=M_PACK_DARK, rot=(radians(90), 0, a), segs=22, rings=8)
    # straps lying behind on the shelf
    for sx in (-1, 1):
        offx = cos(a) * sx * 0.085
        offy = sin(a) * sx * 0.085
        pts = [(cx + offx, cy + offy + 0.060, bz + 0.33), (cx + offx, cy + offy + 0.155, bz + 0.18), (cx + offx * 1.1, cy + offy + 0.240, bz + 0.045), (cx + offx * 1.2, cy + offy + 0.310, bz + 0.020)]
        make_tube(f"{name}_Strap_{sx}", pts, 0.016, M_PACK_DARK, sides=8, samples=6)

backpack("Backpack_A", 6.15, 3.92, SHELFZ, rot_deg=-10)
backpack("Backpack_B", 2.10, 8.92, SHELFZ, rot_deg=165)
# second bag slung on bench edge near row0
backpack("Backpack_C", 12.35, 1.75, 0.0, rot_deg=25)

# ---- laptop (half-open) on shelf row2
lx, ly, lz = 4.28, 6.33, SHELFZ
make_box("Laptop_Base", 0.325, 0.225, 0.012, loc=(lx, ly, lz + 0.006), mat=M_LAPTOP_ALU, bevel=0.005, segs=3)
# keyboard
keys = []
for kr in range(5):
    for kc in range(12):
        keys.append((0.0195, 0.0175, 0.0022, lx - 0.118 + kc * 0.0215, ly - 0.065 + kr * 0.0205, lz + 0.0135))
make_boxes("Laptop_Keys", keys, M_BLACK, bevel=0.0012, segs=1)
make_box("Laptop_Trackpad", 0.108, 0.060, 0.002, loc=(lx, ly - 0.070 + 0.010, lz + 0.013), mat=principled("M_trackpad", (0.62, 0.63, 0.65), metallic=0.85, roughness=0.32), bevel=0.002, segs=2)
# screen hinged at +Y edge, leaning back 15 deg
hinge_y = ly + 0.108; hinge_z = lz + 0.014
lid_angle = radians(15)
lid_cy = hinge_y + 0.110 * sin(lid_angle)
lid_cz = hinge_z + 0.110 * cos(lid_angle)
make_box("Laptop_Lid", 0.325, 0.225, 0.008, loc=(lx, lid_cy, lid_cz), mat=M_LAPTOP_ALU, rot=(radians(75), 0, 0), bevel=0.004, segs=3)
make_box("Laptop_Screen", 0.295, 0.185, 0.004, loc=(lx, lid_cy - 0.006 * sin(radians(75)), lid_cz + 0.006 * cos(radians(75))), mat=M_SCREEN, rot=(radians(75), 0, 0), bevel=0.002, segs=2)
make_box("Laptop_LogoGlow", 0.048, 0.048, 0.002, loc=(lx, lid_cy + 0.0045 * sin(radians(75)), lid_cz - 0.0045 * cos(radians(75))), mat=M_ALU_BRUSH, rot=(radians(75), 0, 0))

# ---- green drink bottles on shelves
def bottle(name, cx, cy, bz, s=1.0, liquid_mat=None):
    body = make_cyl(name + "_Body", 0.031 * s, 0.185 * s, loc=(cx, cy, bz + 0.0925 * s), mat=M_BOTTLE, segs=28, bevel=0.008, bsegs=3)
    make_cyl(name + "_Label", 0.0322 * s, 0.075 * s, loc=(cx, cy, bz + 0.092 * s), mat=M_BOTTLE_LABEL, segs=28)
    make_cyl(name + "_Neck", 0.0145 * s, 0.038 * s, loc=(cx, cy, bz + 0.200 * s), mat=M_BOTTLE, segs=24)
    make_cyl(name + "_Cap", 0.0175 * s, 0.030 * s, loc=(cx, cy, bz + 0.231 * s), mat=M_BOTTLE_CAP, segs=24, bevel=0.004, bsegs=2)
    # liquid column inside
    lm = liquid_mat or principled("M_liquid_green", (0.10, 0.62, 0.25), roughness=0.05, coat=0.4, transmission=0.55, alpha=0.85)
    make_cyl(name + "_Liquid", 0.028 * s, 0.135 * s, loc=(cx, cy, bz + 0.070 * s + 0.003), mat=lm, segs=24)

bottle("Bottle_Green_A", 7.96, 6.30, SHELFZ, 1.0)
bottle("Bottle_Green_B", 8.06, 6.44, SHELFZ, 0.94)
bottle("Bottle_Green_C", 11.25, 3.86, SHELFZ, 1.0)
bottle("Bottle_Green_D", 3.80, 6.42, SHELFZ, 1.02)

# ---- fire extinguisher beside front door
ex, ey = 0.23, 10.24
make_cyl("Ext_Body", 0.076, 0.43, loc=(ex, ey, 0.245), mat=M_RED_EXT, segs=32, bevel=0.024, bsegs=4)
make_cyl("Ext_BaseRing", 0.080, 0.030, loc=(ex, ey, 0.016), mat=M_CHARCOAL, segs=32, bevel=0.008)
make_cyl("Ext_Label", 0.0775, 0.15, loc=(ex, ey, 0.270), mat=M_PAPER, segs=32)
make_sphere("Ext_TopDome", 0.076, loc=(ex, ey, 0.460), mat=M_RED_EXT, segs=24, rings=14, scale=(1, 1, 0.55))
make_cyl("Ext_Neck", 0.023, 0.050, loc=(ex, ey, 0.505), mat=M_ALU_BRUSH, segs=20, bevel=0.004)
make_box("Ext_Valve", 0.060, 0.070, 0.050, loc=(ex, ey - 0.015, 0.535), mat=M_BLACK, bevel=0.012, segs=3)
make_box("Ext_LeverUpper", 0.036, 0.155, 0.018, loc=(ex, ey - 0.075, 0.575), mat=M_GREY_OSC, rot=(radians(-10), 0, 0), bevel=0.007, segs=2)
make_box("Ext_LeverLower", 0.032, 0.135, 0.016, loc=(ex, ey - 0.065, 0.548), mat=M_BLACK, rot=(radians(4), 0, 0), bevel=0.006, segs=2)
make_cyl("Ext_Gauge", 0.017, 0.016, loc=(ex + 0.030, ey - 0.040, 0.535), mat=M_CHROME, segs=24, axis='X', bevel=0.004)
make_tube("Ext_Hose", [(ex - 0.025, ey - 0.015, 0.525), (ex - 0.075, ey - 0.015, 0.480), (ex - 0.090, ey - 0.010, 0.390), (ex - 0.086, ey - 0.005, 0.260), (ex - 0.082, ey - 0.010, 0.170)], 0.011, M_RUBBER, sides=8, samples=7)
make_cyl("Ext_Nozzle", 0.016, 0.080, loc=(ex - 0.082, ey - 0.010, 0.145), mat=M_BLACK, segs=18, bevel=0.005)

# ---- 7.3 extra shelf dressing: book stacks, power strips, parts boxes, mugs, cable coils
BOOK_COLS = [M_TEAL, M_RED_EXT, M_PACK_NAVY, M_TOOLBOX_YELLOW, M_COAT, M_BLUE_DARK, M_CHARCOAL, M_PAPER]
def book_stack(name, cx, cy, bz, specs):
    z = bz
    for bi, (L, W, H, ang, cm) in enumerate(specs):
        a = radians(ang)
        make_box(f"{name}_Pages{bi}", L - 0.012, W - 0.010, H - 0.004, loc=(cx, cy, z + H / 2), mat=M_PAPER, rot=(0, 0, a), bevel=0.002, segs=1)
        make_box(f"{name}_CovT{bi}", L, W, 0.0034, loc=(cx, cy, z + H - 0.0017), mat=cm, rot=(0, 0, a), bevel=0.002, segs=2)
        make_box(f"{name}_CovB{bi}", L, W, 0.0034, loc=(cx, cy, z + 0.0017), mat=cm, rot=(0, 0, a), bevel=0.002, segs=2)
        sx = cx + (W / 2 - 0.002) * (-sin(a)); sy = cy + (W / 2 - 0.002) * cos(a)
        make_box(f"{name}_Spine{bi}", L, 0.008, H, loc=(sx, sy, z + H / 2), mat=cm, rot=(0, 0, a), bevel=0.003, segs=2)
        z += H

def power_strip(name, cx, cy, bz, ang=0.0, n=5, length=0.36):
    a = radians(ang)
    make_box(f"{name}_Body", length, 0.066, 0.032, loc=(cx, cy, bz + 0.016), mat=M_WHITE_PLASTIC, rot=(0, 0, a), bevel=0.010, segs=3)
    plates = []; holes = []
    for k in range(n):
        off = -length / 2 + 0.045 + k * (length - 0.09) / (n - 1)
        px = cx + off * cos(a); py = cy + off * sin(a)
        plates.append((0.048, 0.050, 0.004, px, py, bz + 0.0335, ang))
        for hx, hy, rot in [(-0.011, 0.008, 0), (0.011, 0.008, 0), (0.0, -0.010, 90)]:
            hx2 = hx * cos(a) - hy * sin(a); hy2 = hx * sin(a) + hy * cos(a)
            holes.append((0.004, 0.012, 0.002, px + hx2, py + hy2, bz + 0.0362, ang + rot))
    make_boxes(f"{name}_Sockets", plates, M_SOCKET, bevel=0.004, segs=1)
    make_boxes(f"{name}_Holes", holes, M_SOCKET_HOLE)
    # switch + LED at one end
    sx = cx + (-length / 2 + 0.018) * cos(a); sy = cy + (-length / 2 + 0.018) * sin(a)
    make_box(f"{name}_Switch", 0.022, 0.024, 0.006, loc=(sx, sy, bz + 0.034), mat=M_RED_EXT, rot=(0, 0, a), bevel=0.002, segs=1)
    # cable curving off the back of the shelf
    ex = cx + (length / 2 + 0.012) * cos(a); ey = cy + (length / 2 + 0.012) * sin(a)
    make_tube(f"{name}_Cable", [(ex, ey, bz + 0.018), (ex + 0.04, ey + 0.03, bz + 0.008), (ex + 0.05, ey + 0.11, bz + 0.006), (ex + 0.02, ey + 0.20, bz - 0.03), (ex - 0.03, ey + 0.29, bz - 0.09)], 0.0048, M_RUBBER, sides=7, samples=6)

M_CLEARBOX = principled("M_clearbox_plastic", (0.70, 0.82, 0.88), roughness=0.18, coat=0.4, alpha=0.55, transmission=0.25)
def parts_box(name, cx, cy, bz, w=0.25, d=0.165, h=0.070, ang=0.0):
    a = radians(ang)
    make_box(f"{name}_Base", w, d, h, loc=(cx, cy, bz + h / 2), mat=M_CLEARBOX, rot=(0, 0, a), bevel=0.012, segs=3)
    make_box(f"{name}_Lid", w + 0.012, d + 0.012, 0.020, loc=(cx, cy, bz + h + 0.010), mat=M_WHITE_PLASTIC, rot=(0, 0, a), bevel=0.008, segs=3)
    make_boxes(f"{name}_Latch", [(0.050, 0.010, 0.026, cx + 0.055 * cos(a) - (d / 2 + 0.006) * sin(a), cy + 0.055 * sin(a) + (d / 2 + 0.006) * cos(a), bz + h - 0.008, ang)], M_CHROME, bevel=0.004, segs=2)
    bits = []; cols = [M_RED_EXT, M_TOOLBOX_YELLOW, M_TEAL, M_CHARCOAL, M_ALU_BRUSH, M_LED_GREEN, M_PACK_NAVY]
    random.seed(310 + int(cx * 100))
    for k in range(9):
        lx = random.uniform(-w / 2 + 0.035, w / 2 - 0.035); ly = random.uniform(-d / 2 + 0.03, d / 2 - 0.03)
        wx = cx + lx * cos(a) - ly * sin(a); wy = cy + lx * sin(a) + ly * cos(a)
        bits.append((random.uniform(0.018, 0.040), random.uniform(0.014, 0.030), random.uniform(0.014, 0.032), wx, wy, bz + 0.020 + random.uniform(0, 0.018), ang + random.uniform(-30, 30)))
    for bi, b in enumerate(bits):
        make_box(f"{name}_Bit{bi}", b[0], b[1], b[2], loc=(b[3], b[4], b[5]), mat=cols[bi % len(cols)], rot=(0, 0, radians(b[6])), bevel=0.003, segs=1)

def mug(name, cx, cy, bz, mat=M_WHITE_PLASTIC, ang=0.0):
    make_cyl(f"{name}_Body", 0.040, 0.094, loc=(cx, cy, bz + 0.047), mat=mat, segs=32, bevel=0.006, bsegs=3)
    make_cyl(f"{name}_Inner", 0.034, 0.004, loc=(cx, cy, bz + 0.090), mat=principled("M_coffee", (0.07, 0.035, 0.018), roughness=0.12, coat=0.6), segs=28)
    make_torus(f"{name}_Handle", 0.027, 0.0068, loc=(cx + 0.045 * cos(radians(ang)), cy + 0.045 * sin(radians(ang)), bz + 0.050), mat=mat, rot=(radians(90), 0, radians(ang)), segs=24, rings=8)

def cable_coil(name, cx, cy, bz, mat=M_RUBBER):
    make_torus(f"{name}_Loop1", 0.066, 0.0075, loc=(cx, cy, bz + 0.008), mat=mat, segs=32, rings=8)
    make_torus(f"{name}_Loop2", 0.072, 0.0075, loc=(cx + 0.012, cy - 0.008, bz + 0.023), mat=mat, segs=32, rings=8)
    make_torus(f"{name}_Loop3", 0.060, 0.0070, loc=(cx - 0.008, cy + 0.010, bz + 0.036), mat=mat, segs=30, rings=8)
    make_box(f"{name}_Tie", 0.018, 0.030, 0.054, loc=(cx, cy, bz + 0.024), mat=M_TOOLBOX_YELLOW, bevel=0.004, segs=2)

# row 0 shelf
book_stack("Books_R0", 6.60, 1.47, SHELFZ, [(0.33, 0.235, 0.036, -5, M_TEAL), (0.31, 0.225, 0.028, 4, M_RED_EXT), (0.30, 0.215, 0.032, -8, M_PACK_NAVY), (0.27, 0.20, 0.024, 7, M_TOOLBOX_YELLOW)])
parts_box("Parts_R0", 7.45, 1.45, SHELFZ, ang=4)
power_strip("Strip_R0", 8.10, 1.48, SHELFZ, ang=0)
mug("Mug_R0", 4.92, 1.44, SHELFZ, ang=-30)
cable_coil("Coil_R0", 11.12, 1.46, SHELFZ, mat=M_RUBBER)

# row 1 shelf (left foreground + rest)
book_stack("Books_R1L", 1.36, 3.90, SHELFZ, [(0.32, 0.23, 0.038, 5, M_PACK_NAVY), (0.30, 0.22, 0.030, -4, M_TOOLBOX_YELLOW), (0.28, 0.21, 0.026, 8, M_RED_EXT)])
mug("Mug_R1L", 1.80, 3.78, SHELFZ, mat=principled("M_mug_green", (0.12, 0.34, 0.22), roughness=0.26, coat=0.35), ang=20)
parts_box("Parts_R1", 4.68, 3.86, SHELFZ, ang=-8)
power_strip("Strip_R1", 5.15, 3.96, SHELFZ, ang=0, length=0.32, n=4)
mug("Mug_R1", 7.08, 3.82, SHELFZ, mat=principled("M_mug_blue", (0.10, 0.24, 0.48), roughness=0.26, coat=0.35), ang=155)
book_stack("Books_R1", 8.78, 3.89, SHELFZ, [(0.32, 0.24, 0.038, 6, M_PACK_NAVY), (0.30, 0.22, 0.030, -4, M_PAPER), (0.28, 0.21, 0.026, 9, M_COAT)])
cable_coil("Coil_R1", 9.86, 4.00, SHELFZ, mat=M_LED_YELLOW)

# row 2 shelf
book_stack("Books_R2", 2.05, 6.35, SHELFZ, [(0.34, 0.24, 0.040, 3, M_BLUE_DARK), (0.31, 0.22, 0.028, -6, M_TOOLBOX_YELLOW), (0.28, 0.20, 0.026, 5, M_TEAL)])
power_strip("Strip_R2", 5.60, 6.28, SHELFZ, ang=4, length=0.34, n=5)
mug("Mug_R2", 11.10, 6.26, SHELFZ, ang=20)

# row 3 shelf
book_stack("Books_R3", 3.25, 8.84, SHELFZ, [(0.32, 0.23, 0.036, -4, M_RED_EXT), (0.30, 0.22, 0.030, 6, M_TEAL), (0.29, 0.21, 0.026, -2, M_BLACK)])
mug("Mug_R3", 4.68, 8.86, SHELFZ, ang=-15)
power_strip("Strip_R3", 7.48, 8.92, SHELFZ, ang=-5, length=0.34, n=5)
parts_box("Parts_R3", 10.32, 8.86, SHELFZ, ang=7)
cable_coil("Coil_R3", 11.28, 8.68, SHELFZ, mat=M_RUBBER)

print("stools + props ready")

# ================================================================== 8. CAMERAS, LIGHTING, RENDER SETUP, SAVE, EXPORT
set_col("09_Cameras_Lights")

# clean up prototype library (instances own copies of the geometry data; safe to purge originals)
for o in list(PROTO_COL.objects):
    bpy.data.objects.remove(o, do_unlink=True)
if PROTO_COL.name in bpy.data.collections:
    bpy.data.collections.remove(PROTO_COL)

# extra night fill from the windows (cool blue), screen bounce (soft), exit sign accent
for i, wy in enumerate([2.81, 4.45, 6.09, 7.73, 9.37]):
    add_area_light(f"Light_Window_{i}", (12.72, wy, 2.02), (0, radians(90), 0), 1.80, 9.0, color=(0.35, 0.55, 1.0), size_y=1.26, spread=120)
add_area_light("Light_ScreenBounce", (4.15, 9.95, 1.90), (radians(-90), 0, 0), 1.90, 4.5, color=(0.82, 0.92, 1.0), size_y=1.48, spread=110)
add_point_light("Light_ExitGlow", (12.78, 1.10, 2.42), 4.0, (0.15, 1.0, 0.45), 0.12)
add_point_light("Light_DeskAccent", (8.35, 6.35, 1.48), 2.0, (1.0, 0.86, 0.70), 0.08)

# world: deep blue night
WORLD = bpy.data.worlds.new("LabNightWorld")
WORLD.use_nodes = True
bg = WORLD.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.012, 0.018, 0.040, 1.0)
    bg.inputs[1].default_value = 0.28
bpy.context.scene.world = WORLD

def add_camera(name, loc, target, lens=20.0, sensor=36.0, clip_start=0.05, clip_end=100.0, dof=None):
    cam = bpy.data.cameras.new(name)
    cam.lens = lens; cam.sensor_width = sensor; cam.sensor_fit = 'HORIZONTAL'
    cam.clip_start = clip_start; cam.clip_end = clip_end
    if dof:
        cam.dof.use_dof = True
        cam.dof.focus_distance = dof[0]
        cam.dof.aperture_fstop = dof[1]
    ob = bpy.data.objects.new(name, cam)
    COL.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob

cam_main = add_camera("Cam_Main_FP", (1.28, 2.70, 1.62), (8.60, 8.90, 1.15), lens=16.5, clip_start=0.08)
cam_aisle = add_camera("Cam_Aisle_Forward", (6.90, 0.95, 1.62), (6.60, 10.30, 1.32), lens=20.0, clip_start=0.08)
cam_bench = add_camera("Cam_Bench_Closeup", (6.20, 5.05, 1.38), (6.30, 4.35, 0.84), lens=35.0, clip_start=0.04, dof=(0.89, 10.0))
cam_scope = add_camera("Cam_Scope_Closeup", (6.95, 5.05, 1.35), (6.95, 4.26, 0.86), lens=40.0, clip_start=0.03, dof=(0.93, 10.0))
cam_window = add_camera("Cam_Window_Side", (8.80, 4.75, 1.62), (12.95, 6.25, 1.48), lens=22.0, clip_start=0.08)
cam_teach = add_camera("Cam_TeachingWall", (7.50, 6.20, 1.62), (7.55, 10.40, 1.78), lens=21.0, clip_start=0.08)
cam_over = add_camera("Cam_Overview", (12.25, 0.62, 2.85), (4.60, 7.10, 0.90), lens=16.0, clip_start=0.08)

scene = bpy.context.scene
scene.camera = cam_main

# ---- render settings (Cycles / OptiX)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 160
scene.cycles.preview_samples = 32
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.012
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 4
scene.cycles.transmission_bounces = 6
scene.cycles.transparent_max_bounces = 10
scene.cycles.volume_bounces = 0
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '8'
scene.render.use_persistent_data = True
try:
    scene.view_settings.view_transform = 'AgX'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast', 'AgX - High Contrast', 'High Contrast'):
        try:
            scene.view_settings.look = look
            break
        except Exception:
            continue
    scene.view_settings.exposure = -0.55
except Exception as e:
    print("color management fallback:", e)

try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'CUDA'
    prefs.get_devices()
    ok = False
    for d in prefs.devices:
        if d.type == 'CUDA':
            d.use = True; ok = True
        else:
            d.use = False
    scene.cycles.device = 'GPU' if ok else 'CPU'
    print("cycles device:", scene.cycles.device, [(d.name, d.type, d.use) for d in prefs.devices])
except Exception as e:
    print("GPU setup failed, using CPU:", e)
    scene.cycles.device = 'CPU'

# ---- subtle bloom via Blender 5.x compositor node group (Render Layers -> Glare(Bloom) -> Group Output)
try:
    ng = bpy.data.node_groups.new("LabBloomComp", 'CompositorNodeTree')
    ng.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = ng.nodes.new('CompositorNodeRLayers')
    gl = ng.nodes.new('CompositorNodeGlare')
    outn = ng.nodes.new('NodeGroupOutput')
    gl.inputs['Type'].default_value = 'Bloom'
    gl.inputs['Quality'].default_value = 'High'
    gl.inputs['Threshold'].default_value = 1.15
    gl.inputs['Smoothness'].default_value = 0.30
    gl.inputs['Strength'].default_value = 0.26
    gl.inputs['Size'].default_value = 0.55
    gl.inputs['Saturation'].default_value = 1.0
    ng.links.new(rl.outputs['Image'], gl.inputs['Image'])
    ng.links.new(gl.outputs['Image'], outn.inputs[0])
    scene.compositing_node_group = ng
    scene.render.use_compositing = True
    try: scene.render.compositor_device = 'GPU'
    except Exception: pass
    print("bloom compositor armed (Blender 5.x node group)")
except Exception as e:
    print("bloom skipped:", e)

# ---- convert remaining curve/font helpers (chalk text, cabinet cables) to mesh for clean export
try:
    bpy.ops.object.select_all(action='DESELECT')
    conv = [o for o in scene.objects if o.type in ('CURVE', 'FONT')]
    if conv:
        for o in conv:
            o.select_set(True)
        bpy.context.view_layer.objects.active = conv[0]
        bpy.ops.object.convert(target='MESH')
        print("converted curves/texts to mesh:", len(conv))
    bpy.ops.object.select_all(action='DESELECT')
except Exception as e:
    print("curve conversion warning:", e)

# ---- static mesh merge (bmesh, no join op)
merge_static_meshes()

# ---- bake modifiers per shared datablock (keep glTF instancing, preserve bevel)
bake_shared_modifiers()

# ---- stats
dg = bpy.context.evaluated_depsgraph_get()
tris = 0; meshes = 0
for o in scene.objects:
    if o.type == 'MESH':
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        tris += len(me.loop_triangles); meshes += 1
        ev.to_mesh_clear()
print(f"STATS: objects={len(scene.objects)} mesh_objects={meshes} evaluated_triangles={tris}")

# ---- pack textures & save .blend
for img in bpy.data.images:
    try:
        if img.source == 'FILE' and not img.packed_file:
            img.pack()
    except Exception as e:
        print("pack warning", img.name, e)

BLEND_OUT = os.path.join(ROOT, "lab.blend")
GLB_OUT = os.path.join(ROOT, "lab.glb")
bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
print("saved blend:", BLEND_OUT)

if '--no-export' not in sys.argv:
    # glTF only understands image textures / constant Principled inputs, so flatten the procedural
    # Blender-only materials to their representative PBR colours for the game-ready GLB.
    flattened = 0
    for m in bpy.data.materials:
        if "flat_color" in m and m.use_nodes:
            nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
            if not b: continue
            for inp_name in ("Base Color", "Roughness", "Metallic", "Normal"):
                inp = b.inputs.get(inp_name)
                if inp is not None:
                    for l in list(inp.links):
                        nt.links.remove(l)
            b.inputs["Base Color"].default_value = (*m["flat_color"], 1.0)
            b.inputs["Roughness"].default_value = float(m["flat_rough"])
            b.inputs["Metallic"].default_value = float(m["flat_metal"])
            flattened += 1
    print("flattened procedural materials for glTF:", flattened)
    try:
        bpy.ops.object.select_all(action='DESELECT')
        bpy.ops.export_scene.gltf(filepath=GLB_OUT, export_format='GLB', export_apply=True, export_cameras=False, export_lights=False, export_yup=True)
    except TypeError:
        bpy.ops.export_scene.gltf(filepath=GLB_OUT, export_format='GLB', export_apply=True)
    print("exported glb:", GLB_OUT)

if '--preview' in sys.argv:
    scene.render.resolution_percentage = 50
    scene.cycles.samples = 40
    scene.render.filepath = os.path.join(ROOT, "check_fp_main.png")
    bpy.ops.render.render(write_still=True)
    print("preview rendered:", scene.render.filepath)

print("ALL DONE")