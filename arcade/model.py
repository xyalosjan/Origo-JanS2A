"""Solhavn • The Gilded Beacon. Rebuild with blender -b --factory-startup -P model.py.
Uses Blender's Draco exporter if available. Set SLOT_RAW=1 to force plain glTF.
Coordinates below are in metres, Y up, front +Z, converted once to Blender space.
"""
from pathlib import Path
import math as m, os, bpy, bmesh
from mathutils import Vector
from io_scene_gltf2.io.com.draco import dll_exists

bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path(__file__).resolve().parent/'public'/'slot.glb'
out.parent.mkdir(exist_ok=True)
tau=m.tau
def vec(p): return Vector((p[0],-p[2],p[1]))
mats=[]
def material(name,h,metal=0,rough=.35,emission=0):
    a=bpy.data.materials.new(name)
    a.use_nodes=True
    b=a.node_tree.nodes.get('Principled BSDF')
    color=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    a.diffuse_color=color
    for k,v in [('Base Color',color),('Metallic',metal),('Roughness',rough)]:
        b.inputs[k].default_value=v
    if emission:
        b.inputs['Emission Color'].default_value=color
        b.inputs['Emission Strength'].default_value=emission
    mats.append(a)
    return len(mats)-1
jade=material('Accent','147d82',.26,.22)
black=material('Midnight lacquer','0e2430',.16,.25)
bronze=material('Patinated bronze','804224',.44,.31)
brass=material('Champagne gold','f0b763',.42,.24)
ruby=material('Ruby','d72f44',.12,.24)
warm=material('Lamp','ffd88c',.02,.2,1.65)
shadow=material('Recess','070e1a',.09,.48)
seat=material('Leather','732636',.07,.52)
aqua=material('Luminous enamel','8deedf',.02,.23,1.05)
parts=[]
def begin(name,pivot=(0,0,0)):
    global bm,origin
    bm=bmesh.new();origin=vec(pivot)
    parts.append((name,origin,bm))
def faces(points,polys,mat,smooth=False):
    verts=[bm.verts.new(vec(p)-origin) for p in points]
    for f in polys:
        poly=bm.faces.new([verts[i] for i in f]);poly.material_index=mat;poly.smooth=smooth
def shell(profile,mat,smooth=False):
    n=len(profile[0]);pts=sum(profile,[]);idx=[]
    for a in range(0,len(pts)-n,n):
        for k in range(n):
            i,j=a+k,a+(k+1)%n
            idx.append((i,j,j+n,i+n))
    idx.extend([list(reversed(range(n))),list(range(len(pts)-n,len(pts)))])
    faces(pts,idx,mat,smooth)
def slab(x,y,z,w,h,d,mat,c=.01,r=.003):
    # Clipped corners, with a small bevel on the visible face.
    c=max(.0001,min(c,w*.46,h*.46));r=min(r,c*.55,d*.4)
    def outline(inset,Z):
        a=w/2-inset;b=h/2-inset;k=c-inset*.5
        return [(x+u,y+v,Z) for u,v in [(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]]
    p=[outline(0,z-d/2),outline(0,z+d/2-r)]
    if r:p.append(outline(r,z+d/2))
    shell(p,mat)
def post(x,z,levels,mat,N=20,axis='Y',smooth=False):
    def p(y,r,t):
        a=r*m.cos(t);b=r*m.sin(t)
        if axis=='X':return (y,x+a,z+b)
        if axis=='Z':return (x+a,z+b,y)
        return (x+a,y,z-b)
    shell([[p(y,r,tau*i/N) for i in range(N)] for y,r in levels],mat,smooth)
def line(x1,y1,x2,y2,z,w,mat):
    dx=x2-x1;dy=y2-y1;k=.5*w/m.hypot(dx,dy)
    a,b=-dy*k,dx*k
    shell([[(x1-a,y1-b,h),(x2-a,y2-b,h),(x2+a,y2+b,h),(x1+a,y1+b,h)] for h in (z-.007,z)],mat)
def jewel(x,y,z,r,h,mat):
    shell([[(x,y-h,a),(x+r,y,a),(x,y+h,a),(x-r,y,a)] for a in (z-.012,z)],mat)
def light(x,y,z,r=.024):
    post(x,y,[(z-.008,r*1.3),(z+.005,r)],brass,8,'Z')
    post(x,y,[(z+.005,r*.83),(z+.016,r*.66)],warm,8,'Z')
begin('Cabinet')
# Pedestal and stepped brass plinth.
slab(0,.087,-.012,2.20,.174,1.042,black,.048,.018)
slab(0,.135,-.012,2.205,.025,1.05,brass,.008)
slab(0,.472,-.02,2.06,.64,.94,jade,.055,.016)
slab(0,.455,.448,1.836,.505,.026,bronze,.069)
slab(0,.455,.465,1.795,.464,.022,black,.065)
for s in (-1,1):
    for j in range(5):
        slab(s*(.41+.082*j),.45,.483,.044,.17+.046*j,.018,shadow,.018)
        slab(s*(.41+.082*j),.45,.495,.012,.127+.046*j,.012,brass,.004,0)
    for j in range(2):
        slab(s*(.944+.03*j),.46,.457,.018,.545,.026,brass,.007)
# Recessed coin tray.
slab(0,.457,.479,.595,.332,.06,brass,.05)
slab(0,.457,.505,.553,.294,.033,shadow,.042)
slab(0,.396,.548,.526,.135,.066,bronze,.028)
slab(0,.424,.556,.503,.047,.075,brass,.016)
for j in range(8):
    post(-.163+j*.047,.556,[(.443,.025),(.457+(j%3)*.006,.025)],brass,8)
# Fascia, mechanical pushbuttons and coin bezel.
slab(0,.816,0,2.245,.195,1.1,black,.043,.018)
slab(0,.755,.012,2.25,.023,1.095,brass,.009)
slab(0,.852,.295,2.164,.126,.654,jade,.024,.009)
slab(0,.843,.623,1.88,.038,.012,brass,.012)
for x,mat in [(-.69,aqua),(-.48,ruby),(.405,warm),(.659,ruby)]:
    post(x,.545,[(.907,.077),(.924,.077),(.932,.067)],bronze,12)
    post(x,.545,[(.928,.061),(.952,.061),(.96,.054)],mat,12)
slab(-.035,.844,.636,.55,.104,.04,brass,.031)
slab(-.035,.846,.66,.382,.029,.018,shadow,.012)
# Precision screen opening. 2.0 x 1.25 at z=.510 in the player.
slab(0,1.616,-.042,2.24,1.536,.964,black,.07,.02)
slab(0,1.62,.45,2.197,1.436,.062,jade,.042)
slab(0,1.62,.482,2.09,1.34,.031,brass,.022)
slab(0,1.62,.498,2.037,1.287,.015,shadow,.01)
for s in (-1,1):
    slab(s*1.092,1.62,.483,.056,1.385,.068,bronze,.018)
    slab(s*1.091,1.62,.519,.022,1.329,.015,warm,.009)
    slab(0,1.62+s*.65,.5,2.096,.016,.02,warm,.006)
    for k in range(7):light(s*1.05,1.059+.187*k,.505,.013)
    # Side pinstripes and stepped torch ornament.
    for j in range(2):
        slab(s*1.122,1.62,-.46+j*.091,.011,1.348,.021,brass,.004,0)
    for j in range(-3,4):
        slab(s*1.122,1.62,.087*j,.013,1.13-abs(j)*.15,.072,jade,.005,0)
        slab(s*1.133,1.62,.087*j,.01,.96-abs(j)*.15,.012,brass,.004,0)
# Marquee with a sunrise medallion, layered fan and illuminated wings.
slab(0,2.503,-.027,2.257,.385,1.036,bronze,.069,.015)
slab(0,2.52,.475,2.269,.366,.133,brass,.065)
slab(0,2.52,.533,2.209,.316,.061,black,.055)
slab(0,2.52,.557,1.774,.271,.034,jade,.028)
slab(0,2.52,.569,1.74,.249,.023,black,.019)
for s in (-1,1):
    jewel(s*.991,2.52,.57,.079,.129,brass)
    jewel(s*.991,2.52,.585,.045,.084,warm)
    for j in range(3):
        w=.89-j*.117
        slab(s*(w/2+.135),2.72+j*.057,.29,w,.071,.405,brass,.024)
        slab(s*(w/2+.135),2.72+j*.057,.495,w-.044,.045,.013,jade,.016)
    for j in range(7):light(s*(.32+.104*j),2.717,.504,.016)
for j in range(-5,6):
    a=j*.214
    line(0,2.684,.35*m.sin(a),2.684+.35*m.cos(a),.514,.047,brass)
post(0,2.695,[(.45,.25),(.527,.25),(.539,.231)],brass,32,'Z')
post(0,2.695,[(.538,.216),(.544,.216)],jade,32,'Z')
# Bottom of medallion hides behind the marquee. Star at the crest.
jewel(0,2.784,.556,.059,.101,warm)
jewel(0,2.784,.559,.146,.031,warm)
post(1.07,.19,[(1.109,.133),(1.158,.133),(1.199,.10)],bronze,16,'X')
post(1.07,.19,[(1.191,.082),(1.231,.082)],brass,16,'X')
begin('Lever',(1.203,1.07,.19))
post(1.203,.19,[(1.084,.057),(1.193,.028),(1.669,.027),(1.71,.065)],brass,14)
post(1.203,.19,[(1.25,.035),(1.59,.035)],black,14)
post(1.203,.19,[(1.77+.114*m.sin(a),.114*m.cos(a)) for a in [j*.299 for j in range(-5,6)]],ruby,16,smooth=True)
begin('Stool',(0,0,1.41))
post(0,1.41,[(0,.34),(.024,.395),(.074,.394),(.099,.34),(.133,.2),(.171,.109),(.65,.093)],black,24,smooth=True)
post(0,1.41,[(.035,.397),(.061,.397)],brass,24)
post(0,1.41,[(.148,.169),(.182,.123),(.572,.115),(.611,.156)],brass,20)
post(0,1.41,[(.31,.119),(.574,.119)],bronze,20)
for j in range(4):
    # Radial spokes of the footrest.
    a=tau*j/4;u=.166*m.cos(a);v=.166*m.sin(a)
    slab(u,.264,1.41+v,abs(2*u)+.032,.038,abs(2*v)+.032,bronze,.009)
for j in range(24):
    a=tau*j/24;b=tau*(j+1)/24
    shell([[(r*m.cos(t),h,1.41+r*m.sin(t)) for r,h in [(.32,.247),(.365,.247),(.365,.281),(.32,.281)]] for t in [a,b]],brass)
post(0,1.41,[(.565,.135),(.63,.366),(.666,.431),(.705,.431)],black,28)
post(0,1.41,[(.684,.438),(.716,.438)],brass,28)
post(0,1.41,[(.712,.405),(.739,.446),(.791,.453),(.836,.444),(.863,.408),(.878,.35),(.885,.195)],seat,32,smooth=True)
post(0,1.41,[(.79,.454),(.80,.454)],brass,32)
post(0,1.41,[(.883,.035),(.893,.036)],bronze,16)
for j in range(18):
    a=tau*j/18
    post(.433*m.cos(a),1.41+.433*m.sin(a),[(.821,.014),(.84,.014)],brass,8)
total=0
for name,origin,bm in parts:
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(name)
    for a in mats:me.materials.append(a)
    bm.to_mesh(me);bm.free();me.update()
    me.calc_loop_triangles(); total+=len(me.loop_triangles)
    ob=bpy.data.objects.new(name,me);ob.location=origin;bpy.context.scene.collection.objects.link(ob)
assert total<20000
use_draco=dll_exists(quiet=True) and not os.getenv('SLOT_RAW')
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB', export_yup=True,
    export_draco_mesh_compression_enable=bool(use_draco),export_draco_position_quantization=15)
print('Saved',out,out.stat().st_size,'bytes',total,'triangles, Draco:',bool(use_draco))
