# Fimbulnatt v6: gjenbrukbare rustnings-/tilbehørsdeler og våpen i pose-rom. Krever fn_hero6.py først.
import math
V = Vector

def sides(): return ((1, "L"), (-1, "R"))

def boots(c, dark, h=0.30, top=None, glow=None, toe=0.0):
    for s, sd in sides():
        x = 0.12 * s
        CY("shaft_" + sd, (x, -0.072, h), (x, -0.062, 0.09), 0.067, 0.060, c, "LowerLeg." + sd, rough=0.6, bevel=0.008)
        PL("foot_" + sd, (0.126, 0.36, 0.10), (x, -0.135, 0.062), c, "Foot." + sd, bevel=0.045, rough=0.6, metal=0.1)
        BL("toe_" + sd, 0.064, (x, -0.275, 0.062), c, "Foot." + sd, sc=(1, 1.2 + toe, 0.78), rough=0.6, metal=0.1)
        PL("sole_" + sd, (0.134, 0.40, 0.032), (x, -0.14, 0.018), dark, "Foot." + sd, bevel=0.012, rough=0.8, metal=0.0)
        PL("heel_" + sd, (0.10, 0.07, 0.07), (x, 0.03, 0.04), dark, "Foot." + sd, bevel=0.015, rough=0.8, metal=0.0)
        if top:
            CY("cuff_" + sd, (x, -0.074, h + 0.01), (x, -0.074, h - 0.045), 0.074, 0.070, top, "LowerLeg." + sd, rough=0.6, bevel=0.01)
        if glow:
            PL("bootglow_" + sd, (0.02, 0.012, 0.09), (x, -0.134, 0.14), glow, "LowerLeg." + sd, bevel=0.003, seg=1, emit=6)

def greaves(c, trim, w=0.062):
    for s, sd in sides():
        x = 0.12 * s
        PL("greave_" + sd, (0.105, 0.075, 0.30), (x, -0.125, 0.33), c, "LowerLeg." + sd, rot=(-0.07, 0, 0), bevel=0.035, rough=0.4, metal=0.45)
        PL("greave_ridge_" + sd, (0.03, 0.02, 0.27), (x, -0.165, 0.33), trim, "LowerLeg." + sd, rot=(-0.07, 0, 0), bevel=0.008, rough=0.4, metal=0.5)
        BL("kneepad_" + sd, 0.072, (x, -0.125, 0.555), c, "LowerLeg." + sd, sc=(1.0, 0.7, 0.95), rough=0.4, metal=0.45)

def thighs(c, trim, dark=None):
    for s, sd in sides():
        x = 0.12 * s
        PL("thigh_" + sd, (0.115, 0.095, 0.25), (x + 0.012 * s, -0.115, 0.76), c, "UpperLeg." + sd, rot=(-0.04, 0, 0), bevel=0.04, rough=0.45, metal=0.4)
        PL("thigh_tr_" + sd, (0.04, 0.02, 0.2), (x + 0.012 * s, -0.168, 0.76), trim, "UpperLeg." + sd, bevel=0.008)
        if dark:
            PL("pouch_" + sd, (0.06, 0.10, 0.12), (x + 0.092 * s, -0.04, 0.78), dark, "UpperLeg." + sd, bevel=0.02, rough=0.7, metal=0.1)

def belt(c, buckle, y=-0.054, z=1.03, pouches=None, w=0.178, dy=0.12, glow=None):
    PL("belt", (2 * w, 2 * dy, 0.06), (0, y, z), c, "Hips", bevel=0.022, rough=0.6, metal=0.25)
    PL("buckle", (0.075, 0.025, 0.06), (0, y - dy - 0.004, z), buckle, "Hips", bevel=0.01, rough=0.3, metal=0.8)
    if glow:
        PL("buckle_glow", (0.04, 0.012, 0.03), (0, y - dy - 0.018, z), glow, "Hips", bevel=0.004, seg=1, emit=6)
    if pouches:
        for sx in (0.12, -0.12):
            PL("bpouch", (0.07, 0.05, 0.085), (sx, y - dy + 0.005, z - 0.02), pouches, "Hips", bevel=0.015, rough=0.7, metal=0.1)

def chest_plate(c, trim, glow=None, w=1.0, z0=1.26, z1=1.485, power=3.0, d=1.0):
    """Brystpanser som skall rundt overkroppen (bundet til Chest/Torso)."""
    secs = [(0, -0.045, z0, 0.158 * w, 0.113 * d), (0, -0.045, (z0 + z1) / 2 - 0.02, 0.205 * w, 0.133 * d), (0, -0.044, z1 - 0.03, 0.222 * w, 0.130 * d), (0, -0.044, z1, 0.19 * w, 0.112 * d)]
    LF("chestplate", secs, c, ('skin', ["Torso", "Chest"]), per=3, power=power, rough=0.38, metal=0.5, cap0=False, cap1=False)
    PL("sternum", (0.08, 0.03, 0.2), (0, -0.188 * d - 0.01, 1.385), trim, "Chest", bevel=0.012, rough=0.4, metal=0.55, rot=(0.0, 0, 0))
    if glow:
        PL("core", (0.05, 0.018, 0.05), (0, -0.205 * d - 0.008, 1.42), glow, "Chest", bevel=0.006, seg=2, emit=7)

def abs_plates(c, trim, n=3):
    for i in range(n):
        z = 1.09 + 0.045 * i
        PL("abs%d" % i, (0.20 - 0.01 * i, 0.03, 0.036), (0, -0.152 - 0.002 * i, z), c, "Abdomen" if z < 1.16 else "Torso", bevel=0.012, rough=0.5, metal=0.35)

def pauldrons(c, trim, size=1.0, spikes=None, layered=True, glow=None):
    for s, sd in sides():
        BL("paul_" + sd, 0.108 * size, (0.205 * s, -0.052, 1.475), c, "UpperArm." + sd, sc=(1.12, 1.0, 0.72), rough=0.35, metal=0.5, seg=18, rings=10)
        if layered:
            PL("paul_pl1_" + sd, (0.16 * size, 0.15 * size, 0.035), (0.235 * s, -0.052, 1.505), trim, "UpperArm." + sd, rot=(0, 0.35 * s * -1, 0), bevel=0.016, rough=0.35, metal=0.55)
            PL("paul_pl2_" + sd, (0.14 * size, 0.14 * size, 0.03), (0.27 * s, -0.052, 1.46), c, "UpperArm." + sd, rot=(0, 0.6 * s * -1, 0), bevel=0.014, rough=0.35, metal=0.5)
        if spikes:
            SP("paul_sp_" + sd, (0.22 * s, -0.052, 1.54), (0.255 * s, -0.052, 1.54 + 0.17 * spikes), 0.02, trim, "UpperArm." + sd, seg=6)
        if glow:
            RG("paul_ring_" + sd, 0.1 * size, 0.008, (0.205 * s, -0.052, 1.43), glow, "UpperArm." + sd, sc=(1.1, 0.9, 1), emit=6)

def bracers(c, trim, glow=None, size=1.0, gaunt=False):
    for s, sd in sides():
        LF("bracer_" + sd, [(0.36 * s, -0.060, 1.424, 0.060 * size, 0.060 * size), (0.45 * s, -0.067, 1.424, 0.056 * size, 0.056 * size), (0.545 * s, -0.082, 1.424, 0.048 * size, 0.048 * size)],
           c, "LowerArm." + sd, ref=(0, 1, 0), per=2, power=2.6, rough=0.35, metal=0.5)
        RG("bracer_ring_" + sd, 0.060 * size, 0.011, (0.37 * s, -0.060, 1.424), trim, "LowerArm." + sd, rot=(0, math.pi / 2, 0), rough=0.4, metal=0.6)
        if glow:
            RG("bracer_glow_" + sd, 0.054 * size, 0.007, (0.5 * s, -0.075, 1.424), glow, "LowerArm." + sd, rot=(0, math.pi / 2, 0), emit=6)
        # albue
        BL("elbow_" + sd, 0.052 * size, (0.338 * s, -0.052, 1.424), c, "UpperArm." + sd, sc=(0.8, 1, 1), rough=0.4, metal=0.5)

def helmet(c, trim, visor, dark, glow, kind="visor", s=1.0):
    hc = (0, -0.054, 1.688)
    BL("helm", 0.118 * s, hc, c, "Head", sc=(0.96, 1.07, 1.02), rough=0.32, metal=0.4, seg=20, rings=14)
    if kind in ("visor", "tac"):
        PL("visor", (0.19 * s, 0.07, 0.062), (0, -0.152, 1.69), visor, "Head", bevel=0.026, rough=0.12, metal=0.7)
        PL("visor_glow", (0.15 * s, 0.012, 0.028), (0, -0.192, 1.69), glow, "Head", bevel=0.005, seg=1, emit=7)
        PL("chin", (0.12, 0.09, 0.08), (0, -0.128, 1.605), dark, "Head", bevel=0.024, rough=0.5, metal=0.3)
        for sx in (0.115, -0.115):
            CY("ear", (sx * s - 0.02 * (1 if sx > 0 else -1), -0.05, 1.68), (sx * s + 0.03 * (1 if sx > 0 else -1), -0.05, 1.68), 0.052, 0.052, trim, "Head", rough=0.4, metal=0.5, seg=14, bevel=0.008)
        PL("crest", (0.03, 0.22, 0.045), (0, -0.04, 1.795), trim, "Head", bevel=0.014, rot=(0.12, 0, 0), rough=0.4, metal=0.5)

def cape(c, c2, z_top=1.50, length=1.05, w=0.19, flare=0.10, y=0.07, bones=None):
    secs = []
    n = 5
    for i in range(n):
        t = i / (n - 1)
        secs.append((0, y + 0.02 + 0.22 * t * t, z_top - length * t, w + flare * t, 0.010))
    LF("cape", secs, c, ('skin', bones or ["Chest", "Torso", "Abdomen", "Hips", "UpperLeg.L", "UpperLeg.R"]), ref=(1, 0, 0), per=3, power=4.0, rough=0.85, metal=0.0, cap0=True, cap1=True)

def hair_braid(color, tie, z=1.7, length=0.62, side=0.0, y=0.085, width=0.04, bones=None):
    secs = []
    n = 6
    for i in range(n):
        t = i / (n - 1)
        secs.append((side * (1 + 0.5 * t), y + 0.02 * t + 0.03 * t * t, z - length * t, width * (1 - 0.35 * t) + 0.004, width * (1 - 0.35 * t) + 0.004))
    LF("braid", secs, color, ('skin', bones or ["Head", "Neck", "Chest"]), per=3, rough=0.55, metal=0.0, n=10)

def backpack(c, trim, w=0.34, h=0.34, d=0.16, z=1.33, glow=None, bone="Chest"):
    PL("pack", (w, d, h), (0, 0.12 + d / 2 - 0.08, z), c, bone, bevel=0.04, rough=0.5, metal=0.3)
    PL("pack_lid", (w * 0.9, d * 1.1, 0.05), (0, 0.12 + d / 2 - 0.08, z + h / 2 + 0.01), trim, bone, bevel=0.015, rough=0.5, metal=0.4)
    if glow:
        for sx in (0.07, -0.07):
            PL("pack_vent", (0.03, 0.012, h * 0.55), (sx, 0.12 + d - 0.07, z), glow, bone, bevel=0.004, seg=1, emit=5)

# ---------- våpen i pose-rom ----------
def wpn(side, bone_action, frame, builder):
    """Bygger våpen i verdens posert rom ved hånda og konverterer til hvilepose (bundet til Wrist.<side>)."""
    set_pose(bone_action, frame)
    T = pose_T("Wrist." + side)
    p, y = pose_wrist("Wrist." + side)
    pc = p + y * 0.075
    n0 = len(_reg)
    builder(pc, "Wrist." + side)
    for o, m in _reg[n0:]:
        o.data.transform(T); o.data.update()
    clear_pose()

def at(pc, f, u, s=0.0):
    """Lokale våpenkoordinater (f fremover = -Y, u opp, s til siden = +X) -> verden."""
    return (pc.x + s, pc.y - f, pc.z + u)

GUNPOSE = ('CharacterArmature|Idle_Gun_Pointing.004', 1)

# ---------- mer tilbehør ----------
def coat(c, lining, hem=0.42, flare=1.0, w=1.0, collar=None, trim=None, split=True):
    """Lang frakk: fire paneler (foran/bak, per side) som følger hofte og lår."""
    for s, sd in sides():
        bones = ["Hips", "Abdomen", "UpperLeg." + sd, "LowerLeg." + sd]
        for kind in ("front", "back"):
            fy = -1 if kind == "front" else 1
            secs = []
            n = 5
            z0 = 1.14
            for i in range(n):
                t = i / (n - 1)
                z = z0 - (z0 - hem) * t
                y = -0.045 + fy * (0.118 + 0.05 * flare * t * t + (0.015 if kind == "back" else 0)) 
                secs.append((s * (0.088 + 0.045 * flare * t) * w, y, z, 0.092 * w + 0.03 * flare * t, 0.012))
            LF("coat_%s_%s" % (kind, sd), secs, c, ('skin', bones), ref=(1, 0, 0), per=3, power=3.5, rough=0.8, metal=0.0)
            if trim:
                LF("coat_tr_%s_%s" % (kind, sd), [(s * (0.088 + 0.045 * flare) * w, -0.045 + fy * (0.118 + 0.05 * flare + (0.015 if kind == "back" else 0)), hem + 0.025, 0.092 * w + 0.03 * flare, 0.016),
                                                   (s * (0.088 + 0.045 * flare) * w, -0.045 + fy * (0.118 + 0.05 * flare + (0.015 if kind == "back" else 0)), hem - 0.012, 0.092 * w + 0.03 * flare, 0.016)],
                   trim, ('skin', bones), ref=(1, 0, 0), per=1, power=3.5, rough=0.5, metal=0.4, lin=True)
        # innerside lining
        LF("coat_lin_" + sd, [(s * 0.17 * w, -0.045, 1.10, 0.012, 0.11), (s * (0.20 + 0.05 * flare) * w, -0.045, hem, 0.012, 0.125)], lining, ('skin', bones), ref=(1, 0, 0), per=3, power=3.5, rough=0.8, lin=True)
    if collar:
        LF("collar", [(0, -0.043, 1.43, 0.155, 0.125), (0, -0.043, 1.52, 0.135, 0.108), (0, -0.040, 1.60, 0.150, 0.125)], collar, ('skin', ["Chest", "Neck"]), per=3, power=2.6, rough=0.7, cap0=False, cap1=False)

def skirt(c, trim, hem=0.55, flare=1.0, z0=1.08, bones=None, layers=1, power=2.2):
    for i in range(layers):
        k = 1 + 0.12 * i
        h = hem + 0.06 * i
        secs = [(0, -0.05, z0 + 0.02, 0.17, 0.115), (0, -0.05, (z0 + h) / 2, 0.215 * flare * k, 0.16 * flare * k), (0, -0.05, h, 0.29 * flare * k, 0.22 * flare * k)]
        LF("skirt%d" % i, secs, c if i % 2 == 0 else trim, ('skin', bones or ["Hips", "UpperLeg.L", "UpperLeg.R", "Abdomen"]), per=4, power=power, rough=0.8, cap0=False, cap1=False, n=22)

def hood(c, inner, glow=None, size=1.0, tip=0.0, eye="#ff3a2a"):
    hc = (0, -0.052, 1.69)
    BL("hood", 0.133 * size, (hc[0], hc[1] + 0.012, hc[2] + 0.005), c, "Head", sc=(0.98, 1.15, 1.08), rough=0.85, metal=0.0, seg=20, rings=14)
    if tip:
        SP("hood_tip", (0, 0.07, 1.72), (0, 0.07 + 0.25 * tip, 1.66 - 0.05 * tip), 0.075, c, "Head", rough=0.85, metal=0.0, seg=10)
    BL("hood_face", 0.092, (0, -0.108, 1.685), inner, "Head", sc=(0.95, 0.65, 1.1), rough=0.9, metal=0.0)
    PL("hood_rim", (0.17, 0.05, 0.03), (0, -0.14, 1.77), c, "Head", bevel=0.014, rough=0.85, metal=0.0, rot=(-0.35, 0, 0))
    if glow:
        PL("eyes", (0.13, 0.014, 0.022), (0, -0.168, 1.69), glow, "Head", bevel=0.005, seg=1, emit=8)

def scarf(c, z=1.54, up=0.0, tail=None):
    LF("scarf", [(0, -0.044, z - 0.04, 0.095, 0.085), (0, -0.046, z + 0.03, 0.09, 0.08), (0, -0.05, z + 0.07 + up, 0.08, 0.075)], c, ('skin', ["Chest", "Neck", "Head"]), per=2, power=2.4, rough=0.85, cap0=False, cap1=False)
    if tail:
        LF("scarf_tail", [(0.05, 0.05, z - 0.02, 0.04, 0.012), (0.07, 0.12, z - 0.18, 0.045, 0.012), (0.09, 0.18, z - 0.4, 0.05, 0.012)], c, ('skin', ["Chest", "Neck", "Torso"]), per=3, power=3.5, rough=0.85)

def spine_spikes(c, n=7, z0=1.52, z1=1.05, size=0.12, y=0.08, bone="Torso"):
    for i in range(n):
        t = i / max(1, n - 1)
        z = z0 + (z1 - z0) * t
        sz = size * (1.0 - 0.45 * abs(t - 0.35))
        b = "Chest" if z > 1.37 else ("Torso" if z > 1.16 else "Abdomen")
        SP("spk%d" % i, (0, y, z), (0, y + sz * 0.9, z + sz * 0.9), 0.036 * (sz / size), c, b, rough=0.5, metal=0.1, seg=6)

def bandolier(c, shell, z0=1.46, z1=1.12, bone="Torso"):
    secs = [(0.15, -0.150, z0, 0.03, 0.02), (0.0, -0.172, (z0 + z1) / 2 + 0.01, 0.03, 0.02), (-0.14, -0.14, z1, 0.03, 0.02)]
    LF("bandolier", [(0.16, -0.12, 1.47, 0.032, 0.022), (0.08, -0.165, 1.40, 0.032, 0.022), (0.0, -0.172, 1.30, 0.032, 0.022), (-0.08, -0.165, 1.2, 0.032, 0.022), (-0.15, -0.13, 1.11, 0.032, 0.022)], c, ('skin', ["Chest", "Torso", "Abdomen"]), ref=(0, 1, 0), per=3, power=3.0, rough=0.7)
    for i in range(5):
        t = i / 4
        x = 0.14 - 0.29 * t
        z = 1.46 - 0.35 * t
        CY("shell%d" % i, (x, -0.168 + 0.04 * (1 - abs(2 * t - 1)) * -1 - 0.01, z - 0.02), (x, -0.168 - 0.014, z + 0.03), 0.014, 0.014, shell, "Torso", rough=0.4, metal=0.5, seg=8)

def tail(c, trim, length=0.9, thick=0.1, spikes=True, bones=None):
    secs = []
    n = 7
    for i in range(n):
        t = i / (n - 1)
        secs.append((0, 0.08 + 0.45 * length * t * 1.0, 0.92 - 0.36 * t + 0.04 * math.sin(t * 3.1), thick * (1 - 0.82 * t) + 0.01, thick * 0.9 * (1 - 0.82 * t) + 0.01))
    LF("tail", secs, c, ('skin', bones or ["Hips", "UpperLeg.L", "UpperLeg.R"]), ref=(1, 0, 0), per=3, power=2.0, rough=0.8, n=12)
    if spikes:
        for i in range(1, 6):
            t = i / 6
            SP("tail_sp%d" % i, (0, 0.08 + 0.45 * length * t, 0.95 - 0.36 * t + 0.07 * (1 - t)), (0, 0.10 + 0.45 * length * t + 0.03, 1.07 - 0.36 * t + 0.07 * (1 - t) + 0.07), 0.028 * (1 - 0.6 * t), trim, "Hips", rough=0.5, seg=6)

def flower_head(petal, centre, stem, n=9, r=0.2, glow=None):
    for i in range(n):
        a = 2 * math.pi * i / n
        px, pz = math.cos(a) * r * 0.6, math.sin(a) * r * 0.6
        BL("petal%d" % i, 0.075, (px, -0.13, 1.70 + pz), petal, "Head", sc=(0.55 + 0.1 * (i % 2), 0.22, 1.5), rough=0.5, metal=0.0, rot=(0, -a + math.pi / 2, 0))
    BL("flower_core", 0.095, (0, -0.15, 1.70), centre, "Head", sc=(1, 0.55, 1), rough=0.45, metal=0.0, emit=1.5 if glow else 0)
    for i in range(10):
        a = 2 * math.pi * i / 10
        BL("stamen%d" % i, 0.012, (math.cos(a) * 0.05, -0.19, 1.70 + math.sin(a) * 0.05), glow or "#ffe27a", "Head", emit=4, seg=6, rings=4)
