# Fimbulnatt v7: kvinnelige helter. Egen kroppsbygning (timeglass-silhuett, slanke lemmer, ansikt, hår, formsydde plagg).
# Krever fn_hero6.py + fn_h6_parts.py + fn_h6_heroes.py (våpenbyggere) kjørt i samme namespace.
import math
V = Vector

# ---------- kroppsprofil ----------
def _torso_secs(s):
    h, w, b, sh = s["hip"], s["waist"], s["bust"], s["shoulder"]
    return [
        (0, -0.052, 0.86, 0.095 * h, 0.075),
        (0, -0.054, 0.92, 0.138 * h, 0.098),
        (0, -0.054, 0.98, 0.168 * h, 0.108),
        (0, -0.050, 1.06, 0.146 * h, 0.098),
        (0, -0.047, 1.15, 0.106 * w, 0.080),
        (0, -0.046, 1.23, 0.114 * w, 0.085),
        (0, -0.046, 1.31, 0.136, 0.097),
        (0, -0.047, 1.38, 0.150 * b, 0.106),
        (0, -0.046, 1.44, 0.160 * sh, 0.097),
        (0, -0.045, 1.49, 0.122 * sh, 0.076),
        (0, -0.044, 1.53, 0.060, 0.056),
    ]

_TS = []   # siste torso-seksjoner (for band())

def _tor(z):
    for i in range(len(_TS) - 1):
        a, b = _TS[i], _TS[i + 1]
        if a[2] <= z <= b[2]:
            t = (z - a[2]) / (b[2] - a[2])
            return (a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t, a[1] + (b[1] - a[1]) * t)
    a = _TS[-1]; return (a[3], a[4], a[1])

HEADS = [(1.585, 0.040, 0.046, -0.047), (1.615, 0.060, 0.070, -0.050), (1.645, 0.082, 0.092, -0.052), (1.69, 0.092, 0.104, -0.053),
         (1.74, 0.090, 0.100, -0.054), (1.79, 0.060, 0.072, -0.054), (1.805, 0.020, 0.024, -0.054)]

def fy(z):
    """y til ansiktsflata (fremst) i høyde z."""
    for i in range(len(HEADS) - 1):
        a, b = HEADS[i], HEADS[i + 1]
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0])
            return (a[3] + (b[3] - a[3]) * t) - (a[2] + (b[2] - a[2]) * t)
    return -0.16

def build_body_f(P, sp=None):
    s = dict(shoulder=1.0, bust=1.0, waist=1.0, hip=1.0, arm=1.0, leg=1.0, head=1.0, hand=1.0)
    if sp: s.update(sp)
    suit = P["suit"]; skin = P.get("skin", "#e0b394")
    legs_c = P.get("legs", suit); sleeve_c = P.get("sleeve", suit); glove_c = P.get("glove", skin)
    rough = P.get("rough", 0.55); metal = P.get("metal", 0.05)
    secs = _torso_secs(s); _TS[:] = secs
    LF("torso", secs, suit, ('skin', ["Hips", "Abdomen", "Torso", "Chest", "Neck"]), ref=(1, 0, 0), per=5, power=2.1, rough=rough, metal=metal, n=28)
    for sg in (1, -1):
        BL("bust", 0.050 * s["bust"], (0.058 * sg, -0.122, 1.372), suit, "Chest", sc=(1.0, 0.95, 1.0), rough=rough, metal=metal, seg=24, rings=16)
    LF("neck", [(0, -0.043, 1.50, 0.040, 0.040), (0, -0.045, 1.58, 0.036, 0.038), (0, -0.046, 1.64, 0.036, 0.038)], skin, ('skin', ["Chest", "Neck", "Head"]), per=2, rough=0.7, n=12)
    a = s["arm"]
    for sg, sd in ((1, "L"), (-1, "R")):
        sl = [(0.14 * sg, -0.060, 1.424, 0.050 * a, 0.052 * a), (0.20 * sg, -0.060, 1.424, 0.046 * a, 0.047 * a),
              (0.27 * sg, -0.058, 1.424, 0.040 * a, 0.040 * a), (0.335 * sg, -0.057, 1.424, 0.034 * a, 0.034 * a),
              (0.40 * sg, -0.060, 1.424, 0.034 * a, 0.034 * a), (0.48 * sg, -0.070, 1.424, 0.029 * a, 0.029 * a),
              (0.56 * sg, -0.084, 1.424, 0.025 * a, 0.025 * a)]
        LF("sleeve_" + sd, sl, sleeve_c, ('skin', ["Chest", "UpperArm." + sd, "LowerArm." + sd, "Wrist." + sd]), ref=(0, 1, 0), per=5, rough=rough, metal=metal, cap1=False, n=20)
        k = s["hand"]
        hand = [(0.555 * sg, -0.084, 1.424, 0.027 * k, 0.025 * k), (0.590 * sg, -0.087, 1.424, 0.034 * k, 0.029 * k), (0.640 * sg, -0.090, 1.424, 0.036 * k, 0.031 * k),
                (0.690 * sg, -0.090, 1.424, 0.031 * k, 0.027 * k), (0.725 * sg, -0.090, 1.424, 0.019 * k, 0.018 * k)]
        LF("hand_" + sd, hand, glove_c, "Wrist." + sd, ref=(0, 1, 0), per=2, power=2.3, rough=0.55, metal=0.05, n=12)
    l = s["leg"]
    for sg, sd in ((1, "L"), (-1, "R")):
        x = 0.115 * sg
        lg = [(x, -0.052, 0.99, 0.098 * l, 0.098 * l), (x, -0.056, 0.88, 0.090 * l, 0.092 * l), (x * 0.99, -0.064, 0.72, 0.074 * l, 0.078 * l),
              (x * 0.97, -0.080, 0.56, 0.052 * l, 0.056 * l), (x * 0.97, -0.082, 0.43, 0.054 * l, 0.058 * l), (x * 0.98, -0.070, 0.27, 0.039 * l, 0.043 * l),
              (x, -0.063, 0.12, 0.031 * l, 0.034 * l)]
        LF("leg_" + sd, lg, legs_c, ('skin', ["Hips", "UpperLeg." + sd, "LowerLeg." + sd, "Foot." + sd]), ref=(1, 0, 0), per=5, rough=rough, metal=metal, cap1=False, n=22)
    h = s["head"]
    LF("head", [(0, c, z, rx * h, ry * h) for (z, rx, ry, c) in HEADS], skin, "Head", ref=(1, 0, 0), per=6, rough=0.55, n=32)

# ---------- ansikt ----------
def face(eye="#3b7a9e", lip="#b8445e", brow="#2a1d18", lash="#150f10", z=1.693, spread=0.036, skin="#e0b394", size=1.0, glow=None, makeup=None):
    for sg in (1, -1):
        yf = fy(z)
        BL("sclera", 0.0185 * size, (spread * sg, yf + 0.004, z), "#f4f1f0", "Head", sc=(1.2, 0.45, 0.85), rough=0.25, metal=0.0, seg=20, rings=12)
        BL("iris", 0.0140 * size, (spread * sg, yf - 0.0015, z - 0.001), eye, "Head", sc=(1.0, 0.35, 1.0), rough=0.2, metal=0.0, emit=glow or 0.0, seg=20, rings=12)
        BL("irisrim", 0.0150 * size, (spread * sg, yf - 0.0005, z - 0.001), "#1a1020", "Head", sc=(1.0, 0.3, 1.0), rough=0.3, metal=0.0, seg=20, rings=12)
        BL("iris2", 0.0128 * size, (spread * sg, yf - 0.0021, z - 0.001), eye, "Head", sc=(1.0, 0.3, 1.0), rough=0.2, metal=0.0, emit=glow or 0.0, seg=20, rings=12)
        BL("pupil", 0.0066 * size, (spread * sg, yf - 0.0050, z - 0.001), "#06070a", "Head", sc=(1.0, 0.3, 1.0), rough=0.2, metal=0.0)
        BL("catch", 0.0034 * size, (spread * sg + 0.0045 * sg, yf - 0.0075, z + 0.0045), "#ffffff", "Head", sc=(1, 0.3, 1), rough=0.1, metal=0.0, emit=3)
        # øvre øyelokk (hud) + øyevipper
        PL("lash", (0.046 * size, 0.008, 0.0072), (spread * sg, yf - 0.0035, z + 0.0125), lash, "Head", rot=(0, -0.20 * sg, 0), bevel=0.003, seg=1, rough=0.5, metal=0.0)
        PL("lashL", (0.030 * size, 0.006, 0.0030), (spread * sg, yf - 0.0015, z - 0.0165), lash, "Head", rot=(0, 0.1 * sg, 0), bevel=0.001, seg=1, rough=0.5, metal=0.0)
        PL("lashW", (0.012 * size, 0.006, 0.008), ((spread + 0.024) * sg, yf + 0.001, z + 0.012), lash, "Head", rot=(0, -0.7 * sg, 0), bevel=0.001, seg=1, rough=0.5, metal=0.0)
        PL("brow", (0.040 * size, 0.007, 0.0055), ((spread + 0.003) * sg, fy(z + 0.032) - 0.001, z + 0.032), brow, "Head", rot=(0, -0.22 * sg, 0), bevel=0.002, seg=1, rough=0.7, metal=0.0)
        BL("ear", 0.021, (0.091 * sg, -0.040, z - 0.018), skin, "Head", sc=(0.4, 0.8, 1.0), rough=0.7, metal=0.0)
        if makeup:
            PL("shadow", (0.040 * size, 0.006, 0.010), (spread * sg, yf - 0.004, z + 0.0185), makeup, "Head", rot=(0, -0.2 * sg, 0), bevel=0.003, seg=1, rough=0.5, metal=0.0, emit=0.6)
    BL("bridge", 0.0085 * size, (0, fy(z - 0.016) - 0.002, z - 0.016), skin, "Head", sc=(0.7, 1.0, 1.6), rough=0.6, metal=0.0)
    BL("nose", 0.0125 * size, (0, fy(z - 0.038) - 0.004, z - 0.038), skin, "Head", sc=(0.75, 1.0, 1.15), rough=0.6, metal=0.0)
    BL("nostrils", 0.0090 * size, (0, fy(z - 0.043) - 0.0005, z - 0.043), skin, "Head", sc=(1.9, 0.9, 0.7), rough=0.6, metal=0.0)
    mz = z - 0.068
    for sg in (1, -1):
        BL("lipUh", 0.0092 * size, (0.0085 * sg, fy(mz) - 0.002, mz + 0.005), lip, "Head", sc=(1.15, 0.55, 0.62), rough=0.25, metal=0.0)
    BL("lipU", 0.0105 * size, (0, fy(mz) - 0.0015, mz + 0.003), lip, "Head", sc=(2.2, 0.55, 0.45), rough=0.25, metal=0.0)
    BL("lipL", 0.0150 * size, (0, fy(mz - 0.008) - 0.0005, mz - 0.0075), lip, "Head", sc=(1.55, 0.55, 0.58), rough=0.25, metal=0.0)
    PL("mouthline", (0.030 * size, 0.004, 0.0030), (0, fy(mz) - 0.0032, mz - 0.0005), "#5a1a2a", "Head", bevel=0.001, seg=1, rough=0.5, metal=0.0)

# ---------- hår ----------
def strand(name, pts, radii, color, bones=None, n=8, per=3, rough=0.4, metal=0.12, power=2.0):
    secs = [(p[0], p[1], p[2], r[0], r[1]) for p, r in zip(pts, radii)]
    return LF(name, secs, color, ('skin', bones or ["Head", "Neck", "Chest"]), ref=(1, 0, 0), per=per, power=power, rough=rough, metal=metal, n=n)

def hair_cap(color, y=-0.034, z=1.722, grow=1.0, fringe="side", part=0.025, rough=0.4):
    BL("hair", 0.113 * grow, (0, y, z), color, "Head", sc=(1.02, 1.1, 0.97), rough=rough, metal=0.1, seg=22, rings=16)
    if fringe == "side":
        for sg, k in ((1, 1.0), (-1, 0.8)):
            strand("fr", [(part, -0.095, 1.805), (0.04 * sg + part, -0.147, 1.77), (0.085 * sg, -0.158, 1.72), (0.098 * sg, -0.14, 1.65)],
                   [(0.03, 0.012), (0.034, 0.013), (0.026 * k, 0.012), (0.012, 0.01)], color, rough=rough)
    elif fringe == "blunt":
        for i, x in enumerate((-0.07, -0.035, 0.0, 0.035, 0.07)):
            strand("fb%d" % i, [(x * 0.5, -0.10, 1.80), (x, -0.153, 1.755), (x * 1.05, -0.162, 1.725)], [(0.022, 0.012), (0.022, 0.012), (0.01, 0.008)], color, rough=rough)

def hair_long(color, length=0.55, flare=1.0, rough=0.4, bones=None):
    pts = [(0, 0.02, 1.80), (0, 0.075, 1.74), (0, 0.105, 1.62), (0, 0.105, 1.50), (0, 0.10, 1.50 - length * 0.5), (0, 0.095, 1.62 - length)]
    rad = [(0.085, 0.05), (0.10, 0.05), (0.10 * flare, 0.045), (0.10 * flare, 0.05), (0.11 * flare, 0.05), (0.07 * flare, 0.03)]
    strand("hairlong", pts, rad, color, bones or ["Head", "Neck", "Chest", "Torso"], n=14, per=3, rough=rough, power=2.2)
    for sg in (1, -1):
        strand("lock", [(0.082 * sg, -0.065, 1.74), (0.10 * sg, -0.07, 1.62), (0.115 * sg, -0.06, 1.46), (0.105 * sg, -0.07, 1.40)],
               [(0.024, 0.02), (0.03, 0.026), (0.03, 0.024), (0.012, 0.012)], color, bones or ["Head", "Neck", "Chest"], rough=rough)

def ponytail(color, length=0.55, high=True, side=0.0, rough=0.4, sway=0.0):
    z0 = 1.76 if high else 1.66
    pts = [(side * 0.2, 0.09, z0), (side * 0.6, 0.15, z0 + 0.005), (side + sway * 0.4, 0.22, z0 - 0.1), (side * 1.5 + sway, 0.235, z0 - 0.1 - length * 0.5), (side * 1.8 + sway * 1.5, 0.22, z0 - 0.1 - length)]
    rad = [(0.03, 0.03), (0.042, 0.04), (0.052, 0.046), (0.046, 0.04), (0.012, 0.012)]
    strand("pony", pts, rad, color, rough=rough, n=10)
    CY("tie", (side * 0.2, 0.082, z0), (side * 0.6, 0.12, z0 + 0.006), 0.036, 0.034, "#d8a82a", "Head", rough=0.3, metal=0.7, seg=10)

def braid(color, x, y=0.0, z=1.70, length=0.62, tie="#d8a82a", bones=None, width=0.032, front=False):
    """Flettet hårstrøm fra bak øret og nedover (front=True: over skulderen)."""
    ys = -0.075 if front else 0.075
    pts = [(x, ys * 0.3, z + 0.02), (x * 1.12, ys, z - 0.08), (x * 1.2, ys * 1.05, z - 0.08 - length * 0.5), (x * 1.18, ys * 1.1, z - 0.08 - length)]
    rad = [(width, width), (width * 1.15, width * 1.15), (width * 1.0, width), (width * 0.55, width * 0.55)]
    strand("braid", pts, rad, color, bones or ["Head", "Neck", "Chest"], n=8, per=3, rough=0.5)
    BL("tie", width * 0.75, pts[-1], tie, "Chest", sc=(1, 1, 1), rough=0.3, metal=0.7)

def bun(color, x=0.0, z=1.83, y=0.0, r=0.062):
    BL("bun", r, (x, y, z), color, "Head", sc=(1, 1, 0.95), rough=0.4, metal=0.1, seg=16, rings=12)

# ---------- plagg ----------
def band(z0, z1, color, off=0.008, bones=None, rough=0.55, metal=0.2, power=2.1, bulge=0.0, emit=0.0):
    r0, r1 = _tor(z0), _tor(z1)
    secs = [(0, r0[2], z0, r0[0] + off, r0[1] + off), (0, (r0[2] + r1[2]) / 2, (z0 + z1) / 2, (r0[0] + r1[0]) / 2 + off + bulge, (r0[1] + r1[1]) / 2 + off + bulge), (0, r1[2], z1, r1[0] + off, r1[1] + off)]
    return LF("band", secs, color, ('skin', bones or ["Hips", "Abdomen", "Torso", "Chest"]), ref=(1, 0, 0), per=2, power=power, rough=rough, metal=metal, cap0=False, cap1=False, n=24, emit=emit)

_LEGP = [(0.12, 0.031, -0.063), (0.27, 0.039, -0.070), (0.43, 0.054, -0.082), (0.56, 0.052, -0.080), (0.72, 0.074, -0.064), (0.88, 0.090, -0.056), (0.99, 0.098, -0.052)]

def _leg(z):
    for i in range(len(_LEGP) - 1):
        a, b = _LEGP[i], _LEGP[i + 1]
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0])
            return (a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
    return (_LEGP[-1][1], _LEGP[-1][2]) if z > 0.5 else (_LEGP[0][1], _LEGP[0][2])

def limb_band(sd, z0, z1, color, off=0.006, rough=0.5, metal=0.2, x=0.115):
    """Bånd rundt benet mellom z0 og z1 (z0<z1) som følger leggprofilen."""
    s = 1 if sd == "L" else -1
    zm = (z0 + z1) / 2
    secs = []
    for z in (z0, zm, z1):
        r, y = _leg(z)
        secs.append((x * s * 0.98, y, z, r + off, r + off + 0.002))
    b = ["UpperLeg." + sd] if z0 > 0.6 else (["LowerLeg." + sd] if z1 < 0.5 else ["UpperLeg." + sd, "LowerLeg." + sd])
    LF("lband_" + sd, secs, color, ('skin', b), ref=(1, 0, 0), per=1, rough=rough, metal=metal, cap0=False, cap1=False, n=16)

def fboots(c, dark, h=0.34, heel=0.0, trim=None, glow=None, toe=0.0, sole=None, platform=0.0, off=0.006):
    """Sømløs støvel: ett loft fra skaftet (følger leggprofilen) via ankel og fotblad til tå."""
    for s, sd in sides():
        x = 0.115 * s
        pts = []
        zs = [h, h - (h - 0.20) * 0.35, h - (h - 0.20) * 0.7, 0.20] if h > 0.24 else [h, 0.20]
        for z in zs:
            r, y = _leg(z)
            xs = x * (0.98 if z > 0.3 else 1.0)
            pts.append((xs, y, z, r + off, r + off + 0.003))
        k = platform
        pts += [(x, -0.064, 0.14 + heel * 0.5, 0.038, 0.040),
                (x, -0.082, 0.085 + heel * 0.6 + k, 0.044, 0.045),
                (x, -0.140, 0.055 + heel * 0.35 + k, 0.049, 0.042),
                (x, -0.215, 0.044 + heel * 0.1 + k, 0.046, 0.034),
                (x, -0.272 - toe, 0.036 + k, 0.030, 0.024)]
        LF("boot_" + sd, pts, c, ('skin', ["UpperLeg." + sd, "LowerLeg." + sd, "Foot." + sd]), ref=(1, 0, 0), per=3, rough=0.4, metal=0.1, cap0=False, cap1=True, n=18)
        hc = BL("heelcap_" + sd, 0.040, (x, -0.030, 0.078 + heel * 0.5 + k), c, "Foot." + sd, sc=(0.85, 1.0, 0.95), rough=0.4, metal=0.1)
        _reg[-1] = (hc, ('skin', ["LowerLeg." + sd, "Foot." + sd]))
        if heel > 0.0:
            CY("heel_" + sd, (x, 0.0, 0.05 + heel), (x, 0.004, 0.0), 0.022, 0.015, dark, "Foot." + sd, rough=0.5, metal=0.3, seg=8)
        PL("sole_" + sd, (0.082, 0.30, 0.012), (x, -0.125, 0.009 + k), sole or dark, "Foot." + sd, bevel=0.004, seg=1, rough=0.8, metal=0.0)
        if trim:
            r, y = _leg(h)
            LF("cuff_" + sd, [(x * 0.98, y, h + 0.014, r + off + 0.006, r + off + 0.009), (x * 0.98, y, h - 0.03, r + off + 0.006, r + off + 0.009)],
               trim, ("skin", ["UpperLeg." + sd, "LowerLeg." + sd]), ref=(1, 0, 0), per=1, rough=0.45, metal=0.3, cap0=False, cap1=False, n=16, lin=True)

def fpauld(c, trim=None, size=1.0, x=0.19, glow=None):
    for s, sd in sides():
        BL("fp_" + sd, 0.062 * size, (x * s, -0.058, 1.455), c, "UpperArm." + sd, sc=(1.2, 1.0, 0.8), rough=0.35, metal=0.45, seg=18, rings=12)
        if trim:
            LF("fpt_" + sd, [((x - 0.045) * s, -0.058, 1.42, 0.06, 0.06), ((x + 0.045) * s, -0.058, 1.40, 0.052, 0.054)], trim, "UpperArm." + sd, ref=(0, 1, 0), per=1, rough=0.35, metal=0.5, lin=True, cap0=False, cap1=False, n=14)

def gloves_long(c, trim=None, z0=0.27):
    """Lange hansker/armbind: forlenger håndfargen opp på underarmen."""
    for sg, sd in ((1, "L"), (-1, "R")):
        LF("glove_" + sd, [(0.34 * sg, -0.057, 1.424, 0.036, 0.036), (0.40 * sg, -0.060, 1.424, 0.0355, 0.0355), (0.48 * sg, -0.070, 1.424, 0.0305, 0.0305), (0.56 * sg, -0.084, 1.424, 0.0265, 0.0265)],
           c, ("skin", ["LowerArm." + sd, "Wrist." + sd]), ref=(0, 1, 0), per=2, rough=0.4, metal=0.1, cap0=True, cap1=False, n=14)
        if trim:
            LF("glovecuff_" + sd, [(0.335 * sg, -0.057, 1.424, 0.039, 0.039), (0.355 * sg, -0.058, 1.424, 0.039, 0.039)], trim, ("skin", ["UpperArm." + sd, "LowerArm." + sd]), ref=(0, 1, 0), per=1, rough=0.4, metal=0.4, lin=True, cap0=False, cap1=False, n=14)

def new_hero_f(name, pal, sp=None):
    init_segments(); hide_swat(True); clean_scene(); clear_pose()
    build_body_f(pal, sp)
