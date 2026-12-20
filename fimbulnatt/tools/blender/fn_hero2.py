# Fimbulnatt v2: helter med organiske former. Kjøres etter fn_lib.py og fn_form.py.
import bpy, bmesh, math
from mathutils import Vector

def dome(name, r, loc=(0, 0, 0), color="#888888", parent=None, sc=(1, 1, 1), cut=0.0, seg=20, rings=10, rough=0.4, metal=0.0, rot=(0, 0, 0)):
    """Halvkule (hjelm, hette). cut = z-grense i enhet av radius, alt under fjernes."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=(0, 0, 0))
    o = bpy.context.active_object
    bm = bmesh.new(); bm.from_mesh(o.data)
    kill = [v for v in bm.verts if v.co.z < cut * r - 1e-4]
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.to_mesh(o.data); bm.free()
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, name, parent, color, loc, rot, rough, metal, 0.0)

def face(head, skin, eye="#2a1f1a", brow="#6a3a1c", eyes_y=-0.145, scale=1.0):
    ball("ear_L", 0.04, (0.165, 0.01, 0.12), skin, head, sc=(0.5, 0.8, 1.0), seg=10, rings=6)
    ball("ear_R", 0.04, (-0.165, 0.01, 0.12), skin, head, sc=(0.5, 0.8, 1.0), seg=10, rings=6)
    ball("nose", 0.03, (0, eyes_y - 0.03, 0.105), skin, head, sc=(0.8, 1.1, 1.0), seg=10, rings=6)
    for s, x in (("L", 0.062), ("R", -0.062)):
        ball("eyeW_" + s, 0.03, (x, eyes_y, 0.15), "#f2efe8", head, sc=(1.0, 0.45, 0.9), seg=10, rings=6, rough=0.3)
        ball("pupil_" + s, 0.017, (x, eyes_y - 0.011, 0.15), eye, head, sc=(1.0, 0.5, 1.0), seg=8, rings=6, rough=0.2)
        plate("brow_" + s, 0.06, 0.014, 0.012, (x, eyes_y - 0.004, 0.192), brow, head, rot=(0, 0.18 if s == "L" else -0.18, 0), bevel=0.004, seg=2)
    plate("mouth", 0.05, 0.008, 0.009, (0, eyes_y - 0.006, 0.062), "#8a3a30", head, bevel=0.003, seg=2)

def legs(root, pants, boots, cuff="#cfc6b4", strap="#2a1d14", thigh=0.115, hip=0.135, bootsz=1.0):
    for s, x in (("L", 0.12), ("R", -0.12)):
        leg = empty("leg_" + s, (x, 0, 0.90), root)
        limb("thigh", [(0, 0, 0), (0, -0.005, -0.2), (0, 0.0, -0.42), (0, -0.01, -0.80)],
             [(hip, hip), (thigh, thigh), (thigh*0.85, thigh*0.85), (0.068, 0.068)], pants, leg, sub=1, rough=0.9)
        plate("boot", 0.14 * bootsz, 0.28 * bootsz, 0.17, (0, -0.06, -0.80), boots, leg, bevel=0.05, seg=3, rough=0.8)
        tube("bootshaft", 0.085, 0.075, 0.2, (0, 0, -0.68), boots, leg, seg=12, rough=0.8)
        ring("cuff", 0.088, 0.032, (0, 0, -0.585), cuff, leg, seg=14, mseg=6, rough=1.0)
        ring("strap", 0.08, 0.012, (0, 0, -0.72), strap, leg, seg=14, mseg=5, rough=0.8)
        ring("strap2", 0.08, 0.012, (0, 0, -0.66), strap, leg, seg=14, mseg=5, rough=0.8)

def torso(root, tunic, mail=None, belt="#3a2a1c", trim="#d9b24a", torso_w=1.0):
    body = empty("body", (0, 0, 0.90), root)
    w = torso_w
    limb("torso", [(0, 0, 0.0), (0, 0, 0.17), (0, 0, 0.40), (0, 0, 0.60)],
         [(0.15 * w, 0.115), (0.145 * w, 0.11), (0.20 * w, 0.13), (0.11, 0.10)], tunic, body, sub=1, rough=0.9)
    if mail:
        limb("mail", [(0, 0, 0.04), (0, 0, 0.22), (0, 0, 0.44)],
             [(0.165 * w, 0.125), (0.16 * w, 0.12), (0.215 * w, 0.14)], mail, body, sub=1, rough=0.45, metal=0.85)
    tube("skirt", 0.235 * w, 0.17, 0.26, (0, 0, -0.07), tunic, body, seg=14, sc=(1, 0.8, 1), rough=0.9, cap=False)
    ring("hem", 0.235 * w, 0.014, (0, 0, -0.2), trim, body, seg=18, mseg=5, sc=(1, 0.8, 1), rough=0.5, metal=0.5)
    ring("belt", 0.17 * w, 0.028, (0, 0, 0.05), belt, body, seg=16, mseg=6, sc=(1, 0.8, 1), rough=0.8)
    plate("buckle", 0.06, 0.02, 0.05, (0, -0.14, 0.05), trim, body, bevel=0.01, seg=2, rough=0.35, metal=0.9)
    return body

def arms(root, sleeve, skin, bracer="#4a3220", y=1.42, x=0.265, hand_col=None):
    out = {}
    for s, xx in (("L", x), ("R", -x)):
        arm = empty("arm_" + s, (xx, 0, y), root)
        limb("arm", [(0, 0, 0), (0, 0, -0.18), (0, -0.015, -0.37), (0, -0.04, -0.55)],
             [(0.075, 0.075), (0.062, 0.062), (0.052, 0.052), (0.046, 0.046)], sleeve, arm, sub=1, rough=0.9)
        tube("bracer", 0.058, 0.05, 0.17, (0, -0.03, -0.46), bracer, arm, rot=(0.1, 0, 0), seg=12, rough=0.7)
        ball("hand", 0.052, (0, -0.055, -0.60), hand_col or skin, arm, sc=(1, 1.1, 1.0), seg=12, rings=8, rough=0.7)
        out[s] = arm
    return out

def build_asa2():
    root = empty("asa")
    skin, hair, tunic = "#e8bc9f", "#9a4e22", "#2f4f86"
    legs(root, "#4d3d31", "#2c2018")
    body = torso(root, tunic, torso_w=1.12, mail="#7f8791", belt="#3a2a1c", trim="#d9b24a")
    # pelsmantel og kappe
    ring("fur", 0.17, 0.06, (0, 0.0, 0.60), "#d8d1c2", body, seg=18, mseg=8, sc=(1.05, 0.85, 0.8), rough=1.0)
    plate("cloak", 0.42, 0.045, 0.95, (0, 0.17, 0.12), "#8f2b2b", body, rot=(0.1, 0, 0), bevel=0.02, seg=3, rough=0.95, sub=1)
    ball("clasp", 0.03, (0, -0.13, 0.57), "#d9b24a", body, seg=10, rings=6, rough=0.3, metal=0.9)
    for s, x in (("L", 0.2), ("R", -0.2)):
        ball("pauldron_" + s, 0.105, (x, 0.0, 0.57), "#a7aeb8", body, sc=(1.15, 1.0, 0.65), seg=14, rings=8, rough=0.35, metal=0.85, rot=(0, 0.35 if s == "L" else -0.35, 0))
        ring("pauldron_rim_" + s, 0.105, 0.012, (x, 0.0, 0.545), "#d9b24a", body, seg=14, mseg=5, sc=(1.1, 0.95, 1), rough=0.4, metal=0.8)
    arms_ = arms(root, tunic, skin, bracer="#4a3220")
    # hode
    head = empty("head", (0, 0, 1.53), root); head.scale = (1.22, 1.22, 1.22)
    ball("skull", 0.17, (0, 0, 0.12), skin, head, sc=(0.96, 1.0, 1.08), seg=20, rings=14, rough=0.65)
    limb("neck", [(0, 0, -0.02), (0, 0, 0.0)], [(0.06, 0.06), (0.055, 0.055)], skin, head, sub=0, loc=(0, 0, -0.02), rough=0.7)
    ball("jaw", 0.1, (0, -0.045, 0.05), skin, head, sc=(0.95, 0.9, 0.7), seg=14, rings=8, rough=0.65)
    face(head, skin)
    ball("hair", 0.178, (0, 0.03, 0.13), hair, head, sc=(1.0, 1.0, 1.0), seg=20, rings=12, rough=0.85)
    # hjelm
    h = dome("helm", 0.188, (0, 0.005, 0.145), "#a9b0ba", head, sc=(1.0, 1.06, 1.0), cut=0.05, rough=0.35, metal=0.9)
    ring("helm_rim", 0.186, 0.014, (0, 0.005, 0.158), "#d9b24a", head, seg=22, mseg=6, sc=(1.0, 1.06, 1.0), rough=0.35, metal=0.9)
    plate("nasal", 0.026, 0.014, 0.12, (0, -0.2, 0.13), "#a9b0ba", head, bevel=0.005, seg=2, rough=0.35, metal=0.9)
    ring("crest", 0.186, 0.011, (0, 0.005, 0.145), "#d9b24a", head, rot=(math.pi / 2, 0, 0), seg=22, mseg=6, sc=(0.0 + 1.0, 1.0, 1.0), rough=0.35, metal=0.9)
    # fletning
    limb("braid", [(0, 0.15, 0.1), (0.0, 0.2, -0.02), (0, 0.205, -0.17), (0, 0.185, -0.31)], [0.05, 0.045, 0.04, 0.03], hair, head, sub=1, rough=0.85)
    ball("braid_tie", 0.032, (0, 0.185, -0.325), "#d9b24a", head, seg=10, rings=6, metal=0.9, rough=0.3)
    # skjold (venstre arm)
    armL, armR = arms_["L"], arms_["R"]
    tube("shield", 0.30, 0.30, 0.05, (0.14, -0.15, -0.34), "#8a5a34", armL, rot=(math.pi / 2, 0, 0), seg=28, bevel=0.012, rough=0.85)
    ring("shield_rim", 0.295, 0.02, (0.14, -0.178, -0.34), "#aab1bb", armL, rot=(math.pi / 2, 0, 0), seg=28, mseg=6, rough=0.4, metal=0.85)
    for i in range(4):
        a = i * math.pi / 4
        plate("shield_spoke_%d" % i, 0.045, 0.008, 0.54, (0.14, -0.176, -0.34), "#a53434", armL, rot=(0, a, 0), bevel=0.003, seg=2, rough=0.7)
    ball("shield_boss", 0.085, (0.14, -0.19, -0.34), "#d9b24a", armL, sc=(1, 0.55, 1), seg=14, rings=8, rough=0.3, metal=0.9)
    # sverd (høyre hånd)
    w = empty("weapon", (0, -0.055, -0.60), armR)
    tube("grip", 0.021, 0.021, 0.17, (0, 0, 0.0), "#3f2a1a", w, seg=8, rough=0.9)
    plate("guard", 0.26, 0.04, 0.035, (0, 0, 0.1), "#d9b24a", w, bevel=0.01, seg=2, rough=0.3, metal=0.9)
    blade("blade", 0.95, 0.075, 0.022, (0, 0, 0.115), "#d9e0e8", w, rough=0.22, metal=0.95)
    ball("pommel", 0.035, (0, 0, -0.095), "#d9b24a", w, seg=10, rings=6, rough=0.3, metal=0.9)
    return root

MODELS["asa"] = build_asa2
