# Fimbulnatt v6: egne, individuelle helter (RoR2-overlevende) med glatt skinnet kropp + stive rustningsdeler.
# Krever fn_lib + fn_form + fn_ao kjørt først (samme namespace), og Quaternius SWAT-skjelettet "CharacterArmature" i scenen (CC0).
# Kroppen er loftet (elliptiske tverrsnitt) og vektet automatisk etter avstand til beinsegmenter, så albuer/knær/midje bøyer seg mykt.
# Rustning, våpen og tilbehør er stive deler bundet 100 % til ett bein. Våpen modelleres i pose-rom og konverteres til hvilepose.
import bpy, bmesh, math
from mathutils import Vector, Matrix

V = Vector
ARM = "CharacterArmature"
_reg = []          # (objekt, modus)  modus = beinnavn | ('skin', [bein...])
_seg = {}

def arm_obj():
    return bpy.data.objects[ARM]

def Hd(n):
    a = arm_obj(); return a.matrix_world @ a.data.bones[n].head_local

def init_segments():
    _seg.clear()
    sp = ["Hips", "Abdomen", "Torso", "Chest", "Neck", "Head"]
    for i in range(len(sp) - 1):
        _seg[sp[i]] = (Hd(sp[i]), Hd(sp[i + 1]))
    _seg["Head"] = (Hd("Head"), Hd("Head") + V((0, 0, 0.17)))
    for sd, s in (("L", 1), ("R", -1)):
        _seg["UpperArm." + sd] = (Hd("UpperArm." + sd), Hd("LowerArm." + sd))
        _seg["LowerArm." + sd] = (Hd("LowerArm." + sd), Hd("Wrist." + sd))
        _seg["Wrist." + sd] = (Hd("Wrist." + sd), Hd("Wrist." + sd) + V((0.11 * s, 0, 0)))
        x = 0.12 * s
        _seg["UpperLeg." + sd] = (Hd("UpperLeg." + sd), Hd("LowerLeg." + sd))
        _seg["LowerLeg." + sd] = (Hd("LowerLeg." + sd), V((x, -0.062, 0.10)))
        _seg["Foot." + sd] = (V((x, -0.062, 0.10)), V((x, -0.30, 0.03)))

def _dseg(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
    return (p - (a + ab * t)).length

def skin_weights(o, bones, k=3.2, top=3, eps=0.012):
    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
    groups = {b: o.vertex_groups.new(name=b) for b in bones}
    mw = o.matrix_world
    for v in o.data.vertices:
        p = mw @ v.co
        ds = sorted(((1.0 / (_dseg(p, *_seg[b]) + eps) ** k, b) for b in bones), reverse=True)[:top]
        tot = sum(w for w, _ in ds)
        for w, b in ds:
            groups[b].add([v.index], w / tot, 'REPLACE')

def _fin(o, mode):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    _reg.append((o, mode))
    return o

# ---------- primitiver ----------
def PL(name, size, loc, color, bone, rot=(0, 0, 0), bevel=0.03, seg=3, rough=0.45, metal=0.5, emit=0.0):
    return _fin(plate(name, size[0], size[1], size[2], loc, color, None, rot, bevel, seg, rough, metal, 0, emit), bone)

def BL(name, r, loc, color, bone, sc=(1, 1, 1), rough=0.45, metal=0.5, emit=0.0, rot=(0, 0, 0), seg=16, rings=10):
    return _fin(ball(name, r, loc, color, None, sc, seg, rings, rough, metal, emit, rot), bone)

def RG(name, major, minor, loc, color, bone, rot=(0, 0, 0), sc=(1, 1, 1), emit=0.0, rough=0.4, metal=0.5, seg=24, mseg=6):
    return _fin(ring(name, major, minor, loc, color, None, rot, seg, mseg, sc, rough, metal, emit), bone)

def CY(name, a, b, r1, r2, color, bone, rough=0.6, metal=0.0, emit=0.0, seg=14, bevel=0.0, sc=(1, 1, 1), cap=True):
    a, b = V(a), V(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=d.length,
                                    end_fill_type='NGON' if cap else 'NOTHING', location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("bv", 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
        _apply_mod(o, bv)
    q = d.to_track_quat('Z', 'Y')
    _finish(o, name, None, color, (a + b) / 2, q.to_euler(), rough, metal, emit)
    return _fin(o, bone)

def SP(name, a, b, r, color, bone, rough=0.4, metal=0.4, emit=0.0, seg=6):
    return CY(name, a, b, r, 0.0, color, bone, rough, metal, emit, seg)

def _cr(p0, p1, p2, p3, t):
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)

def LF(name, secs, color, mode, ref=(1, 0, 0), n=16, per=4, power=2.0, rough=0.7, metal=0.0, emit=0.0, cap0=True, cap1=True, lin=False):
    """Loft. secs = [(cx, cy, cz, rx, ry), ...]. ref = retning for ringens x-akse. power>2 = firkantet tverrsnitt."""
    S = [(V(s[:3]), s[3], s[4]) for s in secs]
    pts, rxs, rys = [x[0] for x in S], [x[1] for x in S], [x[2] for x in S]
    def at(i): return max(0, min(len(S) - 1, i))
    C, RX, RY = [], [], []
    for i in range(len(S) - 1):
        for j in range(per):
            t = j / per
            if lin:
                C.append(pts[i].lerp(pts[i + 1], t)); RX.append(rxs[i] + (rxs[i + 1] - rxs[i]) * t); RY.append(rys[i] + (rys[i + 1] - rys[i]) * t)
            else:
                C.append(_cr(pts[at(i - 1)], pts[i], pts[i + 1], pts[at(i + 2)], t))
                RX.append(max(0.002, _cr(rxs[at(i - 1)], rxs[i], rxs[i + 1], rxs[at(i + 2)], t)))
                RY.append(max(0.002, _cr(rys[at(i - 1)], rys[i], rys[i + 1], rys[at(i + 2)], t)))
    C.append(pts[-1]); RX.append(rxs[-1]); RY.append(rys[-1])
    bm = bmesh.new(); rings = []
    ref = V(ref)
    for i, c in enumerate(C):
        t = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized()
        e1 = (ref - t * ref.dot(t))
        if e1.length < 1e-4: e1 = V((0, 1, 0)) - t * t.y
        e1.normalize(); e2 = t.cross(e1)
        ring_v = []
        for k in range(n):
            a = 2 * math.pi * k / n; ca, sa = math.cos(a), math.sin(a)
            ex = math.copysign(abs(ca) ** (2.0 / power), ca); ey = math.copysign(abs(sa) ** (2.0 / power), sa)
            ring_v.append(bm.verts.new(c + e1 * (RX[i] * ex) + e2 * (RY[i] * ey)))
        rings.append(ring_v)
    for i in range(len(rings) - 1):
        for k in range(n):
            try: bm.faces.new((rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k]))
            except Exception: pass
    if cap0:
        try: bm.faces.new(rings[0])
        except Exception: pass
    if cap1:
        try: bm.faces.new(list(reversed(rings[-1])))
        except Exception: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); COL.objects.link(o)
    _finish(o, name, None, color, (0, 0, 0), (0, 0, 0), rough, metal, emit)
    return _fin(o, mode)

def MIR(fn, *a, **k):
    """Kall fn for begge sider: fn(s, sd, ...) der s=+1/L og -1/R."""
    for s, sd in ((1, "L"), (-1, "R")):
        fn(s, sd, *a, **k)

# ---------- pose -> hvile ----------
def set_pose(action, frame):
    a = arm_obj(); ad = a.animation_data
    ad.use_nla = False
    act = bpy.data.actions[action]
    ad.action = act
    if len(act.slots): ad.action_slot = act.slots[0]
    bpy.context.scene.frame_set(frame + 1); bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()

def clear_pose():
    a = arm_obj(); ad = a.animation_data
    ad.action = None; ad.use_nla = True
    for pb in a.pose.bones:
        pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1)
    bpy.context.view_layer.update()

def pose_T(bone):
    a = arm_obj(); pb = a.pose.bones[bone]
    Mp = a.matrix_world @ pb.matrix
    Mr = a.matrix_world @ pb.bone.matrix_local
    return Mr @ Mp.inverted()

def pose_wrist(bone):
    a = arm_obj(); pb = a.pose.bones[bone]
    return a.matrix_world @ pb.head, (a.matrix_world.to_3x3() @ pb.y_axis).normalized()

def to_rest(objs, T):
    for o in objs:
        o.data.transform(T)
        o.data.update()

_hand_info = {}

# ---------- kropp ----------
def build_body(P, sp=None):
    """P = palett-dict (suit, suit2, skin, ...). sp = proporsjoner."""
    s = dict(shoulder=1.0, chest=1.0, waist=1.0, hip=1.0, depth=1.0, arm=1.0, leg=1.0, neck=1.0, head=1.0, hand=1.0)
    if sp: s.update(sp)
    suit, suit2 = P["suit"], P.get("suit2", P["suit"])
    skin = P.get("skin", "#c99a7a")
    rough = P.get("rough", 0.62); metal = P.get("metal", 0.05)
    cx, cy = 0.0, -0.045
    d = s["depth"]
    torso = [
        (cx, -0.052, 0.86, 0.10 * s["hip"], 0.075 * d),
        (cx, -0.054, 0.92, 0.15 * s["hip"], 0.10 * d),
        (cx, -0.054, 1.00, 0.170 * s["hip"], 0.112 * d),
        (cx, -0.050, 1.10, 0.140 * s["waist"], 0.098 * d),
        (cx, -0.046, 1.22, 0.150 * s["waist"] * 1.02, 0.106 * d),
        (cx, -0.045, 1.33, 0.182 * s["chest"], 0.120 * d),
        (cx, -0.044, 1.42, 0.205 * s["chest"] * s["shoulder"], 0.118 * d),
        (cx, -0.044, 1.485, 0.150 * s["shoulder"], 0.095 * d),
        (cx, -0.043, 1.53, 0.070, 0.066),
    ]
    LF("torso", torso, suit, ('skin', ["Hips", "Abdomen", "Torso", "Chest", "Neck"]), ref=(1, 0, 0), per=3, power=2.3, rough=rough, metal=metal)
    if not s.get("noneck"):
        LF("neck", [(0, -0.043, 1.50, 0.052 * s["neck"], 0.052 * s["neck"]), (0, -0.045, 1.58, 0.046 * s["neck"], 0.048 * s["neck"]), (0, -0.046, 1.64, 0.044, 0.046)],
           skin, ('skin', ["Chest", "Neck", "Head"]), per=2, rough=0.75)
    # armer
    a = s["arm"]
    for sg, sd in ((1, "L"), (-1, "R")):
        sl = [(0.14 * sg, -0.060, 1.424, 0.060 * a, 0.062 * a), (0.20 * sg, -0.060, 1.424, 0.062 * a, 0.064 * a),
              (0.27 * sg, -0.058, 1.424, 0.056 * a, 0.055 * a), (0.335 * sg, -0.057, 1.424, 0.048 * a, 0.047 * a),
              (0.40 * sg, -0.060, 1.424, 0.048 * a, 0.047 * a), (0.48 * sg, -0.070, 1.424, 0.041 * a, 0.040 * a),
              (0.56 * sg, -0.084, 1.424, 0.034 * a, 0.034 * a)]
        LF("sleeve_" + sd, sl, P.get("sleeve", suit), ('skin', ["Chest", "UpperArm." + sd, "LowerArm." + sd, "Wrist." + sd]),
           ref=(0, 1, 0), per=3, rough=rough, metal=metal, cap1=False, power=2.1)
        # hånd (nevekloss + tommel) bundet til håndledd
        k = s["hand"]
        hand = [(0.555 * sg, -0.084, 1.424, 0.038 * k, 0.034 * k), (0.590 * sg, -0.087, 1.424, 0.046 * k, 0.040 * k), (0.640 * sg, -0.090, 1.424, 0.050 * k, 0.044 * k),
                (0.690 * sg, -0.090, 1.424, 0.044 * k, 0.040 * k), (0.720 * sg, -0.090, 1.424, 0.030 * k, 0.028 * k)]
        LF("hand_" + sd, hand, P.get("glove", suit2), "Wrist." + sd, ref=(0, 1, 0), per=2, power=2.6, rough=0.55, metal=0.15)
    # ben
    l = s["leg"]
    for sg, sd in ((1, "L"), (-1, "R")):
        x = 0.12 * sg
        lg = [(x, -0.052, 0.98, 0.092 * l, 0.092 * l), (x, -0.055, 0.86, 0.089 * l, 0.091 * l), (x, -0.066, 0.70, 0.075 * l, 0.078 * l),
              (x, -0.082, 0.545, 0.060 * l, 0.063 * l), (x, -0.078, 0.42, 0.057 * l, 0.060 * l), (x, -0.068, 0.26, 0.048 * l, 0.052 * l),
              (x, -0.062, 0.12, 0.040 * l, 0.042 * l)]
        LF("leg_" + sd, lg, P.get("legs", suit), ('skin', ["Hips", "UpperLeg." + sd, "LowerLeg." + sd, "Foot." + sd]),
           ref=(1, 0, 0), per=3, rough=rough, metal=metal, cap1=False)
    # hode
    h = s["head"]
    if not s.get("nohead"):
      LF("head", [(0, -0.047, 1.585, 0.052, 0.058), (0, -0.050, 1.620, 0.083 * h, 0.090 * h), (0, -0.052, 1.68, 0.098 * h, 0.108 * h),
                (0, -0.054, 1.74, 0.092 * h, 0.104 * h), (0, -0.054, 1.790, 0.060 * h, 0.072 * h), (0, -0.054, 1.805, 0.020, 0.024)],
         skin, "Head", ref=(1, 0, 0), per=3, rough=0.7)

# ---------- samling ----------
def finish_mesh(name):
    """Binder alle registrerte deler, slår sammen, parenter til armaturet."""
    global _reg
    a = arm_obj()
    for o, mode in _reg:
        for g in list(o.vertex_groups): o.vertex_groups.remove(g)
        if isinstance(mode, tuple):
            skin_weights(o, mode[1])
        else:
            vg = o.vertex_groups.new(name=mode); vg.add([v.index for v in o.data.vertices], 1.0, 'REPLACE')
    bpy.ops.object.select_all(action='DESELECT')
    for o, _ in _reg: o.select_set(True)
    bpy.context.view_layer.objects.active = _reg[0][0]
    bpy.ops.object.join()
    mesh = bpy.context.active_object
    mesh.name = name
    mesh.parent = a
    mesh.matrix_parent_inverse = a.matrix_world.inverted()
    mod = mesh.modifiers.new("Armature", 'ARMATURE'); mod.object = a
    _reg = []
    return mesh

def clean_scene():
    """Fjerner tidligere bygde helter og deres lokale materialer, men beholder armatur og SWAT-originalen."""
    for o in list(bpy.data.objects):
        if o.name.startswith("h6_"):
            bpy.data.objects.remove(o, do_unlink=True)
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.parent is None]:
        bpy.data.objects.remove(o, do_unlink=True)
    del _reg[:]

def hide_swat(v=True):
    for n in ("Swat_Body", "Swat_Head", "Swat_Legs", "Swat_Feet", "Icosphere"):
        o = bpy.data.objects.get(n)
        if o: o.hide_viewport = v; o.hide_render = v

def export_hero6(mesh, path, anims=False):
    a = arm_obj(); root = a.parent
    bake_ao(mesh, rays=14, dist=0.30, strength=0.55, floor=0.2)
    bpy.ops.object.select_all(action='DESELECT')
    for o in (root, a, mesh):
        if o: o.select_set(True)
    bpy.context.view_layer.objects.active = a
    clear_pose()
    kw = dict(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_vertex_color='ACTIVE')
    if anims:
        kw.update(export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_optimize_animation_size=True)
    else:
        kw.update(export_animations=False)
    bpy.ops.export_scene.gltf(**kw)
    with open(path, 'rb') as f: return f.read()
