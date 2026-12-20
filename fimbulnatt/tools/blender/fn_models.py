
# ---------- Fimbulnatt: del 2 (Eirik, fiender, boss) ----------
import math
def _kid(root, name):
    return [c for c in root.children if c.name.startswith(name)][0]

def flatten(root):
    meshes = [o for o in descendants(root) if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    groups = {}
    for o in meshes:
        groups.setdefault(o.data.materials[0].name, []).append(o)
    for objs in groups.values():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1: bpy.ops.object.join()
        j = bpy.context.active_object
        j.parent = root
    for o in list(root.children_recursive):
        if o.type == 'EMPTY':
            bpy.data.objects.remove(o)
    return root

def build_eirik():
    root = hero_base("eirik", "#d9ab8c", "#3a2a1c", "#5a4630", "#3b3a33", "#2a1f16")
    body = _kid(root, "body"); head = _kid(root, "head")
    armL = _kid(root, "arm_L"); armR = _kid(root, "arm_R")
    box("jerkin", 0.52, 0.32, 0.36, (0, 0, 0.2), "#3f6a47", body)
    box("cloak", 0.6, 0.07, 1.05, (0, 0.2, 0.0), "#2c4a33", body, rot=(0.1, 0, 0))
    cone("hood", 0.27, 0.12, 0.34, (0, 0.02, 0.2), "#2c4a33", head, seg=7, sc=(1, 1.1, 1))
    box("hood_back", 0.34, 0.2, 0.34, (0, 0.14, 0.1), "#2c4a33", head)
    box("mask", 0.3, 0.03, 0.09, (0, -0.17, 0.1), "#1c2f22", head)
    # kogger paa ryggen
    q = empty("quiver", (0.12, 0.22, 0.4), body)
    cone("tube", 0.08, 0.07, 0.55, (0, 0, 0), "#6a4a2a", q, rot=(0.25, 0, 0.15), seg=6)
    for i, dx in enumerate((-0.03, 0.0, 0.03)):
        box("fletch%d" % i, 0.02, 0.02, 0.12, (dx, 0.03, 0.34), "#e8e0c8", q)
    # bue i venstre hand
    w = empty("weapon", (0, -0.05, -0.55), armL)
    pts = [(0, 0, -0.55), (0, -0.12, -0.28), (0, -0.2, 0), (0, -0.12, 0.28), (0, 0, 0.55)]
    for i in range(4):
        a, b = pts[i], pts[i+1]
        mx, my, mz = (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2
        L = math.dist(a, b)
        ang = math.atan2(b[1]-a[1], b[2]-a[2])
        box("limb%d" % i, 0.045, 0.045, L, (mx, my, mz), "#7a5230", w, rot=(-ang, 0, 0))
    box("string", 0.012, 0.012, 1.1, (0, 0.0, 0), "#e8e0c8", w)
    return root

def build_myling():
    r = empty("myling")
    cone("sack", 0.34, 0.16, 0.75, (0, 0, 0.37), "#6b6a5a", r, seg=6)
    sph("head", 0.21, (0, -0.03, 0.86), "#b8c8c4", r, sc=(1, 1, 1.05))
    box("eye_L", 0.06, 0.03, 0.04, (0.08, -0.22, 0.9), "#ff5a3c", r, emit=3)
    box("eye_R", 0.06, 0.03, 0.04, (-0.08, -0.22, 0.9), "#ff5a3c", r, emit=3)
    box("mouth", 0.1, 0.02, 0.05, (0, -0.23, 0.79), "#1a1414", r)
    box("arm_L", 0.07, 0.42, 0.07, (0.26, -0.22, 0.5), "#b8c8c4", r, rot=(0.15, 0, -0.2))
    box("arm_R", 0.07, 0.42, 0.07, (-0.26, -0.22, 0.5), "#b8c8c4", r, rot=(0.15, 0, 0.2))
    box("hair", 0.24, 0.12, 0.05, (0, 0.04, 1.03), "#2a2a2a", r)
    return flatten(r)

def build_draug():
    r = empty("draug")
    for x in (0.12, -0.12):
        box("leg", 0.14, 0.16, 0.85, (x, 0, 0.43), "#3d4a45", r)
        box("foot", 0.16, 0.26, 0.1, (x, -0.04, 0.05), "#2c3330", r)
    box("torso", 0.5, 0.3, 0.62, (0, 0, 1.15), "#4a5a52", r)
    box("ribs", 0.46, 0.32, 0.18, (0, 0, 1.2), "#a8b5a8", r)
    box("cloak", 0.5, 0.05, 0.8, (0, 0.18, 1.0), "#2a3a36", r, rot=(0.1, 0, 0))
    sph("skull", 0.19, (0, -0.02, 1.68), "#a8b8ae", r, sc=(1, 1.05, 1.1))
    cone("helm", 0.21, 0.17, 0.16, (0, -0.02, 1.8), "#6a5a46", r, seg=8)
    box("eye_L", 0.05, 0.03, 0.04, (0.07, -0.18, 1.7), "#5fffd0", r, emit=3)
    box("eye_R", 0.05, 0.03, 0.04, (-0.07, -0.18, 1.7), "#5fffd0", r, emit=3)
    box("arm_L", 0.1, 0.1, 0.62, (0.34, -0.08, 1.15), "#4a5a52", r, rot=(0.3, 0, 0))
    box("arm_R", 0.1, 0.1, 0.62, (-0.34, -0.2, 1.2), "#4a5a52", r, rot=(0.9, 0, 0))
    box("blade", 0.07, 0.03, 0.95, (-0.34, -0.48, 1.52), "#7a5a3a", r, rot=(0.3, 0, 0))
    box("guard", 0.22, 0.05, 0.05, (-0.34, -0.38, 1.1), "#5a4a3a", r)
    return flatten(r)

def build_jernvarg():
    r = empty("jernvarg")
    sph("body", 0.4, (0, 0.05, 0.62), "#4a4f58", r, sc=(0.85, 1.9, 0.9))
    sph("chest", 0.36, (0, -0.4, 0.68), "#4a4f58", r, sc=(0.9, 1.1, 1.0))
    sph("head", 0.24, (0, -0.85, 0.78), "#555b66", r, sc=(0.9, 1.0, 0.9))
    cone("snout", 0.16, 0.06, 0.38, (0, -1.1, 0.72), "#555b66", r, rot=(math.pi/2, 0, 0), seg=5)
    for x in (0.12, -0.12):
        cone("ear", 0.08, 0.0, 0.2, (x, -0.8, 1.02), "#3a3e46", r, seg=4)
    box("eye_L", 0.06, 0.03, 0.04, (0.1, -1.02, 0.84), "#ffd23c", r, emit=3)
    box("eye_R", 0.06, 0.03, 0.04, (-0.1, -1.02, 0.84), "#ffd23c", r, emit=3)
    for x, y in ((0.2, -0.55), (-0.2, -0.55), (0.2, 0.55), (-0.2, 0.55)):
        box("leg", 0.12, 0.14, 0.62, (x, y, 0.3), "#3a3e46", r)
    cone("tail", 0.1, 0.0, 0.7, (0, 1.05, 0.7), "#3a3e46", r, rot=(-math.pi/2 - 0.5, 0, 0), seg=5)
    for i in range(4):
        box("plate%d" % i, 0.34, 0.3, 0.06, (0, -0.35 + i*0.32, 1.05 - (0.04 if i % 2 else 0)), "#9aa3ad", r)
        cone("spike%d" % i, 0.05, 0.0, 0.16, (0, -0.35 + i*0.32, 1.15), "#c9d1d9", r, seg=4)
    return flatten(r)

def build_svartalv():
    r = empty("svartalv")
    cone("robe", 0.34, 0.14, 1.1, (0, 0, 0.55), "#2a2145", r, seg=7)
    box("sash", 0.3, 0.3, 0.06, (0, 0, 0.9), "#7a2a8a", r)
    sph("head", 0.15, (0, -0.02, 1.32), "#4a3a68", r, sc=(0.9, 1, 1.15))
    cone("hood", 0.22, 0.0, 0.5, (0, 0.04, 1.58), "#1c1630", r, seg=6, rot=(-0.15, 0, 0))
    box("eye_L", 0.045, 0.03, 0.03, (0.06, -0.14, 1.35), "#ff4bd8", r, emit=4)
    box("eye_R", 0.045, 0.03, 0.03, (-0.06, -0.14, 1.35), "#ff4bd8", r, emit=4)
    box("arm_L", 0.07, 0.07, 0.55, (0.28, -0.12, 1.0), "#2a2145", r, rot=(0.5, 0, 0))
    box("arm_R", 0.07, 0.07, 0.55, (-0.28, -0.18, 1.05), "#2a2145", r, rot=(0.8, 0, 0))
    box("staff", 0.045, 0.045, 1.9, (-0.32, -0.34, 0.95), "#4a3a2a", r)
    sph("crystal", 0.11, (-0.32, -0.34, 1.98), "#ff4bd8", r, sub=1, emit=4)
    return flatten(r)

def build_rotesopp():
    r = empty("rotesopp")
    cone("stalk", 0.26, 0.2, 0.6, (0, 0, 0.3), "#d9c9a3", r, seg=7)
    sph("cap", 0.58, (0, 0, 0.78), "#b5472f", r, sc=(1, 1, 0.62))
    for i, (x, y, z) in enumerate(((0.25, -0.2, 1.05), (-0.3, -0.1, 1.0), (0.05, 0.3, 1.08), (-0.1, -0.35, 0.98), (0.38, 0.15, 0.92))):
        sph("spot%d" % i, 0.09, (x, y, z), "#f2e6c8", r, sub=1)
    box("eye_L", 0.07, 0.03, 0.06, (0.09, -0.22, 0.45), "#1a1010", r)
    box("eye_R", 0.07, 0.03, 0.06, (-0.09, -0.22, 0.45), "#1a1010", r)
    box("mouth", 0.14, 0.03, 0.05, (0, -0.24, 0.33), "#3a1010", r)
    for x in (0.18, -0.18):
        sph("foot", 0.11, (x, -0.1, 0.06), "#d9c9a3", r, sub=1, sc=(1, 1.3, 0.6))
    sph("spore", 0.07, (0.5, 0.3, 1.3), "#9bff6a", r, sub=1, emit=3)
    return flatten(r)

def build_skogtroll():
    r = empty("skogtroll")
    for x in (0.28, -0.28):
        box("leg", 0.38, 0.42, 1.15, (x, 0, 0.58), "#4d5a3a", r)
        box("foot", 0.42, 0.6, 0.18, (x, -0.1, 0.09), "#3a4530", r)
    box("torso", 1.1, 0.75, 1.15, (0, 0, 1.6), "#5b6b45", r)
    sph("belly", 0.5, (0, -0.2, 1.3), "#6c7d52", r, sc=(1.1, 0.8, 0.9))
    for i, (x, z) in enumerate(((0.3, 2.0), (-0.35, 1.7), (0.1, 1.4))):
        box("moss%d" % i, 0.4, 0.2, 0.25, (x, -0.38, z), "#3f7a3a", r)
    sph("head", 0.36, (0, -0.15, 2.5), "#66784d", r, sc=(1, 1, 0.95))
    cone("brow", 0.4, 0.3, 0.12, (0, -0.3, 2.62), "#4d5a3a", r, seg=6, rot=(math.pi/2 - 0.3, 0, 0))
    for x in (0.12, -0.12):
        cone("tusk", 0.05, 0.0, 0.22, (x, -0.45, 2.3), "#e8dcb0", r, seg=4)
    box("eye_L", 0.09, 0.04, 0.06, (0.15, -0.5, 2.55), "#ffcf3a", r, emit=3)
    box("eye_R", 0.09, 0.04, 0.06, (-0.15, -0.5, 2.55), "#ffcf3a", r, emit=3)
    sph("rock_L", 0.34, (0.7, 0, 2.2), "#6e7068", r, sub=1)
    sph("rock_R", 0.34, (-0.7, 0, 2.2), "#6e7068", r, sub=1)
    box("arm_L", 0.3, 0.3, 1.3, (0.78, -0.1, 1.55), "#5b6b45", r, rot=(0.2, 0, 0))
    box("arm_R", 0.3, 0.3, 1.3, (-0.78, -0.4, 1.7), "#5b6b45", r, rot=(0.8, 0, 0))
    cone("club", 0.22, 0.12, 1.7, (-0.8, -1.0, 1.5), "#5a4128", r, seg=6, rot=(0.5, 0, 0))
    for i in range(3):
        cone("nail%d" % i, 0.05, 0.0, 0.14, (-0.8 + (i-1)*0.14, -1.4 + i*0.0, 2.1 + i*0.04), "#bfc5cc", r, seg=4)
    return flatten(r)

def build_angerboda():
    r = empty("angerboda")
    cone("robe", 1.2, 0.35, 2.5, (0, 0, 1.25), "#2a1530", r, seg=9)
    cone("robe_trim", 1.22, 1.15, 0.12, (0, 0, 0.06), "#6a2a40", r, seg=9)
    box("torso", 0.9, 0.55, 0.9, (0, 0, 2.55), "#33203a", r)
    for i, a in enumerate((-0.9, -0.3, 0.3, 0.9)):
        sph("fur%d" % i, 0.32, (math.sin(a)*0.75, 0.05, 3.0), "#3a2c24", r, sub=1, sc=(1, 1, 0.8))
    sph("head", 0.3, (0, -0.1, 3.35), "#6a5a6a", r, sc=(0.95, 1, 1.1))
    cone("hood", 0.46, 0.0, 0.85, (0, 0.06, 3.7), "#1c0f22", r, seg=7, rot=(-0.12, 0, 0))
    cone("skull", 0.22, 0.12, 0.45, (0, -0.42, 3.95), "#d8d2c0", r, seg=5, rot=(math.pi/2 - 0.6, 0, 0))
    for x in (0.26, -0.26):
        cone("antler", 0.07, 0.0, 0.8, (x, 0.0, 4.2), "#bfb59a", r, seg=4, rot=(0, -x*2.5, 0))
        cone("antler2", 0.05, 0.0, 0.5, (x*1.9, 0.0, 4.35), "#bfb59a", r, seg=4, rot=(0, -x*4, 0))
    box("eye_L", 0.09, 0.04, 0.06, (0.12, -0.38, 3.4), "#ff2a2a", r, emit=5)
    box("eye_R", 0.09, 0.04, 0.06, (-0.12, -0.38, 3.4), "#ff2a2a", r, emit=5)
    box("arm_L", 0.16, 0.16, 1.3, (0.75, -0.25, 2.3), "#33203a", r, rot=(0.6, 0, -0.2))
    box("arm_R", 0.16, 0.16, 1.3, (-0.75, -0.45, 2.45), "#33203a", r, rot=(1.0, 0, 0.2))
    for s in (0.75, -0.75):
        for k in (-0.08, 0.0, 0.08):
            cone("claw", 0.035, 0.0, 0.34, (s + k, -0.95, 2.2 if s > 0 else 2.75), "#d8d2c0", r, seg=4, rot=(math.pi/2 + 0.5, 0, 0))
    box("staff", 0.07, 0.07, 3.6, (-1.0, -1.1, 1.8), "#3a2a1c", r)
    sph("staff_skull", 0.2, (-1.0, -1.1, 3.75), "#d8d2c0", r, sub=1, sc=(0.9, 1.1, 0.9))
    sph("orb", 0.14, (-1.0, -1.3, 3.75), "#ff2a2a", r, sub=1, emit=5)
    for i, a in enumerate((-1.0, 0.0, 1.0)):
        cone("tail%d" % i, 0.15, 0.0, 1.2, (a*0.5, 1.0, 0.9), "#3a2c24", r, seg=5, rot=(-1.1, 0, a*0.4))
    return flatten(r)

MODELS.update({"eirik": build_eirik, "myling": build_myling, "draug": build_draug, "jernvarg": build_jernvarg,
  "svartalv": build_svartalv, "rotesopp": build_rotesopp, "skogtroll": build_skogtroll, "angerboda": build_angerboda})
