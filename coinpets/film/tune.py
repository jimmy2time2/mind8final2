import json,sys,wave,numpy as np
import os;S=os.path.dirname(os.path.abspath(__file__))+'/vid/';n=sys.argv[1];seed=int(sys.argv[2]);J=json.load(open(S+n+'.json'));R=44100;L=J['len'];N=int(R*L)+1;out=np.zeros(N)
def note(f,at,d,vol,kind='sq',to=None):
    i=int(at*R);m=min(int(d*R),N-i)
    if m<=0:return
    t=np.arange(m)/R;fr=np.geomspace(f,to,m) if to else np.full(m,f);ph=np.cumsum(fr)/R%1
    w={'sq':np.where(ph<.5,1.,-1.),'pu':np.where(ph<.25,1.,-1.),'tr':4*abs(ph-.5)-1,'no':np.random.RandomState(i).uniform(-1,1,m)}[kind]
    env=np.minimum(1,t/.004)*np.exp(-t*3.2/d)*np.minimum(1,(m-np.arange(m))/200);out[i:i+m]+=w*env*vol
hz=lambda k:440*2**((k-69)/12)
B=60/126;prog=[[60,64,67],[57,60,64],[65,69,72],[67,71,74]] if seed%2==0 else [[62,66,69],[67,71,74],[59,62,66],[69,73,76]]
rs=np.random.RandomState(seed);riff=[rs.randint(0,3) for _ in range(8)];k=0;t=0
while t<L-.9:
    ch=prog[(k//8)%4];note(hz(ch[riff[k%8]]+12),t,.2,.075,'pu')
    if k%2==0:note(hz(ch[0]-24),t,.24,.17,'tr')
    if k%4==0:note(150,t,.13,.26,'tr',45)
    if k%4==2:note(1000,t,.07,.05,'no')
    note(1000,t+B/4,.025,.018,'no');k+=1;t+=B/2
for i,x in enumerate(prog[0]+[prog[0][0]+12]):note(hz(x+12),t+i*.07,.55,.08,'pu')
SFX={'pop':[(700,0,.09,1200)],'eat':[(320,0,.06,None),(280,.13,.06,None),(340,.26,.06,None),(300,.5,.06,None),(360,.63,.06,None)],'sell':[(300,.33,.16,110),(280,.58,.16,100),(260,.83,.16,95),(240,1.08,.16,90)],'sad':[(330,0,.18,None),(277,.2,.3,None)],'hatch':[(260,.4,.07,None),(300,.65,.07,None),(260,.9,.07,None),(340,1.15,.07,None),(660,1.5,.1,None),(880,1.6,.1,None),(1320,1.7,.25,None)],'grow':[(392,.2,.1,None),(494,.35,.1,None),(587,.5,.1,None),(784,.65,.1,None),(988,.8,.1,None),(1175,.95,.1,None),(1568,1.5,.35,None)],'win':[(523,0,.1,None),(523,.11,.1,None),(698,.22,.1,None),(880,.33,.1,None),(1046,.44,.35,None)],'hit':[(520,.25,.14,120)],'end':[(784,0,.1,None),(988,.1,.1,None),(1318,.2,.3,None)]}
for at,c in J['cues']:
    if c.startswith('step'):note(hz(72+[0,2,4,5,7,9,11,12,14,16][int(c[4:])]),at,.16,.12,'sq');continue
    for f,o,d,to in SFX.get(c,[]):note(f,at+o,d,.13,'sq',to)
    if c=='hit':note(900,at+.25,.12,.16,'no')
out=np.tanh(out*1.5)*.72;f=int(.25*R);out[-f:]*=np.linspace(1,0,f)
w=wave.open(S+n+'.wav','wb');w.setparams((1,2,R,0,'NONE',''));w.writeframes((out*32767).astype('<i2').tobytes())
