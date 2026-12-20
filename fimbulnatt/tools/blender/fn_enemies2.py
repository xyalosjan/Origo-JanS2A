# Fimbulnatt v2: Eirik, fiender og boss med organiske former. Kjøres etter fn_hero2.py (og fn_models.py for flatten).
import bpy, bmesh, math

def build_eirik2():
    root = empty("eirik")
    skin = "#dcb092"
    legs(root, "#3d3c35", "#2a1f16", cuff="#8a7a5a", thigh=0.095, hip=0.115)
    body = torso(root, "#3f6a47", torso_w=1.0, belt="#2a1d14", trim="#8a6a3a")
    # lærstropper på brystet og skulderplagg
    ring("strap_a", 0.17, 0.014, (0, 0, 0.34), "#4a3220", body, rot=(0.0, 0.5, 0), seg=16, mseg=5, sc=(1.1, 0.8, 1), rough=0.8)
    plate("cloak", 0.40, 0.05, 0.78, (0, 0.17, 0.2), "#2c4a33", body, rot=(0.12, 0, 0), bevel=0.02, seg=3, rough=0.95, sub=1)
    for s, x in (("L", 0.2), ("R", -0.2)):
        ball("shoulder_" + s, 0.085, (x, 0, 0.56), "#2c4a33", body, sc=(1.1, 1, 0.7), seg=12, rings=8, rough=0.9)
    arms_ = arms(root, "#3f6a47", skin, bracer="#6a4a2a", x=0.245)
    head = empty("head", (0, 0, 1.53), root); head.scale = (1.18, 1.18, 1.18)
    ball("skull", 0.165, (0, 0, 0.12), skin, head, sc=(0.96, 1.0, 1.08), seg=20, rings=14, rough=0.65)
    limb("neck", [(0, 0, -0.02), (0, 0, 0.0)], [(0.055, 0.055), (0.05, 0.05)], skin, head, sub=0, loc=(0, 0, -0.02))
    face(head, skin, eye="#3a5a3a", brow="#3a2a1c")
    ball("scarf", 0.15, (0, -0.07, 0.035), "#1c2f22", head, sc=(1.0, 0.85, 0.55), seg=14, rings=8, rough=0.95)
    dome("hood", 0.205, (0, 0.025, 0.15), "#2c4a33", head, sc=(1.0, 1.1, 1.05), cut=-0.25, rough=0.95)
    spike("hood_peak", 0.1, 0.22, (0, 0.17, 0.26), "#2c4a33", head, rot=(-1.9, 0, 0), seg=8, rough=0.95)
    ball("hood_fold", 0.12, (0, 0.13, 0.04), "#2c4a33", head, sc=(1.1, 0.8, 0.9), seg=12, rings=8, rough=0.95)
    # kogger
    q = empty("quiver", (0.1, 0.2, 0.42), body)
    tube("qtube", 0.075, 0.07, 0.5, (0, 0, 0), "#6a4a2a", q, rot=(0.25, 0, 0.18), seg=10, rough=0.8, bevel=0.01)
    for i, dx in enumerate((-0.03, 0.0, 0.03)):
        tube("shaft%d" % i, 0.007, 0.007, 0.3, (dx + 0.04, 0.07, 0.3), "#cdb890", q, rot=(0.25, 0, 0.18), seg=5, rough=0.7)
        spike("fletch%d" % i, 0.022, 0.07, (dx + 0.05, 0.08, 0.46), "#e8e0c8", q, rot=(0.25, 0, 0.18), seg=4, rough=0.9)
    # bue i venstre hånd
    w = empty("weapon", (0, -0.055, -0.60), arms_["L"])
    limb("bow", [(0, 0, -0.55), (0, -0.09, -0.3), (0, -0.16, 0.0), (0, -0.09, 0.3), (0, 0, 0.55)],
         [0.018, 0.026, 0.03, 0.026, 0.018], "#7a5230", w, sub=1, rough=0.6)
    tube("string", 0.005, 0.005, 1.1, (0, 0.0, 0), "#e8e0c8", w, seg=4, rough=0.8)
    plate("grip", 0.04, 0.05, 0.12, (0, -0.16, 0), "#3f2a1a", w, bevel=0.012, seg=2, rough=0.9)
    return root

# ---------- Fiender (flates til ett nett per materiale) ----------
def build_myling2():
    r = empty("myling")
    pale, dark = "#b8c8c4", "#6b6a5a"
    tube("sack", 0.26, 0.13, 0.62, (0, 0, 0.31), dark, r, seg=10, sc=(1, 0.9, 1), rough=1.0, cap=False)
    ring("rope", 0.16, 0.015, (0, 0, 0.5), "#3a2c1c", r, seg=10, mseg=5, sc=(1, 0.9, 1), rough=0.9)
    ball("head", 0.2, (0, -0.03, 0.78), pale, r, sc=(1, 1, 1.05), seg=14, rings=10, rough=0.6)
    for s, x in (("L", 0.075), ("R", -0.075)):
        ball("socket_" + s, 0.055, (x, -0.2, 0.8), "#120c0c", r, sc=(1, 0.5, 1.2), seg=8, rings=6, rough=0.4)
        ball("eye_" + s, 0.026, (x, -0.225, 0.8), "#ff5a3c", r, seg=6, rings=4, emit=4)
    ball("mouth", 0.05, (0, -0.2, 0.68), "#150e0e", r, sc=(1.3, 0.5, 1.0), seg=8, rings=6, rough=0.4)
    for s, sg in (("L", 1), ("R", -1)):
        limb("arm_" + s, [(sg * 0.2, -0.02, 0.58), (sg * 0.3, -0.15, 0.5), (sg * 0.28, -0.34, 0.46)], [0.04, 0.032, 0.028], pale, r, sub=1, rough=0.6)
        for k in (-1, 0, 1):
            spike("claw", 0.012, 0.09, (sg * 0.28 + k * 0.02, -0.42, 0.46), "#2a2a2a", r, rot=(-1.57, 0, 0), seg=4)
    for k, (x, a) in enumerate(((0.0, 0.1), (0.1, -0.3), (-0.1, 0.3))):
        limb("hair%d" % k, [(x * 0.5, 0.06, 0.92), (x, 0.1, 0.86), (x * 1.5, 0.12, 0.74)], [0.03, 0.025, 0.012], "#25242a", r, sub=0, rough=0.9)
    return flatten(r)

def build_draug2():
    r = empty("draug")
    bone, rot_, metal = "#a8b5a8", "#3d4a45", "#6a5a46"
    for x in (0.11, -0.11):
        limb("leg", [(x, 0, 0.88), (x, -0.01, 0.46), (x, 0.0, 0.1)], [0.1, 0.075, 0.05], rot_, r, sub=1, rough=0.95)
        plate("foot", 0.14, 0.26, 0.09, (x, -0.06, 0.05), "#2c3330", r, bevel=0.03, seg=2, rough=0.9)
    limb("torso", [(0, 0, 0.9), (0, 0, 1.15), (0, 0, 1.4)], [(0.15, 0.11), (0.2, 0.13), (0.14, 0.1)], "#4a5a52", r, sub=1, rough=0.95)
    for i in range(4):
        ring("rib%d" % i, 0.17 - 0.005 * i, 0.012, (0, -0.02, 1.1 + 0.07 * i), bone, r, seg=14, mseg=4, sc=(1, 0.75, 1), rough=0.6)
    plate("cloak", 0.42, 0.04, 0.75, (0, 0.17, 1.12), "#2a3a36", r, rot=(0.1, 0, 0), bevel=0.02, seg=2, rough=1.0)
    ball("skull", 0.17, (0, -0.02, 1.6), bone, r, sc=(0.95, 1.0, 1.1), seg=14, rings=10, rough=0.55)
    ball("jaw", 0.09, (0, -0.07, 1.48), bone, r, sc=(0.9, 0.9, 0.6), seg=10, rings=6, rough=0.55)
    dome("helm", 0.185, (0, -0.02, 1.64), metal, r, sc=(1, 1.05, 1), cut=0.05, rough=0.8, metal=0.6)
    plate("nasal", 0.025, 0.014, 0.1, (0, -0.19, 1.6), metal, r, bevel=0.004, seg=2, rough=0.8, metal=0.6)
    for s, x in (("L", 0.065), ("R", -0.065)):
        ball("eye_" + s, 0.032, (x, -0.165, 1.62), "#5fffd0", r, sc=(1, 0.5, 1), seg=8, rings=6, emit=5)
    limb("arm_L", [(0.25, 0, 1.38), (0.32, -0.06, 1.15), (0.3, -0.2, 1.0)], [0.055, 0.045, 0.04], rot_, r, sub=1, rough=0.95)
    limb("arm_R", [(-0.25, 0, 1.38), (-0.32, -0.12, 1.2), (-0.3, -0.34, 1.28)], [0.055, 0.045, 0.04], rot_, r, sub=1, rough=0.95)
    # rustent sverd
    blade("sword", 0.85, 0.07, 0.02, (-0.3, -0.34, 1.28), "#7a5a3a", r, rot=(-1.9, 0, 0), rough=0.8, metal=0.5)
    plate("guard", 0.2, 0.04, 0.035, (-0.3, -0.38, 1.28), metal, r, rot=(-1.9, 0, 0), bevel=0.01, seg=2, rough=0.8, metal=0.6)
    tube("shield", 0.26, 0.26, 0.04, (0.36, -0.18, 1.02), "#5a4a3a", r, rot=(math.pi / 2, 0, 0.3), seg=14, bevel=0.01, rough=0.95)
    ring("shield_rim", 0.255, 0.016, (0.36, -0.2, 1.02), metal, r, rot=(math.pi / 2, 0, 0.3), seg=14, mseg=5, rough=0.8, metal=0.5)
    return flatten(r)

def build_jernvarg2():
    # Jernvarg v3: tung skulder, kort rygg, lang snute, man av jernpigger og skulderplate (tydelig ulvesilhuett ovenfra)
    r = empty("jernvarg")
    fur, dark, steel = "#5b616c", "#2f333b", "#a9b2bc"
    limb("torso", [(0, 0.55, 0.64), (0, 0.15, 0.74), (0, -0.28, 0.82), (0, -0.52, 0.8)], [(0.17, 0.2), (0.22, 0.26), (0.3, 0.3), (0.27, 0.28)], fur, r, sub=2, rough=0.9)
    limb("neck", [(0, -0.48, 0.84), (0, -0.7, 0.84), (0, -0.88, 0.76)], [(0.2, 0.2), (0.17, 0.17), (0.16, 0.16)], fur, r, sub=1, rough=0.9)
    ball("head", 0.2, (0, -0.98, 0.74), "#656c78", r, sc=(0.9, 1.1, 0.85), seg=12, rings=8, rough=0.85)
    limb("snout", [(0, -1.02, 0.7), (0, -1.28, 0.66), (0, -1.5, 0.62)], [(0.12, 0.1), (0.09, 0.07), (0.05, 0.045)], "#4c525c", r, sub=1, rough=0.85)
    ball("nose", 0.04, (0, -1.54, 0.64), "#0d0d0d", r, seg=8, rings=6)
    plate("jaw", 0.1, 0.34, 0.035, (0, -1.3, 0.56), "#3a3f48", r, bevel=0.012, seg=2, rough=0.8)
    for x in (0.045, -0.045):
        spike("fang", 0.016, 0.09, (x, -1.42, 0.52), "#f0eee6", r, rot=(math.pi, 0, 0), seg=4)
    for s, x in (("L", 0.1), ("R", -0.1)):
        ball("eye_" + s, 0.03, (x, -1.1, 0.82), "#ffb020", r, sc=(1, 0.6, 0.8), seg=8, rings=6, emit=7)
        spike("ear", 0.07, 0.26, (x * 1.5, -0.86, 1.02), "#2f333b", r, rot=(-0.2, 0, x * 2), seg=4)
    for x, y, h in ((0.2, -0.38, 0.68), (-0.2, -0.38, 0.68), (0.18, 0.4, 0.62), (-0.18, 0.4, 0.62)):
        limb("leg", [(x, y, h), (x * 1.15, y + (0.06 if y > 0 else -0.04), 0.36), (x * 1.15, y - 0.02, 0.05)], [(0.13, 0.13), (0.08, 0.08), (0.06, 0.06)], dark, r, sub=1, rough=0.9)
        ball("paw", 0.075, (x * 1.15, y - 0.06, 0.05), "#23262c", r, sc=(1, 1.4, 0.55), seg=8, rings=6)
    limb("tail", [(0, 0.6, 0.7), (0, 0.95, 0.72), (0, 1.3, 0.55)], [(0.1, 0.1), (0.09, 0.09), (0.03, 0.03)], dark, r, sub=1, rough=0.9)
    for i in range(5):
        y = -0.5 + i * 0.2; h = 0.26 - i * 0.03
        spike("mane%d" % i, 0.07 - i * 0.008, h, (0, y, 1.1 - i * 0.04), steel, r, rot=(0.25, 0, 0), seg=5, rough=0.3, metal=0.85)
    plate("pauldron_L", 0.2, 0.3, 0.07, (0.24, -0.34, 1.02), steel, r, rot=(0, 0.35, 0), bevel=0.02, seg=2, rough=0.3, metal=0.85)
    plate("pauldron_R", 0.2, 0.3, 0.07, (-0.24, -0.34, 1.02), steel, r, rot=(0, -0.35, 0), bevel=0.02, seg=2, rough=0.3, metal=0.85)
    plate("back", 0.3, 0.34, 0.05, (0, 0.2, 0.98), "#8a939e", r, bevel=0.015, seg=2, rough=0.35, metal=0.8)
    return flatten(r)

def build_svartalv2():
    r = empty("svartalv")
    robe, skin = "#2a2145", "#4a3a68"
    tube("robe", 0.3, 0.1, 1.05, (0, 0, 0.52), robe, r, seg=12, rough=0.9, cap=False)
    ring("robe_trim", 0.3, 0.02, (0, 0, 0.02), "#7a2a8a", r, seg=14, mseg=5, rough=0.5)
    ring("sash", 0.13, 0.03, (0, 0, 0.82), "#7a2a8a", r, seg=12, mseg=5, rough=0.7)
    ball("head", 0.14, (0, -0.02, 1.3), skin, r, sc=(0.9, 1, 1.15), seg=14, rings=10, rough=0.6)
    for x in (0.14, -0.14):
        spike("ear", 0.03, 0.2, (x, 0.0, 1.32), skin, r, rot=(0, math.copysign(1.3, x), 0), seg=4)
    dome("hood", 0.19, (0, 0.03, 1.36), "#1c1630", r, sc=(1, 1.1, 1.1), cut=-0.2, rough=1.0)
    spike("hood_tip", 0.12, 0.3, (0, 0.18, 1.55), "#1c1630", r, rot=(-2.0, 0, 0), seg=8, rough=1.0)
    for s, x in (("L", 0.055), ("R", -0.055)):
        ball("eye_" + s, 0.024, (x, -0.125, 1.33), "#ff4bd8", r, sc=(1, 0.5, 1), seg=6, rings=4, emit=6)
    limb("arm_L", [(0.18, 0, 1.0), (0.26, -0.1, 0.9), (0.24, -0.25, 0.9)], [0.05, 0.04, 0.03], robe, r, sub=1, rough=0.9)
    limb("arm_R", [(-0.18, 0, 1.0), (-0.28, -0.1, 1.0), (-0.3, -0.3, 1.1)], [0.05, 0.04, 0.03], robe, r, sub=1, rough=0.9)
    tube("staff", 0.025, 0.02, 1.9, (-0.3, -0.32, 0.98), "#4a3a2a", r, seg=6, rough=0.8)
    ball("crystal", 0.1, (-0.3, -0.32, 2.0), "#ff4bd8", r, sc=(0.7, 0.7, 1.4), seg=6, rings=4, emit=6)
    for k in range(3):
        a = k * 2.1
        spike("shard%d" % k, 0.025, 0.09, (-0.3 + math.cos(a) * 0.17, -0.32 + math.sin(a) * 0.17, 2.0), "#ff9be8", r, seg=4, emit=5)
    return flatten(r)

def build_rotesopp2():
    r = empty("rotesopp")
    limb("stalk", [(0, 0, 0.05), (0, 0, 0.3), (0, 0, 0.55)], [(0.2, 0.2), (0.16, 0.16), (0.22, 0.22)], "#d9c9a3", r, sub=1, rough=0.85)
    dome("cap", 0.62, (0, 0, 0.5), "#b5472f", r, sc=(1, 1, 0.65), cut=-0.05, seg=20, rings=12, rough=0.55)
    ring("gills", 0.58, 0.03, (0, 0, 0.5), "#e8d8b0", r, seg=20, mseg=6, rough=0.9)
    for i, (x, y, z) in enumerate(((0.28, -0.2, 0.9), (-0.34, -0.1, 0.84), (0.05, 0.32, 0.95), (-0.1, -0.38, 0.86), (0.4, 0.15, 0.78), (-0.3, 0.3, 0.8))):
        ball("spot%d" % i, 0.09, (x, y, z), "#f2e6c8", r, sc=(1, 1, 0.5), seg=8, rings=6, rough=0.6)
    for s, x in (("L", 0.075), ("R", -0.075)):
        ball("eye_" + s, 0.045, (x, -0.19, 0.38), "#14100e", r, sc=(1, 0.6, 1.3), seg=8, rings=6, rough=0.3)
        ball("glint_" + s, 0.012, (x + 0.01, -0.222, 0.4), "#ffffff", r, seg=4, rings=3, emit=4)
    ball("mouth", 0.06, (0, -0.2, 0.26), "#3a1010", r, sc=(1.5, 0.5, 0.8), seg=8, rings=6, rough=0.4)
    for x in (0.16, -0.16):
        ball("foot", 0.11, (x, -0.1, 0.07), "#d9c9a3", r, sc=(1, 1.4, 0.6), seg=10, rings=6, rough=0.85)
    for k, (x, y, z) in enumerate(((0.55, 0.3, 1.2), (-0.5, 0.2, 1.3), (0.2, -0.5, 1.25))):
        ball("spore%d" % k, 0.05, (x, y, z), "#9bff6a", r, seg=6, rings=4, emit=6)
    return flatten(r)

def build_skogtroll2():
    r = empty("skogtroll")
    skin, dk = "#5b6b45", "#4d5a3a"
    for x in (0.28, -0.28):
        limb("leg", [(x, 0, 1.15), (x, -0.02, 0.6), (x, -0.05, 0.12)], [0.24, 0.2, 0.15], dk, r, sub=1, rough=0.95)
        plate("foot", 0.4, 0.58, 0.18, (x, -0.12, 0.09), "#3a4530", r, bevel=0.06, seg=3, rough=0.95)
        for k in (-1, 0, 1):
            spike("toenail", 0.04, 0.12, (x + k * 0.1, -0.42, 0.1), "#cfc6a8", r, rot=(-1.5, 0, 0), seg=4)
    limb("torso", [(0, 0, 1.2), (0, -0.02, 1.7), (0, -0.05, 2.15)], [(0.46, 0.34), (0.55, 0.4), (0.4, 0.3)], skin, r, sub=1, rough=0.95)
    ball("belly", 0.5, (0, -0.2, 1.4), "#6c7d52", r, sc=(1.1, 0.8, 0.9), seg=14, rings=10, rough=0.95)
    for i, (x, z) in enumerate(((0.3, 2.0), (-0.35, 1.8), (0.1, 1.5), (0.45, 1.5))):
        ball("moss%d" % i, 0.2, (x, -0.3, z), "#3f7a3a", r, sc=(1, 0.5, 0.7), seg=8, rings=6, rough=1.0)
    ball("head", 0.33, (0, -0.12, 2.5), "#66784d", r, sc=(1, 1, 0.9), seg=14, rings=10, rough=0.9)
    plate("brow", 0.5, 0.18, 0.1, (0, -0.35, 2.62), dk, r, rot=(0.2, 0, 0), bevel=0.05, seg=3, rough=0.95)
    for s, x in (("L", 0.14), ("R", -0.14)):
        spike("tusk_" + s, 0.045, 0.24, (x, -0.38, 2.35), "#e8dcb0", r, rot=(0.2, 0, 0), seg=5)
        ball("eye_" + s, 0.045, (x, -0.43, 2.55), "#ffcf3a", r, sc=(1, 0.5, 0.8), seg=8, rings=6, emit=5)
        ball("ear_" + s, 0.09, (x * 2.4, -0.05, 2.5), skin, r, sc=(0.5, 0.8, 1.2), seg=8, rings=6)
    ball("rock_L", 0.3, (0.65, 0, 2.2), "#6e7068", r, sc=(1, 1, 0.8), seg=8, rings=6, rough=1.0)
    limb("arm_L", [(0.62, 0, 2.15), (0.8, -0.05, 1.6), (0.78, -0.18, 1.1)], [0.17, 0.15, 0.13], skin, r, sub=1, rough=0.95)
    limb("arm_R", [(-0.62, 0, 2.15), (-0.85, -0.2, 1.7), (-0.8, -0.55, 1.75)], [0.17, 0.15, 0.13], skin, r, sub=1, rough=0.95)
    limb("club", [(-0.8, -0.55, 1.2), (-0.84, -0.7, 1.9), (-0.88, -0.8, 2.6)], [0.07, 0.14, 0.2], "#5a4128", r, sub=1, rough=0.9)
    for i in range(5):
        a = i * 1.26
        spike("nail%d" % i, 0.03, 0.12, (-0.88 + math.cos(a) * 0.19, -0.8 + math.sin(a) * 0.19, 2.35 + 0.05 * i), "#bfc5cc", r, rot=(math.sin(a) * -1.4, math.cos(a) * 1.4, 0), seg=4, rough=0.4, metal=0.8)
    plate("loin", 0.7, 0.55, 0.4, (0, -0.03, 1.2), "#5a4128", r, bevel=0.05, seg=2, rough=0.95)
    return flatten(r)

def build_angerboda2():
    r = empty("angerboda")
    robe, trim, skull = "#2a1530", "#6a2a40", "#d8d2c0"
    tube("robe", 1.1, 0.34, 2.5, (0, 0, 1.25), robe, r, seg=16, rough=0.9, cap=False)
    ring("robe_trim", 1.1, 0.06, (0, 0, 0.05), trim, r, seg=20, mseg=6, rough=0.6)
    for k in range(8):
        a = k * math.tau / 8
        spike("tatter%d" % k, 0.18, 0.5, (math.cos(a) * 1.08, math.sin(a) * 1.08, 0.0), robe, r, rot=(math.pi, 0, 0), seg=5, rough=0.95)
    limb("torso", [(0, 0, 2.2), (0, 0, 2.6), (0, 0, 3.0)], [(0.4, 0.3), (0.45, 0.33), (0.32, 0.26)], "#33203a", r, sub=1, rough=0.9)
    ring("fur", 0.5, 0.2, (0, 0, 3.05), "#3a2c24", r, seg=18, mseg=8, sc=(1.0, 0.8, 0.7), rough=1.0)
    ball("head", 0.28, (0, -0.1, 3.4), "#6a5a6a", r, sc=(0.95, 1, 1.1), seg=14, rings=10, rough=0.7)
    dome("hood", 0.44, (0, 0.08, 3.5), "#1c0f22", r, sc=(1, 1.1, 1.1), cut=-0.3, rough=1.0)
    spike("hood_tip", 0.25, 0.7, (0, 0.38, 3.8), "#1c0f22", r, rot=(-2.1, 0, 0), seg=8, rough=1.0)
    ball("skullmask", 0.25, (0, -0.28, 3.55), skull, r, sc=(0.9, 0.7, 1.1), seg=12, rings=8, rough=0.6)
    spike("snout", 0.12, 0.3, (0, -0.52, 3.45), skull, r, rot=(-1.57, 0, 0), seg=5, rough=0.6)
    for s, x in (("L", 0.1), ("R", -0.1)):
        ball("eye_" + s, 0.05, (x, -0.45, 3.52), "#ff2a2a", r, sc=(1, 0.5, 1), seg=8, rings=6, emit=8)
    for sgn in (1, -1):
        limb("antler", [(sgn * 0.2, -0.2, 3.9), (sgn * 0.42, -0.2, 4.2), (sgn * 0.62, -0.2, 4.55), (sgn * 0.7, -0.2, 4.95)], [0.05, 0.045, 0.035, 0.015], "#bfb59a", r, sub=1, rough=0.8)
        limb("antler2", [(sgn * 0.45, -0.2, 4.2), (sgn * 0.8, -0.2, 4.35), (sgn * 1.0, -0.2, 4.6)], [0.035, 0.03, 0.012], "#bfb59a", r, sub=1, rough=0.8)
        limb("antler3", [(sgn * 0.62, -0.2, 4.55), (sgn * 0.35, -0.2, 4.8), (sgn * 0.3, -0.2, 5.1)], [0.03, 0.025, 0.01], "#bfb59a", r, sub=1, rough=0.8)
    limb("arm_L", [(0.5, 0, 3.0), (0.78, -0.2, 2.6), (0.7, -0.6, 2.3)], [0.12, 0.09, 0.07], "#33203a", r, sub=1, rough=0.9)
    limb("arm_R", [(-0.5, 0, 3.0), (-0.8, -0.2, 2.7), (-0.9, -0.65, 2.9)], [0.12, 0.09, 0.07], "#33203a", r, sub=1, rough=0.9)
    for (cx, cz) in ((0.7, 2.3), (-0.9, 2.9)):
        for k in (-1, 0, 1):
            spike("claw", 0.03, 0.34, (cx + k * 0.08, -0.85, cz), skull, r, rot=(-1.57 - 0.3, 0, 0), seg=4, rough=0.6)
    limb("staff", [(-1.0, -0.95, 0.0), (-1.02, -1.0, 1.8), (-1.0, -1.05, 3.5)], [0.05, 0.05, 0.04], "#3a2a1c", r, sub=1, rough=0.9)
    ball("staff_skull", 0.2, (-1.0, -1.05, 3.75), skull, r, sc=(0.9, 1.1, 0.9), seg=12, rings=8, rough=0.6)
    ball("orb", 0.15, (-1.0, -1.3, 3.8), "#ff2a2a", r, seg=10, rings=8, emit=8)
    for k, a in enumerate((-0.5, 0.0, 0.5)):
        limb("tail%d" % k, [(a * 0.4, 0.7, 0.9), (a * 0.9, 1.3, 1.0), (a * 1.6, 1.8, 0.8)], [0.2, 0.16, 0.03], "#3a2c24", r, sub=1, rough=0.95)
    return flatten(r)

MODELS.update({"eirik": build_eirik2, "myling": build_myling2, "draug": build_draug2, "jernvarg": build_jernvarg2,
  "svartalv": build_svartalv2, "rotesopp": build_rotesopp2, "skogtroll": build_skogtroll2, "angerboda": build_angerboda2})
