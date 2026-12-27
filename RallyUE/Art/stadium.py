from pathlib import Path
import bpy as b, math,base64,struct
from math import pi,sin,cos
root=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)
b.context.scene.unit_settings.scale_length=.01
out=[]
ink='101827';white='F6FAFF';gold='DFB268';aqua='28DDD3';red='E53046';skin='BD7857'
def obj(p,s,c,r=(0,0,0),round=False):
 if round:b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.5)
 else:b.ops.mesh.primitive_cube_add(size=1)
 o=b.context.object;o.location=p;o.scale=s;o.rotation_euler=r
 m=b.data.materials.get(c) or b.data.materials.new(c)
 m.diffuse_color=(*[(v/255)**2.2 for v in bytes.fromhex(c)],1)
 o.data.materials.append(m)
 if round:
  for f in o.data.polygons:f.use_smooth=True
 return o
def oval(p,s,c,r=(0,0,0)):return obj(p,s,c,r,True)
def export(name):
 b.context.view_layer.update()
 raw=bytearray()
 for o in list(b.context.scene.objects):
  if o.hide_get():continue
  o.name=name
  m=o.data;m.calc_loop_triangles();M=o.matrix_world
  N=M.to_3x3().inverted().transposed()
  for tri in m.loop_triangles:
   raw+=bytes.fromhex(m.materials[m.polygons[tri.polygon_index].material_index].name[:6])
   for j in reversed(tri.loops):
    v=m.vertices[m.loops[j].vertex_index]
    p=M@v.co;n=(N@(v.normal if tri.use_smooth else tri.normal)).normalized()
    raw+=struct.pack('<hhhbbbBB',*[round(x*50) for x in p],*[round(x*126) for x in n],*[max(0,min(255,round(255*x))) for x in m.uv_layers.active.data[j].uv])
  o.hide_set(True)
 data=base64.b64encode(raw).decode()
 print(name,len(raw)//36)
 out.append('static const char '+name+'Data[]=\n'+'\n'.join('"'+data[i:i+3000]+'"' for i in range(0,len(data),3000))+';')
# Tournament arena: inset luminous raceways, ribbed parapets, aisle lights and overhead trusses
for s in [-1,1]:
 for h in [8,74]:
  obj((0,s*264,h),(772,1,1.5),aqua if h==74 else '354762')
 for x in range(-360,361,60):
  obj((x,s*263,41),(1.5,2,64),'263852')
  for k in range(3):obj((x+k*5-5,s*262,41),(3,1,17-k*3),white if k==0 else aqua,(0,.45,0))
 for j in range(4):
  obj((0,s*(279+53*j),36+j*54),(770,2,2),'67819B')
  for x in [-270,-90,90,270]:
   obj((x,s*(279+53*j),28+54*j),(15,2,3),gold)
 for y in [-320,-212,212,320]:
  obj((s*460,y,200),(18,13,390),ink)
  obj((s*449,y,188),(3,3,264),white)
 for z in [115,335]:
  obj((s*458,0,z),(10,905,6),ink)
  obj((s*452,0,z),(2,905,1.8),aqua)
 for y in range(-380,381,40):
  obj((s*448,y,327),(8,28,9),white,(0,s*.35,0))
 for x in [-246,246]:
  obj((x,s*189,304),(265,24,7),ink)
  for k in [-1,0,1]:obj((x,s*189+k*7,299),(253,4,2),white)
 for y in [-88,88]:
  obj((s*1.5,y,87),(1.4,4,6),ink)
  obj((s*2.3,y,87),(.2,2,1),white)
 for y in [-56,56]:
  for j in range(3):obj((s*137.18,y+j*1.5,71),(.24,1,3-j*.45),aqua,(.4,0,0))
export('ArenaTrim')
# Anatomical shakehand grip with extended index, thumb pad, bent digits and fingernails
oval((1.1,.6,-14.3),(6.2,8.1,10.8),skin,(.22,-.22,0))
for j in range(3):
 z=-11.6-j*1.92
 oval((-.5,2.15,z),(5.7,2.4,2.25),skin,(0,.08,.3))
 oval((-2.45,.42,z+.1),(2.25,4.8-j*.5,2.04),skin,(.09,0,-.19))
 oval((-3.49,-.94+j*.15,z+.27),(.2,1.45,1.13),'D99679',(.12,0,-.17))
oval((-1.27,-1,-8.03),(2.1,10,2.03),skin,(-.33,0,.05))
oval((-2.23,-4.6,-6.79),(.22,1.66,1.16),'DC9E80',(-.33,0,.05))
oval((1.75,-2.6,-10.8),(2.7,3.1,8.1),skin,(.16,.1,0))
oval((1,1,-18.6),(7.4,8,4.5),ink)
for z in [-18,-19]:oval((1,1,z),(7.53,8.12,.7),aqua)
export('ProGrip')
for s in [-1,1]:
 for j in range(3):obj((s*.675,j*.49-1,-5.9),(.035,.28,1.16-j*.16),gold,(.37,0,0))
 for j in range(12):
  t=j*pi/6
  obj((s*.674,6.88*cos(t),7.33*sin(t)),(.025,.55,.075),'E77468' if s<0 else '878998',(t,0,0))
export('BladeTrim')
for s in [-1,1]:
 oval((5,s*20,131),(18.3,15.3,21.2),ink)
 for j in range(2):oval((5,s*20,125+j*1.9),(17.3,15.7,1.4),white if j else red)
 oval((11,s*7,163),(13,4,9),'251B1C')
 oval((19.8,s*3.4,157),(2.2,3.65,1.46),'E9DACA')
 oval((20.88,s*3.45,157),(1,1.22,1.37),'291B18')
 oval((20.35,s*3.55,158.6),(1.6,4.55,.89),'271E1A',(s*.16,0,0))
 oval((14,s*5,168),(15,7,6),'302326',(0,-.19,0))
 for j in range(3):obj((14.6,s*(8+j*1.4),133-j*.9),(1.4,1.2,3.1),white,(s*.25,.15,0))
oval((17.8,0,165),(8,15.5,5.3),'261B1A',(0,.22,0))
oval((19.7,0,150.9),(1.7,5,.8),'874639')
export('Kit')
(root.parent/'Source'/'Stadium.inl').write_text('\n'.join(out))
for o in b.context.scene.objects:o.hide_set(False)
b.ops.wm.save_as_mainfile(filepath=str(root/'Stadium.blend'))

