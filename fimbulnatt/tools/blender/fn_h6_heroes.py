# Fimbulnatt v6: de enkelte heltene. Krever fn_hero6.py + fn_h6_parts.py.
import math
V = Vector

def new_hero(name, pal, sp=None):
    init_segments(); hide_swat(True); clean_scene(); clear_pose()
    build_body(pal, sp)

def pistol(pc, b, col, dark, glow, big=1.0):
    PL("grip", (0.042, 0.06, 0.13), at(pc, -0.012, -0.04), dark, b, bevel=0.014, rough=0.7, metal=0.1, rot=(0.12, 0, 0))
    PL("frame", (0.05, 0.16 * big, 0.04), at(pc, 0.05, 0.045), col, b, bevel=0.012, rough=0.4, metal=0.5)
    PL("slide", (0.048, 0.30 * big, 0.052), at(pc, 0.12 * big, 0.062), col, b, bevel=0.016, rough=0.35, metal=0.7)
    CY("barrel", at(pc, 0.26 * big, 0.062), at(pc, 0.36 * big, 0.062), 0.017, 0.017, dark, b, rough=0.3, metal=0.8, seg=10)
    PL("sight", (0.012, 0.02, 0.016), at(pc, 0.23 * big, 0.094), glow, b, bevel=0.003, seg=1, emit=5)
    PL("rail", (0.03, 0.14 * big, 0.012), at(pc, 0.10 * big, 0.034), glow, b, bevel=0.003, seg=1, emit=4)

def commando():
    pal = dict(suit="#262b33", suit2="#14161a", skin="#c79b7b", glove="#14161a", rough=0.7, metal=0.05)
    new_hero("commando", pal, dict(shoulder=1.06, chest=1.05, arm=1.02))
    OR, OR2, GR, DK, GL = "#e8742a", "#c9561a", "#7c838e", "#101216", "#ffb347"
    boots("#23262c", DK, h=0.32, top=GR, glow=GL)
    greaves(OR, GR)
    thighs(OR2, GR, dark=DK)
    belt("#1a1c20", GR, pouches="#2b2f36", glow=GL)
    abs_plates("#303540", GR)
    chest_plate(OR, GR, glow=GL, w=1.0)
    pauldrons(OR, GR, size=1.08, layered=True, glow=GL)
    bracers("#33383f", GR, glow=GL)
    helmet(OR, GR, "#0c0d10", DK, GL, "tac")
    backpack("#2b2f36", OR2, w=0.30, h=0.34, glow=GL)
    # holster med andre pistol
    PL("holster_L", (0.05, 0.12, 0.17), (0.20, -0.02, 0.84), DK, "UpperLeg.L", bevel=0.02, rough=0.7, metal=0.1)
    PL("pistol2", (0.04, 0.16, 0.045), (0.20, -0.03, 0.90), "#8d939c", "UpperLeg.L", bevel=0.01, rough=0.4, metal=0.6)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: pistol(pc, b, "#9aa0aa", "#1a1c20", GL, 1.0))
    return finish_mesh("h6_commando")

# ---------- våpen ----------
def revolver(pc, b, col, wood, glow):
    PL("grip", (0.046, 0.075, 0.14), at(pc, -0.03, -0.045), wood, b, bevel=0.018, rough=0.7, metal=0.0, rot=(0.25, 0, 0))
    PL("frame", (0.05, 0.16, 0.07), at(pc, 0.07, 0.05), col, b, bevel=0.015, rough=0.35, metal=0.7)
    CY("cyl", at(pc, 0.05, 0.05, 0), at(pc, 0.16, 0.05, 0), 0.052, 0.052, "#6c7078", b, rough=0.3, metal=0.8, seg=12, bevel=0.004)
    CY("rbarrel", at(pc, 0.14, 0.075), at(pc, 0.52, 0.075), 0.021, 0.019, col, b, rough=0.3, metal=0.8, seg=10)
    PL("rib", (0.016, 0.38, 0.016), at(pc, 0.34, 0.098), col, b, bevel=0.004, rough=0.3, metal=0.8)
    PL("hammer", (0.016, 0.03, 0.05), at(pc, -0.04, 0.095), col, b, bevel=0.005, rot=(-0.5, 0, 0))
    PL("rglow", (0.014, 0.1, 0.012), at(pc, 0.30, 0.054), glow, b, bevel=0.003, seg=1, emit=5)

def shotgun(pc, b, col, wood, glow):
    """Avsaget dobbeltløpet hagle med trekolbe og messingsløyfer."""
    PL("sg_grip", (0.046, 0.07, 0.14), at(pc, -0.03, -0.045), wood, b, bevel=0.018, rough=0.7, metal=0.0, rot=(0.3, 0, 0))
    PL("sg_stock", (0.05, 0.16, 0.085), at(pc, -0.11, 0.0), wood, b, bevel=0.02, rough=0.7, metal=0.0, rot=(0.15, 0, 0))
    PL("sg_recv", (0.07, 0.17, 0.08), at(pc, 0.05, 0.07), col, b, bevel=0.016, rough=0.35, metal=0.7)
    for k, sx in enumerate((-0.021, 0.021)):
        CY("sg_bar%d" % k, at(pc, 0.12, 0.085, sx), at(pc, 0.60, 0.085, sx), 0.022, 0.024, col, b, rough=0.3, metal=0.85, seg=12)
        CY("sg_muz%d" % k, at(pc, 0.58, 0.085, sx), at(pc, 0.62, 0.085, sx), 0.030, 0.028, "#1a1c20", b, rough=0.4, metal=0.7, seg=12)
    PL("sg_rib", (0.014, 0.44, 0.012), at(pc, 0.36, 0.116), col, b, bevel=0.004, rough=0.3, metal=0.8)
    PL("sg_fore", (0.07, 0.15, 0.05), at(pc, 0.30, 0.05), wood, b, bevel=0.018, rough=0.7, metal=0.0)
    RG("sg_band", 0.048, 0.008, at(pc, 0.44, 0.085), "#b88a3a", b, rot=(math.pi / 2, 0, 0), rough=0.3, metal=0.9)
    PL("sg_glow", (0.012, 0.09, 0.01), at(pc, 0.20, 0.118), glow, b, bevel=0.003, seg=1, emit=4)
    for i in range(3):
        CY("sg_shell%d" % i, at(pc, -0.02 - 0.02 * i, 0.0 + 0.0 * i, 0.062), at(pc, -0.02 - 0.02 * i, 0.034, 0.062), 0.008, 0.008, "#c43a2a", b, rough=0.5, seg=6)

def vulcan(pc, b, col, dark, glow):
    """Kraftig taktisk hagle med ribbet løpsskjold, tromme og lysstriper."""
    PL("vg_grip", (0.05, 0.075, 0.15), at(pc, -0.03, -0.05), dark, b, bevel=0.02, rough=0.7, metal=0.1, rot=(0.25, 0, 0))
    PL("vg_body", (0.09, 0.30, 0.10), at(pc, 0.10, 0.07), col, b, bevel=0.025, rough=0.4, metal=0.55)
    PL("vg_stock", (0.06, 0.2, 0.09), at(pc, -0.14, 0.04), dark, b, bevel=0.02, rough=0.6, metal=0.2, rot=(0.1, 0, 0))
    CY("vg_barrel", at(pc, 0.22, 0.08), at(pc, 0.72, 0.08), 0.034, 0.030, dark, b, rough=0.3, metal=0.85, seg=14)
    for i in range(5):
        RG("vg_rib%d" % i, 0.046, 0.009, at(pc, 0.30 + i * 0.075, 0.08), col, b, rot=(math.pi / 2, 0, 0), rough=0.4, metal=0.6)
    CY("vg_mag", at(pc, 0.20, -0.02), at(pc, 0.52, -0.02), 0.032, 0.032, col, b, rough=0.4, metal=0.6, seg=12)
    PL("vg_fore", (0.08, 0.14, 0.06), at(pc, 0.40, 0.03), dark, b, bevel=0.02, rough=0.6, metal=0.2)
    PL("vg_glow1", (0.012, 0.22, 0.012), at(pc, 0.15, 0.125, 0.04), glow, b, bevel=0.003, seg=1, emit=5)
    PL("vg_glow2", (0.012, 0.22, 0.012), at(pc, 0.15, 0.125, -0.04), glow, b, bevel=0.003, seg=1, emit=5)
    RG("vg_muz", 0.05, 0.012, at(pc, 0.70, 0.08), glow, b, rot=(math.pi / 2, 0, 0), emit=3, rough=0.3, metal=0.5)

def nailgun(pc, b, col, dark, glow):
    PL("body", (0.12, 0.36, 0.13), at(pc, 0.16, 0.06), col, b, bevel=0.03, rough=0.4, metal=0.5)
    PL("handle", (0.06, 0.07, 0.14), at(pc, -0.02, -0.05), dark, b, bevel=0.02, rough=0.7, metal=0.1)
    for i, (dx, dz) in enumerate(((0.035, 0.035), (-0.035, 0.035), (0.035, -0.0), (-0.035, 0.0))):
        CY("barrel%d" % i, at(pc, 0.32, 0.06 + dz, dx), at(pc, 0.66, 0.06 + dz, dx), 0.024, 0.024, dark, b, rough=0.3, metal=0.8, seg=10)
    RG("brg", 0.056, 0.012, at(pc, 0.52, 0.075), glow, b, rot=(math.pi / 2, 0, 0), emit=3, rough=0.3, metal=0.5)
    CY("drum", at(pc, 0.08, 0.17), at(pc, 0.28, 0.17), 0.075, 0.075, dark, b, rough=0.5, metal=0.5, seg=14)
    PL("gl", (0.02, 0.2, 0.02), at(pc, 0.18, 0.21), glow, b, bevel=0.004, seg=1, emit=5)

def grenade_launcher(pc, b, col, dark, glow):
    CY("tube", at(pc, -0.04, 0.08), at(pc, 0.62, 0.08), 0.062, 0.058, col, b, rough=0.4, metal=0.5, seg=14, bevel=0.006)
    CY("muzzle", at(pc, 0.60, 0.08), at(pc, 0.7, 0.08), 0.078, 0.07, dark, b, rough=0.4, metal=0.6, seg=14)
    CY("drum", at(pc, 0.12, 0.0), at(pc, 0.28, 0.0), 0.09, 0.09, dark, b, rough=0.5, metal=0.5, seg=12, sc=(1, 1, 1))
    PL("hand", (0.05, 0.08, 0.14), at(pc, 0.0, -0.04), dark, b, bevel=0.02, rough=0.7, metal=0.1)
    RG("ring1", 0.075, 0.012, at(pc, 0.36, 0.08), glow, b, rot=(math.pi / 2, 0, 0), emit=4)
    RG("ring2", 0.075, 0.012, at(pc, 0.5, 0.08), glow, b, rot=(math.pi / 2, 0, 0), emit=4)
    PL("sight", (0.02, 0.12, 0.03), at(pc, 0.3, 0.15), glow, b, bevel=0.004, emit=3)

def bow(pc, b, col, trim, glow):
    n = 8
    for sgn in (1, -1):
        secs = []
        for i in range(n):
            t = i / (n - 1)
            secs.append(at(pc, -0.17 * t * t - 0.0, sgn * 0.66 * t, 0.0) + (0.026 * (1 - 0.6 * t), 0.02 * (1 - 0.5 * t)))
        LF("bowlimb", secs, col, b, ref=(1, 0, 0), per=2, power=2.2, rough=0.4, metal=0.4, n=10)
        PL("tip", (0.02, 0.05, 0.05), at(pc, -0.175, sgn * 0.675), glow, b, bevel=0.006, emit=5)
    PL("riser", (0.05, 0.075, 0.2), at(pc, 0.0, 0.0), trim, b, bevel=0.02, rough=0.4, metal=0.5)
    LF("string", [at(pc, -0.175, 0.67) + (0.004, 0.004), at(pc, -0.175, -0.67) + (0.004, 0.004)], glow, b, ref=(1, 0, 0), per=1, lin=True, emit=3, n=6)
    CY("arrow", at(pc, -0.12, 0.055), at(pc, 0.62, 0.055), 0.008, 0.008, "#e8e2d0", b, rough=0.5, seg=6)
    SP("arrowhead", at(pc, 0.62, 0.055), at(pc, 0.72, 0.055), 0.022, glow, b, rough=0.3, metal=0.6, emit=3)
    for sdx in (0.02, -0.02):
        PL("fletch", (0.006, 0.07, 0.03), at(pc, -0.1, 0.055 + sdx * 0.0, sdx), "#ff4458", b, bevel=0.002, seg=1)

def orb_weapon(pc, b, core, ring, glow):
    BL("orb", 0.095, at(pc, 0.30, 0.10), core, b, rough=0.2, metal=0.0, emit=6, seg=22, rings=14)
    for i, rot in enumerate(((0, 0, 0), (math.pi / 2, 0, 0), (0, math.pi / 2, 0.4))):
        RG("orbring%d" % i, 0.15 + 0.02 * i, 0.007, at(pc, 0.30, 0.10), ring, b, rot=rot, emit=3, rough=0.3, metal=0.5)
    RG("handring", 0.06, 0.012, at(pc, 0.02, 0.0), ring, b, rot=(math.pi / 2, 0, 0), emit=2)
    for i in range(6):
        a = 2 * math.pi * i / 6
        SP("orbspike%d" % i, at(pc, 0.30 + math.cos(a) * 0.14, 0.10 + math.sin(a) * 0.14), at(pc, 0.30 + math.cos(a) * 0.20, 0.10 + math.sin(a) * 0.20), 0.016, glow, b, emit=4)

def katana(pc, b, steel, wrap, glow):
    d = V((0.05, -0.74, 0.67)).normalized(); o = V(pc)
    CY("tsuka", o - d * 0.13, o + d * 0.11, 0.021, 0.021, wrap, b, rough=0.7, metal=0.0, seg=8)
    RG("tsuba", 0.05, 0.007, tuple(o + d * 0.115), "#d9b24a", b, rot=(d.to_track_quat('Z', 'Y').to_euler()), rough=0.3, metal=0.8)
    CY("habaki", o + d * 0.12, o + d * 0.15, 0.019, 0.017, "#d9b24a", b, rough=0.3, metal=0.8, seg=8)
    CY("blade", o + d * 0.15, o + d * 0.92, 0.014, 0.011, steel, b, rough=0.15, metal=0.95, seg=4, sc=(0.45, 1, 1))
    SP("kissaki", o + d * 0.92, o + d * 1.0, 0.012, steel, b, rough=0.15, metal=0.95, seg=4)
    CY("edge_glow", o + d * 0.17, o + d * 0.88, 0.004, 0.004, glow, b, emit=5, seg=4, sc=(1, 1, 1))

def sprayer(pc, b, tank, dark, glow):
    PL("body", (0.09, 0.30, 0.1), at(pc, 0.14, 0.06), dark, b, bevel=0.025, rough=0.5, metal=0.4)
    CY("tank", at(pc, 0.05, 0.16), at(pc, 0.34, 0.16), 0.07, 0.07, tank, b, rough=0.2, metal=0.1, emit=1.5, seg=14)
    CY("needle", at(pc, 0.30, 0.06), at(pc, 0.72, 0.06), 0.014, 0.004, "#cfd6dc", b, rough=0.2, metal=0.9, seg=8)
    CY("nozzle", at(pc, 0.28, 0.06), at(pc, 0.36, 0.06), 0.035, 0.03, dark, b, rough=0.4, metal=0.5, seg=10)
    PL("handle", (0.05, 0.07, 0.13), at(pc, -0.01, -0.04), dark, b, bevel=0.02, rough=0.7, metal=0.1)
    RG("sring", 0.074, 0.01, at(pc, 0.20, 0.16), glow, b, rot=(math.pi / 2, 0, 0), emit=4)

def cannon(pc, b, col, dark, glow):
    PL("grip", (0.05, 0.08, 0.14), at(pc, -0.02, -0.045), dark, b, bevel=0.018, rough=0.7, metal=0.1, rot=(0.2, 0, 0))
    PL("body", (0.075, 0.30, 0.09), at(pc, 0.12, 0.06), col, b, bevel=0.025, rough=0.35, metal=0.7)
    CY("cbarrel", at(pc, 0.24, 0.07), at(pc, 0.62, 0.07), 0.034, 0.028, dark, b, rough=0.3, metal=0.8, seg=10)
    for z in (0.34, 0.44, 0.54):
        RG("coil", 0.044, 0.01, at(pc, z, 0.07), glow, b, rot=(math.pi / 2, 0, 0), emit=5)
    PL("wing", (0.12, 0.14, 0.015), at(pc, 0.12, 0.1), "#d9b24a", b, bevel=0.005, rot=(0, 0, 0), rough=0.4, metal=0.8)

# ---------- helter ----------
def huntress():
    pal = dict(suit="#1a2035", suit2="#10131c", skin="#d3a584", glove="#12141c", rough=0.65, metal=0.05)
    new_hero("huntress", pal, dict(shoulder=0.92, chest=0.94, waist=0.92, hip=1.03, arm=0.94, leg=0.98, depth=0.95))
    RD, WH, DK, GL = "#c0262d", "#e8e4dc", "#0f1118", "#7ff0ff"
    boots("#2a1517", DK, h=0.34, top=RD, glow=GL)
    greaves(WH, RD)
    thighs("#1d2438", RD, dark="#30241f")
    belt("#2a1517", "#d9b24a", pouches="#3a2a1f")
    chest_plate(WH, RD, glow=GL, w=0.94, d=0.95)
    pauldrons(RD, WH, size=0.85, spikes=0.0, layered=True)
    bracers("#2a1517", RD, glow=GL, size=0.92)
    cape("#a7202a", "#7a1820", z_top=1.50, length=1.15, w=0.17, flare=0.14)
    hood("#b3262c", "#0b0c10", glow=GL, size=1.0, tip=1.1)
    # hodeprydelse: to horn/antenner
    for s in (1, -1):
        SP("antenna", (0.07 * s, -0.01, 1.77), (0.13 * s, 0.06, 1.98), 0.016, WH, "Head", rough=0.3, metal=0.6, seg=6)
    # kogger
    CY("quiver", (0.08, 0.14, 1.12), (-0.07, 0.20, 1.66), 0.058, 0.052, "#3a2a1f", "Chest", rough=0.65, seg=10)
    RG("quiverband", 0.062, 0.01, (0.0, 0.17, 1.40), RD, "Chest", rot=(1.2, 0.2, 0))
    for i, o in enumerate((0.0, 0.03, -0.03, 0.015)):
        CY("qarrow%d" % i, (-0.07 + o, 0.20, 1.66), (-0.07 + o, 0.21, 1.78), 0.007, 0.007, "#e8e2d0", "Chest", rough=0.5, seg=6)
        SP("qfl%d" % i, (-0.07 + o, 0.21, 1.78), (-0.07 + o, 0.215, 1.83), 0.02, "#ff4458", "Chest", seg=4)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: bow(pc, b, "#2b1a14", "#c0262d", "#7ff0ff"))
    return finish_mesh("h6_huntress")

def bandit():
    pal = dict(suit="#2c2824", suit2="#1a1714", skin="#b98b6a", glove="#2a1d14", rough=0.78, metal=0.03)
    new_hero("bandit", pal, dict(shoulder=1.0, chest=1.0, depth=1.05, arm=1.0))
    CH, LN, TR, RDc, DK = "#221e1b", "#7a1f1f", "#b8863a", "#a3282a", "#0f0d0c"
    boots("#4a3020", DK, h=0.40, top="#2a1d14")
    for s, sd in sides():
        PL("spur_" + sd, (0.03, 0.05, 0.03), (0.12 * s, 0.075, 0.05), "#c8c8c8", "Foot." + sd, bevel=0.008, rough=0.3, metal=0.9)
    thighs("#2c2824", TR, dark="#3a2a1f")
    belt("#3a2a1f", TR, pouches="#4a3020", w=0.185)
    # skrått belte nr 2 med hylster
    PL("belt2", (0.36, 0.25, 0.04), (0, -0.03, 0.97), "#4a3020", "Hips", bevel=0.012, rough=0.7, metal=0.1, rot=(0, 0, 0.0))
    PL("holster", (0.06, 0.11, 0.16), (0.215, -0.03, 0.84), "#2a1d14", "UpperLeg.L", bevel=0.02, rough=0.7, metal=0.0)
    coat(CH, LN, hem=0.36, flare=1.15, w=1.05, collar=CH, trim=TR)
    bandolier("#4a3020", "#c9a25a")
    pauldrons("#3a2a1f", TR, size=0.9, layered=False)
    bracers("#3a2a1f", TR, size=0.95)
    scarf(RDc, z=1.56, up=0.02, tail=True)
    # maske over underansiktet + hatt
    BL("mask", 0.1, (0, -0.08, 1.645), RDc, "Head", sc=(0.98, 0.95, 0.62), rough=0.85, metal=0.0)
    PL("eyeband", (0.17, 0.06, 0.04), (0, -0.14, 1.71), "#1a1714", "Head", bevel=0.015, rough=0.8, metal=0.0)
    PL("eyeglow", (0.12, 0.014, 0.018), (0, -0.172, 1.71), "#ffb35a", "Head", bevel=0.004, seg=1, emit=6)
    CY("hat_crown", (0, -0.054, 1.745), (0, -0.054, 1.88), 0.112, 0.092, "#2b231d", "Head", rough=0.85, seg=18, bevel=0.01)
    CY("hat_brim", (0, -0.054, 1.752), (0, -0.054, 1.768), 0.27, 0.255, "#2b231d", "Head", rough=0.85, seg=24, bevel=0.006)
    RG("hat_band", 0.108, 0.014, (0, -0.054, 1.775), "#7a1f1f", "Head", rough=0.7, metal=0.0)
    SP("hat_feather", (0.09, -0.12, 1.8), (0.17, -0.16, 1.98), 0.02, "#d8d2c4", "Head", rough=0.8, metal=0.0, seg=5)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: shotgun(pc, b, "#9aa0aa", "#4a3020", "#ff7a2a"))
    # revolveren hviler i hylsteret på venstre lår
    PL("rev_grip", (0.04, 0.06, 0.09), (0.215, -0.03, 0.935), "#4a3020", "UpperLeg.L", bevel=0.015, rough=0.7, metal=0.0, rot=(0.0, 0.0, 0.0))
    PL("rev_hammer", (0.016, 0.03, 0.03), (0.215, 0.0, 0.99), "#9aa0aa", "UpperLeg.L", bevel=0.005, rough=0.3, metal=0.8)
    return finish_mesh("h6_bandit")

def mult():
    pal = dict(suit="#3b2a58", suit2="#1a1424", skin="#2a2236", glove="#1a1424", rough=0.45, metal=0.35)
    new_hero("mult", pal, dict(shoulder=1.55, chest=1.42, waist=1.3, hip=1.3, depth=1.35, arm=1.55, leg=1.4, hand=1.9, neck=1.6, head=0.7))
    PU, PU2, GN, DK = "#5a3f86", "#2e2046", "#7fe04a", "#120d18"
    boots("#2e2046", DK, h=0.30, top=PU, glow=GN, toe=0.1)
    for s, sd in sides():
        x = 0.12 * s
        PL("kneebox_" + sd, (0.16, 0.14, 0.14), (x, -0.13, 0.555), PU, "LowerLeg." + sd, bevel=0.04, rough=0.4, metal=0.5)
        PL("shinbox_" + sd, (0.15, 0.11, 0.30), (x, -0.135, 0.33), PU, "LowerLeg." + sd, bevel=0.04, rough=0.4, metal=0.5)
        PL("thighbox_" + sd, (0.16, 0.15, 0.3), (x + 0.02 * s, -0.12, 0.76), PU2, "UpperLeg." + sd, bevel=0.04, rough=0.4, metal=0.5)
        PL("thighgl_" + sd, (0.025, 0.012, 0.22), (x + 0.02 * s, -0.2, 0.76), GN, "UpperLeg." + sd, bevel=0.004, seg=1, emit=5)
    belt(DK, GN, y=-0.054, z=1.04, w=0.22, dy=0.15, glow=GN)
    chest_plate(PU, PU2, glow=GN, w=1.42, d=1.35, z0=1.22)
    for z in (1.10, 1.15, 1.20):
        PL("belly", (0.30, 0.03, 0.03), (0, -0.168, z), PU2, "Abdomen", bevel=0.01, rough=0.5, metal=0.4)
    pauldrons(PU2, GN, size=1.55, layered=True, glow=GN)
    # drum-underarmer
    for s, sd in sides():
        CY("drum_" + sd, (0.37 * s, -0.062, 1.424), (0.56 * s, -0.082, 1.424), 0.11, 0.1, PU, "LowerArm." + sd, rough=0.4, metal=0.5, seg=14, bevel=0.012)
        RG("drumrg_" + sd, 0.108, 0.015, (0.40 * s, -0.064, 1.424), GN, "LowerArm." + sd, rot=(0, math.pi / 2, 0), emit=4)
        RG("drumrg2_" + sd, 0.1, 0.012, (0.52 * s, -0.078, 1.424), PU2, "LowerArm." + sd, rot=(0, math.pi / 2, 0))
        BL("knuckle_" + sd, 0.075, (0.67 * s, -0.09, 1.424), PU2, "Wrist." + sd, sc=(1, 1.1, 1), rough=0.4, metal=0.5)
    # eksosrør og ryggpakke
    backpack(PU2, PU, w=0.44, h=0.38, d=0.2, z=1.34, glow=GN)
    for sx in (0.14, -0.14):
        CY("stack", (sx, 0.22, 1.18), (sx, 0.22, 1.82), 0.045, 0.04, "#24192e", "Chest", rough=0.4, metal=0.6, seg=10)
        RG("stackrg", 0.05, 0.012, (sx, 0.22, 1.78), GN, "Chest", emit=4)
    # hode: stor boks med ett lysende øye
    PL("head_box", (0.30, 0.25, 0.24), (0, -0.06, 1.69), PU, "Head", bevel=0.06, rough=0.35, metal=0.5)
    PL("head_top", (0.22, 0.2, 0.05), (0, -0.04, 1.83), PU2, "Head", bevel=0.02)
    RG("eye_rim", 0.075, 0.018, (0, -0.19, 1.69), PU2, "Head", rot=(math.pi / 2, 0, 0), rough=0.3, metal=0.7)
    BL("eye", 0.06, (0, -0.2, 1.69), GN, "Head", sc=(1, 0.5, 1), emit=7)
    for s in (1, -1):
        PL("side_vent", (0.025, 0.14, 0.1), (0.162 * s, -0.06, 1.69), DK, "Head", bevel=0.008)
    SP("antenna", (0.1, 0.0, 1.82), (0.12, 0.02, 2.05), 0.014, GN, "Head", emit=2, seg=6)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: nailgun(pc, b, "#5a3f86", "#1a1424", "#7fe04a"))
    return finish_mesh("h6_mult")

def engi():
    pal = dict(suit="#b84a1a", suit2="#22201e", skin="#c79270", glove="#2a2420", rough=0.7, metal=0.05)
    new_hero("engi", pal, dict(shoulder=1.05, chest=1.08, waist=1.05, hip=1.05, arm=1.08, leg=1.05, depth=1.1))
    OR, YL, DK, GL = "#d9601f", "#f2c230", "#1c1a18", "#8cf0ff"
    boots("#3a2c22", DK, h=0.30, top=YL)
    greaves(YL, "#3a2c22")
    thighs("#a3441a", YL, dark="#3a2c22")
    belt("#3a2c22", YL, pouches="#5a432e", w=0.185)
    for i, x in enumerate((-0.15, -0.08, 0.15)):
        PL("tool%d" % i, (0.03, 0.03, 0.16), (x, -0.16, 1.02 - 0.08), "#8d939c", "Hips", bevel=0.008, rough=0.3, metal=0.8)
    chest_plate("#c24f1c", YL, glow=GL, w=1.05, d=1.08)
    PL("chest_stripe", (0.30, 0.03, 0.03), (0, -0.215, 1.32), YL, "Chest", bevel=0.008)
    pauldrons(YL, "#3a2c22", size=1.0, layered=True)
    bracers("#3a2c22", YL, glow=GL, size=1.05)
    # stor ryggsekk med to minitårn
    backpack("#2b2a28", YL, w=0.46, h=0.46, d=0.24, z=1.32, glow=GL)
    for sx in (0.12, -0.12):
        CY("turret_base", (sx, 0.31, 1.58), (sx, 0.31, 1.66), 0.07, 0.06, YL, "Chest", rough=0.4, metal=0.5, seg=12)
        BL("turret_dome", 0.06, (sx, 0.31, 1.69), "#9aa0aa", "Chest", sc=(1, 1, 0.8), rough=0.3, metal=0.7)
        CY("turret_gun", (sx, 0.31, 1.69), (sx, 0.12, 1.69), 0.016, 0.014, DK, "Chest", rough=0.3, metal=0.8, seg=8)
    CY("dish_mast", (0, 0.30, 1.56), (0, 0.30, 1.96), 0.012, 0.012, "#9aa0aa", "Chest", rough=0.3, metal=0.8, seg=6)
    CY("dish", (0, 0.30, 1.96), (0, 0.30, 1.99), 0.07, 0.015, "#cfd6dc", "Chest", rough=0.3, metal=0.8, seg=14)
    # hjelm: gul med briller
    helmet(YL, "#3a2c22", "#0c1a1f", DK, GL, "visor", s=1.04)
    RG("goggle_L", 0.045, 0.012, (0.055, -0.18, 1.70), "#3a2c22", "Head", rot=(math.pi / 2, 0, 0))
    RG("goggle_R", 0.045, 0.012, (-0.055, -0.18, 1.70), "#3a2c22", "Head", rot=(math.pi / 2, 0, 0))
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: grenade_launcher(pc, b, "#a3441a", "#22201e", "#8cf0ff"))
    return finish_mesh("h6_engi")

def arti():
    pal = dict(suit="#ece8e6", suit2="#d6d0d0", skin="#e4baa2", glove="#ece8e6", rough=0.5, metal=0.1, sleeve="#ece8e6", legs="#ece8e6")
    new_hero("arti", pal, dict(shoulder=0.9, chest=0.93, waist=0.88, hip=0.98, arm=0.9, leg=0.94, depth=0.92))
    WH, RD, GD, DK = "#f1eeea", "#c4262e", "#d9b24a", "#2a1517"
    # lårhøye hvite støvler med røde hæler
    for s, sd in sides():
        x = 0.12 * s
        CY("shaft_" + sd, (x, -0.075, 0.46), (x, -0.062, 0.09), 0.07, 0.056, WH, "LowerLeg." + sd, rough=0.45, bevel=0.01)
        PL("foot_" + sd, (0.11, 0.32, 0.075), (x, -0.14, 0.05), WH, "Foot." + sd, bevel=0.035)
        BL("toe_" + sd, 0.055, (x, -0.28, 0.05), WH, "Foot." + sd, sc=(1, 1.3, 0.7))
        PL("heel_" + sd, (0.04, 0.04, 0.09), (x, 0.03, 0.045), RD, "Foot." + sd, bevel=0.01)
        PL("sole_" + sd, (0.12, 0.34, 0.02), (x, -0.13, 0.012), RD, "Foot." + sd, bevel=0.008)
        PL("knee_pl_" + sd, (0.09, 0.05, 0.16), (x, -0.135, 0.52), GD, "LowerLeg." + sd, bevel=0.02, rough=0.35, metal=0.8)
        SP("heel_spk_" + sd, (x, -0.11, 0.1), (x, -0.16, 0.0), 0.018, GD, "Foot." + sd, metal=0.8)
        PL("thigh_pl_" + sd, (0.06, 0.05, 0.2), (x, -0.125, 0.78), RD, "UpperLeg." + sd, bevel=0.015)
    skirt(RD, WH, hem=0.58, flare=1.25, z0=1.1, layers=2)
    belt("#7a1820", GD, pouches=None, w=0.17, dy=0.115, y=-0.05, z=1.08)
    chest_plate(WH, RD, glow="#ff5a8a", w=0.9, d=0.9, z0=1.24, z1=1.47)
    PL("corset", (0.22, 0.03, 0.2), (0, -0.152, 1.16), RD, "Torso", bevel=0.02, rough=0.6)
    for sx, sd in ((1, "L"), (-1, "R")):
        # puffermer
        BL("puff_" + sd, 0.09, (0.22 * sx, -0.055, 1.45), WH, "UpperArm." + sd, sc=(1.1, 1, 1), rough=0.8, metal=0.0)
        BL("puff2_" + sd, 0.08, (0.3 * sx, -0.058, 1.424), WH, "UpperArm." + sd, sc=(1.1, 1, 1), rough=0.8, metal=0.0)
        BL("bow_" + sd, 0.04, (0.45 * sx, -0.07, 1.424), RD, "LowerArm." + sd, sc=(1.3, 0.8, 1), rough=0.6, metal=0.0)
        SP("fan_" + sd, (0.3 * sx, -0.06, 1.55), (0.42 * sx, -0.07, 1.68), 0.03, GD, "UpperArm." + sd, rough=0.3, metal=0.8, seg=4)
        SP("fan2_" + sd, (0.24 * sx, -0.06, 1.55), (0.33 * sx, -0.1, 1.74), 0.026, GD, "UpperArm." + sd, rough=0.3, metal=0.8, seg=4)
    # slør
    cape("#f4dede", "#f4dede", z_top=1.48, length=1.25, w=0.21, flare=0.16, y=0.08)
    # hår og krone
    BL("hair", 0.115, (0, -0.036, 1.68), "#eac9a2", "Head", sc=(1.03, 1.15, 1.08), rough=0.6, metal=0.0, seg=20, rings=14)
    BL("fringe", 0.06, (0, -0.13, 1.76), "#eac9a2", "Head", sc=(1.7, 0.6, 0.6), rough=0.6, metal=0.0)
    CY("crown", (0, -0.06, 1.77), (0, -0.06, 1.89), 0.1, 0.075, RD, "Head", rough=0.5, metal=0.1, seg=18, bevel=0.01)
    for i in range(7):
        a = 2 * math.pi * i / 7
        SP("crown_sp%d" % i, (math.cos(a) * 0.09, -0.06 + math.sin(a) * 0.09, 1.88), (math.cos(a) * 0.12, -0.06 + math.sin(a) * 0.12, 2.0), 0.014, GD, "Head", rough=0.3, metal=0.8, seg=5)
    BL("gem", 0.02, (0, -0.158, 1.83), "#ff5a8a", "Head", emit=6)
    PL("eyes_mark", (0.11, 0.01, 0.014), (0, -0.157, 1.7), "#ff5a8a", "Head", bevel=0.003, seg=1, emit=3)
    RG("halo", 0.2, 0.01, (0, 0.14, 1.78), "#ff9ac0", "Head", rot=(1.2, 0, 0), emit=3)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: orb_weapon(pc, b, "#ff5a8a", "#ffe6ef", "#ff9ac0"))
    return finish_mesh("h6_arti")

def merc():
    pal = dict(suit="#1b1d23", suit2="#101216", skin="#9c7a63", glove="#14161a", rough=0.7, metal=0.1)
    new_hero("merc", pal, dict(shoulder=1.0, chest=1.02, waist=0.95, depth=1.0, arm=0.98, leg=1.0))
    CT, LN, GR, CY_, DK = "#15171c", "#8c1c1c", "#3a3f48", "#6ff3ff", "#0b0c0f"
    boots("#1b1d23", DK, h=0.34, top=GR, glow=CY_)
    greaves("#262a32", CY_)
    thighs("#1b1d23", GR, dark="#262a32")
    belt("#262a32", CY_, pouches="#1b1d23", glow=CY_)
    coat(CT, LN, hem=0.30, flare=1.35, w=1.0, collar=CT, trim=CY_)
    chest_plate("#262a32", GR, glow=CY_, w=0.98, d=1.0, z0=1.22)
    # skulder: stor høyre pauldron
    BL("paul_R", 0.13, (-0.215, -0.05, 1.48), "#262a32", "UpperArm.R", sc=(1.2, 1.1, 0.75), rough=0.35, metal=0.5)
    PL("paul_R2", (0.2, 0.18, 0.04), (-0.25, -0.05, 1.53), GR, "UpperArm.R", bevel=0.02, rot=(0, 0.3, 0), metal=0.5)
    BL("paul_L", 0.1, (0.205, -0.05, 1.475), "#262a32", "UpperArm.L", sc=(1.1, 1.0, 0.7), rough=0.35, metal=0.5)
    bracers("#262a32", CY_, glow=CY_, size=1.0)
    # cyber-arm: venstre underarm
    LF("cyberarm", [(0.35, -0.060, 1.424, 0.056, 0.056), (0.45, -0.067, 1.424, 0.05, 0.05), (0.55, -0.082, 1.424, 0.044, 0.044)], "#6d727c", "LowerArm.L", ref=(0, 1, 0), per=2, power=2.6, rough=0.3, metal=0.8)
    PL("cyber_gl", (0.2, 0.012, 0.014), (0.46, -0.115, 1.424), CY_, "LowerArm.L", bevel=0.003, seg=1, emit=6)
    hood("#14161b", "#050608", glow=CY_, size=1.04, tip=0.7)
    # maske
    PL("mask", (0.15, 0.06, 0.1), (0, -0.14, 1.64), "#262a32", "Head", bevel=0.03, rough=0.4, metal=0.5)
    for i in range(3):
        PL("mask_ln%d" % i, (0.1, 0.01, 0.008), (0, -0.175, 1.61 + i * 0.022), CY_, "Head", bevel=0.002, seg=1, emit=4)
    scarf("#8c1c1c", z=1.55, tail=True)
    wpn("R", 'CharacterArmature|Idle_Sword.004', 1, lambda pc, b: katana(pc, b, "#cdd5df", "#1b1d23", CY_))
    return finish_mesh("h6_merc")

def rex():
    pal = dict(suit="#46662c", suit2="#2b4019", skin="#5f8a35", glove="#3a2a1a", rough=0.85, metal=0.0, sleeve="#4f7330", legs="#3a5522")
    new_hero("rex", pal, dict(shoulder=1.15, chest=1.15, waist=1.05, depth=1.12, arm=1.25, leg=0.92, hand=1.5, nohead=True, neck=0.9))
    BR, BR2, MO, RD, YL = "#6b4524", "#3a2814", "#5f8a35", "#c4262e", "#ffd34a"
    for s, sd in sides():
        x = 0.12 * s
        CY("root_" + sd, (x, -0.075, 0.30), (x, -0.062, 0.09), 0.068, 0.058, BR2, "LowerLeg." + sd, rough=0.9, bevel=0.01)
        PL("foot_" + sd, (0.12, 0.32, 0.09), (x, -0.135, 0.05), BR2, "Foot." + sd, bevel=0.04, rough=0.9, metal=0.0)
        for i in (-1, 0, 1):
            SP("toe_%s_%d" % (sd, i), (x + i * 0.04, -0.27, 0.05), (x + i * 0.07, -0.40, 0.02), 0.026, BR, "Foot." + sd, rough=0.8, metal=0.0, seg=5)
        PL("bark_th_" + sd, (0.12, 0.1, 0.24), (x + 0.012 * s, -0.115, 0.76), BR, "UpperLeg." + sd, bevel=0.04, rough=0.9, metal=0.0)
        PL("bark_sh_" + sd, (0.11, 0.08, 0.26), (x, -0.125, 0.34), BR2, "LowerLeg." + sd, bevel=0.04, rough=0.9, metal=0.0)
        BL("knee_nub_" + sd, 0.06, (x, -0.125, 0.55), BR, "LowerLeg." + sd, rough=0.9, metal=0.0)
        SP("knee_thorn_" + sd, (x, -0.16, 0.56), (x, -0.27, 0.6), 0.025, "#e8e0c0", "LowerLeg." + sd, rough=0.7, metal=0.0, seg=5)
    belt("#3a2814", BR, w=0.18)
    chest_plate(BR, MO, glow=RD, w=1.1, d=1.1, z0=1.22, power=2.6)
    for i, z in enumerate((1.12, 1.18, 1.24)):
        PL("barkband%d" % i, (0.24 - 0.01 * i, 0.04, 0.04), (0, -0.155, z), BR2, "Torso", bevel=0.015, rough=0.9, metal=0.0)
    for s, sd in sides():
        BL("paul_" + sd, 0.115, (0.215 * s, -0.052, 1.48), BR, "UpperArm." + sd, sc=(1.2, 1.0, 0.8), rough=0.9, metal=0.0)
        for i in range(3):
            SP("thorn_%s_%d" % (sd, i), (0.2 * s + 0.05 * i * s, -0.05, 1.53), (0.24 * s + 0.07 * i * s, -0.05, 1.53 + 0.14 + 0.03 * i), 0.026, "#e8e0c0", "UpperArm." + sd, rough=0.7, metal=0.0, seg=5)
        LF("vine_" + sd, [(0.15 * s, -0.09, 1.45, 0.02, 0.02), (0.27 * s, -0.115, 1.40, 0.02, 0.02), (0.40 * s, -0.10, 1.46, 0.02, 0.02), (0.52 * s, -0.12, 1.40, 0.02, 0.02)], "#3d6b24", ('skin', ["UpperArm." + sd, "LowerArm." + sd]), ref=(0, 1, 0), per=3, rough=0.7, n=8)
        LF("bracerw_" + sd, [(0.36 * s, -0.060, 1.424, 0.065, 0.065), (0.46 * s, -0.068, 1.424, 0.062, 0.062), (0.55 * s, -0.083, 1.424, 0.05, 0.05)], BR2, "LowerArm." + sd, ref=(0, 1, 0), per=2, power=2.4, rough=0.9)
        for i in range(2):
            SP("claw_%s_%d" % (sd, i), (0.70 * s, -0.09 + i * 0.04 - 0.02, 1.43), (0.84 * s, -0.09 + i * 0.05 - 0.025, 1.44), 0.018, "#e8e0c0", "Wrist." + sd, rough=0.5, metal=0.0, seg=5)
    # blomsterhode
    flower_head(RD, "#7a1820", "#3d6b24", n=10, r=0.24, glow=YL)
    for i in range(5):
        a = math.pi * (0.3 + 0.4 * i)
        BL("leaf%d" % i, 0.06, (math.cos(a) * 0.1, 0.02, 1.58 + 0.01 * i), "#3d6b24", "Head", sc=(0.5, 0.2, 1.8), rough=0.6, metal=0.0, rot=(0, 0, a))
    # ryggranke / rot-ryggsekk
    backpack(BR2, BR, w=0.34, h=0.38, d=0.14, z=1.30)
    for i in range(3):
        CY("rootback%d" % i, (0.0 + 0.08 * (i - 1), 0.2, 1.45), (0.16 * (i - 1), 0.35, 1.1 - 0.1 * i), 0.04, 0.012, "#3d6b24", "Chest", rough=0.8, seg=6)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: sprayer(pc, b, "#a8ff7a", "#3a2814", "#7fe04a"))
    return finish_mesh("h6_rex")

def loader():
    pal = dict(suit="#262a30", suit2="#14161a", skin="#7a5c4a", glove="#1a1c20", rough=0.5, metal=0.4)
    new_hero("loader", pal, dict(shoulder=1.32, chest=1.3, waist=1.12, hip=1.15, arm=1.4, leg=1.2, depth=1.22, hand=2.1, neck=1.2, head=0.85))
    YL, DK, GR, GL = "#f0b21a", "#101215", "#4a5058", "#ffd34a"
    boots("#262a30", DK, h=0.32, top=YL, glow=GL, toe=0.1)
    greaves(YL, GR)
    thighs("#33383f", YL, dark=DK)
    belt(DK, YL, pouches="#33383f", w=0.2, dy=0.14)
    for z in (1.10, 1.145):
        PL("abs_pl", (0.26, 0.03, 0.035), (0, -0.162, z), GR, "Abdomen", bevel=0.01)
    chest_plate("#33383f", YL, glow=GL, w=1.3, d=1.2, z0=1.2)
    for i in range(4):
        PL("hazard%d" % i, (0.05, 0.02, 0.2), (0.16 - i * 0.11, -0.232, 1.31), YL, "Chest", bevel=0.005, rot=(0, 0, 0.5), rough=0.5)
    for s, sd in sides():
        PL("paulbox_" + sd, (0.22, 0.24, 0.12), (0.26 * s, -0.052, 1.50), "#33383f", "UpperArm." + sd, bevel=0.04, rough=0.4, metal=0.5)
        PL("paulstripe_" + sd, (0.22, 0.06, 0.03), (0.26 * s, -0.17, 1.52), YL, "UpperArm." + sd, bevel=0.008)
        BL("pauld_" + sd, 0.12, (0.2 * s, -0.052, 1.43), "#262a32", "UpperArm." + sd, sc=(1.1, 1.0, 1.0), metal=0.5)
        # hydraulikk
        CY("piston_" + sd, (0.17 * s, -0.115, 1.38), (0.34 * s, -0.115, 1.35), 0.018, 0.018, "#cfd6dc", "UpperArm." + sd, rough=0.2, metal=0.9, seg=8)
        CY("pistonc_" + sd, (0.30 * s, -0.115, 1.355), (0.40 * s, -0.115, 1.34), 0.03, 0.03, GR, "LowerArm." + sd, rough=0.4, metal=0.6, seg=8)
        # gauntlet: stor kule + knoker
        LF("gaunt_" + sd, [(0.38 * s, -0.062, 1.424, 0.1, 0.1), (0.47 * s, -0.07, 1.424, 0.095, 0.095), (0.56 * s, -0.082, 1.424, 0.09, 0.09)], "#33383f", "LowerArm." + sd, ref=(0, 1, 0), per=2, power=2.5, rough=0.35, metal=0.55)
        PL("gauntstripe_" + sd, (0.04, 0.2, 0.2), (0.43 * s, -0.066, 1.424), YL, "LowerArm." + sd, bevel=0.01)
        BL("fist_" + sd, 0.1, (0.68 * s, -0.09, 1.424), "#262a32", "Wrist." + sd, sc=(1.05, 1.0, 1.0), rough=0.35, metal=0.6)
        for i in range(4):
            PL("kn_%s_%d" % (sd, i), (0.04, 0.034, 0.04), (0.745 * s, -0.12 + i * 0.03, 1.424), YL, "Wrist." + sd, bevel=0.01, rough=0.4, metal=0.5)
    # hjelm med T-visir
    helmet("#33383f", YL, "#0b0c0e", DK, GL, "tac", s=1.1)
    PL("tvisor", (0.03, 0.05, 0.16), (0, -0.168, 1.66), "#0b0c0e", "Head", bevel=0.01)
    backpack("#262a32", YL, w=0.46, h=0.4, d=0.18, z=1.32, glow=GL)
    for sx in (0.12, -0.12):
        CY("exh", (sx, 0.26, 1.2), (sx, 0.26, 1.62), 0.035, 0.03, GR, "Chest", rough=0.4, metal=0.7, seg=8)
    return finish_mesh("h6_loader")

def acrid():
    pal = dict(suit="#4b6e2a", suit2="#3a5520", skin="#4b6e2a", glove="#3a5520", rough=0.75, metal=0.0, sleeve="#4b6e2a", legs="#3a5520")
    new_hero("acrid", pal, dict(shoulder=1.12, chest=1.2, waist=1.0, hip=1.12, depth=1.2, arm=1.35, leg=1.2, hand=1.7, nohead=True, noneck=True))
    GN, GN2, BEL, SPK, ACID = "#4b6e2a", "#32491a", "#cbb878", "#c4452a", "#9aff2a"
    # fremoverbøyd kropp: hode forskjøvet fremover; tykk nakke
    LF("neck_thick", [(0, -0.05, 1.46, 0.11, 0.1), (0, -0.1, 1.56, 0.085, 0.085), (0, -0.16, 1.62, 0.08, 0.08)], GN, ('skin', ["Chest", "Neck", "Head"]), per=3, rough=0.8)
    LF("snout", [(0, -0.15, 1.63, 0.082, 0.085), (0, -0.28, 1.61, 0.072, 0.065), (0, -0.40, 1.585, 0.062, 0.05), (0, -0.50, 1.57, 0.052, 0.04), (0, -0.54, 1.57, 0.03, 0.025)], GN, "Head", ref=(1, 0, 0), per=3, rough=0.75, n=14)
    LF("jaw", [(0, -0.14, 1.575, 0.07, 0.04), (0, -0.28, 1.545, 0.062, 0.03), (0, -0.42, 1.54, 0.05, 0.026), (0, -0.50, 1.55, 0.034, 0.02)], BEL, "Head", ref=(1, 0, 0), per=3, rough=0.7, n=12)
    for i in range(6):
        t = i / 5
        for s in (1, -1):
            SP("tooth_t%d_%d" % (i, s), (0.04 * s * (1 - 0.4 * t), -0.2 - 0.3 * t, 1.575), (0.04 * s * (1 - 0.4 * t), -0.2 - 0.3 * t, 1.545), 0.009, "#f1ead0", "Head", rough=0.5, metal=0.0, seg=4)
    BL("nostril_L", 0.014, (0.02, -0.535, 1.585), "#16210c", "Head")
    BL("nostril_R", 0.014, (-0.02, -0.535, 1.585), "#16210c", "Head")
    for s in (1, -1):
        BL("eyebump", 0.04, (0.06 * s, -0.19, 1.69), GN2, "Head", sc=(1, 1.2, 1), rough=0.8, metal=0.0)
        BL("eye", 0.022, (0.065 * s, -0.215, 1.695), ACID, "Head", emit=5, seg=8, rings=6)
        SP("hornc", (0.06 * s, -0.1, 1.7), (0.08 * s, -0.04, 1.84), 0.028, SPK, "Head", rough=0.5, metal=0.0, seg=6)
    BL("acid_drop", 0.02, (0, -0.52, 1.52), ACID, "Head", emit=6, seg=8, rings=6)
    # buk og rygg
    PL("belly", (0.22, 0.05, 0.3), (0, -0.168, 1.2), BEL, "Torso", bevel=0.05, rough=0.8, metal=0.0)
    for i in range(5):
        PL("beltband%d" % i, (0.2 - 0.01 * i, 0.012, 0.012), (0, -0.196, 1.08 + 0.06 * i), "#a79760", "Torso", bevel=0.003, seg=1, rough=0.8)
    spine_spikes(SPK, n=8, z0=1.55, z1=1.0, size=0.15, y=0.06)
    for s, sd in sides():
        BL("shoulder_" + sd, 0.13, (0.22 * s, -0.052, 1.46), GN2, "UpperArm." + sd, sc=(1.2, 1.1, 0.95), rough=0.8, metal=0.0)
        for i in range(3):
            SP("sh_sp_%s_%d" % (sd, i), (0.2 * s + 0.04 * i * s, -0.05, 1.54), (0.22 * s + 0.07 * i * s, -0.05, 1.54 + 0.15 - 0.02 * i), 0.03, SPK, "UpperArm." + sd, rough=0.5, metal=0.0, seg=6)
        for i in range(3):
            SP("claw_%s_%d" % (sd, i), (0.71 * s, -0.09 + i * 0.035 - 0.035, 1.43), (0.88 * s, -0.09 + i * 0.045 - 0.045, 1.44), 0.02, "#efe6c4", "Wrist." + sd, rough=0.4, metal=0.0, seg=5)
        SP("elbow_sp_" + sd, (0.34 * s, -0.04, 1.47), (0.34 * s, 0.04, 1.58), 0.026, SPK, "LowerArm." + sd, rough=0.5, metal=0.0, seg=5)
        # lår-plater og klør på fot
        BL("thigh_" + sd, 0.1, (0.12 * s + 0.01 * s, -0.08, 0.80), GN2, "UpperLeg." + sd, sc=(1, 1.1, 1.5), rough=0.8, metal=0.0)
        for i in (-1, 0, 1):
            SP("toe_%s_%d" % (sd, i), (0.12 * s + i * 0.035, -0.28, 0.05), (0.12 * s + i * 0.06, -0.42, 0.02), 0.026, "#efe6c4", "Foot." + sd, rough=0.5, metal=0.0, seg=5)
        PL("foot_" + sd, (0.14, 0.34, 0.1), (0.12 * s, -0.14, 0.055), GN2, "Foot." + sd, bevel=0.045, rough=0.8, metal=0.0)
        BL("toeb_" + sd, 0.07, (0.12 * s, -0.27, 0.06), GN2, "Foot." + sd, sc=(1.1, 1.2, 0.8), rough=0.8, metal=0.0)
    tail(GN, SPK, length=1.0, thick=0.11)
    # flekker
    import random
    rnd = random.Random(5)
    for i in range(22):
        x = rnd.uniform(-0.18, 0.18); z = rnd.uniform(0.7, 1.45)
        BL("scale%d" % i, 0.03, (x, -0.16 if z > 1.1 else -0.1, z), GN2, "Torso" if z > 1.1 else "UpperLeg." + ("L" if x > 0 else "R"), sc=(1, 0.5, 1), rough=0.8, metal=0.0, seg=8, rings=6)
    return finish_mesh("h6_acrid")

def captain():
    pal = dict(suit="#1d2742", suit2="#101828", skin="#b48b6e", glove="#ececf0", rough=0.62, metal=0.1)
    new_hero("captain", pal, dict(shoulder=1.03, chest=1.04, depth=1.02))
    NV, NV2, GD, WH, GL = "#233657", "#101828", "#d9b24a", "#ececf0", "#5ab8ff"
    boots("#101828", "#06080e", h=0.40, top=GD)
    thighs("#1d2742", GD)
    belt("#101828", GD, pouches=None, w=0.18)
    PL("sash", (0.5, 0.3, 0.07), (0, -0.045, 1.08), "#7a1820", "Hips", bevel=0.02, rough=0.7, metal=0.0)
    coat(NV, "#0c1220", hem=0.30, flare=1.1, w=1.02, collar=NV, trim=GD)
    chest_plate("#2b3f68", GD, glow=GL, w=1.02, d=1.02, z0=1.24)
    for i in range(4):
        PL("button%d" % i, (0.018, 0.012, 0.018), (0.05 if i % 2 else -0.05, -0.23, 1.36 - 0.05 * (i // 2) * 2 + 0.0 * i), GD, "Chest", bevel=0.004, rough=0.3, metal=0.9)
    for s, sd in sides():
        PL("epaulette_" + sd, (0.17, 0.12, 0.035), (0.215 * s, -0.052, 1.49), GD, "UpperArm." + sd, bevel=0.012, rot=(0, -0.2 * s, 0), rough=0.3, metal=0.8)
        for i in range(5):
            CY("fringe_%s_%d" % (sd, i), (0.3 * s - 0.04 * i * s * 0.5, -0.1 + i * 0.025, 1.48), (0.3 * s - 0.04 * i * s * 0.5, -0.1 + i * 0.025, 1.42), 0.006, 0.006, GD, "UpperArm." + sd, rough=0.3, metal=0.8, seg=4)
        PL("cuff_" + sd, (0.1, 0.12, 0.1), (0.5 * s, -0.075, 1.424), GD, "LowerArm." + sd, bevel=0.02, rough=0.3, metal=0.8)
        RG("cuffring_" + sd, 0.055, 0.01, (0.545 * s, -0.082, 1.424), GL, "LowerArm." + sd, rot=(0, math.pi / 2, 0), emit=4)
    cape("#17223a", "#17223a", z_top=1.48, length=0.95, w=0.2, flare=0.08, y=0.06)
    # skyggelue
    CY("cap_crown", (0, -0.054, 1.745), (0, -0.054, 1.85), 0.12, 0.13, NV2, "Head", rough=0.7, seg=20, bevel=0.01)
    CY("cap_band", (0, -0.054, 1.752), (0, -0.054, 1.785), 0.123, 0.123, GD, "Head", rough=0.3, metal=0.8, seg=20)
    PL("cap_peak", (0.25, 0.14, 0.02), (0, -0.2, 1.775), "#06080e", "Head", bevel=0.01, rot=(0.15, 0, 0), rough=0.3, metal=0.5)
    BL("cap_badge", 0.03, (0, -0.172, 1.82), GD, "Head", sc=(1, 0.4, 1), rough=0.3, metal=0.9)
    # ansiktsvisir
    PL("shades", (0.19, 0.04, 0.045), (0, -0.157, 1.69), "#060810", "Head", bevel=0.015, rough=0.1, metal=0.7)
    PL("shades_gl", (0.15, 0.01, 0.014), (0, -0.178, 1.69), GL, "Head", bevel=0.003, seg=1, emit=6)
    PL("chin_strap", (0.12, 0.05, 0.03), (0, -0.14, 1.605), GD, "Head", bevel=0.01, metal=0.8)
    wpn("R", GUNPOSE[0], GUNPOSE[1], lambda pc, b: vulcan(pc, b, "#2b3f68", "#101828", "#5ab8ff"))
    return finish_mesh("h6_captain")

HEROES = ["commando", "huntress", "bandit", "mult", "engi", "arti", "merc", "rex", "loader", "acrid", "captain"]
