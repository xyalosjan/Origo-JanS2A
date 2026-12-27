# Stadium kit. Centimetres, floor-centred origins.
from pathlib import Path
exec(Path(__file__).with_name('make.py').read_text(encoding='utf-8-sig').split("piece((0,0,0),(4,4,4)")[0])
for i in range(-11,12):
    piece((0,i*46,-1.5),(1480,45.95,3),'344962' if i%2 else '32465E')
for i in (-1,1):
    piece((i*306,0,.02),(3,482,.025),white)
    piece((0,i*240,.02),(615,3,.025),white)
    piece((i*490,0,224),(8,1060,450),'16273D')
    piece((0,i*503,224),(980,8,450),'132337')
    for j in range(-15,16):
        piece((i*481,j*32,210),(7,28,412),'233850' if j%2 else '294058',.7)
        piece((i*476,j*32,235),(3,3,106+55*cos(.48*j)),teal if j%3 else '167798')
    for k in range(-2,3):
        piece((i*397,k*155,38),(4,154,76),'101E34',.6)
        piece((i*397,k*155,76),(5,154,2),teal)
        piece((i*397,k*155,3),(7,154,5),dark)
        for j in range(3):
            piece((i*394,k*155+j*8-63,38),(1,5,22-j*4),teal,rot=(i*.38,0,0))
        font=b.data.curves.new('Brand','FONT');font.body='R A L L Y';font.align_x='CENTER';font.align_y='CENTER';font.size=21;font.extrude=.15
        ob=b.data.objects.new('Brand',font);b.context.collection.objects.link(ob)
        ob.location=(393*i,k*155-1,38);ob.rotation_euler=(pi/2,0,-i*pi/2)
        b.ops.object.select_all(action='DESELECT');ob.select_set(True);b.context.view_layer.objects.active=ob
        b.ops.object.convert(target='MESH');finish(b.context.object,white)
    for k in (-1,1):
        piece((i*144,k*140,360),(160,34,8),dark,1)
        for j in (-1,0,1):piece((i*144,k*140+j*9,355),(155,6,2),white,.4)
    for j in range(4):
        piece((0,i*(308+53*j),20+j*27),(780,54,38+j*54),'162233')
    piece((0,i*267,40),(5+776,4,80),dark)
    piece((0,i*267,80),(780,5,2),teal)
piece((0,0,457),(1010,1050,14),dark)
save('Hall')
piece((0,0,0),(5,5,.08),'091D31',kind=1)
save('Contact')
skin='BE815D';hair='241E21'
def body(p,s,c,r=0):
    return piece(p,s,c,0,2,(0,r,0))
def tube(rows,c):
    n=24;v=[];f=[]
    for z,x,y,a,d in rows:
        for k in range(n):
            t=k*2*pi/n
            v.append((x+a*cos(t),y+d*sin(t),z))
    for i in range(len(rows)-1):
        for j in range(n):
            a=i*n+j;d=i*n+(j+1)%n
            f.append((a,d,d+n,a+n))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    mesh=b.data.meshes.new('Form');mesh.from_pydata(v,[],f);mesh.update()
    uv=mesh.uv_layers.new()
    for face in mesh.polygons:
        face.use_smooth=face.loop_total==4
        for idx in face.loop_indices:
            vi=mesh.loops[idx].vertex_index
            uv.data[idx].uv=((vi%n)/n,(vi//n)/(len(rows)-1))
    o=b.data.objects.new('Form',mesh);b.context.collection.objects.link(o);finish(o,c)
def athlete(shirt):
    tube([(84,-6,0,12,17),(92,-5,0,13,17),(102,-3,0,12,15),(115,0,0,12,17),(126,3,0,13,21),(134,5,0,11,22),(139,6,0,9,19),(143,7,0,7,9)],shirt)
    tube([(138,6,0,7,8),(145,8,0,6,6),(153,10,0,6,6)],skin)
    tube([(141,7,0,8,10),(143,7,0,7,9)],dark)
    tube([(146,15,0,4,4),(149,13,0,7,6),(155,12,0,9,8),(162,11,0,9.6,8.1),(167,11,0,8,7),(170,11,0,4,4)],skin)
    body((10,0,165),(21,17,12),hair)
    body((13,0,162),(18,17.5,3),shirt)
    body((21,0,155),(4,3,4),skin)
    body((20,0,151),(1,5,.55),'6E4134')
    for s in (-1,1):
        body((20,s*3.5,157),(1.7,2,1.4),hair)
        body((20,s*3.6,159),(1,4,.7),hair)
        body((11,s*8,155),(4,2.5,5),skin)
        body((5,20*s,131),(17,14,20),shirt)
        body((6,20*s,125),(15,14,3),white)
        tube([(71,3,s*14,9,9),(77,-1,s*13,10,10),(90,-6,s*10,12,11),(94,-5,s*9,12,10)],dark)
        tube([(10,-5,s*24,4,4),(24,-3,s*22,5,5),(35,2,s*21,7,6),(49,9,s*19,6,6),(55,11,s*18,7,7),(69,5,s*15,9,8),(77,1,s*13,10,9)],skin)
        tube([(6,-6,s*24,5,5),(21,-4,s*23,5.7,5.4)],white)
        body((1,s*24,6),(29,13,13),white)
        piece((1,24*s,1.8),(28,13,3),dark,1.3)
        for j in range(3):piece((j*3+1,24*s,11),(1,10,1.6),shirt,.25)
    body((11,22,113),(11,11,32),skin,-.38)
    body((26,23,107),(32,10,10),skin,-.38)
    body((40,23,113),(11,8,10),skin)
    for s in (-1,1):
        piece((3+s*12.9,0,127),(2.1,2.6,12),white,.25,rot=(0,.22,0))
        piece((3+s*12.9,5,127),(2.1,2.6,12),white,.25,rot=(0,.22,0))
athlete('19B8AD');save('Home')
athlete('DD3844');save('Away')
body((0,0,0),(10,10,100),skin)
save('Arm')
body((0,0,-14),(8,8.5,10),skin)
for j in range(4):body((-3.1,0,-11.6-j*1.5),(2.7,7,1.65),skin)
save('Grip')
body((0,0,58),(25,36,48),'334864')
body((0,0,88),(19,17,23),'A3765C')
body((0,0,95),(20,18,12),hair)
for s in (-1,1):
    body((9,10*s,33),(43,14,17),dark)
    body((18,s*16,53),(12,10,32),'475B78',-.85)
    body((26,s*10,15),(13,13,35),dark)
    body((31,s*10,1),(23,13,9),steel)
save('Fan')
b.ops.wm.save_as_mainfile(filepath=os.path.join(root,'Arena.blend'))

# reinforced for distance
for k in range(-60,61):piece((0,k*1.5,83.25),(.20,.20,14.5),dark)
for k in range(10):piece((.039,0,76.3+k*1.5),(.17,182,.17),dark)
piece((0,0,90.5),(.45,183,1.5),white,.13)
piece((0,0,76.22),(.2,183,.35),dark)
save('Net')

