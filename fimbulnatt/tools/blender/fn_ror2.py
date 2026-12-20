# Fimbulnatt v5: flere Risk of Rain 2-inspirerte fiender (gribb, bison) og droner. Egne design.
import bpy, math
PI = math.pi

def build_vulture():
    r = empty("vulture")
    body, body2, wing, wing2, belly, beak, glow = "#6d7a8c", "#4b5565", "#8794a8", "#3c4452", "#d7d2c0", "#e0a53a", "#ff6a1a"
    limb("body", [(0, 0.55, 0.6), (0, 0.05, 0.68), (0, -0.4, 0.74)], [(0.17, 0.15), (0.26, 0.22), (0.2, 0.17)], body, r, sub=2, rough=0.55, metal=0.25)
    limb("belly", [(0, 0.35, 0.5), (0, -0.2, 0.55)], [(0.1, 0.07), (0.14, 0.09)], belly, r, sub=1, rough=0.8)
    limb("neck", [(0, -0.4, 0.78), (0, -0.62, 0.88)], [(0.12, 0.12), (0.1, 0.1)], body2, r, sub=1, rough=0.7)
    ball("head", 0.13, (0, -0.72, 0.92), body, r, sc=(0.9, 1.15, 0.9), seg=12, rings=8, rough=0.5, metal=0.2)
    limb("beak", [(0, -0.82, 0.9), (0, -0.98, 0.86), (0, -1.08, 0.78)], [(0.07, 0.05), (0.05, 0.04), (0.012, 0.012)], beak, r, sub=1, rough=0.45)
    plate("visor", 0.2, 0.1, 0.06, (0, -0.8, 0.98), body2, r, bevel=0.025, seg=2, rough=0.4, metal=0.5)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.035, (x * 0.07, -0.84, 0.95), glow, r, sc=(1, 0.5, 1), seg=8, rings=6, emit=10)
        spike("crest_" + s, 0.03, 0.28, (x * 0.05, -0.62, 1.04), glow, r, rot=(0.9, x * 0.15, 0), seg=4, rough=0.5, emit=3)
        # vinger: skulderledd + tre fjærplater som viftes ut
        limb("wingarm_" + s, [(x * 0.2, 0.0, 0.72), (x * 0.65, 0.05, 0.86), (x * 1.15, 0.2, 0.84)], [(0.07, 0.06), (0.06, 0.04), (0.04, 0.025)], body2, r, sub=1, rough=0.6)
        for i in range(7):
            f = i / 6.0
            px = x * (0.35 + f * 1.45); py = 0.12 + f * 0.3; pz = 0.82 - f * 0.1
            plate("feather%d_%s" % (i, s), 0.34, 0.5 - f * 0.12, 0.012, (px, py + 0.25, pz), wing if i % 2 == 0 else wing2, r, rot=(0.0, x * (0.1 + f * 0.15), x * (0.15 + f * 0.1)), bevel=0.004, seg=1, rough=0.45, metal=0.35)
        # ben og klør
        limb("leg_" + s, [(x * 0.1, 0.1, 0.52), (x * 0.14, 0.0, 0.3), (x * 0.14, -0.1, 0.18)], [(0.045, 0.045), (0.03, 0.03), (0.025, 0.025)], beak, r, sub=1, rough=0.6)
        for k in (-1, 0, 1): spike("talon", 0.012, 0.1, (x * 0.14 + k * 0.03, -0.18, 0.15), "#2b2e36", r, rot=(PI / 2 + 0.5, 0, 0), seg=4, rough=0.4)
    for i in range(5):
        plate("tail%d" % i, 0.07, 0.4, 0.012, ((i - 2) * 0.07, 0.85, 0.6 - abs(i - 2) * 0.01), wing2 if i % 2 else wing, r, rot=(0.15, 0, (i - 2) * 0.12), bevel=0.003, seg=1, rough=0.5, metal=0.3)
    ring("engine", 0.1, 0.03, (0, 0.5, 0.64), glow, r, rot=(PI / 2, 0, 0), seg=14, mseg=6, rough=0.4, emit=6)
    return flatten(r)

def build_bison():
    r = empty("bison")
    fur, fur2, hide, horn, glow = "#8a5a35", "#5e3b22", "#3b2a1f", "#e9dfc3", "#ff6a1a"
    limb("body", [(0, 0.85, 1.0), (0, 0.1, 1.2), (0, -0.55, 1.25)], [(0.5, 0.5), (0.62, 0.66), (0.52, 0.52)], fur, r, sub=2, rough=0.95)
    ball("hump", 0.5, (0, -0.25, 1.62), fur2, r, sc=(1.1, 1.2, 0.8), seg=14, rings=10, rough=1.0)
    limb("neck", [(0, -0.6, 1.35), (0, -0.95, 1.2)], [(0.4, 0.4), (0.34, 0.34)], fur2, r, sub=1, rough=1.0)
    ball("head", 0.34, (0, -1.2, 1.05), hide, r, sc=(0.95, 1.2, 1.0), seg=14, rings=10, rough=0.8)
    ball("snout", 0.2, (0, -1.5, 0.95), "#6b4a38", r, sc=(1.0, 1.0, 0.8), seg=12, rings=8, rough=0.8)
    ball("ring", 0.05, (0, -1.68, 0.9), "#cfd3d8", r, seg=8, rings=6, rough=0.3, metal=0.8)
    plate("band", 0.7, 0.08, 0.08, (0, -1.2, 1.3), "#2c3038", r, bevel=0.02, seg=2, rough=0.4, metal=0.5)
    for s, x in (("L", 1), ("R", -1)):
        ball("eye_" + s, 0.045, (x * 0.2, -1.38, 1.18), glow, r, sc=(1, 0.6, 1), seg=8, rings=6, emit=8)
        limb("horn_" + s, [(x * 0.3, -1.15, 1.25), (x * 0.62, -1.1, 1.4), (x * 0.78, -1.2, 1.78)], [(0.11, 0.11), (0.09, 0.09), (0.02, 0.02)], horn, r, sub=1, rough=0.55)
        for fz, bx, by in ((0, 0.4, 0.55), (1, 0.4, -0.35)):
            limb("leg%d_%s" % (fz, s), [(x * bx, by + 0.2, 0.95), (x * (bx + 0.06), by + 0.1, 0.5), (x * (bx + 0.05), by + 0.1, 0.06)], [(0.2, 0.2), (0.14, 0.14), (0.12, 0.12)], fur2, r, sub=1, rough=0.95)
            ball("hoof%d_%s" % (fz, s), 0.14, (x * (bx + 0.05), by + 0.08, 0.1), "#1e1612", r, sc=(1.0, 1.1, 0.7), seg=8, rings=6, rough=0.6)
    limb("tail", [(0, 1.35, 1.05), (0, 1.55, 0.8), (0, 1.55, 0.5)], [(0.07, 0.07), (0.05, 0.05), (0.03, 0.03)], fur2, r, sub=1, rough=0.95)
    ball("tuft", 0.1, (0, 1.55, 0.42), hide, r, sc=(1, 1, 1.4), seg=8, rings=6, rough=1.0)
    # rustningsplater (jernspikre) som i RoR2: pansret nakke
    for i in range(4):
        plate("spike_plate%d" % i, 0.5, 0.18, 0.05, (0, 0.2 - i * 0.28, 1.84 - i * 0.04), "#5a606c", r, rot=(0.25 - i * 0.05, 0, 0), bevel=0.012, seg=2, rough=0.45, metal=0.6)
    return flatten(r)

def _drone(name, body, accent, glow, extra):
    r = empty(name)
    ball("core", 0.26, (0, 0, 0.45), body, r, sc=(1.0, 1.1, 0.85), seg=16, rings=12, rough=0.35, metal=0.5)
    ring("band", 0.27, 0.035, (0, 0, 0.45), accent, r, rot=(0, 0, 0), seg=20, mseg=6, rough=0.4, metal=0.5)
    ball("eye", 0.08, (0, -0.25, 0.48), glow, r, sc=(1.0, 0.5, 1.0), seg=10, rings=8, emit=10)
    ring("eye_rim", 0.085, 0.02, (0, -0.24, 0.48), "#20242c", r, rot=(PI / 2, 0, 0), seg=12, mseg=6, rough=0.4)
    for s, x in (("L", 1), ("R", -1)):
        plate("fin_" + s, 0.22, 0.12, 0.02, (x * 0.32, 0.05, 0.5), accent, r, rot=(0, 0, x * 0.3), bevel=0.006, seg=1, rough=0.4, metal=0.5)
        ring("rotor_" + s, 0.13, 0.015, (x * 0.4, 0.05, 0.58), "#c9ced6", r, rot=(0, 0, 0), seg=14, mseg=4, rough=0.3, metal=0.7)
        spike("thrust_" + s, 0.05, 0.14, (x * 0.4, 0.05, 0.4), glow, r, rot=(PI, 0, 0), seg=6, rough=0.4, emit=5)
    spike("antenna", 0.012, 0.22, (0.1, 0.1, 0.65), "#c9ced6", r, rot=(0, 0.2, 0), seg=4, rough=0.4, metal=0.7)
    extra(r)
    return flatten(r)

def build_drone_gun():
    def ex(r):
        for x in (-0.1, 0.1):
            tube("barrel", 0.025, 0.02, 0.32, (x, -0.28, 0.32), "#2c3038", r, rot=(PI / 2, 0, 0), seg=8, rough=0.35, metal=0.8)
    return _drone("dgun", "#9aa3b2", "#e0b43a", "#ffd24a", ex)

def build_drone_heal():
    def ex(r):
        plate("cross_h", 0.16, 0.02, 0.05, (0, -0.19, 0.55), "#46e07a", r, rot=(0.0, 0, 0), bevel=0.006, seg=1, emit=6)
        plate("cross_v", 0.05, 0.02, 0.16, (0, -0.19, 0.55), "#46e07a", r, bevel=0.006, seg=1, emit=6)
    return _drone("dheal", "#e8ecf2", "#46e07a", "#7bffa8", ex)

def build_drone_missile():
    def ex(r):
        for s, x in (("L", 1), ("R", -1)):
            plate("pod_" + s, 0.1, 0.28, 0.1, (x * 0.2, 0.0, 0.7), "#4a5060", r, bevel=0.025, seg=2, rough=0.5, metal=0.5)
            for k in range(2): spike("msl%d_%s" % (k, s), 0.03, 0.12, (x * (0.17 + k * 0.06), -0.18, 0.7), "#ff5a3a", r, rot=(PI / 2, 0, 0), seg=6, rough=0.4, emit=2)
    return _drone("dmis", "#7a8294", "#e5483d", "#ff7a5a", ex)

def build_drone_inc():
    def ex(r):
        tube("tank", 0.09, 0.09, 0.3, (0, 0.2, 0.62), "#d86a1a", r, rot=(PI / 2, 0, 0), seg=10, rough=0.4, metal=0.4)
        tube("nozzle", 0.04, 0.025, 0.2, (0, -0.32, 0.35), "#2c3038", r, rot=(PI / 2, 0, 0), seg=8, rough=0.35, metal=0.8)
        spike("flame", 0.05, 0.16, (0, -0.5, 0.35), "#ff9a2a", r, rot=(PI / 2, 0, 0), seg=6, rough=0.4, emit=8)
    return _drone("dinc", "#5a4a42", "#ff8a1e", "#ffb040", ex)

MODELS.update({"vulture": build_vulture, "bison": build_bison, "dgun": build_drone_gun, "dheal": build_drone_heal, "dmis": build_drone_missile, "dinc": build_drone_inc})
