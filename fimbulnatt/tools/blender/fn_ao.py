# Fimbulnatt v3: baker ambient-okklusjon og høydegradient inn i vertexfarger (gir malt, RoR2-aktig dybde uten teksturer).
# Kjøres etter fn_lib.py (bruker descendants). Bakes i hvilepose, i verdensrom.
import bpy, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def _hemi_dirs(n, seed=7):
    rnd = random.Random(seed); out = []
    for i in range(n):
        u, v = (i + 0.5) / n, rnd.random()
        r = math.sqrt(u); th = 2 * math.pi * v
        out.append(Vector((r * math.cos(th), r * math.sin(th), math.sqrt(max(0.0, 1 - u)))))
    return out

def bake_ao(root, rays=14, dist=0.45, strength=0.62, floor=0.12, ground_z=0.0):
    deps = bpy.context.evaluated_depsgraph_get(); deps.update()
    meshes = [o for o in descendants(root) if o.type == 'MESH']
    tris, verts = [], []
    for o in meshes:
        mw = o.matrix_world; base = len(verts)
        me = o.data
        verts += [mw @ v.co for v in me.vertices]
        me.calc_loop_triangles()
        tris += [(base + t.vertices[0], base + t.vertices[1], base + t.vertices[2]) for t in me.loop_triangles]
    bvh = BVHTree.FromPolygons(verts, tris, epsilon=0.0)
    dirs = _hemi_dirs(rays)
    zs = [v.z for v in verts]; zmax = max(zs) if zs else 1.0
    for o in meshes:
        me = o.data; mw = o.matrix_world; nm = mw.to_3x3().inverted().transposed()
        for a in list(me.color_attributes):
            me.color_attributes.remove(a)
        attr = me.color_attributes.new("ao", 'FLOAT_COLOR', 'POINT')
        for v in me.vertices:
            p = mw @ v.co; n = (nm @ v.normal).normalized()
            t = n.cross(Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = n.cross(t)
            hit = 0.0
            for d in dirs:
                w = (t * d.x + b * d.y + n * d.z)
                r = bvh.ray_cast(p + n * 0.004, w, dist)
                if r[0] is not None: hit += 1.0 - r[3] / dist * 0.5
            ao = 1.0 - strength * (hit / rays)
            sky = 0.82 + 0.18 * max(-1.0, min(1.0, n.z))            # topp lysere, undersider mørkere
            grad = 0.80 + 0.20 * max(0.0, min(1.0, (p.z - ground_z) / max(zmax, 0.5)))  # fot-skygge
            k = max(floor + 0.35, ao * sky * grad)
            attr.data[v.index].color = (k, k, k, 1.0)
        me.color_attributes.active_color = attr
        me.color_attributes.render_color_index = list(me.color_attributes).index(attr)
