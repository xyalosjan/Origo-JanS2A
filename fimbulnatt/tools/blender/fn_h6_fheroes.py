# Fimbulnatt v7: kvinnelige helter (bygger på fn_h6_fem.py).
import math
V = Vector

def panel(name, pts, color, bones, rough=0.6, metal=0.1, power=3.0, emit=0.0, per=3):
    return LF(name, pts, color, ('skin', bones), ref=(1, 0, 0), per=per, power=power, rough=rough, metal=metal, n=14, cap0=True, cap1=True, emit=emit)

def smg(pc, b, col, dark, glow):
    PL("grip", (0.04, 0.06, 0.13), at(pc, -0.012, -0.045), dark, b, bevel=0.014, rough=0.7, metal=0.1, rot=(0.12, 0, 0))
    PL("body", (0.065, 0.30, 0.085), at(pc, 0.12, 0.06), col, b, bevel=0.02, rough=0.4, metal=0.5)
    PL("mag", (0.034, 0.05, 0.16), at(pc, 0.09, -0.07), dark, b, bevel=0.008, rough=0.5, metal=0.5)
    CY("shroud", at(pc, 0.26, 0.07), at(pc, 0.50, 0.07), 0.026, 0.022, dark, b, rough=0.3, metal=0.8, seg=10)
    CY("sup", at(pc, 0.48, 0.07), at(pc, 0.60, 0.07), 0.021, 0.021, col, b, rough=0.3, metal=0.8, seg=10)
    PL("optic", (0.034, 0.08, 0.04), at(pc, 0.14, 0.12), dark, b, bevel=0.01, rough=0.3, metal=0.7)
    PL("opt_gl", (0.036, 0.01, 0.026), at(pc, 0.18, 0.12), glow, b, bevel=0.003, seg=1, emit=5)
    PL("rail", (0.012, 0.22, 0.012), at(pc, 0.20, 0.036), glow, b, bevel=0.003, seg=1, emit=4)

def huntress():
    pal = dict(suit="#18203a", skin="#d9a98a", legs="#18203a", glove="#16141a", sleeve="#18203a", rough=0.5, metal=0.08)
    new_hero_f("huntress", pal, dict(shoulder=0.96, waist=0.96, hip=1.04, arm=0.95))
    RD, RD2, WH, DK, GD, GL = "#c0262d", "#8e1a22", "#ece6dc", "#0f1118", "#d9b24a", "#7ff0ff"
    fboots(RD2, DK, h=0.52, heel=0.04, trim=GD)
    band(1.12, 1.30, RD2, off=0.008, power=2.4)
    band(1.00, 1.045, "#241a1c", off=0.01, power=2.3, metal=0.4)
    PL("buckle", (0.045, 0.012, 0.04), (0, -0.168, 1.022), GD, "Hips", bevel=0.008, rough=0.3, metal=0.9)
    panel("tabard", [(0, -0.152, 1.32, 0.070, 0.010), (0, -0.172, 0.96, 0.088, 0.010), (0, -0.19, 0.70, 0.098, 0.010)], WH, ["Torso", "Abdomen", "Hips", "UpperLeg.L", "UpperLeg.R"])
    panel("tabard_tr", [(0, -0.19, 0.725, 0.098, 0.012), (0, -0.192, 0.700, 0.098, 0.012)], RD, ["Hips", "UpperLeg.L", "UpperLeg.R"], per=1)
    fpauld(WH, RD, size=1.0)
    gloves_long("#16141a", RD)
    # skulder-cape (kort, asymmetrisk, fra høyre skulder)
    secs = [(-0.09, 0.062, 1.50, 0.12, 0.012), (-0.11, 0.09, 1.30, 0.13, 0.012), (-0.13, 0.13, 1.08, 0.14, 0.012), (-0.14, 0.15, 0.92, 0.13, 0.012)]
    LF("cape", secs, "#a7202a", ('skin', ["Chest", "Torso", "Abdomen", "Hips"]), ref=(1, 0, 0), per=3, power=4.0, rough=0.8, cap0=True, cap1=True, n=14)
    hair_cap("#e8e4ec", fringe="side")
    ponytail("#e8e4ec", length=0.62, high=True, sway=0.02)
    for sg in (1, -1):
        strand("lock", [(0.084 * sg, -0.065, 1.74), (0.10 * sg, -0.075, 1.62), (0.11 * sg, -0.07, 1.50)], [(0.02, 0.018), (0.024, 0.02), (0.008, 0.008)], "#e8e4ec")
    # hodebånd med vinger
    LF("hb", [(0, -0.056, 1.775, 0.108, 0.115), (0, -0.056, 1.795, 0.108, 0.115)], RD, "Head", ref=(1, 0, 0), per=1, rough=0.5, metal=0.2, cap0=False, cap1=False, n=22, lin=True)
    for s in (1, -1):
        SP("wing1", (0.10 * s, -0.04, 1.80), (0.20 * s, 0.03, 1.96), 0.016, WH, "Head", rough=0.3, metal=0.6, seg=6)
        SP("wing2", (0.10 * s, -0.04, 1.78), (0.22 * s, 0.03, 1.86), 0.014, GD, "Head", rough=0.3, metal=0.8, seg=6)
    face(eye="#d9a43a", lip="#a02338", brow="#8a8a96", makeup="#c0262d")
    # kogger
    CY("quiver", (0.08, 0.14, 1.12), (-0.07, 0.20, 1.66), 0.058, 0.052, "#3a2a1f", "Chest", rough=0.65, seg=10)
    RG("quiverband", 0.062, 0.01, (0.0, 0.17, 1.40), RD, "Chest", rot=(1.2, 0.2, 0))
    for i, o in enumerate((0.0, 0.03, -0.03, 0.015)):
        CY("qarrow%d" % i, (-0.07 + o, 0.20, 1.66), (-0.07 + o, 0.21, 1.78), 0.007, 0.007, "#e8e2d0", "Chest", rough=0.5, seg=6)
        SP("qfl%d" % i, (-0.07 + o, 0.21, 1.78), (-0.07 + o, 0.215, 1.83), 0.02, "#ff4458", "Chest", seg=4)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: bow(pc, b, "#2b1a14", "#c0262d", "#7ff0ff"))
    return finish_mesh("h6_huntress")


def arti():
    pal = dict(suit="#f1eeea", skin="#ebc4ad", legs="#f1eeea", sleeve="#ebc4ad", glove="#f1eeea", rough=0.45, metal=0.08)
    new_hero_f("arti", pal, dict(shoulder=0.95, waist=0.94, hip=1.02, arm=0.92))
    WH, RD, GD, DK, PK = "#f1eeea", "#c4262e", "#d9b24a", "#2a1517", "#ff5a8a"
    fboots(WH, RD, h=0.52, heel=0.06, trim=GD, sole=RD)
    band(1.12, 1.31, RD, off=0.009, power=2.4)
    band(1.31, 1.40, WH, off=0.012, power=2.1, metal=0.3)
    fpauld(WH, GD, size=1.15, x=0.20)
    gloves_long(WH, GD)
    skirt(RD, WH, hem=0.56, flare=1.15, z0=1.10, layers=2)
    for sg in (1, -1):
        for i, (x, z) in enumerate(((0.3, 1.55), (0.24, 1.55))):
            SP("fan%d" % i, (x * sg, -0.06, z), ((x + 0.12 - 0.04 * i) * sg, -0.08 + 0.02 * i, z + 0.16 + 0.07 * i), 0.026, GD, "UpperArm." + ("L" if sg == 1 else "R"), rough=0.3, metal=0.8, seg=4)
        BL("bow_" + str(sg), 0.036, (0.46 * sg, -0.072, 1.424), RD, "LowerArm." + ("L" if sg == 1 else "R"), sc=(1.3, 0.8, 1), rough=0.5, metal=0.0)
    cape("#f4dede", "#f4dede", z_top=1.48, length=1.15, w=0.13, flare=0.12, y=0.08)
    hair_cap("#f2c9a0", fringe="side")
    hair_long("#f2c9a0", length=0.62, flare=1.0)
    CY("crown", (0, -0.056, 1.795), (0, -0.056, 1.865), 0.088, 0.070, RD, "Head", rough=0.5, metal=0.1, seg=18, bevel=0.008)
    for i in range(7):
        a = 2 * math.pi * i / 7
        SP("crown_sp%d" % i, (math.cos(a) * 0.08, -0.056 + math.sin(a) * 0.08, 1.86), (math.cos(a) * 0.105, -0.056 + math.sin(a) * 0.105, 1.96), 0.013, GD, "Head", rough=0.3, metal=0.8, seg=5)
    BL("gem", 0.018, (0, -0.15, 1.815), PK, "Head", emit=6, rough=0.2)
    RG("halo", 0.19, 0.009, (0, 0.13, 1.78), "#ff9ac0", "Head", rot=(1.2, 0, 0), emit=3)
    face(eye="#ff5a8a", lip="#d4506c", brow="#caa07a", makeup="#ff9ac0", glow=0.8)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: orb_weapon(pc, b, PK, "#ffe6ef", "#ff9ac0"))
    return finish_mesh("h6_arti")

def loader():
    pal = dict(suit="#22252b", skin="#8a634c", legs="#2b2f36", sleeve="#8a634c", glove="#1a1c20", rough=0.5, metal=0.2)
    new_hero_f("loader", pal, dict(shoulder=1.12, waist=1.0, hip=1.02, arm=1.35, hand=2.0, bust=1.0))
    YL, DK, GR, GL = "#f0b21a", "#101215", "#4a5058", "#ffd34a"
    fboots("#262a30", DK, h=0.34, heel=0.0, trim=YL, platform=0.012, toe=0.01)
    for sd in ("L", "R"):
        for z0 in (0.80, 0.86):
            pass
        BL("knee_" + sd, 0.06, (0.115 * (1 if sd == "L" else -1), -0.135, 0.56), YL, "LowerLeg." + sd, sc=(1, 0.6, 1.0), rough=0.4, metal=0.5)
    band(1.02, 1.07, "#33383f", off=0.01, power=2.3, metal=0.5)
    PL("buckle", (0.05, 0.014, 0.04), (0, -0.168, 1.045), YL, "Hips", bevel=0.008, rough=0.3, metal=0.9)
    band(1.31, 1.42, "#33383f", off=0.012, power=2.2, metal=0.4)
    PL("chestyl", (0.11, 0.012, 0.03), (0, -0.168, 1.33), YL, "Chest", bevel=0.004, seg=1, rough=0.5)
    for s, sd in sides():
        PL("paulbox_" + sd, (0.17, 0.2, 0.09), (0.215 * s, -0.056, 1.50), "#33383f", "UpperArm." + sd, bevel=0.035, rough=0.4, metal=0.5)
        PL("paulstripe_" + sd, (0.17, 0.05, 0.026), (0.215 * s, -0.16, 1.515), YL, "UpperArm." + sd, bevel=0.008)
        CY("piston_" + sd, (0.17 * s, -0.115, 1.38), (0.34 * s, -0.115, 1.35), 0.016, 0.016, "#cfd6dc", "UpperArm." + sd, rough=0.2, metal=0.9, seg=8)
        LF("gaunt_" + sd, [(0.38 * s, -0.062, 1.424, 0.092, 0.092), (0.47 * s, -0.07, 1.424, 0.088, 0.088), (0.56 * s, -0.082, 1.424, 0.084, 0.084)], "#33383f", "LowerArm." + sd, ref=(0, 1, 0), per=2, power=2.5, rough=0.35, metal=0.55)
        PL("gauntstripe_" + sd, (0.04, 0.19, 0.19), (0.43 * s, -0.066, 1.424), YL, "LowerArm." + sd, bevel=0.01)
        BL("fist_" + sd, 0.095, (0.68 * s, -0.09, 1.424), "#262a32", "Wrist." + sd, sc=(1.05, 1.0, 1.0), rough=0.35, metal=0.6)
        for i in range(4):
            PL("kn_%s_%d" % (sd, i), (0.04, 0.032, 0.038), (0.74 * s, -0.12 + i * 0.03, 1.424), YL, "Wrist." + sd, bevel=0.01, rough=0.4, metal=0.5)
    hair_cap("#1a1416", fringe="side", part=-0.02)
    ponytail("#1a1416", length=0.38, high=False, sway=0.0)
    # hjelm-briller på pannen
    LF("gbands", [(0, -0.056, 1.762, 0.106, 0.114), (0, -0.056, 1.790, 0.106, 0.114)], "#33383f", "Head", ref=(1, 0, 0), per=1, rough=0.4, metal=0.5, cap0=False, cap1=False, n=22, lin=True)
    for sg in (1, -1):
        CY("goggle_" + str(sg), (0.04 * sg, -0.150, 1.80), (0.04 * sg, -0.172, 1.80), 0.032, 0.030, YL, "Head", rough=0.3, metal=0.7, seg=14)
        CY("lens_" + str(sg), (0.04 * sg, -0.172, 1.80), (0.04 * sg, -0.178, 1.80), 0.025, 0.025, "#0b0c0e", "Head", rough=0.1, metal=0.8, seg=14, emit=0.0)
        BL("lensg_" + str(sg), 0.012, (0.04 * sg, -0.18, 1.80), GL, "Head", sc=(1, 0.3, 1), emit=6)
    face(eye="#5a3a22", lip="#7a3a3a", brow="#1a1416", skin="#8a634c")
    backpack("#262a32", YL, w=0.34, h=0.34, d=0.15, z=1.30, glow=GL)
    for sx in (0.10, -0.10):
        CY("exh", (sx, 0.24, 1.2), (sx, 0.24, 1.58), 0.03, 0.026, GR, "Chest", rough=0.4, metal=0.7, seg=8)
    return finish_mesh("h6_loader")

def adventurer():
    pal = dict(suit="#2f8f8a", skin="#d9a27c", legs="#d9a27c", sleeve="#d9a27c", glove="#3a2a1f", rough=0.55, metal=0.05)
    new_hero_f("adventurer", pal, dict(shoulder=0.95, waist=0.95, hip=1.04, arm=0.95))
    BR, DB, TE, GD = "#5a3a22", "#2e1d12", "#2f8f8a", "#d9b24a"
    fboots("#4a2f1c", DB, h=0.30, heel=0.018, trim="#6a4a2c", off=0.012)
    for sd in ("L", "R"):
        for z in (0.12, 0.18, 0.24):
            limb_band(sd, z - 0.012, z + 0.012, "#c9b48a", off=0.016)
    # shorts
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        LF("short_" + sd, [(0.115 * s, -0.052, 1.02, 0.108, 0.108), (0.115 * s, -0.056, 0.92, 0.100, 0.102), (0.115 * s, -0.058, 0.82, 0.093, 0.096)], "#7a6a4a", ("skin", ["Hips", "UpperLeg." + sd]), ref=(1, 0, 0), per=3, rough=0.75, metal=0.0, cap1=True, n=16)
    band(0.90, 1.00, "#7a6a4a", off=0.012, power=2.3, metal=0.0, rough=0.75)
    band(1.00, 1.06, "#3a2a1f", off=0.012, power=2.3, metal=0.2)
    PL("buckle", (0.045, 0.012, 0.04), (0, -0.172, 1.03), GD, "Hips", bevel=0.008, rough=0.3, metal=0.9)
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        PL("holster_" + sd, (0.04, 0.07, 0.15), (0.20 * s, -0.062, 0.86), "#3a2a1f", "UpperLeg." + sd, bevel=0.012, rough=0.7, metal=0.0)
        PL("strap_" + sd, (0.2, 0.012, 0.02), (0.14 * s, -0.056, 0.94), "#3a2a1f", "UpperLeg." + sd, bevel=0.004, seg=1, rough=0.7)
    pistol_l = lambda: None
    PL("pistol2", (0.034, 0.12, 0.04), (0.205 * 1, -0.07, 0.915), "#8d939c", "UpperLeg.L", bevel=0.008, rough=0.35, metal=0.7)
    # topp: kort tank med stropper
    band(1.20, 1.36, TE, off=0.007, power=2.3)
    band(1.36, 1.42, TE, off=0.011, power=2.1)
    for sg in (1, -1):
        LF("strap", [(0.07 * sg, -0.125, 1.43, 0.016, 0.01), (0.075 * sg, -0.04, 1.54, 0.016, 0.01)], TE, "Chest", ref=(1, 0, 0), per=2, rough=0.55, lin=True)
    gloves_long("#3a2a1f", None)
    # belter på skrå (bandolier)
    LF("bandolier", [(0.13, -0.12, 1.45, 0.016, 0.012), (0.02, -0.155, 1.30, 0.020, 0.012), (-0.12, -0.14, 1.16, 0.020, 0.012)], "#4a2f1c", ("skin", ["Chest", "Torso", "Abdomen"]), ref=(1, 0, 0), per=3, rough=0.6, lin=False)
    hair_cap("#3b2418", fringe="side", part=-0.01)
    ponytail("#3b2418", length=0.5, high=False, sway=0.0)
    braid("#3b2418", 0.0, z=1.70, length=0.5, tie="#c9b48a", width=0.032, front=False)
    face(eye="#4a7a52", lip="#b8605a", brow="#2a1d18")
    # liten ryggsekk
    backpack("#4a2f1c", "#2e1d12", w=0.2, h=0.26, d=0.1, z=1.30, glow=None)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: pistol(pc, b, "#c9ccd2", "#1a1c20", "#ffcf66", 1.0))
    # andre pistol i lårhylster (tvillingpistoler)
    PL("holster2", (0.06, 0.10, 0.15), (0.17, -0.03, 0.80), "#3a2a1f", "UpperLeg.L", bevel=0.02, rough=0.7, metal=0.0)
    PL("pist2", (0.045, 0.07, 0.07), (0.17, -0.03, 0.89), "#c9ccd2", "UpperLeg.L", bevel=0.012, rough=0.35, metal=0.7)
    return finish_mesh("h6_adventurer")

def operative():
    pal = dict(suit="#14151b", skin="#d8b09a", legs="#14151b", sleeve="#14151b", glove="#14151b", rough=0.4, metal=0.25)
    new_hero_f("operative", pal, dict(shoulder=0.95, waist=0.92, hip=1.04, arm=0.95, bust=1.0))
    DK, RD, GL, GR = "#14151b", "#d62a3a", "#ff3a4a", "#2a2d36"
    fboots("#101116", DK, h=0.40, heel=0.045, trim=GR)
    for sd in ("L", "R"):
        limb_band(sd, 0.70, 0.74, GL, off=0.004, rough=0.3, metal=0.0)
        limb_band(sd, 0.50, 0.53, GL, off=0.004, rough=0.3, metal=0.0)
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        PL("thighp_" + sd, (0.045, 0.01, 0.20), (0.115 * s, -0.138, 0.80), GR, "UpperLeg." + sd, bevel=0.012, rough=0.35, metal=0.6, rot=(-0.05, 0, 0))
        BL("kneep_" + sd, 0.05, (0.113 * s, -0.128, 0.565), GR, "LowerLeg." + sd, sc=(1, 0.55, 0.9), rough=0.35, metal=0.6)
    band(1.12, 1.30, GR, off=0.009, power=2.3, metal=0.5)
    band(1.145, 1.155, GL, off=0.013, power=2.2, rough=0.3, metal=0.0, emit=3)
    band(1.255, 1.265, GL, off=0.013, power=2.2, rough=0.3, metal=0.0, emit=3)
    band(1.00, 1.05, GR, off=0.012, power=2.3, metal=0.6)
    PL("emblem", (0.05, 0.012, 0.05), (0, -0.168, 1.025), GL, "Hips", bevel=0.008, seg=1, emit=4)
    LF("chestline", [(0.055, -0.156, 1.44, 0.008, 0.006), (0.0, -0.158, 1.36, 0.010, 0.006), (-0.055, -0.156, 1.44, 0.008, 0.006)], GL, "Chest", ref=(1, 0, 0), per=1, lin=True, emit=4, rough=0.3)
    fpauld(GR, GL, size=1.1)
    gloves_long(GR, GL)
    # hette
    BL("hood", 0.118, (0, -0.018, 1.715), DK, "Head", sc=(1.0, 1.12, 1.02), rough=0.55, metal=0.1, seg=22, rings=16)
    SP("hood_tip", (0, 0.07, 1.74), (0, 0.30, 1.60), 0.062, DK, "Head", rough=0.55, metal=0.1, seg=12)
    RG("hoodrim", 0.088, 0.013, (0, -0.138, 1.695), DK, "Head", rot=(math.pi / 2, 0, 0), sc=(1.0, 1.0, 1.1), rough=0.4, metal=0.3)
    RG("hoodglow", 0.092, 0.004, (0, -0.15, 1.695), GL, "Head", rot=(math.pi / 2, 0, 0), sc=(1.0, 1.0, 1.1), emit=3, rough=0.3, metal=0.0)
    # maske over nese/munn
    LF("mask", [(0, fy(1.655) - 0.004, 1.665, 0.07, 0.03), (0, fy(1.62) - 0.003, 1.60, 0.056, 0.03)], DK, "Head", ref=(1, 0, 0), per=2, rough=0.4, metal=0.2, cap0=True, cap1=True, n=14)
    face(eye="#ff3a4a", lip="#14151b", brow="#14151b", glow=1.5, makeup=None)
    scarf_tail = [(0.0, 0.05, 1.50, 0.05, 0.012), (0.01, 0.12, 1.36, 0.055, 0.012), (0.03, 0.17, 1.14, 0.05, 0.012), (0.05, 0.20, 0.96, 0.04, 0.012)]
    LF("tail", scarf_tail, RD, ("skin", ["Chest", "Torso", "Abdomen", "Hips"]), ref=(1, 0, 0), per=3, power=3.0, rough=0.7, cap0=True, cap1=True, n=12)
    backpack(GR, GL, w=0.22, h=0.26, d=0.1, z=1.30, glow=GL)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: smg(pc, b, "#3a3d48", "#101116", GL))
    return finish_mesh("h6_operative")

def minigun(pc, b, brass, dark, glow):
    """Pow-Pow: kort, tykk messinghus med tre lilla løp."""
    PL("mg_grip", (0.05, 0.07, 0.15), at(pc, -0.01, -0.05), "#3a2a1f", b, bevel=0.02, rough=0.6, metal=0.1)
    CY("mg_body", at(pc, 0.00, 0.10), at(pc, 0.30, 0.10), 0.095, 0.085, brass, b, rough=0.35, metal=0.85, seg=20, bevel=0.006)
    CY("mg_back", at(pc, -0.12, 0.10), at(pc, 0.02, 0.10), 0.07, 0.095, dark, b, rough=0.5, metal=0.6, seg=16)
    for f in (0.04, 0.2, 0.30):
        RG("mg_band%d" % int(f * 100), 0.097 - 0.1 * f * 0.2, 0.012, at(pc, f, 0.10), "#8a6a2a", b, rot=(math.pi / 2, 0, 0), rough=0.3, metal=0.9)
    for i in range(3):
        a = 2 * math.pi * i / 3 + math.pi / 2
        dz, ds = math.sin(a) * 0.052, math.cos(a) * 0.052
        CY("mg_bar%d" % i, at(pc, 0.28, 0.10 + dz, ds), at(pc, 0.60, 0.10 + dz, ds), 0.030, 0.030, "#6a4a1e", b, rough=0.35, metal=0.85, seg=12)
        CY("mg_tip%d" % i, at(pc, 0.52, 0.10 + dz, ds), at(pc, 0.66, 0.10 + dz, ds), 0.034, 0.030, "#8a3fd8", b, rough=0.3, metal=0.4, seg=12)
        CY("mg_in%d" % i, at(pc, 0.655, 0.10 + dz, ds), at(pc, 0.67, 0.10 + dz, ds), 0.02, 0.02, "#0a0a0c", b, rough=0.3, metal=0.5, seg=10)
    PL("mg_mag", (0.10, 0.14, 0.12), at(pc, 0.05, -0.04), dark, b, bevel=0.015, rough=0.5, metal=0.5)
    CY("mg_handle", at(pc, 0.10, 0.215), at(pc, 0.26, 0.215), 0.012, 0.012, "#3a2a1f", b, rough=0.6, seg=6)
    RG("mg_glow", 0.07, 0.006, at(pc, 0.36, 0.10), glow, b, rot=(math.pi / 2, 0, 0), emit=4)

def _plate_arc(name, y0, y1, z, r_in, w, t, color, b, side, rough=0.45, metal=0.7):
    """Bøyd rustningsplate langs siden av hai-kroppen."""
    LF(name, [(side * r_in, y0, z, t, w * 0.5), (side * r_in, (y0 + y1) / 2, z + 0.004, t, w * 0.6), (side * r_in, y1, z, t, w * 0.5)], color, b, ref=(0, 0, 1), per=2, power=3.0, rough=rough, metal=metal, n=10)

def shark_launcher(col, dark, brass, glow):
    """Haivåpen (Fishbones-stil rakettkaster) på høyre skulder: blågrå plater, midtløp med bøyler, belte, tenner, finner."""
    c0 = V((0.0, 0.21, 1.34)); o = V(c0); b = "Chest"; n0 = len(_reg)
    W = "#f1ede2"; ST = "#7f8ea6"; ST2 = "#5f6d86"; RIM = "#a9b6c8"; BRN = "#6a4426"
    # midtløp (mørk stål-sylinder) + kropp
    CY("sk_barrel", (o.x, o.y + 0.22, o.z), (o.x, o.y - 0.12, o.z), 0.072, 0.072, dark, b, rough=0.4, metal=0.8, seg=18)
    LF("sk_head", [(o.x, o.y - 0.08, o.z, 0.088, 0.090), (o.x, o.y - 0.20, o.z + 0.005, 0.092, 0.092), (o.x, o.y - 0.36, o.z + 0.012, 0.070, 0.066),
                   (o.x, o.y - 0.50, o.z + 0.012, 0.040, 0.034), (o.x, o.y - 0.57, o.z + 0.008, 0.014, 0.012)], ST, b, ref=(1, 0, 0), per=3, power=2.2, rough=0.55, metal=0.6, n=20)
    LF("sk_tail", [(o.x, o.y + 0.20, o.z, 0.078, 0.078), (o.x, o.y + 0.34, o.z + 0.01, 0.060, 0.060), (o.x, o.y + 0.46, o.z + 0.03, 0.036, 0.036), (o.x, o.y + 0.54, o.z + 0.06, 0.016, 0.016)], ST2, b, ref=(1, 0, 0), per=3, power=2.2, rough=0.55, metal=0.6, n=14)
    # underkjeve med gullfarget mun
    LF("sk_jaw", [(o.x, o.y - 0.10, o.z - 0.082, 0.075, 0.032), (o.x, o.y - 0.30, o.z - 0.090, 0.062, 0.030), (o.x, o.y - 0.48, o.z - 0.070, 0.034, 0.022)], ST2, b, ref=(1, 0, 0), per=3, power=2.4, rough=0.5, metal=0.6, n=14)
    LF("sk_mouth", [(o.x, o.y - 0.12, o.z - 0.050, 0.070, 0.030), (o.x, o.y - 0.32, o.z - 0.058, 0.056, 0.026), (o.x, o.y - 0.50, o.z - 0.050, 0.030, 0.018)], brass, b, ref=(1, 0, 0), per=3, power=2.2, rough=0.35, metal=0.9, n=12)
    for i in range(7):
        t = i / 6.0
        yt = o.y - 0.14 - 0.34 * t
        w = 0.058 * (1 - 0.6 * t)
        for sx in (-1, 1):
            SP("sk_tu%d_%d" % (i, sx), (o.x + sx * w, yt, o.z - 0.052), (o.x + sx * w * 0.9, yt - 0.012, o.z - 0.108 + 0.02 * t), 0.0105 * (1 - 0.3 * t), W, b, rough=0.3, metal=0.0, seg=4)
            SP("sk_tl%d_%d" % (i, sx), (o.x + sx * w, yt - 0.012, o.z - 0.114), (o.x + sx * w * 0.9, yt - 0.02, o.z - 0.064), 0.0095 * (1 - 0.3 * t), W, b, rough=0.3, metal=0.0, seg=4)
    # sideplater (blågrå med lysere kant) - rygg- og siderustning
    for sx in (-1, 1):
        for nm, y0, y1, zo, w in (("a", o.y - 0.30, o.y - 0.06, 0.012, 0.075), ("b", o.y - 0.04, o.y + 0.18, 0.010, 0.085)):
            LF("sk_pl%s%d" % (nm, sx), [(o.x + sx * 0.082, y0, o.z + zo, 0.010, w * 0.45), (o.x + sx * 0.098, (y0 + y1) / 2, o.z + zo + 0.006, 0.013, w * 0.6), (o.x + sx * 0.082, y1, o.z + zo, 0.010, w * 0.45)], ST, b, ref=(0, 0, 1), per=3, power=3.0, rough=0.5, metal=0.6, n=12)
            LF("sk_pr%s%d" % (nm, sx), [(o.x + sx * 0.083, y0 - 0.004, o.z + zo - w * 0.55, 0.008, 0.012), (o.x + sx * 0.100, (y0 + y1) / 2, o.z + zo + 0.0 - w * 0.55, 0.010, 0.012), (o.x + sx * 0.083, y1 + 0.004, o.z + zo - w * 0.55, 0.008, 0.012)], RIM, b, ref=(0, 0, 1), per=3, power=2.5, rough=0.4, metal=0.7, n=8)
        for hh in (0.0, 0.07):
            BL("sk_gill%d_%d" % (sx, int(hh * 100)), 0.010, (o.x + sx * 0.099, o.y - 0.18 + hh * 0.0 - hh, o.z + 0.03), "#101216", b, sc=(0.5, 1, 1.2), rough=0.5, metal=0.2)
    # bøyler/poser på midtløpet
    for yy in (0.00, 0.12):
        LF("sk_brk%d" % int(yy * 100), [(o.x - 0.065, o.y + yy, o.z - 0.02, 0.012, 0.04), (o.x, o.y + yy, o.z + 0.085, 0.07, 0.014), (o.x + 0.065, o.y + yy, o.z - 0.02, 0.012, 0.04)], ST2, b, ref=(0, 1, 0), per=3, power=3.0, rough=0.5, metal=0.6, n=10)
        PL("sk_bkr%d" % int(yy * 100), (0.15, 0.04, 0.012), (o.x, o.y + yy, o.z + 0.092), RIM, b, bevel=0.004, rough=0.4, metal=0.7)
    # belte + gullspenne
    LF("sk_belt", [(o.x - 0.092, o.y - 0.12, o.z - 0.005, 0.014, 0.020), (o.x, o.y - 0.12, o.z + 0.098, 0.090, 0.020), (o.x + 0.092, o.y - 0.12, o.z - 0.005, 0.014, 0.020)], BRN, b, ref=(0, 1, 0), per=3, power=3.0, rough=0.7, metal=0.1, n=10)
    PL("sk_buckle", (0.05, 0.03, 0.028), (o.x, o.y - 0.12, o.z + 0.103), brass, b, bevel=0.006, rough=0.3, metal=0.9)
    # rygg- og halefinner
    SP("sk_fin", (o.x, o.y - 0.02, o.z + 0.085), (o.x, o.y + 0.14, o.z + 0.28), 0.062, RIM, b, rough=0.4, metal=0.6, seg=4)
    SP("sk_fin2", (o.x, o.y + 0.40, o.z + 0.05), (o.x, o.y + 0.62, o.z + 0.20), 0.032, ST, b, rough=0.4, metal=0.6, seg=4)
    SP("sk_fin3", (o.x, o.y + 0.42, o.z + 0.0), (o.x, o.y + 0.60, o.z - 0.17), 0.032, ST, b, rough=0.4, metal=0.6, seg=4)
    for sx in (1, -1):
        SP("sk_pect%d" % sx, (o.x + 0.08 * sx, o.y - 0.14, o.z - 0.06), (o.x + 0.22 * sx, o.y + 0.02, o.z - 0.06), 0.04, ST2, b, rough=0.4, metal=0.6, seg=4)
    # øye (lysende) + rosa graffiti
    for sx in (1, -1):
        BL("sk_eye%d" % sx, 0.016, (o.x + 0.071 * sx, o.y - 0.30, o.z + 0.032), glow, b, sc=(0.45, 1.0, 0.8), emit=6, rough=0.2)
        PL("sk_gr%d" % sx, (0.006, 0.06, 0.03), (o.x + 0.103 * sx, o.y + 0.07, o.z - 0.02), "#e0409a", b, bevel=0.003, seg=1, rough=0.6, metal=0.0, rot=(0, 0, 0.3))
    # avtrekker/håndtak under fronten
    PL("sk_grip", (0.036, 0.05, 0.09), (o.x, o.y - 0.20, o.z - 0.125), "#3a2a22", b, bevel=0.012, rough=0.6, metal=0.2, rot=(0.25, 0, 0))
    PL("sk_trig", (0.012, 0.02, 0.03), (o.x, o.y - 0.24, o.z - 0.108), brass, b, bevel=0.003, rough=0.3, metal=0.9)
    # glødende munning
    RG("sk_glow", 0.058, 0.006, (o.x, o.y + 0.22, o.z), glow, b, rot=(math.pi / 2, 0, 0), emit=3)
    # roter hele våpenet til ryggslengt posisjon: snute opp over venstre skulder, hale ned mot høyre hofte
    d = V((0.16, 0.0, 0.99)).normalized()
    ey = -d; ez = V((0, 1, 0)); ex = ey.cross(ez).normalized()
    R = Matrix(((ex.x, ey.x, ez.x), (ex.y, ey.y, ez.y), (ex.z, ey.z, ez.z))).to_4x4()
    T = Matrix.Translation(c0) @ R @ Matrix.Translation(-c0)
    for ob, m in _reg[n0:]:
        ob.data.transform(T); ob.data.update()
    # skulderreim + brystreim (sling)
    LF("sk_sling", [(0.20, 0.10, 1.60, 0.02, 0.012), (0.17, -0.05, 1.54, 0.022, 0.012)], "#3a2216", ("skin", ["Chest"]), ref=(1, 0, 0), per=2, rough=0.6, metal=0.2)

def chaos():
    pal = dict(suit="#efd6cf", skin="#efd6cf", legs="#efd6cf", sleeve="#efd6cf", glove="#16121e", rough=0.5, metal=0.0)
    new_hero_f("chaos", pal, dict(shoulder=0.92, waist=0.9, hip=1.0, arm=0.9, leg=0.96, head=0.97, bust=0.95))
    BLK, MR, GRN, PK, PU, BR, CYN = "#14121a", "#5a2a68", "#c9609f", "#9a4ad8", "#8b3fd0", "#5a3a22", "#43c8f0"
    BLU, BLU2, BRASS = "#2f9be0", "#1a6fb8", "#b88a3a"
    def fy_t(z):
        r = _tor(z)
        return r[2] - r[1] - 0.004
    # lange, striperte caprisbukser
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        pts = []
        zend = 0.50 if sd == "L" else 0.60
        zl = (1.05, 0.92, 0.78, 0.64, zend) if sd == "L" else (1.05, 0.92, 0.78, 0.68, zend)
        for z in zl:
            r, y = _leg(z)
            pts.append((0.115 * s * 0.99, y, z, r + 0.011, r + 0.013))
        LF("pant_" + sd, pts, MR, ("skin", ["Hips", "UpperLeg." + sd, "LowerLeg." + sd]), ref=(1, 0, 0), per=3, rough=0.7, metal=0.0, cap0=True, cap1=False, n=18)
        for k in range(-3, 4):
            a = k * 0.42
            ss = []
            for z in ((1.04, 0.92, 0.78, 0.64, zend + 0.01) if sd == "L" else (1.04, 0.92, 0.78, 0.68, zend + 0.01)):
                r, y = _leg(z)
                rr = r + 0.0135
                ss.append((0.115 * s * 0.99 + rr * math.sin(a), y - rr * math.cos(a) * 1.0, z, 0.0055, 0.0045))
            LF("stripe_%s_%d" % (sd, k), ss, GRN if k % 2 == 0 else "#241628", ("skin", ["Hips", "UpperLeg." + sd, "LowerLeg." + sd]), ref=(math.cos(a), math.sin(a), 0), per=3, rough=0.7, metal=0.0, cap0=True, cap1=True, n=6)
        r, y = _leg(zend)
        LF("cuff_" + sd, [(0.115 * s * 0.99, y, zend + 0.03, r + 0.016, r + 0.018), (0.115 * s * 0.99, y, zend - 0.01, r + 0.022, r + 0.024)], "#2a1a30", ("skin", ["LowerLeg." + sd]), ref=(1, 0, 0), per=1, rough=0.7, cap0=False, cap1=False, n=16, lin=True)
        # lårbånd
        limb_band(sd, 0.86, 0.90, "#4a2a1a", off=0.016, rough=0.6, metal=0.1)
    fboots("#17151b", "#0c0b0f", h=0.34, heel=0.03, trim="#2a2832", off=0.014, platform=0.008)
    # snøring (rosa) foran på støvlene
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        for i in range(5):
            PL("lace_%s_%d" % (sd, i), (0.05, 0.008, 0.01), (0.115 * s, -0.10 + 0.0 * i, 0.27 - i * 0.045), PU if i % 2 == 0 else "#7a3ab8", "LowerLeg." + sd, bevel=0.002, seg=1, rough=0.5, metal=0.0, rot=(0.0, 0.0, 0.0))
    # belter + hofte
    band(0.88, 1.08, MR, off=0.01, power=2.3)
    band(1.06, 1.11, "#3a2216", off=0.016, power=2.3, metal=0.2)
    PL("buckle", (0.05, 0.012, 0.045), (0, -0.176, 1.085), BRASS, "Hips", bevel=0.008, rough=0.3, metal=0.9)
    band(0.985, 1.02, "#5a3a22", off=0.016, power=2.3, metal=0.2)
    # topp (halter) + stropp
    for sg in (1, -1):
        BL("cup_" + str(sg), 0.056, (0.058 * sg, -0.122, 1.372), "#3b2a22", "Chest", sc=(1.0, 0.95, 1.0), rough=0.5, metal=0.0, seg=18, rings=12)
        LF("strap_" + str(sg), [(0.062 * sg, -0.118, 1.41, 0.016, 0.01), (0.04 * sg, -0.085, 1.50, 0.014, 0.01), (0.012 * sg, -0.055, 1.565, 0.014, 0.01)], "#3b2a22", ("skin", ["Chest", "Neck"]), ref=(1, 0, 0), per=3, rough=0.55)
    band(1.325, 1.355, "#3b2a22", off=0.012, power=2.1)
    # X-snøring i midten av toppen
    LF("xl1", [(-0.04, -0.158, 1.395, 0.006, 0.004), (0.04, -0.158, 1.34, 0.006, 0.004)], "#e8dcc8", "Chest", ref=(1, 0, 0), per=1, lin=True, rough=0.8)
    LF("xl2", [(0.04, -0.158, 1.395, 0.006, 0.004), (-0.04, -0.158, 1.34, 0.006, 0.004)], "#e8dcc8", "Chest", ref=(1, 0, 0), per=1, lin=True, rough=0.8)
    # plaster-kryss på venstre kne
    for sgn in (1, -1):
        PL("bandaid_%d" % sgn, (0.05, 0.006, 0.014), (0.113, -0.139, 0.565), "#e8d4b8", "LowerLeg.L", rot=(0, 0.8 * sgn, 0), bevel=0.003, seg=1, rough=0.7, metal=0.0)
    LF("diag", [(0.14, -0.10, 1.47, 0.026, 0.012), (0.0, -0.155, 1.32, 0.028, 0.012), (-0.13, -0.13, 1.18, 0.028, 0.012)], "#3a2216", ("skin", ["Chest", "Torso", "Abdomen"]), ref=(1, 0, 0), per=3, rough=0.6, metal=0.2)
    LF("belt2", [(0.15, -0.118, 1.20, 0.02, 0.012), (0.0, -0.140, 1.17, 0.02, 0.012), (-0.15, -0.118, 1.20, 0.02, 0.012)], "#3a2216", ("skin", ["Torso", "Abdomen"]), ref=(1, 0, 0), per=3, rough=0.6)
    # choker
    RG("choker", 0.040, 0.0085, (0, -0.0455, 1.555), BLK, "Neck", rot=(0, 0, 0), rough=0.5, metal=0.0)
    # armer: lilla armvarmer (venstre)  + fingerløse hansker
    for sd, sg in (("L", 1), ("R", -1)):
        LF("warm_" + sd, [(0.30 * sg, -0.057, 1.424, 0.0455, 0.0455), (0.40 * sg, -0.060, 1.424, 0.0425, 0.0425), (0.50 * sg, -0.074, 1.424, 0.0365, 0.0365)], PU if sd == "L" else BLK,
           ("skin", ["UpperArm." + sd, "LowerArm." + sd, "Wrist." + sd]), ref=(0, 1, 0), per=3, rough=0.55, metal=0.0, n=14)
        LF("warm2_" + sd, [(0.50 * sg, -0.074, 1.424, 0.0375, 0.0375), (0.56 * sg, -0.084, 1.424, 0.0335, 0.0335)], BLK, ("skin", ["LowerArm." + sd, "Wrist." + sd]), ref=(0, 1, 0), per=2, rough=0.55, metal=0.0, n=14)
    gloves_long(BLK, PK)
    # hår: blått, svært lange fletter
    hair_cap(BLU, fringe="side", part=0.0)
    for sg in (1, -1):
        strand("bangs", [(0.085 * sg, -0.07, 1.76), (0.10 * sg, -0.115, 1.69), (0.095 * sg, -0.125, 1.60)], [(0.024, 0.018), (0.024, 0.018), (0.008, 0.008)], BLU)
    strand("back", [(0, 0.03, 1.78), (0, 0.10, 1.70), (0, 0.13, 1.60)], [(0.08, 0.04), (0.09, 0.05), (0.04, 0.03)], BLU, n=12)
    for sg in (1, -1):
        pts = [(0.075 * sg, 0.02, 1.70), (0.11 * sg, -0.02, 1.56), (0.145 * sg, -0.115, 1.40), (0.16 * sg, -0.155, 1.18), (0.185 * sg, -0.14, 0.95), (0.24 * sg, -0.10, 0.70), (0.25 * sg, -0.10, 0.46), (0.25 * sg, -0.12, 0.30)]
        rad = [(0.030, 0.030), (0.034, 0.034), (0.036, 0.036), (0.036, 0.036), (0.036, 0.036), (0.034, 0.034), (0.032, 0.032), (0.012, 0.012)]
        LF("plait_" + str(sg), [(p[0], p[1], p[2], r[0], r[1]) for p, r in zip(pts, rad)], BLU2, ("skin", ["Head", "Neck", "Chest", "Torso", "Abdomen", "Hips", "UpperLeg." + ("L" if sg == 1 else "R")]), ref=(1, 0, 0), per=3, rough=0.4, metal=0.05, n=10)
        for k, (dx, dz) in enumerate(((0, 0), (0.025, 0.01), (-0.025, 0.01))):
            SP("tuft%d_%d" % (sg, k), (0.25 * sg + dx * 0.5, -0.12, 0.31), (0.25 * sg + dx * 2, -0.14, 0.12 + dz), 0.026, BLU, "UpperLeg." + ("L" if sg == 1 else "R"), rough=0.4, metal=0.0, seg=5)
        CY("tie_" + str(sg), (0.25 * sg, -0.12, 0.34), (0.25 * sg, -0.12, 0.30), 0.036, 0.034, BRASS, "UpperLeg." + ("L" if sg == 1 else "R"), rough=0.3, metal=0.8, seg=10)
    face(eye="#ff4fb0", lip="#b05a78", brow="#1a4a8a", makeup="#7a3fb0", size=1.12, glow=1.8, skin="#efd6cf")
    # kjeder med kroker fra beltet
    for sg in (1, -1):
        for i in range(7):
            RG("chain_%d_%d" % (sg, i), 0.017, 0.0045, (0.20 * sg + 0.006 * i * sg, -0.115 + (0.0 if i % 2 else 0.0), 1.04 - i * 0.034), "#9aa0aa", "UpperLeg." + ("L" if sg == 1 else "R"), rot=(0, (i % 2) * math.pi / 2, 0), seg=8, mseg=4)
        SP("hook_" + str(sg), (0.22 * sg, -0.115, 0.80), (0.23 * sg, -0.12, 0.70), 0.016, "#9aa0aa", "UpperLeg." + ("L" if sg == 1 else "R"), rough=0.3, metal=0.9, seg=5)
    shark_launcher("#7f8ea6", "#33343c", BRASS, "#58e6ff")
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: minigun(pc, b, BRASS, "#24222c", "#e0409a"))
    return finish_mesh("h6_chaos")

def launcher(pc, b, col, dark, glow, tooth):
    CY("tube", at(pc, -0.05, 0.085), at(pc, 0.52, 0.085), 0.058, 0.056, col, b, rough=0.35, metal=0.4, seg=14, bevel=0.006)
    CY("muzzle", at(pc, 0.50, 0.085), at(pc, 0.68, 0.085), 0.085, 0.075, dark, b, rough=0.4, metal=0.5, seg=14)
    for i in range(10):
        a = 2 * math.pi * i / 10
        SP("tooth%d" % i, at(pc, 0.67, 0.085 + math.cos(a) * 0.08, math.sin(a) * 0.08), at(pc, 0.78, 0.085 + math.cos(a) * 0.065, math.sin(a) * 0.065), 0.014, "#f4f0e6", b, rough=0.4, metal=0.0, seg=4)
    BL("eye", 0.03, at(pc, 0.30, 0.15), glow, b, sc=(1, 0.6, 1), emit=4)
    PL("grip", (0.05, 0.07, 0.14), at(pc, 0.0, -0.045), dark, b, bevel=0.018, rough=0.7, metal=0.1)
    CY("drum", at(pc, 0.10, 0.0), at(pc, 0.26, 0.0), 0.085, 0.085, dark, b, rough=0.5, metal=0.5, seg=12)
    RG("ring", 0.075, 0.01, at(pc, 0.18, 0.0), glow, b, rot=(math.pi / 2, 0, 0), emit=4)

def redcoat():
    pal = dict(suit="#1b1214", skin="#ecc3aa", legs="#1b1214", sleeve="#6a1a24", glove="#1a1012", rough=0.55, metal=0.05)
    new_hero_f("redcoat", pal, dict(shoulder=1.0, waist=0.95, hip=1.02, arm=0.96))
    MR, MR2, BK, GD = "#7a1c26", "#4a1017", "#14090b", "#d9b24a"
    fboots("#2a1a14", BK, h=0.46, heel=0.05, trim=GD)
    for sd in ("L", "R"):
        s = 1 if sd == "L" else -1
        BL("kneep_" + sd, 0.05, (0.113 * s, -0.130, 0.565), "#3a2a1f", "LowerLeg." + sd, sc=(1, 0.55, 0.9), rough=0.45, metal=0.3)
    band(1.08, 1.12, "#3a2a1f", off=0.014, power=2.3, metal=0.2)
    PL("buckle", (0.05, 0.012, 0.04), (0, -0.176, 1.10), GD, "Hips", bevel=0.008, rough=0.3, metal=0.9)
    band(1.13, 1.28, "#2a1a14", off=0.008, power=2.3)
    coat(MR, MR2, hem=0.40, flare=1.0, w=0.92, collar=MR, trim=GD)
    fpauld("#3a2a1f", GD, size=1.1)
    PL("pauldron", (0.2, 0.17, 0.05), (0.21, -0.056, 1.50), MR2, "UpperArm.L", bevel=0.02, rough=0.4, metal=0.4)
    gloves_long("#1a1012", GD)
    # skrå belter
    LF("belt1", [(0.15, -0.115, 1.46, 0.022, 0.012), (0.0, -0.16, 1.30, 0.024, 0.012), (-0.14, -0.14, 1.14, 0.024, 0.012)], "#2a1a14", ("skin", ["Chest", "Torso", "Abdomen"]), ref=(1, 0, 0), per=3, rough=0.6)
    for sg in (1, -1):
        CY("shell_" + str(sg), (0.0, -0.165, 1.27), (0.0, -0.165, 1.31), 0.012, 0.012, GD, "Torso", rough=0.3, metal=0.9, seg=6)
    hair_cap("#a8301c", fringe="side", part=0.02)
    hair_long("#a8301c", length=0.7, flare=1.05)
    face(eye="#3a6a8a", lip="#9a2a3a", brow="#7a2414", makeup="#7a1c26")
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: revolver(pc, b, "#9aa0aa", "#3a2a1f", "#ffcf66"))
    return finish_mesh("h6_redcoat")

FHEROES = ["huntress", "arti", "loader", "adventurer", "operative", "chaos", "redcoat"]
