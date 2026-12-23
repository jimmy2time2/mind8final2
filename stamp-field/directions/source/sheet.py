import sys,numpy as np; from PIL import Image
import subprocess
def load(p,a=False):
    im=Image.open(p); 
    # pillow drops 16-bit RGBA; go through ffmpeg
    w,h=im.size; b=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','rawvideo','-pix_fmt','rgba64le','-'],capture_output=True).stdout
    return np.frombuffer(b,'<u2').reshape(h,w,4).astype(float)/65535
if __name__=='__main__':
    L=[load(p)[...,0] for p in sys.argv[2:]]; Image.fromarray((np.clip(np.concatenate(L,1),0,1)*255).astype('uint8')).save(sys.argv[1])
