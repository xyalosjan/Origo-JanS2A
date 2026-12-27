import bpy as b, os
root=os.path.dirname(os.path.abspath(__file__))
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
