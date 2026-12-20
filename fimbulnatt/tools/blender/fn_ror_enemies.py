# Fimbulnatt v4: fiender og sjef i Risk of Rain 2-stil (egne design av samme arketyper: irrlys, bille, firfisle, imp, soppdyr, steingolem, titan).
import bpy, math
PI = math.pi

def build_wisp():
    r = empty("myling")
    stone, dk, fl, fl2 = "#ddd6c6", "#8d8678", "#ff7a1a", "#ffd24a"
    ball("mask", 0.34, (0, 0, 0.7), stone, r, sc=(0.88, 0.5, 1.08), seg=18, rings=12, rough=0.8)
    ball("brow", 0.3, (0, -0.12, 0.84), dk, r, sc=(1.0, 0.4, 0.3), seg=12, rings=6, rough=0.9)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.075, (x * 0.14, -0.15, 0.74), fl, r, sc=(1.0, 0.5, 1.5), seg=10, rings=8, emit=10)
        plate("cheek_" + s, 0.08, 0.04, 0.2, (x * 0.27, -0.06, 0.62), dk, r, rot=(0, 0, x * 0.3), bevel=0.01, seg=2, rough=0.9)
        spike("horn_" + s, 0.06, 0.26, (x * 0.2, -0.02, 1.0), stone, r, rot=(0, x * 0.5, 0), seg=5, rough=0.8)
    plate("mouth", 0.2, 0.03, 0.05, (0, -0.16, 0.5), fl, r, bevel=0.006, seg=1, emit=7)
    plate("crack", 0.012, 0.02, 0.22, (0.05, -0.17, 0.92), "#3a342c", r, rot=(0, 0, 0.3), bevel=0.003, seg=1)
    # flammer bak masken
    for i, (x, z, h, c) in enumerate(((0, 0.95, 0.7, fl), (0.18, 0.85, 0.6, fl), (-0.18, 0.85, 0.6, fl), (0.12, 0.62, 0.55, fl), (-0.12, 0.6, 0.55, fl), (0, 0.72, 0.5, fl2), (0, 1.0, 0.4, fl2))):
        spike("flame%d" % i, 0.14 if c == fl else 0.1, h, (x, 0.2 + h * 0.4, z), c, r, rot=(-PI / 2 + 0.25, 0, x * 1.2), seg=6, rough=0.5, emit=5)
    return flatten(r)

def build_beetle():
    r = empty("draug")
    shell, shell2, belly, head, ivory, eye = "#3f8374", "#2b5f55", "#d9cfae", "#1f3e38", "#efe6c8", "#ffb020"
    ball("shell", 0.55, (0, 0.18, 0.68), shell, r, sc=(1.0, 1.35, 0.72), seg=20, rings=14, rough=0.4, metal=0.15)
    for i, y in enumerate((-0.25, 0.1, 0.45)):
        ring("seg%d" % i, 0.5 - i * 0.02, 0.04, (0, y + 0.18, 0.7), shell2, r, rot=(PI / 2, 0, 0), seg=18, mseg=6, sc=(1.0, 1.0, 0.7 - i * 0.04), rough=0.5)
    plate("belly", 0.7, 1.2, 0.18, (0, 0.18, 0.42), belly, r, bevel=0.07, seg=3, rough=0.9)
    for i in range(5):
        spike("back_spike%d" % i, 0.07, 0.24, (0 if i < 3 else (0.28 if i == 3 else -0.28), -0.3 + i * 0.2 if i < 3 else 0.35, 1.0 if i < 3 else 0.88), ivory, r, rot=(0.1, 0, 0), seg=5, rough=0.6)
    ball("head", 0.3, (0, -0.78, 0.62), head, r, sc=(1.0, 0.9, 0.8), seg=14, rings=10, rough=0.5)
    plate("brow", 0.5, 0.18, 0.1, (0, -0.84, 0.82), shell2, r, bevel=0.04, seg=3, rough=0.4)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.05, (x * 0.16, -1.04, 0.72), eye, r, sc=(1, 0.5, 1), seg=8, rings=6, emit=8)
        limb("mandible_" + s, [(x * 0.14, -1.0, 0.5), (x * 0.3, -1.25, 0.48), (x * 0.14, -1.5, 0.46)], [0.07, 0.065, 0.02], ivory, r, sub=1, rough=0.6)
        for k, (y, yy) in enumerate(((-0.35, -0.5), (0.05, 0.1), (0.5, 0.65))):
            limb("leg%d_%s" % (k, s), [(x * 0.45, y + 0.18, 0.55), (x * 0.85, y + 0.18 + (k - 1) * 0.05, 0.75), (x * 1.05, y + 0.18 + (k - 1) * 0.15, 0.08)], [(0.08, 0.08), (0.065, 0.065), (0.03, 0.03)], head, r, sub=1, rough=0.5)
    return flatten(r)

def build_lemurian():
    r = empty("jernvarg")
    skin, skin2, belly, spk, glow = "#7a7aa8", "#5a5a82", "#cdc6a2", "#d89a3c", "#ff8a1e"
    limb("torso", [(0, 0.35, 0.95), (0, 0.0, 1.12), (0, -0.4, 1.28)], [(0.25, 0.22), (0.3, 0.26), (0.26, 0.22)], skin, r, sub=2, rough=0.8)
    limb("belly", [(0, 0.3, 0.85), (0, -0.2, 1.0)], [(0.15, 0.12), (0.17, 0.13)], belly, r, sub=1, rough=0.9)
    limb("neck", [(0, -0.4, 1.32), (0, -0.58, 1.4)], [(0.18, 0.18), (0.16, 0.16)], skin, r, sub=1, rough=0.8)
    ball("skull", 0.2, (0, -0.72, 1.4), skin, r, sc=(0.9, 1.1, 0.85), seg=14, rings=10, rough=0.75)
    limb("snout", [(0, -0.82, 1.38), (0, -1.05, 1.34), (0, -1.28, 1.3)], [(0.14, 0.1), (0.11, 0.08), (0.08, 0.06)], skin2, r, sub=1, rough=0.75)
    plate("jaw", 0.16, 0.5, 0.045, (0, -1.0, 1.2), skin2, r, rot=(0.25, 0, 0), bevel=0.015, seg=2, rough=0.8)
    plate("mouth", 0.12, 0.44, 0.012, (0, -1.0, 1.25), glow, r, rot=(0.25, 0, 0), bevel=0.004, seg=1, emit=5)
    for k in range(4): spike("tooth%d" % k, 0.016, 0.07, (0.06 * (1 if k % 2 else -1), -1.1 + (k // 2) * 0.12, 1.24), "#f4efe0", r, rot=(PI, 0, 0), seg=4, rough=0.4)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.04, (x * 0.13, -0.78, 1.5), "#ffe14a", r, sc=(1, 0.6, 0.9), seg=8, rings=6, emit=9)
        spike("crest_" + s, 0.05, 0.28, (x * 0.1, -0.62, 1.62), spk, r, rot=(-0.6, 0, x * 0.3), seg=5, rough=0.5)
        # kraftige bakbein (digitigrade)
        limb("thigh_" + s, [(x * 0.24, 0.3, 1.0), (x * 0.3, -0.05, 0.72), (x * 0.28, 0.2, 0.34)], [(0.2, 0.2), (0.15, 0.15), (0.1, 0.1)], skin, r, sub=1, rough=0.8)
        limb("foot_" + s, [(x * 0.28, 0.2, 0.34), (x * 0.28, 0.16, 0.08), (x * 0.28, -0.14, 0.05)], [(0.08, 0.08), (0.075, 0.075), (0.06, 0.06)], skin2, r, sub=1, rough=0.8)
        for k in (-1, 0, 1): spike("toe", 0.025, 0.1, (x * 0.28 + k * 0.06, -0.26, 0.05), "#e8e0cc", r, rot=(PI / 2, 0, 0), seg=4, rough=0.4)
        limb("arm_" + s, [(x * 0.28, -0.3, 1.2), (x * 0.34, -0.55, 1.05), (x * 0.3, -0.78, 1.12)], [(0.07, 0.07), (0.055, 0.055), (0.045, 0.045)], skin, r, sub=1, rough=0.8)
        for k in (-1, 0, 1): spike("claw", 0.016, 0.09, (x * 0.3 + k * 0.04, -0.88, 1.12), "#e8e0cc", r, rot=(PI / 2, 0, 0), seg=4, rough=0.4)
    limb("tail", [(0, 0.45, 0.95), (0, 0.9, 0.82), (0, 1.4, 0.6), (0, 1.9, 0.5)], [(0.2, 0.2), (0.15, 0.15), (0.09, 0.09), (0.025, 0.025)], skin, r, sub=1, rough=0.8)
    for i in range(7):
        t = i / 6
        spike("fin%d" % i, 0.07 - 0.05 * t * 0.5, 0.3 - 0.12 * t, (0, -0.35 + i * 0.28 + (0.1 if i > 2 else 0), 1.45 - i * 0.12 - (0.07 * i if i > 3 else 0)), spk, r, rot=(0.2, 0, 0), seg=5, rough=0.5)
    ball("core", 0.06, (0, -0.12, 1.45), glow, r, sc=(0.8, 0.5, 0.8), seg=8, rings=6, emit=6)
    return flatten(r)

def build_imp():
    r = empty("svartalv")
    blk, blk2, red, red2 = "#1d1822", "#2e2636", "#ff2a4a", "#ff7a9a"
    for s, x in (("L", 1), ("R", -1)):
        limb("leg_" + s, [(x * 0.14, 0, 1.0), (x * 0.2, -0.12, 0.62), (x * 0.18, 0.1, 0.3), (x * 0.18, -0.05, 0.03)], [(0.1, 0.1), (0.08, 0.08), (0.06, 0.06), (0.04, 0.04)], blk, r, sub=1, rough=0.55)
        for k in (-1, 1): spike("toe", 0.02, 0.14, (x * 0.18 + k * 0.04, -0.13, 0.04), red2, r, rot=(PI / 2, 0, 0), seg=4, rough=0.4)
    limb("torso", [(0, 0, 1.0), (0, 0.02, 1.3), (0, -0.02, 1.6)], [(0.18, 0.12), (0.21, 0.14), (0.24, 0.14)], blk, r, sub=1, rough=0.55)
    for i in range(4): plate("rib%d" % i, 0.34 - i * 0.03, 0.02, 0.025, (0, -0.15, 1.15 + i * 0.12), red, r, bevel=0.004, seg=1, emit=4)
    ball("head", 0.2, (0, -0.06, 1.88), blk2, r, sc=(0.8, 1.15, 1.0), seg=14, rings=10, rough=0.5)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.04, (x * 0.07, -0.25, 1.92), red, r, sc=(1.4, 0.5, 0.6), seg=8, rings=6, emit=12)
        limb("horn_" + s, [(x * 0.1, 0.0, 2.0), (x * 0.22, 0.08, 2.25), (x * 0.18, 0.28, 2.48)], [0.06, 0.045, 0.012], blk2, r, sub=1, rough=0.4)
        ball("shoulder_" + s, 0.13, (x * 0.3, 0, 1.55), blk2, r, sc=(1.0, 1.0, 0.8), seg=10, rings=8, rough=0.4)
        limb("arm_" + s, [(x * 0.32, 0, 1.5), (x * 0.6, -0.2, 1.2), (x * 0.52, -0.55, 1.1)], [(0.07, 0.07), (0.055, 0.055), (0.045, 0.045)], blk, r, sub=1, rough=0.5)
        plate("blade_" + s, 0.025, 0.8, 0.14, (x * 0.52, -0.95, 1.1), blk2, r, rot=(0, 0, x * 0.0), bevel=0.006, seg=2, rough=0.3, metal=0.5)
        plate("blade_edge_" + s, 0.012, 0.76, 0.02, (x * 0.52, -0.95, 1.03), red, r, bevel=0.003, seg=1, emit=6)
        spike("blade_tip_" + s, 0.07, 0.2, (x * 0.52, -1.42, 1.1), blk2, r, rot=(PI / 2, 0, 0), seg=4, rough=0.3)
    ball("orb", 0.11, (0, -0.55, 1.45), red2, r, seg=12, rings=8, emit=10)
    ring("orb_ring", 0.16, 0.012, (0, -0.55, 1.45), red, r, rot=(0.9, 0.3, 0), seg=16, mseg=5, emit=5)
    return flatten(r)

def _golem(r, k, glow="#ff5a1a", rock="#8e9298", rock2="#6c7076", moss="#4d8a38"):
    s = k
    for sx, x in (("L", 1), ("R", -1)):
        plate("leg_" + sx, 0.4 * s, 0.42 * s, 0.9 * s, (x * 0.36 * s, 0, 0.5 * s), rock2, r, bevel=0.07 * s, seg=3, rough=0.9)
        plate("foot_" + sx, 0.5 * s, 0.62 * s, 0.22 * s, (x * 0.36 * s, -0.08 * s, 0.12 * s), rock, r, bevel=0.06 * s, seg=3, rough=0.9)
        plate("thigh_cap_" + sx, 0.46 * s, 0.5 * s, 0.2 * s, (x * 0.36 * s, 0, 1.0 * s), rock, r, bevel=0.06 * s, seg=3, rough=0.9)
        plate("shoulder_" + sx, 0.62 * s, 0.6 * s, 0.5 * s, (x * 0.92 * s, 0, 2.15 * s), rock, r, rot=(0, 0, x * 0.12), bevel=0.1 * s, seg=3, rough=0.9)
        plate("upper_" + sx, 0.4 * s, 0.4 * s, 0.7 * s, (x * 1.08 * s, -0.1 * s, 1.55 * s), rock2, r, bevel=0.07 * s, seg=3, rough=0.9)
        plate("fist_" + sx, 0.62 * s, 0.62 * s, 0.6 * s, (x * 1.1 * s, -0.25 * s, 0.85 * s), rock, r, bevel=0.1 * s, seg=3, rough=0.9)
        plate("fist_glow_" + sx, 0.4 * s, 0.02, 0.05 * s, (x * 1.1 * s, -0.57 * s, 0.9 * s), glow, r, bevel=0.004, seg=1, emit=4)
    plate("pelvis", 0.9 * s, 0.6 * s, 0.35 * s, (0, 0, 1.2 * s), rock2, r, bevel=0.08 * s, seg=3, rough=0.9)
    plate("torso", 1.1 * s, 0.8 * s, 1.0 * s, (0, 0, 1.85 * s), rock, r, bevel=0.14 * s, seg=3, rough=0.9)
    plate("chest_plate", 0.8 * s, 0.14 * s, 0.6 * s, (0, -0.42 * s, 1.95 * s), rock2, r, bevel=0.05 * s, seg=3, rough=0.9)
    plate("core", 0.22 * s, 0.03 * s, 0.34 * s, (0, -0.5 * s, 1.95 * s), glow, r, rot=(0, 0, 0.0), bevel=0.01, seg=1, emit=7)
    for i in range(3):
        plate("crack%d" % i, 0.025 * s, 0.02, (0.3 - i * 0.07) * s, ((-0.3 + i * 0.3) * s, -0.5 * s, (1.55 + i * 0.08) * s), glow, r, rot=(0, 0, 0.5 - i * 0.5), bevel=0.003, seg=1, emit=4)
    plate("head", 0.55 * s, 0.5 * s, 0.42 * s, (0, -0.1 * s, 2.7 * s), rock, r, bevel=0.1 * s, seg=3, rough=0.9)
    ball("eye", 0.15 * s, (0, -0.4 * s, 2.72 * s), glow, r, sc=(1.0, 0.45, 1.0), seg=14, rings=8, emit=12)
    ring("eye_rim", 0.15 * s, 0.03 * s, (0, -0.37 * s, 2.72 * s), rock2, r, rot=(PI / 2, 0, 0), seg=14, mseg=6, rough=0.9)
    for i, (x, y, z, w) in enumerate(((0.3, 0.2, 2.5, 0.28), (-0.4, 0.1, 2.58, 0.24), (0.7, 0.0, 2.45, 0.2))):
        ball("moss%d" % i, w * s, (x * s, y * s, z * s), moss, r, sc=(1.0, 0.8, 0.5), seg=10, rings=6, rough=1.0)
    return r

def build_golem():
    r = empty("skogtroll")
    _golem(r, 1.0)
    return flatten(r)

def build_titan():
    r = empty("angerboda")
    _golem(r, 1.9, glow="#3df0ff", rock="#8b8d9a", rock2="#5e606e", moss="#4a7a8a")
    # krystallkrone og svevende steinsplinter
    for i in range(7):
        a = i * 2 * PI / 7
        spike("crystal%d" % i, 0.16, 0.9 + (i % 3) * 0.35, (math.sin(a) * 0.5, 0.45 + math.cos(a) * 0.25, 5.45 + (i % 2) * 0.1), "#3df0ff", r, rot=(0.0, math.sin(a) * 0.35, 0), seg=5, rough=0.2, emit=3)
    for i in range(6):
        a = i * 2 * PI / 6 + 0.3
        plate("shard%d" % i, 0.4, 0.4, 0.7, (math.sin(a) * 3.1, math.cos(a) * 2.6, 3.0 + (i % 3) * 0.8), "#6e7080", r, rot=(a, 0.5, a), bevel=0.06, seg=2, rough=0.9)
        plate("shard_glow%d" % i, 0.08, 0.08, 0.3, (math.sin(a) * 3.1, math.cos(a) * 2.6 - 0.2, 3.0 + (i % 3) * 0.8), "#3df0ff", r, rot=(a, 0.5, a), bevel=0.01, seg=1, emit=6)
    return flatten(r)

MODELS.update({"myling": build_wisp, "draug": build_beetle, "jernvarg": build_lemurian, "svartalv": build_imp, "skogtroll": build_golem, "angerboda": build_titan})
