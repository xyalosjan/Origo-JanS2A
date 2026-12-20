# Fimbulnatt v4: helter i Risk of Rain 2-stil (hard-surface, sci-fi rustning, glødende striper). Samme rigg-noder som før.
import bpy, math
PI = math.pi

def _leg(root, s, x, suit, arm_c, dark, glow, tone=None):
    leg = empty("leg_" + s, (x, 0, 0.90), root)
    limb("thigh", [(0, 0, 0), (0, -0.01, -0.22), (0, 0, -0.44)], [(0.13, 0.13), (0.115, 0.115), (0.1, 0.1)], suit, leg, sub=1, rough=0.8)
    plate("thigh_arm", 0.2, 0.2, 0.26, (0, -0.015, -0.2), arm_c, leg, bevel=0.05, seg=3, rough=0.35, metal=0.6)
    ball("knee", 0.115, (0, -0.04, -0.44), arm_c, leg, sc=(1.0, 0.95, 0.95), seg=14, rings=10, rough=0.35, metal=0.6)
    tube("shin", 0.11, 0.085, 0.36, (0, -0.01, -0.62), arm_c, leg, seg=14, rough=0.35, metal=0.6, bevel=0.01)
    plate("shin_glow", 0.03, 0.02, 0.26, (0, -0.105, -0.62), glow, leg, bevel=0.004, seg=1, rough=0.4, emit=5)
    plate("boot", 0.2, 0.36, 0.17, (0, -0.07, -0.79), dark, leg, bevel=0.05, seg=3, rough=0.7)
    plate("toe", 0.19, 0.15, 0.1, (0, -0.2, -0.8), arm_c, leg, bevel=0.04, seg=3, rough=0.4, metal=0.5)
    return leg

def _arm(root, s, x, suit, arm_c, dark, glow):
    arm = empty("arm_" + s, (x, 0, 1.42), root)
    limb("arm", [(0, 0, 0), (0, 0, -0.2), (0, -0.015, -0.4)], [(0.085, 0.085), (0.075, 0.075), (0.065, 0.065)], suit, arm, sub=1, rough=0.8)
    ball("elbow", 0.075, (0, 0.01, -0.28), arm_c, arm, seg=10, rings=8, rough=0.35, metal=0.6)
    plate("gaunt", 0.15, 0.17, 0.24, (0, -0.035, -0.5), arm_c, arm, bevel=0.045, seg=3, rough=0.35, metal=0.6)
    plate("gaunt_glow", 0.02, 0.02, 0.15, (0, -0.125, -0.5), glow, arm, bevel=0.004, seg=1, emit=5)
    ball("hand", 0.065, (0, -0.05, -0.65), dark, arm, sc=(1, 1.1, 1.0), seg=12, rings=8, rough=0.6)
    return arm

def _torso(root, suit, arm_c, dark, glow):
    body = empty("body", (0, 0, 0.90), root)
    limb("torso", [(0, 0, 0.0), (0, 0, 0.22), (0, 0, 0.5)], [(0.18, 0.13), (0.2, 0.14), (0.23, 0.15)], suit, body, sub=1, rough=0.8)
    plate("chest", 0.54, 0.34, 0.4, (0, -0.02, 0.36), arm_c, body, bevel=0.08, seg=4, rough=0.35, metal=0.6, sub=0)
    plate("chest_glow", 0.3, 0.015, 0.035, (0, -0.2, 0.42), glow, body, bevel=0.004, seg=1, emit=6)
    plate("chest_glow2", 0.12, 0.015, 0.035, (0, -0.2, 0.33), glow, body, bevel=0.004, seg=1, emit=6)
    plate("belt", 0.5, 0.34, 0.1, (0, 0, 0.02), dark, body, bevel=0.03, seg=2, rough=0.6)
    plate("buckle", 0.1, 0.03, 0.08, (0, -0.18, 0.02), glow, body, bevel=0.01, seg=2, emit=3)
    plate("hip_L", 0.14, 0.3, 0.2, (0.27, 0, -0.04), arm_c, body, rot=(0, 0, 0.2), bevel=0.04, seg=3, rough=0.4, metal=0.5)
    plate("hip_R", 0.14, 0.3, 0.2, (-0.27, 0, -0.04), arm_c, body, rot=(0, 0, -0.2), bevel=0.04, seg=3, rough=0.4, metal=0.5)
    plate("pack", 0.36, 0.16, 0.38, (0, 0.2, 0.32), dark, body, bevel=0.04, seg=3, rough=0.5, metal=0.4)
    for x in (0.08, -0.08): plate("vent", 0.035, 0.02, 0.22, (x, 0.285, 0.32), glow, body, bevel=0.004, seg=1, emit=5)
    for s, x in (("L", 1), ("R", -1)):
        ball("pauldron_" + s, 0.16, (x * 0.3, 0.0, 0.55), arm_c, body, sc=(1.1, 1.0, 0.78), seg=14, rings=10, rough=0.35, metal=0.6)
        ring("pauldron_ring_" + s, 0.155, 0.014, (x * 0.3, 0.0, 0.5), glow, body, sc=(1.1, 1.0, 1.0), seg=16, mseg=5, emit=4)
    return body

def build_asa4():
    root = empty("asa")
    suit, arm_c, dark, glow, scarf = "#141b2e", "#34487a", "#0b0e17", "#2ee6ff", "#ff7a2a"
    _leg(root, "L", 0.12, suit, arm_c, dark, glow); _leg(root, "R", -0.12, suit, arm_c, dark, glow)
    body = _torso(root, suit, arm_c, dark, glow)
    limb("scarf", [(0, 0.1, 0.6), (0, 0.22, 0.4), (0, 0.32, 0.1), (0, 0.4, -0.3), (0, 0.44, -0.62)], [(0.14, 0.02), (0.15, 0.025), (0.13, 0.025), (0.12, 0.02), (0.08, 0.015)], scarf, body, sub=1, rough=0.9)
    ring("scarf_neck", 0.15, 0.05, (0, -0.02, 0.62), scarf, body, sc=(1.0, 0.85, 0.8), seg=16, mseg=8, rough=0.9)
    aL = _arm(root, "L", 0.31, suit, arm_c, dark, glow); aR = _arm(root, "R", -0.31, suit, arm_c, dark, glow)
    head = empty("head", (0, 0, 1.53), root); head.scale = (1.22, 1.22, 1.22)
    limb("neck", [(0, 0, -0.03), (0, 0, 0.02)], [(0.065, 0.065), (0.06, 0.06)], suit, head, sub=0, rough=0.8)
    ball("helmet", 0.2, (0, 0.01, 0.14), "#f2ead0", head, sc=(1.0, 1.06, 1.0), seg=22, rings=14, rough=0.3, metal=0.55)
    plate("visor", 0.28, 0.13, 0.1, (0, -0.15, 0.15), dark, head, bevel=0.04, seg=3, rough=0.15, metal=0.3)
    plate("visor_glow", 0.2, 0.012, 0.03, (0, -0.215, 0.155), glow, head, bevel=0.004, seg=1, emit=9)
    plate("chin", 0.17, 0.11, 0.07, (0, -0.15, 0.03), "#f2ead0", head, bevel=0.03, seg=3, rough=0.35, metal=0.5)
    plate("fin", 0.035, 0.34, 0.1, (0, 0.0, 0.34), "#f2ead0", head, rot=(0.0, 0, 0), bevel=0.012, seg=2, rough=0.35, metal=0.5)
    plate("fin_glow", 0.037, 0.2, 0.02, (0, 0.0, 0.345), glow, head, bevel=0.003, seg=1, emit=5)
    for s, x in (("L", 1), ("R", -1)):
        ball("pod_" + s, 0.07, (x * 0.2, 0.01, 0.13), dark, head, sc=(0.6, 1.0, 1.0), seg=10, rings=8, rough=0.5)
        ring("pod_ring_" + s, 0.05, 0.01, (x * 0.235, 0.01, 0.13), glow, head, rot=(0, PI / 2, 0), seg=12, mseg=5, emit=5)
    # energiskjold på venstre underarm
    tube("shield", 0.34, 0.34, 0.05, (0.12, -0.17, -0.34), dark, aL, rot=(PI / 2, 0, 0), seg=6, bevel=0.012, rough=0.5, metal=0.4)
    ring("shield_rim", 0.32, 0.022, (0.12, -0.2, -0.34), arm_c, aL, rot=(PI / 2, 0, 0), seg=6, mseg=6, rough=0.3, metal=0.6)
    tube("shield_core", 0.2, 0.2, 0.02, (0.12, -0.2, -0.34), glow, aL, rot=(PI / 2, 0, 0), seg=6, rough=0.4, emit=3)
    ball("shield_hub", 0.07, (0.12, -0.215, -0.34), arm_c, aL, sc=(1, 0.5, 1), seg=10, rings=6, rough=0.3, metal=0.6)
    # energisverd i høyre hånd
    w = empty("weapon", (0, -0.055, -0.62), aR)
    tube("grip", 0.025, 0.025, 0.2, (0, 0, 0), dark, w, seg=8, rough=0.6)
    ring("guard", 0.07, 0.014, (0, 0, 0.11), arm_c, w, rot=(PI / 2, 0, 0), seg=12, mseg=5, rough=0.3, metal=0.7)
    plate("blade_core", 0.07, 0.022, 1.0, (0, 0, 0.64), glow, w, bevel=0.006, seg=1, emit=7)
    spike("blade_tip", 0.035, 0.16, (0, 0, 1.22), glow, w, rot=(0, 0, PI / 4), seg=4, emit=7)
    plate("blade_spine", 0.026, 0.03, 0.95, (0, 0.016, 0.62), arm_c, w, bevel=0.004, seg=1, rough=0.3, metal=0.8)
    ball("pommel", 0.035, (0, 0, -0.11), glow, w, seg=8, rings=6, emit=4)
    return root

def build_eirik4():
    root = empty("eirik")
    suit, arm_c, dark, glow, cloak = "#1f2f7a", "#d02a3c", "#0b0d1a", "#5fe8ff", "#2a3fa8"
    _leg(root, "L", 0.12, suit, arm_c, dark, glow); _leg(root, "R", -0.12, suit, arm_c, dark, glow)
    body = _torso(root, suit, arm_c, dark, glow)
    plate("cape", 0.5, 0.05, 1.05, (0, 0.27, 0.2), cloak, body, rot=(0.14, 0, 0), bevel=0.02, seg=3, rough=0.9, sub=1)
    plate("cape_edge", 0.5, 0.055, 0.04, (0, 0.285, -0.3), glow, body, rot=(0.14, 0, 0), bevel=0.004, seg=1, emit=2.5)
    ball("mantle", 0.2, (0.3, 0.0, 0.58), cloak, body, sc=(1.1, 1.0, 0.75), seg=14, rings=10, rough=0.9)
    aL = _arm(root, "L", 0.31, suit, arm_c, dark, glow); aR = _arm(root, "R", -0.31, suit, arm_c, dark, glow)
    head = empty("head", (0, 0, 1.53), root); head.scale = (1.2, 1.2, 1.2)
    limb("neck", [(0, 0, -0.03), (0, 0, 0.02)], [(0.06, 0.06), (0.055, 0.055)], suit, head, sub=0, rough=0.8)
    ball("skull", 0.18, (0, 0.0, 0.13), dark, head, sc=(0.98, 1.05, 1.05), seg=20, rings=12, rough=0.5)
    plate("mask", 0.24, 0.1, 0.17, (0, -0.15, 0.13), "#0b0d1a", head, bevel=0.05, seg=3, rough=0.3, metal=0.6)
    plate("mask_glow", 0.18, 0.012, 0.028, (0, -0.205, 0.15), glow, head, bevel=0.004, seg=1, emit=10)
    ball("hood", 0.235, (0, 0.1, 0.16), "#d02a3c", head, sc=(1.0, 1.0, 1.02), seg=20, rings=12, rough=0.9)
    for _x in (0.09, -0.09): limb("antenna", [(_x, 0.12, 0.3), (_x * 1.3, 0.3, 0.42), (_x * 1.5, 0.45, 0.36)], [0.025, 0.02, 0.012], "#d02a3c", head, sub=1, rough=0.5)
    ball("antenna_tip", 0.03, (0.135, 0.45, 0.36), glow, head, seg=8, rings=6, emit=8); ball("antenna_tip2", 0.03, (-0.135, 0.45, 0.36), glow, head, seg=8, rings=6, emit=8)
    # energibue
    w = empty("weapon", (0, -0.055, -0.62), aL)
    limb("bow", [(0, 0, -0.6), (0, -0.1, -0.32), (0, -0.2, 0.0), (0, -0.1, 0.32), (0, 0, 0.6)], [0.022, 0.032, 0.04, 0.032, 0.022], arm_c, w, sub=1, rough=0.35, metal=0.7)
    tube("string", 0.007, 0.007, 1.2, (0, 0.0, 0), glow, w, seg=4, emit=5)
    plate("grip", 0.05, 0.07, 0.16, (0, -0.2, 0), dark, w, bevel=0.015, seg=2, rough=0.7)
    for z in (0.6, -0.6): ball("tip", 0.03, (0, 0, z), glow, w, seg=8, rings=6, emit=9)
    plate("limb_glow_a", 0.012, 0.03, 0.3, (0, -0.12, 0.34), glow, w, rot=(0.34, 0, 0), bevel=0.004, seg=1, emit=6)
    plate("limb_glow_b", 0.012, 0.03, 0.3, (0, -0.12, -0.34), glow, w, rot=(-0.34, 0, 0), bevel=0.004, seg=1, emit=6)
    return root

MODELS.update({"asa": build_asa4, "eirik": build_eirik4})
