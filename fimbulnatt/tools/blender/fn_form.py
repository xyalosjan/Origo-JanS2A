# Fimbulnatt v2: organiske former (Skin-modifier, avrundede plater, subdivisjon) i stedet for rene bokser.
# Krever at fn_lib.py er kjørt først (COL, empty, descendants, tri_count, export_glb, start).
import bpy, bmesh, math
from mathutils import Vector

_mats2 = {}
def pbr(hexc, rough=0.7, metal=0.0, emit=0.0):
    key = (hexc, round(rough, 2), round(metal, 2), emit)
    m = _mats2.get(key)
    if m is not None and m.name in bpy.data.materials:
        return m
    r, g, b = [int(hexc[i:i+2], 16) / 255 for i in (1, 3, 5)]
    lin = (_lin(r), _lin(g), _lin(b), 1.0)
    m = bpy.data.materials.new("fn2_%s_%d_%d" % (hexc[1:], rough * 100, metal * 100) + ("_e" if emit else ""))
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = lin
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    if emit:
        bs.inputs["Emission Color"].default_value = lin
        bs.inputs["Emission Strength"].default_value = emit
    m.diffuse_color = lin
    _mats2[key] = m
    return m

def _finish(o, name, parent, color, loc, rot, rough, metal, emit, smooth=True):
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(pbr(color, rough, metal, emit))
    o.location = loc
    o.rotation_euler = rot
    if parent: o.parent = parent
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def _apply_mod(o, mod):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=mod.name)

def limb(name, pts, radii, color, parent=None, sub=1, rough=0.75, metal=0.0, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Organisk lem: kjede av punkter med (rx, ry) radius, Skin + Subsurf."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([Vector(p) for p in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    bpy.context.view_layer.objects.active = o
    sk = o.modifiers.new("skin", 'SKIN')
    sk.use_smooth_shade = True
    for i, r in enumerate(radii):
        if not isinstance(r, (tuple, list)): r = (r, r)
        me.skin_vertices[0].data[i].radius = r
    me.skin_vertices[0].data[0].use_root = True
    _apply_mod(o, sk)
    if sub:
        ss = o.modifiers.new("ss", 'SUBSURF'); ss.levels = sub; ss.render_levels = sub
        _apply_mod(o, ss)
    return _finish(o, name, parent, color, loc, rot, rough, metal, 0.0)

def ball(name, r, loc=(0, 0, 0), color="#888888", parent=None, sc=(1, 1, 1), seg=16, rings=10, rough=0.7, metal=0.0, emit=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, name, parent, color, loc, rot, rough, metal, emit)

def plate(name, sx, sy, sz, loc=(0, 0, 0), color="#888888", parent=None, rot=(0, 0, 0), bevel=0.02, seg=3, rough=0.5, metal=0.0, sub=0, emit=0.0):
    """Avrundet plate/klosse (bevel) som ser skikkelig ut i stedet for en ren boks."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = o.modifiers.new("bv", 'BEVEL'); bv.width = bevel; bv.segments = seg; bv.limit_method = 'ANGLE'
    _apply_mod(o, bv)
    if sub:
        ss = o.modifiers.new("ss", 'SUBSURF'); ss.levels = sub; ss.render_levels = sub
        _apply_mod(o, ss)
    return _finish(o, name, parent, color, loc, rot, rough, metal, emit)

def ring(name, major, minor, loc=(0, 0, 0), color="#888888", parent=None, rot=(0, 0, 0), seg=24, mseg=8, sc=(1, 1, 1), rough=0.6, metal=0.0, emit=0.0):
    bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=mseg, major_radius=major, minor_radius=minor)
    o = bpy.context.active_object
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, name, parent, color, loc, rot, rough, metal, emit)

def tube(name, r1, r2, h, loc=(0, 0, 0), color="#888888", parent=None, rot=(0, 0, 0), seg=12, sc=(1, 1, 1), rough=0.6, metal=0.0, bevel=0.0, emit=0.0, cap=True):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r1, radius2=r2, depth=h, end_fill_type='NGON' if cap else 'NOTHING', location=(0, 0, 0))
    o = bpy.context.active_object
    o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        bv = o.modifiers.new("bv", 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
        _apply_mod(o, bv)
    return _finish(o, name, parent, color, loc, rot, rough, metal, emit)

def spike(name, r, h, loc=(0, 0, 0), color="#d8d2c4", parent=None, rot=(0, 0, 0), seg=6, rough=0.5, metal=0.0, emit=0.0):
    return tube(name, r, 0.0, h, loc, color, parent, rot, seg, rough=rough, metal=metal, emit=emit)

def blade(name, length, width, thick, loc=(0, 0, 0), color="#d3dae3", parent=None, rot=(0, 0, 0), rough=0.25, metal=0.9, taper=0.35):
    """Sverdblad med spiss og midtrygg. Peker langs +Z."""
    bm = bmesh.new()
    hw, ht = width / 2, thick / 2
    prof = [(-hw, 0, 0), (hw, 0, 0), (hw, 0, length * 0.86), (0, 0, length), (-hw, 0, length * 0.86)]
    # lag et ekstrudert profil med midtrygg (diamant-tverrsnitt)
    top = [bm.verts.new((x, -ht * (0.5 if i in (0, 1) else 1.0), z)) for i, (x, y, z) in enumerate(prof)]
    mid_f = bm.verts.new((0, -ht * 1.6, length * 0.1)); mid_t = bm.verts.new((0, -ht * 1.6, length * 0.93))
    bot = [bm.verts.new((x, ht * (0.5 if i in (0, 1) else 1.0), z)) for i, (x, y, z) in enumerate(prof)]
    mid_fb = bm.verts.new((0, ht * 1.6, length * 0.1)); mid_tb = bm.verts.new((0, ht * 1.6, length * 0.93))
    bm.verts.ensure_lookup_table()
    # flater
    def f(*v):
        try: bm.faces.new(v)
        except Exception: pass
    f(top[0], top[1], top[2], mid_t, mid_f); f(top[0], mid_f, mid_t, top[4]); 
    f(top[2], top[3], mid_t); f(top[3], top[4], mid_t)
    f(bot[1], bot[0], mid_fb, mid_tb, bot[2]); f(bot[0], bot[4], mid_tb, mid_fb)
    f(bot[3], bot[2], mid_tb); f(bot[4], bot[3], mid_tb)
    for a, b, tb, bb in ((0, 1, top, bot), (1, 2, top, bot), (2, 3, top, bot), (3, 4, top, bot), (4, 0, top, bot)):
        f(tb[a], bb[a], bb[b], tb[b])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); COL.objects.link(o)
    return _finish(o, name, parent, color, loc, rot, rough, metal, 0.0, smooth=False)
