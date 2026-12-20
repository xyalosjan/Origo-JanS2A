# Fimbulnatt v5: egne helter (RoR2-stil, realistiske proporsjoner) bundet stivt til et CC0-skjelett (Quaternius SWAT-armatur).
# Meshen er helt egen: hver del binds 100 % til ett bein (vertex group), så leddene beveger seg som rustningsplater.
# Krever fn_lib + fn_form + fn_ao kjørt først, og armaturet "CharacterArmature.001" i scenen (importert fra Poly Pizza: SWAT, CC0).
import bpy, math
from mathutils import Vector

_parts = []

def _fin5(o, bone):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    _parts.append((o, bone))
    return o

def _cyl(name, a, b, r1, r2, color, bone, rough=0.6, metal=0.0, emit=0.0, seg=14, bevel=0.0, sc=(1, 1, 1)):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=d.length, end_fill_type='NGON', location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("bv", 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
        _apply_mod(o, bv)
    q = d.to_track_quat('Z', 'Y')
    _finish(o, name, None, color, (a + b) / 2, q.to_euler(), rough, metal, emit)
    return _fin5(o, bone)

def _plate(name, size, loc, color, bone, rot=(0, 0, 0), bevel=0.03, seg=3, rough=0.45, metal=0.5, emit=0.0):
    o = plate(name, size[0], size[1], size[2], loc, color, None, rot, bevel, seg, rough, metal, 0, emit)
    return _fin5(o, bone)

def _ball(name, r, loc, color, bone, sc=(1, 1, 1), rough=0.45, metal=0.5, emit=0.0, rot=(0, 0, 0), seg=14, rings=10):
    o = ball(name, r, loc, color, None, sc, seg, rings, rough, metal, emit, rot)
    return _fin5(o, bone)

def _ring(name, major, minor, loc, color, bone, rot=(0, 0, 0), sc=(1, 1, 1), emit=0.0, rough=0.4, metal=0.5):
    o = ring(name, major, minor, loc, color, None, rot, 24, 6, sc, rough, metal, emit)
    return _fin5(o, bone)

def _cone(name, r, h, loc, color, bone, rot=(0, 0, 0), seg=8, rough=0.4, metal=0.4, emit=0.0):
    o = spike(name, r, h, loc, color, None, rot, seg, rough, metal, emit)
    return _fin5(o, bone)

def build_hero5(kind):
    """kind: 'asa' (Mercenary-aktig) eller 'eirik' (Huntress-aktig). Returnerer den sammenslåtte, skinnede meshen."""
    global _parts
    _parts = []
    if kind == 'asa':
        suit, arm_c, dark, glow, helm, accent = "#161d33", "#3b5a93", "#0c0f19", "#38e8ff", "#ebe5d2", "#ff7a2a"
        w = 1.0; lean = 0.0
    else:
        suit, arm_c, dark, glow, helm, accent = "#1b2d58", "#e6e8ee", "#0d111c", "#38e8ff", "#d2342f", "#ffd34a"
        w = 0.92; lean = 0.0
    S = lambda s: s
    # ----- ben -----
    for s, sd in ((1, "L"), (-1, "R")):
        x = 0.12 * s
        _cyl("thigh_" + sd, (x, -0.05, 0.96), (x, -0.07, 0.55), 0.088 * w, 0.066, suit, "UpperLeg." + sd, rough=0.8, metal=0.0)
        _plate("thigh_pl_" + sd, (0.16 * w, 0.18, 0.3), (x + 0.012 * s, -0.095, 0.79), arm_c, "UpperLeg." + sd, bevel=0.045)
        _ball("knee_" + sd, 0.07, (x, -0.085, 0.545), suit, "LowerLeg." + sd)
        _plate("kneepad_" + sd, (0.115 * w, 0.075, 0.11), (x, -0.14, 0.55), arm_c, "LowerLeg." + sd, bevel=0.035, rot=(-0.2, 0, 0))
        _cyl("shin_" + sd, (x, -0.085, 0.53), (x, -0.062, 0.15), 0.066, 0.05, suit, "LowerLeg." + sd, rough=0.8)
        _plate("shin_pl_" + sd, (0.12 * w, 0.12, 0.31), (x, -0.125, 0.34), arm_c, "LowerLeg." + sd, bevel=0.04, rot=(-0.08, 0, 0))
        _plate("shin_glow_" + sd, (0.018, 0.012, 0.2), (x, -0.19, 0.34), glow, "LowerLeg." + sd, bevel=0.003, seg=1, emit=6, rot=(-0.08, 0, 0))
        _plate("boot_" + sd, (0.14 * w, 0.33, 0.15), (x, -0.125, 0.075), dark, "Foot." + sd, bevel=0.04, rough=0.7, metal=0.2)
        _plate("toe_" + sd, (0.14 * w, 0.11, 0.08), (x, -0.27, 0.065), arm_c, "Foot." + sd, bevel=0.03)
        _cyl("cuff_" + sd, (x, -0.062, 0.2), (x, -0.062, 0.12), 0.062, 0.066, dark, "Foot." + sd, rough=0.7, seg=12)
    # ----- hofte og midje -----
    _plate("pelvis", (0.34 * w, 0.2, 0.13), (0, -0.05, 0.965), suit, "Hips", bevel=0.05, rough=0.8, metal=0.0)
    for s, sd in ((1, "L"), (-1, "R")):
        _plate("hip_pl_" + sd, (0.08, 0.21, 0.17), (0.19 * s * w, -0.05, 0.95), arm_c, "Hips", rot=(0, 0, 0.18 * s), bevel=0.03)
    _plate("belt", (0.34 * w, 0.22, 0.055), (0, -0.05, 1.04), dark, "Hips", bevel=0.02, rough=0.6, metal=0.3)
    _plate("buckle", (0.07, 0.02, 0.05), (0, -0.165, 1.04), glow, "Hips", bevel=0.006, seg=2, emit=5)
    _plate("waist", (0.23 * w, 0.17, 0.2), (0, -0.045, 1.14), suit, "Abdomen", bevel=0.06, rough=0.8, metal=0.0)
    _plate("waist_pl", (0.2 * w, 0.03, 0.13), (0, -0.14, 1.13), arm_c, "Abdomen", bevel=0.012, seg=2)
    # ----- bryst -----
    _plate("ribs", (0.3 * w, 0.2, 0.17), (0, -0.045, 1.27), suit, "Torso", bevel=0.07, rough=0.8, metal=0.0)
    _plate("chest", (0.48 * w, 0.28, 0.22), (0, -0.055, 1.43), arm_c, "Chest", bevel=0.085, seg=4, rough=0.35, metal=0.55)
    _plate("chest_glow", (0.2, 0.014, 0.03), (0, -0.19, 1.45), glow, "Chest", bevel=0.004, seg=1, emit=6)
    _plate("chest_glow2", (0.09, 0.014, 0.03), (0, -0.19, 1.395), glow, "Chest", bevel=0.004, seg=1, emit=6)
    _plate("back_pack", (0.3 * w, 0.1, 0.28), (0, 0.075, 1.33), dark, "Chest", bevel=0.04, rough=0.5, metal=0.4)
    for sx in (0.07, -0.07):
        _plate("vent", (0.03, 0.012, 0.18), (sx, 0.13, 1.33), glow, "Chest", bevel=0.004, seg=1, emit=5)
    # ----- nakke og hode -----
    _cyl("neck", (0, -0.043, 1.47), (0, -0.043, 1.6), 0.06, 0.052, suit, "Neck", rough=0.8)
    _ring("collar", 0.092, 0.03, (0, -0.045, 1.52), accent if kind == "asa" else dark, "Neck", rough=0.8, metal=0.0)
    _ball("helmet", 0.128, (0, -0.05, 1.675), helm, "Head", sc=(0.95 * w + 0.05, 1.1, 1.12), rough=0.35, metal=0.3, seg=18, rings=12)
    _plate("visor", (0.19, 0.06, 0.06), (0, -0.17, 1.68), dark, "Head", bevel=0.02, rough=0.2, metal=0.6)
    _plate("visor_glow", (0.17, 0.012, 0.026), (0, -0.2, 1.68), glow, "Head", bevel=0.004, seg=1, emit=7)
    _plate("chin", (0.13, 0.08, 0.075), (0, -0.125, 1.6), dark, "Head", bevel=0.02, rough=0.5)
    if kind == 'asa':
        _plate("crest", (0.028, 0.24, 0.05), (0, -0.04, 1.775), arm_c, "Head", bevel=0.012, seg=2, rot=(0.12, 0, 0))
        for s in (1, -1):
            _plate("cheek_" + ("L" if s > 0 else "R"), (0.03, 0.1, 0.1), (0.115 * s, -0.07, 1.65), arm_c, "Head", bevel=0.012)
    else:
        for s in (1, -1):
            _cone("antenna_" + ("L" if s > 0 else "R"), 0.014, 0.28, (0.08 * s, 0.04, 1.8), accent, "Head", rot=(-0.55, 0, -0.2 * s), seg=6, rough=0.3, metal=0.6)
        _plate("hood_back", (0.2, 0.08, 0.14), (0, 0.06, 1.66), dark, "Head", bevel=0.03, rough=0.7, metal=0.1)
    # ----- armer -----
    for s, sd in ((1, "L"), (-1, "R")):
        _ball("pauldron_" + sd, 0.125, (0.2 * s, -0.055, 1.46), arm_c, "UpperArm." + sd, sc=(1.15, 1.0, 0.85), rough=0.35, metal=0.55, seg=16, rings=10)
        _ring("pauldron_ring_" + sd, 0.1, 0.01, (0.2 * s, -0.055, 1.44), glow, "UpperArm." + sd, rot=(0, 0, 0), sc=(1.25, 1.1, 1.0), emit=5)
        _cyl("arm_" + sd, (0.15 * s, -0.058, 1.424), (0.345 * s, -0.056, 1.424), 0.056 * w, 0.046, suit, "UpperArm." + sd, rough=0.8)
        _ball("elbow_" + sd, 0.052, (0.34 * s, -0.056, 1.424), arm_c, "LowerArm." + sd)
        _cyl("bracer_" + sd, (0.35 * s, -0.057, 1.424), (0.55 * s, -0.082, 1.424), 0.062, 0.047, arm_c, "LowerArm." + sd, rough=0.35, metal=0.55, seg=12, bevel=0.006)
        _ring("bracer_glow_" + sd, 0.052, 0.008, (0.47 * s, -0.07, 1.424), glow, "LowerArm." + sd, rot=(0, math.pi / 2, 0), emit=6)
        _plate("hand_" + sd, (0.1, 0.07, 0.075), (0.61 * s, -0.087, 1.424), dark, "Wrist." + sd, bevel=0.025, rough=0.6, metal=0.2)
        _ball("thumb_" + sd, 0.022, (0.585 * s, -0.125, 1.424), dark, "Wrist." + sd)
    if kind == 'eirik':
        _cyl("quiver", (0.07, 0.15, 1.18), (-0.09, 0.2, 1.62), 0.055, 0.05, dark, "Chest", rough=0.6, metal=0.3, seg=10)
        for i, o in enumerate((0.0, 0.03, -0.03)):
            _cone("arrow%d" % i, 0.014, 0.16, (-0.09 + o, 0.2, 1.7 + i * 0.012), accent, "Chest", rot=(0, 0, 0), seg=6, rough=0.4, metal=0.2)
    # ----- slå sammen og skinn -----
    bpy.ops.object.select_all(action='DESELECT')
    for o, b in _parts:
        vg = o.vertex_groups.new(name=b)
        vg.add([v.index for v in o.data.vertices], 1.0, 'REPLACE')
        o.select_set(True)
    act = _parts[0][0]
    bpy.context.view_layer.objects.active = act
    bpy.ops.object.join()
    mesh = bpy.context.active_object
    mesh.name = kind + "_body"
    arm = bpy.data.objects["CharacterArmature.001"]
    mesh.parent = arm
    mesh.matrix_parent_inverse = arm.matrix_world.inverted()
    mod = mesh.modifiers.new("Armature", 'ARMATURE'); mod.object = arm
    return mesh

def export_hero5(kind, path):
    mesh = build_hero5(kind)
    bake_ao(mesh, rays=16, dist=0.35, strength=0.6, floor=0.2)
    arm = bpy.data.objects["CharacterArmature.001"]; root = arm.parent
    bpy.ops.object.select_all(action='DESELECT')
    for o in [root] + list(root.children_recursive):
        if o.type == 'MESH' and o is not mesh: continue
        o.select_set(True)
    mesh.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_animations=True,
        export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_optimize_animation_size=True,
        export_vertex_color='ACTIVE', export_yup=True)
    with open(path, 'rb') as f: d = f.read()
    return mesh, d

