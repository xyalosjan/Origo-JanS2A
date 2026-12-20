# Fimbulnatt v3 ("RoR2-stil"): tunge, tydelige silhuetter, få store former, glødende detaljer, malt AO (fn_ao.py).
# Kjøres etter fn_lib, fn_models (flatten), fn_form, fn_ao, fn_hero2. Overstyrer MODELS for fiender og sjef.
import bpy, math
PI = math.pi

def build_jernvarg3():
    r = empty("jernvarg")
    fur, fur2, dark, steel, glow = "#59606c", "#6d7683", "#2a2d34", "#b4bdc8", "#ff8a1e"
    limb("torso", [(0, 0.6, 0.66), (0, 0.2, 0.74), (0, -0.25, 0.84), (0, -0.55, 0.82)], [(0.2, 0.22), (0.29, 0.31), (0.36, 0.36), (0.3, 0.32)], fur, r, sub=2, rough=0.92)
    limb("belly", [(0, 0.35, 0.5), (0, -0.2, 0.55)], [(0.22, 0.2), (0.25, 0.22)], dark, r, sub=1, rough=0.95)
    limb("neck", [(0, -0.5, 0.88), (0, -0.72, 0.9), (0, -0.92, 0.82)], [(0.26, 0.26), (0.22, 0.22), (0.2, 0.2)], fur2, r, sub=1, rough=0.92)
    ball("skull", 0.25, (0, -1.0, 0.82), fur2, r, sc=(0.88, 1.05, 0.85), seg=14, rings=10, rough=0.9)
    limb("snout", [(0, -1.08, 0.76), (0, -1.34, 0.7), (0, -1.58, 0.66)], [(0.14, 0.12), (0.11, 0.09), (0.06, 0.05)], "#454b56", r, sub=1, rough=0.9)
    ball("nose", 0.05, (0, -1.62, 0.68), "#0b0b0d", r, seg=10, rings=8, rough=0.3)
    plate("jaw", 0.14, 0.4, 0.04, (0, -1.32, 0.56), "#2a2d34", r, rot=(0.18, 0, 0), bevel=0.015, seg=2, rough=0.8)
    plate("mouth_glow", 0.1, 0.34, 0.012, (0, -1.32, 0.6), "#ff5a1e", r, rot=(0.18, 0, 0), bevel=0.004, seg=1, rough=0.6, emit=4)
    for x in (0.06, -0.06):
        spike("fang_up", 0.02, 0.12, (x, -1.46, 0.58), "#f4f0e4", r, rot=(PI, 0, 0), seg=5, rough=0.4)
        spike("fang_dn", 0.016, 0.09, (x * 0.8, -1.5, 0.56), "#f4f0e4", r, seg=5, rough=0.4)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.04, (x * 0.12, -1.13, 0.92), glow, r, sc=(1.1, 0.5, 0.7), seg=8, rings=6, emit=9)
        plate("brow_" + s, 0.13, 0.04, 0.03, (x * 0.12, -1.15, 0.97), dark, r, rot=(0, -x * 0.35, 0), bevel=0.008, seg=2)
        spike("ear_" + s, 0.09, 0.3, (x * 0.17, -0.9, 1.12), dark, r, rot=(-0.25, 0, x * 0.28), seg=5, rough=0.9)
    # kraftige bein
    for x, y, hz, fwd in ((0.24, -0.4, 0.72, 1), (-0.24, -0.4, 0.72, 1), (0.22, 0.42, 0.66, -1), (-0.22, 0.42, 0.66, -1)):
        limb("leg", [(x, y, hz), (x * 1.12, y + 0.07 * fwd * -1, 0.36), (x * 1.12, y - 0.03 * fwd, 0.07)], [(0.17, 0.17), (0.11, 0.11), (0.09, 0.09)], dark, r, sub=1, rough=0.92)
        ball("paw", 0.1, (x * 1.12, y - 0.1, 0.06), "#1c1e23", r, sc=(1.0, 1.5, 0.55), seg=10, rings=6, rough=0.9)
        for k in (-1, 0, 1): spike("claw", 0.018, 0.06, (x * 1.12 + k * 0.045, y - 0.22, 0.04), "#d9d4c6", r, rot=(-PI / 2, 0, 0), seg=4, rough=0.4)
    limb("tail", [(0, 0.62, 0.72), (0, 1.0, 0.78), (0, 1.38, 0.62)], [(0.13, 0.13), (0.11, 0.11), (0.04, 0.04)], dark, r, sub=1, rough=0.92)
    # jernpanser: bevarer silhuetten, ligger tett på kroppen
    plate("pauldron_L", 0.26, 0.38, 0.1, (0.3, -0.36, 1.0), steel, r, rot=(0, 0.5, 0), bevel=0.03, seg=3, rough=0.32, metal=0.9)
    plate("pauldron_R", 0.26, 0.38, 0.1, (-0.3, -0.36, 1.0), steel, r, rot=(0, -0.5, 0), bevel=0.03, seg=3, rough=0.32, metal=0.9)
    for i in range(5):
        y = -0.15 + i * 0.17; h = 0.34 - i * 0.045
        plate("back%d" % i, 0.36 - i * 0.02, 0.15, 0.07, (0, y, 1.05 - i * 0.015), "#8b95a1", r, rot=(0.0, 0, 0), bevel=0.02, seg=2, rough=0.4, metal=0.85)
        spike("spine%d" % i, 0.07 - i * 0.008, h, (0, y, 1.12 - i * 0.015), steel, r, rot=(0.3, 0, 0), seg=5, rough=0.28, metal=0.9)
        plate("vein%d" % i, 0.05, 0.12, 0.01, (0, y, 1.1 - i * 0.015), glow, r, bevel=0.003, seg=1, rough=0.6, emit=3)
    return flatten(r)

def build_myling3():
    r = empty("myling")
    shroud, hood, void, cy = "#a9c4be", "#617d78", "#050808", "#7dfff0"
    limb("body", [(0, 0.04, 0.12), (0, 0.04, 0.4), (0, 0.0, 0.72)], [(0.03, 0.03), (0.22, 0.18), (0.27, 0.22)], shroud, r, sub=2, rough=0.95)
    for i in range(7):
        a = i * 2 * PI / 7
        spike("rag%d" % i, 0.085, 0.36 + (i % 2) * 0.1, (math.sin(a) * 0.2, 0.04 + math.cos(a) * 0.17, 0.2), shroud if i % 2 else "#8aa6a1", r, rot=(PI + math.cos(a) * 0.18, 0, -math.sin(a) * 0.18), seg=4, rough=0.95)
    ball("hood", 0.3, (0, 0.0, 0.93), hood, r, sc=(1.0, 1.08, 1.0), seg=16, rings=10, rough=0.95)
    spike("hood_tip", 0.2, 0.34, (0, 0.28, 1.0), hood, r, rot=(-1.75, 0, 0), seg=8, rough=0.95)
    ball("void", 0.2, (0, -0.15, 0.92), void, r, sc=(1.0, 0.55, 1.0), seg=14, rings=8, rough=0.2)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.045, (x * 0.085, -0.235, 0.95), cy, r, sc=(1.0, 0.5, 1.4), seg=8, rings=6, emit=10)
        limb("arm_" + s, [(x * 0.2, -0.02, 0.68), (x * 0.3, -0.2, 0.52), (x * 0.28, -0.4, 0.42)], [(0.07, 0.07), (0.05, 0.05), (0.04, 0.04)], shroud, r, sub=1, rough=0.95)
        for k in (-1, 0, 1): spike("claw", 0.014, 0.12, (x * 0.28 + k * 0.03, -0.5, 0.4), "#e9f4f0", r, rot=(-PI / 2 + k * 0.12, 0, 0), seg=4, rough=0.5)
    ring("lantern_ring", 0.07, 0.014, (-0.28, -0.46, 0.5), "#3a3f40", r, rot=(PI / 2, 0, 0), seg=14, mseg=5, rough=0.4, metal=0.8)
    ball("lantern", 0.065, (-0.28, -0.46, 0.44), cy, r, seg=10, rings=8, emit=9)
    return flatten(r)

def build_draug3():
    r = empty("draug")
    bone, rust, iron, cloth, wood, g = "#d6ddc9", "#a07a52", "#8a94a2", "#42584e", "#7a5632", "#6dffb0"
    for s, x in (("L", 1), ("R", -1)):
        limb("leg_" + s, [(x * 0.15, 0, 1.0), (x * 0.16, -0.03, 0.55), (x * 0.16, 0, 0.12)], [(0.13, 0.13), (0.1, 0.1), (0.08, 0.08)], "#55665d", r, sub=1, rough=0.9)
        plate("greave_" + s, 0.17, 0.2, 0.34, (x * 0.16, -0.05, 0.36), iron, r, bevel=0.04, seg=3, rough=0.4, metal=0.85)
        plate("knee_" + s, 0.2, 0.14, 0.17, (x * 0.16, -0.11, 0.62), rust, r, bevel=0.05, seg=3, rough=0.5, metal=0.7)
        plate("boot_" + s, 0.19, 0.38, 0.14, (x * 0.16, -0.08, 0.07), "#3c4540", r, bevel=0.05, seg=3, rough=0.85)
    limb("torso", [(0, 0, 1.0), (0, 0, 1.32), (0, 0.0, 1.62)], [(0.22, 0.15), (0.28, 0.18), (0.3, 0.17)], "#62766b", r, sub=1, rough=0.9)
    for i in range(4):
        ring("rib%d" % i, 0.21 - abs(i - 1.2) * 0.012, 0.022, (0, -0.02, 1.22 + i * 0.1), bone, r, sc=(1.0, 0.82, 1.0), seg=16, mseg=6, rough=0.7)
    plate("spine_plate", 0.1, 0.05, 0.62, (0, 0.18, 1.35), bone, r, bevel=0.015, seg=2)
    plate("breast", 0.5, 0.1, 0.34, (0, -0.2, 1.52), iron, r, rot=(0.12, 0, 0), bevel=0.05, seg=3, rough=0.4, metal=0.85)
    plate("belt", 0.56, 0.4, 0.09, (0, 0, 1.02), "#3a2a1c", r, bevel=0.025, seg=2, rough=0.8)
    plate("tasset", 0.4, 0.05, 0.38, (0, -0.2, 0.9), cloth, r, rot=(-0.06, 0, 0), bevel=0.02, seg=2, rough=0.95)
    plate("cloak", 0.52, 0.05, 1.0, (0, 0.24, 1.15), cloth, r, rot=(0.08, 0, 0), bevel=0.02, seg=2, rough=0.95, sub=1)
    ball("pauldron_L", 0.2, (0.38, 0, 1.68), rust, r, sc=(1.1, 1.0, 0.7), seg=14, rings=8, rough=0.45, metal=0.75)
    ball("pauldron_R", 0.24, (-0.4, 0, 1.7), iron, r, sc=(1.1, 1.0, 0.7), seg=14, rings=8, rough=0.4, metal=0.85)
    for i in range(3): spike("pspike%d" % i, 0.04, 0.2, (-0.4 + (i - 1) * 0.1, -0.02, 1.84), "#9aa2ad", r, seg=5, metal=0.9, rough=0.3)
    ball("skull", 0.19, (0, -0.02, 1.9), bone, r, sc=(0.95, 1.05, 1.05), seg=14, rings=10, rough=0.6)
    ball("jaw", 0.1, (0, -0.1, 1.78), bone, r, sc=(1, 0.9, 0.55), seg=10, rings=6, rough=0.6)
    ball("helm", 0.215, (0, 0.0, 1.95), iron, r, sc=(1.0, 1.05, 0.75), seg=14, rings=8, rough=0.38, metal=0.85)
    plate("nasal", 0.04, 0.03, 0.17, (0, -0.2, 1.9), iron, r, bevel=0.008, seg=2, rough=0.35, metal=0.9)
    for s, x in (("L", 1), ("R", -1)):
        spike("horn_" + s, 0.06, 0.34, (x * 0.2, 0.0, 2.1), bone, r, rot=(0, x * 0.9, 0), seg=6, rough=0.55)
        ball("eye_" + s, 0.04, (x * 0.07, -0.17, 1.92), g, r, sc=(1.2, 0.5, 0.8), seg=8, rings=6, emit=10)
    # skjold (venstre) og øks (høyre, løftet)
    limb("arm_L", [(0.4, 0, 1.6), (0.46, -0.1, 1.38), (0.38, -0.3, 1.28)], [(0.09, 0.09), (0.08, 0.08), (0.07, 0.07)], "#62766b", r, sub=1)
    tube("shield", 0.4, 0.4, 0.07, (0.4, -0.42, 1.28), wood, r, rot=(PI / 2, 0, 0), seg=24, bevel=0.015, rough=0.85)
    ring("shield_rim", 0.395, 0.03, (0.4, -0.46, 1.28), iron, r, rot=(PI / 2, 0, 0), seg=24, mseg=6, rough=0.4, metal=0.85)
    ball("shield_boss", 0.1, (0.4, -0.5, 1.28), rust, r, sc=(1, 0.55, 1), seg=12, rings=8, rough=0.4, metal=0.8)
    limb("arm_R", [(-0.42, 0, 1.6), (-0.5, -0.2, 1.62), (-0.42, -0.42, 1.78)], [(0.09, 0.09), (0.08, 0.08), (0.07, 0.07)], "#62766b", r, sub=1)
    tube("axe_haft", 0.035, 0.035, 1.3, (-0.42, -0.45, 1.5), wood, r, rot=(0.0, 0, 0), seg=8, rough=0.8)
    plate("axe_head", 0.06, 0.4, 0.34, (-0.42, -0.62, 2.0), "#aeb6c0", r, bevel=0.012, seg=2, rough=0.3, metal=0.9)
    plate("axe_back", 0.08, 0.1, 0.12, (-0.42, -0.36, 2.0), iron, r, bevel=0.012, seg=2, rough=0.4, metal=0.85)
    ball("heart", 0.05, (0, -0.2, 1.3), g, r, sc=(1, 0.5, 1), seg=8, rings=6, emit=6)
    return flatten(r)

def build_svartalv3():
    r = empty("svartalv")
    robe, robe2, trim, mg = "#2d2260", "#1b1540", "#7a4cff", "#ff4fd8"
    tube("robe", 0.46, 0.18, 1.05, (0, 0, 0.62), robe, r, seg=14, sc=(1, 0.9, 1), rough=0.9, cap=False)
    for i in range(9):
        a = i * 2 * PI / 9
        spike("hem%d" % i, 0.11, 0.42 + (i % 3) * 0.08, (math.sin(a) * 0.4, math.cos(a) * 0.36, 0.2), robe if i % 2 else robe2, r, rot=(PI + math.cos(a) * 0.12, 0, -math.sin(a) * 0.12), seg=4, rough=0.9)
    ring("hem_rune", 0.42, 0.02, (0, 0, 0.12), trim, r, sc=(1, 0.9, 1), seg=26, mseg=6, rough=0.4, emit=5)
    plate("tabard", 0.28, 0.04, 0.9, (0, -0.37, 0.7), robe2, r, rot=(-0.14, 0, 0), bevel=0.015, seg=2, rough=0.9)
    limb("chest", [(0, 0, 1.0), (0, 0, 1.28)], [(0.25, 0.18), (0.27, 0.2)], robe2, r, sub=1, rough=0.9)
    ball("collar", 0.26, (0, 0.04, 1.4), robe, r, sc=(1.2, 0.9, 0.65), seg=14, rings=8, rough=0.9)
    ball("hood", 0.26, (0, 0.0, 1.55), robe2, r, sc=(1.0, 1.1, 1.05), seg=14, rings=10, rough=0.9)
    spike("hood_tip", 0.2, 0.62, (0, 0.34, 1.62), robe2, r, rot=(-2.0, 0, 0), seg=8, rough=0.9)
    ball("void", 0.18, (0, -0.13, 1.55), "#030206", r, sc=(1, 0.55, 1), seg=12, rings=8, rough=0.2)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.04, (x * 0.075, -0.21, 1.57), mg, r, sc=(1.2, 0.5, 1.2), seg=8, rings=6, emit=11)
        ball("shoulder_" + s, 0.13, (x * 0.28, 0, 1.3), robe, r, sc=(1.0, 0.9, 0.8), seg=10, rings=6, rough=0.9)
        spike("shard_" + s, 0.05, 0.3, (x * 0.36, 0.02, 1.48), trim, r, rot=(0, x * 0.5, 0), seg=4, rough=0.3, emit=2)
    limb("arm_L", [(0.28, 0, 1.28), (0.4, -0.2, 1.1), (0.3, -0.45, 1.2)], [(0.07, 0.07), (0.06, 0.06), (0.05, 0.05)], robe, r, sub=1, rough=0.9)
    limb("arm_R", [(-0.28, 0, 1.28), (-0.4, -0.15, 1.1), (-0.36, -0.4, 1.0)], [(0.07, 0.07), (0.06, 0.06), (0.05, 0.05)], robe, r, sub=1, rough=0.9)
    ball("hand_L", 0.05, (0.3, -0.48, 1.2), "#b9a9d8", r, seg=8, rings=6)
    ball("orb", 0.12, (0.3, -0.6, 1.42), mg, r, seg=12, rings=8, emit=10)
    ring("orb_ring", 0.19, 0.012, (0.3, -0.6, 1.42), trim, r, rot=(0.9, 0.3, 0), seg=18, mseg=5, emit=4)
    tube("staff", 0.03, 0.03, 1.9, (-0.36, -0.42, 1.0), "#33261c", r, seg=8, rough=0.8)
    ring("staff_crescent", 0.14, 0.03, (-0.36, -0.42, 2.0), trim, r, rot=(PI / 2, 0, 0), seg=16, mseg=6, rough=0.4, metal=0.5, emit=1.5)
    ball("staff_orb", 0.07, (-0.36, -0.42, 2.0), mg, r, seg=10, rings=8, emit=10)
    return flatten(r)

def build_rotesopp3():
    r = empty("rotesopp")
    stem, cap, spot, gill = "#e8dcc0", "#c8402c", "#f6eed8", "#8a5a3a"
    limb("stem", [(0, 0, 0.12), (0, 0, 0.36), (0, 0, 0.6)], [(0.24, 0.22), (0.22, 0.2), (0.2, 0.18)], stem, r, sub=2, rough=0.9)
    ball("cap", 0.6, (0, 0, 0.72), cap, r, sc=(1.0, 1.0, 0.68), seg=20, rings=12, rough=0.55)
    tube("gills", 0.58, 0.5, 0.06, (0, 0, 0.64), gill, r, seg=20, rough=0.9)
    for i, (a, d, z, s) in enumerate(((0.3, 0.2, 1.1, 0.13), (1.6, 0.42, 1.03, 0.1), (2.8, 0.33, 1.07, 0.11), (3.9, 0.45, 1.0, 0.1), (5.0, 0.38, 1.04, 0.12), (5.7, 0.16, 1.12, 0.08), (2.2, 0.5, 0.92, 0.09))):
        ball("spot%d" % i, s, (math.sin(a) * d, math.cos(a) * d - 0.02, z - 0.1 + (0.6 - d) * 0.25), spot, r, sc=(1, 1, 0.45), seg=10, rings=6, rough=0.7)
    for i, a in enumerate((0.8, 2.6, 4.4)):
        ball("boil%d" % i, 0.07, (math.sin(a) * 0.28, math.cos(a) * 0.28, 1.08), "#ff8a2a", r, seg=8, rings=6, emit=6)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.055, (x * 0.1, -0.2, 0.46), "#ffe14a", r, sc=(1.1, 0.5, 1.0), seg=8, rings=6, emit=8)
        plate("brow_" + s, 0.13, 0.04, 0.035, (x * 0.1, -0.22, 0.54), "#3a1a14", r, rot=(0, -x * 0.5, 0), bevel=0.01, seg=2)
        ball("foot_" + s, 0.13, (x * 0.15, -0.06, 0.08), "#b89870", r, sc=(1, 1.4, 0.6), seg=10, rings=6, rough=0.9)
        limb("arm_" + s, [(x * 0.2, -0.02, 0.4), (x * 0.34, -0.1, 0.32), (x * 0.36, -0.2, 0.22)], [(0.05, 0.05), (0.04, 0.04), (0.035, 0.035)], stem, r, sub=1)
    plate("mouth", 0.14, 0.04, 0.05, (0, -0.22, 0.3), "#2a0e0a", r, bevel=0.012, seg=2, rough=0.5)
    return flatten(r)

def build_skogtroll3():
    r = empty("skogtroll")
    skin, skin2, moss, bark, g = "#6d7d4a", "#85945a", "#3f7a2e", "#4a3a2a", "#ffb020"
    for s, x in (("L", 1), ("R", -1)):
        limb("leg_" + s, [(x * 0.4, 0.05, 1.3), (x * 0.45, -0.05, 0.7), (x * 0.45, -0.02, 0.2)], [(0.3, 0.3), (0.24, 0.24), (0.2, 0.2)], skin, r, sub=1, rough=0.95)
        ball("foot_" + s, 0.3, (x * 0.45, -0.18, 0.14), skin2, r, sc=(1.0, 1.5, 0.55), seg=12, rings=8, rough=0.95)
        for k in (-1, 0, 1): spike("toe", 0.05, 0.15, (x * 0.45 + k * 0.14, -0.55, 0.1), "#d8d0b8", r, rot=(-PI / 2, 0, 0), seg=5, rough=0.5)
    ball("hips", 0.5, (0, 0.05, 1.3), bark, r, sc=(1.0, 0.8, 0.6), seg=14, rings=8, rough=0.95)
    ball("torso", 0.78, (0, 0.05, 1.95), skin, r, sc=(1.0, 0.85, 0.95), seg=18, rings=12, rough=0.95)
    ball("belly", 0.5, (0, -0.35, 1.65), skin2, r, sc=(1.0, 0.7, 0.9), seg=14, rings=8, rough=0.95)
    for i, (x, y, z, rr) in enumerate(((0.3, 0.5, 2.45, 0.32), (-0.3, 0.5, 2.3, 0.3), (0.0, 0.6, 2.0, 0.34), (0.5, 0.2, 2.62, 0.22))):
        ball("moss%d" % i, rr, (x, y, z), moss, r, sc=(1.0, 0.7, 0.55), seg=10, rings=6, rough=1.0)
    for i, (x, h) in enumerate(((0.0, 1.1), (0.34, 0.8), (-0.32, 0.9))):
        tube("trunk%d" % i, 0.045, 0.05, 0.3, (x, 0.65, 2.7 + (h - 0.8) * 0.2), bark, r, seg=6)
        spike("fir%d_a" % i, 0.28, h, (x, 0.65, 3.0 + (h - 0.8) * 0.3), "#2f5a2a", r, seg=7, rough=1.0)
        spike("fir%d_b" % i, 0.2, h * 0.7, (x, 0.65, 3.0 + h * 0.6 + (h - 0.8) * 0.3), "#3a6a30", r, seg=7, rough=1.0)
    for i, (x, z, rr) in enumerate(((0.55, 2.7, 0.1), (-0.5, 2.8, 0.09), (0.7, 2.5, 0.07))):
        ball("shroom%d" % i, rr, (x, 0.15, z), "#c8402c", r, sc=(1, 1, 0.7), seg=8, rings=6, rough=0.6)
    ball("head", 0.32, (0, -0.6, 2.5), skin2, r, sc=(1.0, 1.0, 0.85), seg=14, rings=10, rough=0.9)
    ball("brow", 0.3, (0, -0.74, 2.62), bark, r, sc=(1.1, 0.5, 0.35), seg=10, rings=6, rough=0.95)
    plate("jaw", 0.5, 0.3, 0.12, (0, -0.78, 2.32), skin, r, bevel=0.05, seg=3, rough=0.9)
    for s, x in (("L", 1), ("R", -1)):
        spike("tusk_" + s, 0.07, 0.36, (x * 0.2, -0.88, 2.4), "#efe6cc", r, rot=(-0.15, 0, -x * 0.25), seg=6, rough=0.5)
        ball("eye_" + s, 0.06, (x * 0.13, -0.88, 2.58), g, r, sc=(1.2, 0.5, 0.8), seg=8, rings=6, emit=9)
        ball("ear_" + s, 0.09, (x * 0.34, -0.55, 2.52), skin, r, sc=(0.4, 0.9, 1.2), seg=8, rings=6)
        limb("arm_" + s, [(x * 0.78, 0.0, 2.35), (x * 1.05, -0.2, 1.6), (x * 0.95, -0.55, 0.9)], [(0.3, 0.3), (0.27, 0.27), (0.25, 0.25)], skin, r, sub=1, rough=0.95)
        ball("fist_" + s, 0.33, (x * 0.95, -0.62, 0.78), skin2, r, seg=12, rings=8, rough=0.95)
        ball("shoulder_" + s, 0.4, (x * 0.8, 0.0, 2.4), bark, r, sc=(1.0, 0.9, 0.8), seg=12, rings=8, rough=0.95)
    tube("club", 0.13, 0.26, 1.8, (-0.95, -0.9, 1.2), "#5a4430", r, rot=(0.5, 0, 0.0), seg=9, rough=0.9)
    for i in range(6):
        a = i * 1.05
        spike("cspike%d" % i, 0.045, 0.2, (-0.95 + math.sin(a) * 0.25, -1.28 + math.cos(a) * 0.2 - 0.05, 1.9 + (i % 3) * 0.12), "#a9b0b8", r, rot=(0, 0, -math.sin(a) * 1.4), seg=5, rough=0.35, metal=0.9)
    return flatten(r)

def build_angerboda3():
    r = empty("angerboda")
    dress, dress2, skin, antler, red, hair = "#2c1633", "#160a1d", "#cbbfc4", "#cfc4a8", "#ff2a3a", "#0d0a12"
    tube("dress", 1.15, 0.34, 2.3, (0, 0, 1.2), dress, r, seg=20, sc=(1, 0.9, 1), rough=0.9, cap=False)
    for i in range(14):
        a = i * 2 * PI / 14
        spike("hem%d" % i, 0.2, 0.9 + (i % 3) * 0.25, (math.sin(a) * 1.05, math.cos(a) * 0.95, 0.4), dress if i % 2 else dress2, r, rot=(PI + math.cos(a) * 0.14, 0, -math.sin(a) * 0.14), seg=4, rough=0.92)
    ring("hem_rune", 1.1, 0.04, (0, 0, 0.08), red, r, sc=(1, 0.9, 1), seg=36, mseg=6, rough=0.4, emit=5)
    plate("bodice", 0.7, 0.45, 0.9, (0, 0, 2.5), dress2, r, bevel=0.1, seg=3, rough=0.7)
    plate("sash", 0.2, 0.06, 1.6, (0, -0.4, 1.7), red, r, rot=(-0.12, 0, 0), bevel=0.02, seg=2, rough=0.6, emit=1.2)
    ball("heart", 0.12, (0, -0.42, 2.5), red, r, seg=10, rings=8, emit=9)
    ball("neck", 0.16, (0, 0, 3.05), skin, r, sc=(1, 1, 1.3), seg=10, rings=6)
    ball("head", 0.3, (0, 0, 3.4), skin, r, sc=(0.9, 0.95, 1.15), seg=16, rings=12, rough=0.7)
    ball("hair", 0.34, (0, 0.1, 3.42), hair, r, sc=(1.0, 1.0, 1.1), seg=14, rings=10, rough=0.9)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.05, (x * 0.1, -0.27, 3.45), red, r, sc=(1.3, 0.5, 0.7), seg=8, rings=6, emit=12)
        limb("hairlock_" + s, [(x * 0.28, 0.0, 3.5), (x * 0.4, 0.05, 2.9), (x * 0.5, 0.15, 2.0), (x * 0.45, 0.3, 1.2)], [0.1, 0.12, 0.1, 0.05], hair, r, sub=1, rough=0.9)
        # gevir
        for j, (dx, dz, ang) in enumerate(((0.0, 0.0, 0.5), (0.18, 0.42, 0.9), (0.38, 0.8, 1.2))):
            limb("antler%d_%s" % (j, s), [(x * 0.22, 0.0, 3.62), (x * (0.4 + dx), 0.0, 3.9 + dz), (x * (0.6 + dx * 1.2), 0.0, 4.25 + dz)], [0.06, 0.045, 0.02], antler, r, sub=1, rough=0.7)
            if j == 0: break
        limb("antler_main_" + s, [(x * 0.2, 0, 3.62), (x * 0.55, 0.0, 4.0), (x * 0.8, 0.0, 4.55), (x * 0.7, 0, 5.1)], [0.08, 0.065, 0.045, 0.02], antler, r, sub=1, rough=0.7)
        limb("antler_tine_" + s, [(x * 0.6, 0, 4.1), (x * 1.0, 0, 4.4), (x * 1.2, 0, 4.9)], [0.05, 0.04, 0.015], antler, r, sub=1, rough=0.7)
        limb("antler_tine2_" + s, [(x * 0.78, 0, 4.5), (x * 0.4, 0, 4.8), (x * 0.35, 0, 5.2)], [0.04, 0.03, 0.012], antler, r, sub=1, rough=0.7)
        ball("pauldron_" + s, 0.34, (x * 0.8, 0, 2.85), "#3a2a44", r, sc=(1.1, 0.9, 0.65), seg=12, rings=8, rough=0.4, metal=0.6)
        limb("arm_" + s, [(x * 0.82, 0, 2.8), (x * 1.0, -0.4, 2.35), (x * 0.7, -1.0, 2.5)], [(0.12, 0.12), (0.1, 0.1), (0.08, 0.08)], skin, r, sub=1, rough=0.7)
        ball("hand_" + s, 0.13, (x * 0.7, -1.08, 2.5), skin, r, sc=(1, 1.2, 0.8), seg=10, rings=6)
        for k in (-1, 0, 1): spike("claw", 0.022, 0.26, (x * 0.7 + k * 0.07, -1.28, 2.5), "#2a1a30", r, rot=(-PI / 2, 0, 0), seg=4, rough=0.4)
    ball("orb", 0.3, (0.0, -1.5, 2.6), red, r, seg=14, rings=10, emit=10)
    ring("orb_ring_a", 0.5, 0.025, (0, -1.5, 2.6), "#ff6a4a", r, rot=(0.5, 0.2, 0), seg=26, mseg=6, emit=4)
    ring("orb_ring_b", 0.45, 0.02, (0, -1.5, 2.6), "#ff6a4a", r, rot=(-0.6, 0.5, 0.5), seg=26, mseg=6, emit=4)
    return flatten(r)

MODELS.update({"jernvarg": build_jernvarg3, "myling": build_myling3, "draug": build_draug3, "svartalv": build_svartalv3,
               "rotesopp": build_rotesopp3, "skogtroll": build_skogtroll3, "angerboda": build_angerboda3})

# ---------- helter: tyngre silhuett, panser, glød ----------
def _kid2(root, pre):
    return [c for c in root.children if c.name.startswith(pre)][0]

def _hero_up(root, metal, trim, glow, dark):
    for s, x in (("L", 1), ("R", -1)):
        leg = _kid2(root, "leg_" + s); arm = _kid2(root, "arm_" + s)
        plate("knee_" + s, 0.17, 0.15, 0.17, (0, -0.075, -0.4), metal, leg, bevel=0.05, seg=3, rough=0.35, metal=0.85)
        plate("shin_" + s, 0.15, 0.06, 0.3, (0, -0.075, -0.56), dark, leg, bevel=0.03, seg=2, rough=0.5, metal=0.5)
        plate("toecap_" + s, 0.15, 0.1, 0.1, (0, -0.2, -0.82), metal, leg, bevel=0.04, seg=3, rough=0.35, metal=0.8)
        tube("gauntlet_" + s, 0.07, 0.062, 0.24, (0, -0.04, -0.46), metal, arm, rot=(0.08, 0, 0), seg=12, rough=0.35, metal=0.85, bevel=0.01)
        ring("gaunt_rim_" + s, 0.066, 0.012, (0, -0.045, -0.35), trim, arm, seg=14, mseg=5, rough=0.35, metal=0.8)
        ball("elbow_" + s, 0.065, (0, 0.0, -0.27), metal, arm, sc=(1, 1, 1), seg=10, rings=6, rough=0.35, metal=0.85)
    body = _kid2(root, "body"); head = _kid2(root, "head")
    ball("chest_gem", 0.04, (0, -0.15, 0.33), glow, body, sc=(1, 0.5, 1.2), seg=10, rings=6, emit=8)
    ring("chest_gem_rim", 0.052, 0.01, (0, -0.152, 0.33), trim, body, rot=(PI / 2, 0, 0), seg=14, mseg=5, rough=0.35, metal=0.9)
    plate("pouch_L", 0.1, 0.07, 0.1, (0.2, -0.1, 0.03), "#4a3220", body, bevel=0.02, seg=2, rough=0.85)
    plate("pouch_R", 0.1, 0.07, 0.1, (-0.2, -0.1, 0.03), "#4a3220", body, bevel=0.02, seg=2, rough=0.85)

def build_asa3():
    root = build_asa2()
    _hero_up(root, "#aab2bc", "#e0b84a", "#7fd6ff", "#5a4636")
    head = _kid2(root, "head")
    limb("plume", [(0, 0.02, 0.3), (0, 0.1, 0.4), (0, 0.22, 0.38), (0, 0.32, 0.26)], [0.03, 0.045, 0.04, 0.02], "#c0392b", head, sub=1, rough=0.8)
    for s, x in (("L", 1), ("R", -1)):
        plate("wing_" + s, 0.02, 0.1, 0.16, (x * 0.185, 0.0, 0.24), "#e8edf2", head, rot=(0, 0, x * 0.35), bevel=0.006, seg=2, rough=0.5, metal=0.5)
    w = [c for c in _kid2(root, "arm_R").children if c.name.startswith("weapon")][0]
    plate("rune", 0.012, 0.012, 0.5, (0, -0.014, 0.6), "#7fd6ff", w, bevel=0.003, seg=1, rough=0.4, emit=5)
    return root

def build_eirik3():
    root = build_eirik2()
    _hero_up(root, "#7a6a50", "#c9a24a", "#7dffb0", "#3a3228")
    w = [c for c in _kid2(root, "arm_L").children if c.name.startswith("weapon")][0]
    for z in (0.55, -0.55):
        ball("bow_tip", 0.026, (0, 0, z), "#7dffb0", w, seg=8, rings=6, emit=9)
    ball("bow_gem", 0.032, (0, -0.19, 0.0), "#7dffb0", w, sc=(1, 0.6, 1), seg=8, rings=6, emit=8)
    return root

MODELS.update({"asa": build_asa3, "eirik": build_eirik3})
