# Fimbulnatt Blender-bibliotek. Kjøres i Blender 5.x via MCP eller: blender -b -P build_all.py
import bpy, math, base64, os, tempfile, json

def _lin(c):
    return c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4

_mats = {}
def mat(hexc, emit=0.0):
    key = (hexc, emit)
    if key in _mats and _mats[key].name in bpy.data.materials:
        return _mats[key]
    r, g, b = [int(hexc[i:i+2], 16)/255 for i in (1, 3, 5)]
    lin = (_lin(r), _lin(g), _lin(b), 1.0)
    m = bpy.data.materials.new("fn_" + hexc[1:] + ("_e" if emit else ""))
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = 0.85
    bsdf.inputs["Metallic"].default_value = 0.0
    if emit:
        bsdf.inputs["Emission Color"].default_value = lin
        bsdf.inputs["Emission Strength"].default_value = emit
    m.diffuse_color = lin
    _mats[key] = m
    return m

def get_col():
    c = bpy.data.collections.get("FN_build")
    if c is None:
        c = bpy.data.collections.new("FN_build")
        bpy.context.scene.collection.children.link(c)
    lc = bpy.context.view_layer.layer_collection.children.get("FN_build")
    if lc: bpy.context.view_layer.active_layer_collection = lc
    return c

COL = None

def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    COL.objects.link(e)
    if parent: e.parent = parent
    return e

def _fin(o, name, parent, color, emit, loc, rot):
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(mat(color, emit))
    o.location = loc
    o.rotation_euler = rot
    if parent: o.parent = parent
    return o

def _apply_scale(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

def box(name, sx, sy, sz, loc=(0, 0, 0), color="#888888", parent=None, rot=(0, 0, 0), emit=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = (sx, sy, sz); _apply_scale(o)
    return _fin(o, name, parent, color, emit, loc, rot)

def cone(name, r1, r2, h, loc=(0, 0, 0), color="#888888", parent=None, rot=(0, 0, 0), seg=6, emit=0.0, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=h, location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc; _apply_scale(o)
    return _fin(o, name, parent, color, emit, loc, rot)

def sph(name, r, loc=(0, 0, 0), color="#888888", parent=None, sc=(1, 1, 1), sub=2, emit=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc; _apply_scale(o)
    return _fin(o, name, parent, color, emit, loc, rot)

def descendants(root):
    return [root] + list(root.children_recursive)

def tri_count(root):
    n = 0
    for o in descendants(root):
        if o.type == 'MESH':
            o.data.calc_loop_triangles()
            n += len(o.data.loop_triangles)
    return n

def export_glb(root, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in descendants(root):
        o.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
        export_apply=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_cameras=False,
        export_lights=False, export_animations=False, export_yup=True)
    with open(path, 'rb') as f:
        return f.read()

def start():
    global COL
    COL = get_col()

def hero_base(name, skin, hair, tunic, pants, boots, shoulder=0.30, height=1.0):
    root = empty(name)
    # ben (pivot i hoften)
    for s, x in (("L", 0.13), ("R", -0.13)):
        leg = empty("leg_" + s, (x, 0, 0.88), root)
        box("lower", 0.15, 0.17, 0.5, (0, 0, -0.45), pants, leg)
        box("boot", 0.17, 0.26, 0.2, (0, -0.03, -0.78), boots, leg)
    body = empty("body", (0, 0, 0.88), root)
    box("torso", 0.5, 0.30, 0.58, (0, 0, 0.30), tunic, body)
    box("belt", 0.52, 0.32, 0.07, (0, 0, 0.02), "#3a2a1c", body)
    box("buckle", 0.08, 0.02, 0.06, (0, -0.17, 0.02), "#d9b24a", body)
    head = empty("head", (0, 0, 1.52), root)
    sph("skull", 0.19, (0, 0, 0.14), skin, head, sc=(1, 1.0, 1.05))
    box("eye_L", 0.045, 0.02, 0.03, (0.07, -0.17, 0.17), "#1a1a1a", head)
    box("eye_R", 0.045, 0.02, 0.03, (-0.07, -0.17, 0.17), "#1a1a1a", head)
    box("nose", 0.04, 0.05, 0.05, (0, -0.19, 0.12), skin, head)
    for s, x in (("L", shoulder + 0.07), ("R", -(shoulder + 0.07))):
        arm = empty("arm_" + s, (x, 0, 1.40), root)
        sph("shoulder", 0.1, (0, 0, 0), tunic, arm, sub=1)
        box("upper", 0.12, 0.13, 0.5, (0, 0, -0.27), tunic, arm)
        sph("hand", 0.07, (0, 0, -0.55), skin, arm, sub=1)
    return root

def build_asa():
    root = hero_base("asa", "#e3b79a", "#8a4b2a", "#2f4b7a", "#4a3a2e", "#2a2018")
    body = [c for c in root.children if c.name.startswith("body")][0]
    head = [c for c in root.children if c.name.startswith("head")][0]
    armL = [c for c in root.children if c.name.startswith("arm_L")][0]
    armR = [c for c in root.children if c.name.startswith("arm_R")][0]
    # ringbrynje, skuldre, kappe
    box("mail", 0.54, 0.34, 0.32, (0, 0, 0.14), "#8a919c", body)
    box("pauldron_L", 0.2, 0.2, 0.1, (0.34, 0, 0.55), "#a0a7b2", body)
    box("pauldron_R", 0.2, 0.2, 0.1, (-0.34, 0, 0.55), "#a0a7b2", body)
    box("cloak", 0.56, 0.06, 0.95, (0, 0.2, 0.05), "#8c2b2b", body, rot=(0.12, 0, 0))
    # hode: hjelm med nese-vern, flette
    cone("helm", 0.215, 0.17, 0.2, (0, 0, 0.27), "#a9b0ba", head, seg=8)
    box("nasal", 0.04, 0.03, 0.14, (0, -0.2, 0.16), "#a9b0ba", head)
    box("braid", 0.07, 0.07, 0.42, (0.0, 0.18, -0.02), "#8a4b2a", head, rot=(0.15, 0, 0))
    box("braid_tip", 0.1, 0.08, 0.07, (0, 0.21, -0.25), "#c08a3a", head)
    # rundskjold paa venstre arm
    cone("shield", 0.34, 0.34, 0.06, (0.12, -0.12, -0.35), "#7a5230", armL, rot=(math.pi/2, 0, 0), seg=10)
    cone("shield_rim", 0.35, 0.35, 0.045, (0.12, -0.15, -0.35), "#9aa2ad", armL, rot=(math.pi/2, 0, 0), seg=10)
    sph("shield_boss", 0.09, (0.12, -0.18, -0.35), "#d9b24a", armL, sub=1)
    # langsverd i hoyre hand
    w = empty("weapon", (0, -0.05, -0.55), armR)
    box("grip", 0.045, 0.045, 0.18, (0, 0, 0), "#4a3220", w)
    box("guard", 0.28, 0.06, 0.05, (0, 0, 0.1), "#d9b24a", w)
    box("blade", 0.075, 0.03, 1.0, (0, 0, 0.62), "#d3dae3", w)
    cone("tip", 0.04, 0.0, 0.14, (0, 0, 1.19), "#d3dae3", w, seg=4, rot=(0, 0, math.pi/4))
    sph("pommel", 0.05, (0, 0, -0.1), "#d9b24a", w, sub=1)
    return root

MODELS = {"asa": build_asa}

def run(names):
    start()
    out = {}
    for n in names:
        root = MODELS[n]()
        path = os.path.join(tempfile.gettempdir(), "fn_" + n + ".glb")
        data = export_glb(root, path)
        out[n] = {"tris": tri_count(root), "bytes": len(data), "b64": base64.b64encode(data).decode()}
    return out
