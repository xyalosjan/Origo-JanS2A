import bpy as b, math, os
from math import pi,sin,cos
from mathutils import Vector
root=os.path.dirname(os.path.abspath(__file__))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.scene.unit_settings.scale_length=.01
dark='15212D'; white='F0F2EA'; steel='859AA6'; teal='17C5AF'; blue='116495'
parts=[]
def finish(o,c,bevel=0):
    m=b.data.materials.get('M'+c) or b.data.materials.new('M'+c)
    m.diffuse_color=(*[pow(int(c[k:k+2],16)/255,2.2) for k in (0,2,4)],1)
    o.data.materials.append(m)
    if bevel:
        v=o.modifiers.new('Edge','BEVEL');v.width=bevel;v.segments=3
        b.context.view_layer.objects.active=o
        b.ops.object.modifier_apply(modifier=v.name)
    parts.append(o)
    return o
def piece(p,s,c,bevel=0,kind=0,rot=(0,0,0)):
    if kind==1:b.ops.mesh.primitive_cylinder_add(vertices=40,radius=.5,depth=1)
    elif kind==2:b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.5)
    else:b.ops.mesh.primitive_cube_add(size=1)
    o=b.context.object;o.location=p;o.scale=s
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler=rot
    if kind:
        for f in o.data.polygons:f.use_smooth=len(f.vertices)<=4
    return finish(o,c,bevel)
def save(name):
    b.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    b.context.view_layer.objects.active=parts[0]
    if len(parts)>1:b.ops.object.join()
    o=b.context.object;o.name=name;o.data.name=name
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    b.ops.object.material_slot_remove_unused()
    print('RALLY',name,tuple(o.dimensions),len(o.data.polygons))
    b.ops.export_scene.fbx(filepath=os.path.join(root,name+'.fbx'),use_selection=True,axis_forward='-Y',axis_up='Z',apply_unit_scale=True,apply_scale_options='FBX_SCALE_UNITS',bake_anim=False,mesh_smooth_type='FACE',path_mode='STRIP')
    parts.clear()
    return o
piece((0,0,0),(4,4,4),'FFE080',kind=2)
ball=save('Ball')
ball.location=(12,9,78.1)

piece((0,0,75),(274,152.5,2),blue,.12)
piece((0,0,76.014),(270,.3,.02),white)
for i in (-1,1):
    piece((136*i,0,76.018),(2,152.5,.03),white)
    piece((0,75.25*i,76.018),(270,2,.03),white)
    piece((0,73*i,70.6),(271,3,6.8),dark,.28)
    piece((0,74.53*i,68.4),(269,.1,.52),teal)
    piece((134*i,0,70.6),(3,144,6.8),dark,.28)
    piece((135.52*i,0,69),(.14,142,.5),teal)
    piece((0,91.5*i,81.5),(2,2,20),dark,.16)
    piece((0,83*i,72),(4,19,2.5),dark,.2)
    piece((0,91.5*i,91.4),(2.2,2.2,.6),steel,.14,1)
    piece((105*i,0,12),(6,135,5),dark,.45)
    for j in (-1,1):
        piece((105*i,60*j,40),(5,5,68),dark,.35)
        piece((105*i,60*j,6),(4,4,6),steel,.18,1)
        piece((105*i,60*j,3),(6,6,3),dark,.4,1,(pi/2,0,0))
        piece((105*i,60*j,20),(5.4,5.4,2),teal,.15)
        piece((79*i,60*j,49),(4,4,69),dark,.25,0,(0,-i*.80,0))
        for x in (16,125):
            piece((x*i,74.6*j,71),(1.2,1.2,.35),steel,.07,1,(pi/2,0,0))
save('Table')
# Cord mesh with a woven white header
for k in range(-60,61):piece((0,k*1.5,83.25),(.096,.096,14.5),dark)
for k in range(10):piece((.039,0,76.3+k*1.5),(.09,182,.09),dark)
piece((0,0,90.5),(.45,183,1.5),white,.13)
piece((0,0,76.22),(.2,183,.35),dark)
save('Net')
for x,h,c in ((0,.68,'CE965D'),(-.49,.30,'C31D32'),(.49,.30,'202128')):
    piece((x,0,0),(16.4,15.4,h),c,.058,1,(0,pi/2,0))
for x in (-.28,.28):piece((x,0,0),(16.44,15.44,.05),dark,.008,1,(0,pi/2,0))
piece((0,0,-12.25),(2.38,3.28,11.8),'BE824A',.6)
for i in (-1,1):
    piece((i*1.18,0,-12.45),(.16,1.32,10.9),dark,.07)
    piece((i*1.28,0,-9),(.07,.51,3.4),teal,.02)
piece((0,0,-17.96),(2.5,3.4,.65),dark,.21)
bat=save('Bat')
bat.location=(-125,0,104)
# Ball rotation mark
for j in (-1,1):
    for n in range(-6,7):
        t=n*.044
        piece((j*2*cos(t),2*sin(t),0),(.016,.094,.11),dark,rot=(0,0,j*t))
mark=save('Logo')
mark.location=ball.location
b.ops.wm.save_as_mainfile(filepath=os.path.join(root,'Rally.blend'))
# 4K seamless micrograin, packed ambient occlusion / roughness / metallic
import numpy as np
N=4096
rng=np.random.default_rng(727)
h=rng.random((N,N),dtype=np.float32)-.5
pixels=np.ones((N,N,4),dtype=np.float32)
def write(name):
    im=b.data.images.new(name,width=N,height=N,alpha=False)
    im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(pixels.ravel())
    im.filepath_raw=os.path.join(root,name+'.png');im.file_format='PNG';im.save()
    b.data.images.remove(im)
pixels[:,:,0]=.5+.042*(h-np.roll(h,1,1))
pixels[:,:,1]=.5+.042*(h-np.roll(h,1,0))
pixels[:,:,2]=.997
write('Grain_N')
pixels[:,:,0]=.975+h*.048
pixels[:,:,1]=.54+h*.16
pixels[:,:,2]=0
write('Grain_ORM')
