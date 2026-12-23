import sys,os,base64,io,numpy as np; sys.path.insert(0,'.'); from sheet import load; from PIL import Image
q=sys.argv[1]; P=lambda n:load(f'r/m1_{q}_{n}.png')
def jp(chs,path,ql=87): im=Image.fromarray((np.clip(np.stack(chs,-1),0,1)*255+.5).astype('uint8')); im.save(path,quality=ql,subsampling=0,optimize=True); print(path,os.path.getsize(path)//1024,'KB',im.size)
a=P('amb'); 
def un(p): return np.where(p[...,3:]>1e-3,p[...,:3],0)[...,0]
jp([un(a),un(P('top')),un(P('bot'))],'d/m1a.jpg'); jp([un(P('key')),un(P('tray')),a[...,3]],'d/m1b.jpg')
if os.path.exists('r/m2_b_scr.png'):
    for s in 'ab':
        L={n:load(f'r/m2_{s}_{n}.png') for n in('moon','scr','ord','dep')}
        A=[un(L['moon']),un(L['scr']),L['moon'][...,3]]; o=L['ord'][...,0]*L['ord'][...,3]; d=L['dep'][...,0]
        for n,c in(('1',A),('2',[o,d,o*0])): Image.fromarray((np.clip(np.stack(c,-1),0,1)*255+.5).astype('uint8')).save(f'd/m2{s}{n}.png',optimize=True); print(n,os.path.getsize(f'd/m2{s}{n}.png')//1024)
