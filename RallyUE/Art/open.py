# Derived anatomy from the CC0 MakeHuman base.obj. Only clothed athletes are exported.
from pathlib import Path
import json,random
exec(Path(__file__).with_name('stadium.py').read_text().split('# Tournament arena')[0])
from mathutils import Vector
random.seed(171)
v,f=json.loads((root.parent.parent/'RallyStudio/anatomy.json').read_text())
v=[(a/250,b1/250,c/250) for a,b1,c in v[:13380]]
def geo(points,faces,c,smooth=True):
 m=b.data.meshes.new('Form');m.from_pydata(points,[],faces);m.update()
 uv=m.uv_layers.new()
 for l in m.loops:
  x,y,z=m.vertices[l.vertex_index].co;uv.data[l.index].uv=((x+y*.55)%10/10,z%10/10)
 for p in m.polygons:p.use_smooth=smooth
 o=b.data.objects.new('Form',m);b.context.collection.objects.link(o)
 mat=b.data.materials.get(c) or b.data.materials.new(c)
 mat.diffuse_color=(*[(t/255)**2.2 for t in bytes.fromhex(c)],1)
 o.data.materials.append(mat);return o
def reduce(o,ratio):
 b.context.view_layer.objects.active=o
 mod=o.modifiers.new('Distance','DECIMATE');mod.ratio=ratio
 b.ops.object.modifier_apply(modifier=mod.name)
def loft(rows,c,n=22,fold=0):
 pts=[];faces=[]
 for i,(h,x,y,a,d) in enumerate(rows):
  for j in range(n):
   t=2*pi*j/n;k=1+fold*sin(9*t+i*.73)
   pts.append((x+a*cos(t)*k,y+d*sin(t)*k,h))
   if i:
    q=(i-1)*n+j;l=(i-1)*n+(j+1)%n;faces.append((q,l,l+n,q+n))
 faces.extend([tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))])
 return geo(pts,faces,c)
def limb(a,d,w,c):
 p,q=Vector(a),Vector(d)
 oval((p+q)*.5,(w,w,(p-q).length+w*.52),c,(q-p).to_track_quat('Z','Y').to_euler())
def head(h,x,detail,sk,hair):
 faces=[face for face in f if min(v[j][1] for j in face)>57 and max(abs(v[j][0]) for j in face)<12]
 used=sorted(set(sum(faces,[])));mp={k:i for i,k in enumerate(used)}
 pts=[(x+v[j][2]-6,v[j][0]*1.045,h+v[j][1]-72) for j in used]
 o=geo(pts,[tuple(mp[k] for k in face) for face in faces],sk)
 reduce(o,.46 if detail else .125);o["head"]=True
 for p in o.data.polygons:
  z=p.center.z-h;y=abs(p.center.y);a=p.center.x-x
  col=hair if (z>5.6+.2*a-.4*y or (a<-2 and z>-3) or (y>6.3 and z>1 and a<5)) else ('804335' if detail and -6.65<z<-5.35 and y<2.6 and a>9 else sk)
  if col!=sk:
   if not b.data.materials.get(col):
    mat=b.data.materials.new(col);mat.diffuse_color=(*[(t/255)**2.2 for t in bytes.fromhex(col)],1)
   if col not in o.data.materials:o.data.materials.append(b.data.materials[col])
   p.material_index=o.data.materials.find(col)
 oval((x-1,0,h+7.2),(17,15.2,11.5),hair,(0,-.06,0))
 if not detail:
  for s in [-1,1]:
   oval((x+8.2,s*3.2,h+.24),(1.23,3.5,1.15),hc)
 if detail:
  for s in [-1,1]:
   oval((x+7.68,s*3.18,h-.25),(1.89,2.75,1.29),'CCB8A2')
   oval((x+8.58,s*3.18,h-.26),(.36,1.08,1.12),'2D211E')
   oval((x+8.54,s*3.26,h+1.5),(1,4.5,.59),hair,(.12*s,0,0))
  for k in range(16):
   oval((x+random.uniform(1,4),random.uniform(-5,5),h+random.uniform(8,10)),(10,3,4),hair,(0,.1,-.34))
skin='AC6648';hair='211915';shirt='B51730'
head(159,15,True,skin,hair)
loft([(137,6,0,7,8),(143,8,0,6,6),(151,11,0,6,5.6),(155,13,0,5,5)],skin)
loft([(83,-6,0,12,18),(90,-6,0,13,18),(93,-5,0,12,17),(96,-4,0,12.8,17),(101,-4,0,12,16),(113,-1,0,12.2,18),(123,2,0,14,21),(134,5,0,12,23),(138,6,0,10,21),(143,8,0,7,8)],shirt,40,.032)
loft([(140,7,0,9,13),(143.4,8,0,7.5,7.9)],ink)
loft([(142.8,8,0,7.9,9.5),(143.6,8,0,7.7,8.1)],white)
for s in [-1,1]:
 loft([(119,9,s*24,8,7),(129,6,s*22,9,8.2),(136,6,s*20,8,7),(140,6,s*17,5,4)],ink)
 for z in [120,122]:loft([(z,9,s*24,8.55,7.42),(z+.8,9,s*24,8.65,7.46)],white)
 loft([(63,4,s*15,10,10),(77,-2,s*12,11,11),(91,-6,s*10,13,10.5)],ink,24,.03)
 loft([(6,-6,s*31,4,4),(18,-4,s*29,4.5,4.2),(34,6,s*24,7,6),(47,14,s*20,5.7,5.8),(53,15,s*19,7,6.9),(66,3,s*15,9,9)],skin)
 loft([(6,-6,s*31,5,5),(22,-1,s*28,5.5,5.6)],white)
 loft([(1,0,s*31,14,6),(4,0,s*31,15,7),(8,0,s*31,13,6),(12,-6,s*31,6,5)],white)
 loft([(1,0,s*31,15,7),(3,0,s*31,15,7)],ink)
 for i in range(3):obj((i*3,31*s,9),(1,10,1),ink)
 for i in range(2):obj((16.45,s*(7+i*1.6),128),(.8,1.1,4),white,(.34,.2,0))
# Non-playing arm held forward for balance
limb((9,-24,122),(19,-32,102),10,skin)
limb((19,-32,102),(40,-28,116),8,skin)
oval((43,-27,117),(10,7,4),skin)
for i in range(4):limb((45,-30+i*1.6,117),(51,-30+i*1.6,116),1.55,skin)
# Back yoke and stitched player number
for j in [-1,1]:
 obj((-10,j*3,123),(1.6,2.5,13),white,(0,.22,0))
export('Player')
for variant in range(3):
 c=['253D56','782B39','255351'][variant];sk=['A97154','754730','CF9470'][variant];hc=['211B17','191615','533A24'][variant]
 head(103,9,False,sk,hc)
 loft([(39,-6,0,11,17),(61,0,0,11,16),(78,3,0,13,20),(84,4,0,9,20),(90,6,0,7,7)],c,12)
 if variant==2:oval((0,0,95),(12,17,32),hc)
 for s in [-1,1]:
  limb((-3,s*9,43),(37,s*13,43),15,ink)
  limb((37,s*13,43),(34,s*14,7),11,ink)
  oval((40,s*14,5),(23,11,9),'354053')
  limb((4,s*19,81),(18,s*22,57),11,c)
  limb((18,s*22,57),(36,s*6,56+variant*9),8.6,sk)
  oval((37,s*4,56+variant*9),(9,7,9),sk)
 for o in list(b.context.scene.objects):
  if not o.hide_get() and "head" not in o and len(o.data.polygons)>100:reduce(o,.47)
 export('Gallery'+str(variant))
# New arena, mitred light trusses, banked stands and layered perimeter signage
obj((0,0,-1.5),(1250,1150,3),'5E2034')
for s in [-1,1]:
 obj((0,s*575,210),(1200,10,435),ink)
 obj((s*593,0,210),(10,1150,435),ink)
 obj((0,s*234,.04),(680,2,.06),white)
 obj((s*340,0,.04),(2,470,.06),white)
 for j in range(5):
  h=44+49*j
  obj((0,s*(301+j*57),h/2),(970,57,h),'111D30')
  obj((0,s*(272+j*57),h-6),(970,2,1.6),'A8B9CB')
  for x in [-355,-155,155,355]:obj((x,s*(270+j*57),h-12),(12,2,3),gold)
 for j in range(-4,5):
  y=j*114
  obj((s*537,y,216),(9,113,426),'121F34' if j%2 else '17263B')
  for k in range(4):obj((s*530,y-40+k*12,215),(1,6,184+18*k),'14526A' if j%2 else '113D55',(.2,0,0))
 for h in [90,315,325]:obj((s*509,0,h),(6,1100,2),white if h==315 else aqua)
 for k in range(-3,4):
  for end in [True,False]:
   pos=(s*420,k*118,39) if end else (k*118,s*237,39)
   obj(pos,(5,117,78) if end else (117,5,78),'08172B')
   obj((pos[0],pos[1],77),(6,117,1.5) if end else (117,6,1.5),aqua)
   for edge in [-1,1]:
    for step in range(3):
     offset=edge*(44+step*3)
     obj((pos[0]-3.3*s if end else pos[0]+offset,pos[1]+offset if end else pos[1]-3.3*s,39),(.7,1.6,18-step*4) if end else (1.6,.7,18-step*4),aqua if step==0 else '38758A',(.32,0,0) if end else (0,.32,0))
   font=b.data.curves.new('Wordmark','FONT');font.body='RALLY    /    OPEN' if k%2 else '///   RALLY'
   font.align_x='CENTER';font.align_y='CENTER';font.size=10 if k%2 else 15
   ob=b.data.objects.new('Mark',font);b.context.collection.objects.link(ob)
   ob.location=(pos[0]-3*s if end else pos[0],pos[1] if end else pos[1]-3*s,39)
   ob.rotation_euler=(pi/2,0,-s*pi/2 if end else (0 if s>0 else pi))
   b.ops.object.select_all(action='DESELECT');ob.select_set(True);b.context.view_layer.objects.active=ob
   b.ops.object.convert(target='MESH');ob=b.context.object;ob.scale.x=-1;b.ops.object.transform_apply(location=False,rotation=False,scale=True);ob.data.materials.append(b.data.materials[white if k%2 else aqua]);ob.data.uv_layers.new() if not ob.data.uv_layers else None
 for x in [-260,0,260]:
  obj((x,s*165,365),(252,42,8),ink)
  for j in [-1,0,1]:obj((x,s*165+j*11,360),(241,8,2),white)
obj((0,0,435),(1190,1180,10),ink)
export('Venue')
# Multi-layer competition blade and wrist support
for s in [-1,1]:
 for j in range(3):obj((s*.68,j*.49-1,-5.8),(.045,.29,1.15-j*.16),gold,(.37,0,0))
export('BladeTrim')

# Shakehand grip. Fold three digits around the handle, index rests along rubber.
skin='C18866'
loft([(-21,.8,1.5,2.46,3.04),(-17,.9,1.8,2.72,3.3),(-14,.85,2,2.74,3.75),(-11,1.15,1.75,2.46,3.43),(-9,1.28,1.99,1.68,2.08),(-7.5,1.48,2.23,.94,1.28)],skin)
def finger(nodes):
 # Continuous tapered cross sections along each phalanx.
 pts=[];faces=[];n=16
 path=[Vector(a) for a,w in nodes]
 up=Vector((0,0,1))
 for i,(a,w) in enumerate(nodes):
  tangent=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
  u=tangent.cross(up).normalized();up=u.cross(tangent).normalized()
  for j in range(n):
   t=2*pi*j/n
   pts.append(path[i]+w*.5*(u*cos(t)-up*sin(t)*.94))
   if i:
    k=(i-1)*n+j;l=(i-1)*n+(j+1)%n
    faces.append((k,l,l+n,k+n))
 faces.extend([tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))])
 geo(pts,faces,skin)
for i in range(3):
 z=-10.02-i*1.86;w=[2.04,1.96,1.72][i]
 finger([((.94,3.48,z-.62),w*1.26),((-.51,3.61,z-.35),w*1.12),((-1.72,2.8,z),w),((-2.19,1.53,z+.07),w*.94),((-2.24,.32,z+.05),w*.91),((-2.05,-.94+i*.18,z+.01),w*.87),((-1.65,-1.75+i*.24,z-.14),w*.8),((-.96,-2.16+i*.26,z-.21),w*.68),((-.56,-2.22+i*.26,z-.22),.52)])
finger([((.51,3.64,-9.64),2.53),((-.84,3.29,-8.38),2.18),((-1.44,2.21,-7.42),1.94),((-1.53,.68,-6.79),1.84),((-1.47,-1.1,-6.18),1.7),((-1.4,-2.74,-5.61),1.6),((-1.31,-3.79,-5.16),1.44),((-1.27,-4.26,-5.02),1.06),((-1.22,-4.52,-5),.42)])
finger([((2.34,.6,-14),3.42),((2.63,-.64,-11.87),3.1),((2.21,-1.96,-9.32),2.44),((1.62,-2.56,-7.4),2.15),((1.44,-2.98,-6.74),1.38)])
b.ops.object.select_all(action='DESELECT')
for o in b.context.scene.objects:
 if not o.hide_get():o.select_set(True);b.context.view_layer.objects.active=o
b.ops.object.join();o=b.context.object;b.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.data.remesh_voxel_size=.105;b.ops.object.voxel_remesh()
mod=o.modifiers.new('Soften skin','SMOOTH');mod.factor=.69;mod.iterations=7
b.ops.object.modifier_apply(modifier=mod.name)
reduce(o,.12)
for p in o.data.polygons:p.use_smooth=True
if not o.data.uv_layers:o.data.uv_layers.new()
oval((-2.035,-3.36,-5.39),(.12,1.19,.98),'DA9F83',(-.36,.05,.08))
loft([(-21,1,1.4,3.26,3.69),(-20.6,1,1.4,3.34,3.82),(-17.2,1,1.4,3.24,3.72),(-16.9,1,1.4,3.1,3.6)],ink)

for z in [-18,-19]:oval((1,1.4,z),(6.77,7.85,.5),aqua)
export('ProGrip')
(root.parent/'Source'/'Stadium.inl').write_text('\n'.join(out))
for o in b.context.scene.objects:o.hide_set(False)
b.ops.wm.save_as_mainfile(filepath=str(root/'Open.blend'))
