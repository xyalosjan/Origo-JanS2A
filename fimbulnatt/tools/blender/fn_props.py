# Fimbulnatt v3: kiste og alter. Delnavn styrer tinting i spillet: wood*, metal*, gem*, rune*, stone*.
import math
def halfcyl(name, r, length, color, parent=None, loc=(0, 0, 0), rough=0.7, metal=0.0, seg=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=length, rotation=(0, math.pi / 2, 0))
    o = bpy.context.active_object
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    bm = bmesh.new(); bm.from_mesh(o.data)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True, use_snap_center=False)
    edges = [e for e in bm.edges if e.is_boundary]
    bmesh.ops.holes_fill(bm, edges=edges)
    bm.to_mesh(o.data); bm.free()
    for c in list(o.users_collection): c.objects.unlink(o)
    COL.objects.link(o)
    return _finish(o, name, parent, color, loc, (0, 0, 0), rough, metal, 0.0, smooth=False)

def build_chest():
    root = empty("chest")
    wood, wood2, iron = "#6a4526", "#4f3319", "#8e949e"
    plate("wood_base", 1.14, 0.74, 0.52, loc=(0, 0, 0.26), color=wood, parent=root, bevel=0.035, rough=0.85)
    for i, x in enumerate((-0.28, 0.28)):
        plate("metal_band_b%d" % i, 0.10, 0.78, 0.54, loc=(x, 0, 0.26), color=iron, parent=root, bevel=0.012, rough=0.4, metal=0.85)
    plate("wood_trim", 1.20, 0.80, 0.07, loc=(0, 0, 0.035), color=wood2, parent=root, bevel=0.02, rough=0.9)
    plate("wood_rim", 1.18, 0.78, 0.06, loc=(0, 0, 0.52), color=wood2, parent=root, bevel=0.02, rough=0.9)
    for sx in (-1, 1):
        for sy in (-1, 1):
            plate("metal_corner_%d_%d" % (sx, sy), 0.12, 0.12, 0.56, loc=(sx * 0.57, sy * 0.37, 0.28), color=iron, parent=root, bevel=0.015, rough=0.4, metal=0.85)
    # lokk med hengsel bak (lokal -Y er foran, så hengsel ved +Y)
    lid = empty("lid", loc=(0, 0.37, 0.53), parent=root)
    halfcyl("wood_lid", 0.37, 1.14, wood, parent=lid, loc=(0, -0.37, 0), rough=0.85)
    for i, x in enumerate((-0.28, 0.28)):
        halfcyl("metal_band_l%d" % i, 0.385, 0.10, iron, parent=lid, loc=(x, -0.37, 0), rough=0.4, metal=0.85)
    for sx in (-1, 1):
        halfcyl("metal_cap%d" % sx, 0.385, 0.03, iron, parent=lid, loc=(sx * 0.58, -0.37, 0), rough=0.4, metal=0.85)
    # lås
    plate("metal_lock", 0.20, 0.05, 0.24, loc=(0, -0.76, -0.04), color="#c9a24a", parent=lid, bevel=0.02, rough=0.35, metal=0.9)
    ball("gem_key", 0.035, loc=(0, -0.80, -0.04), color="#222018", parent=lid, seg=8, rings=6)
    # hengsler
    for i, x in enumerate((-0.28, 0.28)):
        tube("metal_hinge%d" % i, 0.05, 0.05, 0.12, loc=(x, 0.0, 0.0), color=iron, parent=lid, rot=(0, math.pi / 2, 0), seg=10, rough=0.4, metal=0.85)
    return root

def build_altar():
    root = empty("altar")
    st, st2 = "#6b7078", "#4b5058"
    tube("stone_step1", 1.15, 1.25, 0.18, loc=(0, 0, 0.09), color=st2, parent=root, seg=8, rough=0.95, bevel=0.02)
    tube("stone_step2", 0.88, 0.98, 0.18, loc=(0, 0, 0.27), color=st, parent=root, seg=8, rough=0.95, bevel=0.02)
    tube("stone_pillar", 0.34, 0.50, 0.95, loc=(0, 0, 0.82), color=st, parent=root, seg=8, rough=0.9, bevel=0.02)
    tube("stone_bowl", 0.52, 0.30, 0.22, loc=(0, 0, 1.40), color=st2, parent=root, seg=10, rough=0.9)
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 4
        spike("stone_shard%d" % i, 0.16, 1.15 - 0.15 * (i % 2), loc=(math.cos(a) * 1.25, math.sin(a) * 1.25, 0.55 - 0.08 * (i % 2)), color=st, parent=root, seg=5, rough=0.95, rot=(math.sin(a) * 0.12, -math.cos(a) * 0.12, 0))
    for i in range(3):
        plate("rune_%d" % i, 0.10, 0.02, 0.20 - 0.03 * i, loc=(0, -0.45 + 0.05 * i, 1.12 - 0.22 * i + 0.05), color="#9fe8ff", parent=root, bevel=0.005, emit=2.0)
    ball("gem_core", 0.26, loc=(0, 0, 1.95), color="#9fe8ff", parent=root, seg=4, rings=2, sc=(0.8, 0.8, 1.3), emit=3.0, rough=0.2)
    return root

MODELS.update({"chest": build_chest, "altar": build_altar})
