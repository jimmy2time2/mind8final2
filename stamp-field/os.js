// What makes the wall alive: its sounds and its faces.
// Every sound is made here, from nothing. Browsers only allow them after the first touch.
const SOUND=(()=>{let ac,out,nz,hum,off=false;try{off=localStorage.getItem('last-computer-quiet')=='1'}catch{}
const S={get off(){return off},set off(v){off=v;try{localStorage.setItem('last-computer-quiet',v?'1':'0')}catch{}if(out)out.gain.value=v?0:.8},
 on(){try{if(!ac){ac=new(self.AudioContext||self.webkitAudioContext);const c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=off?0:.8;c.connect(out).connect(ac.destination);S.to=c;nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!='running')ac.resume()}catch{}},
 tone(f,f2,d,v=.1,type='square',at=0){if(!ac||off)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(S.to);o.start(t);o.stop(t+d)},
 hiss(f,q,d,v=.2,at=0){if(!ac||off)return;const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(S.to);s.start(t,Math.random()*.8);s.stop(t+d)},
 thunk(v=.7){S.tone(110,38,.24,v,'sine');S.hiss(500,.6,.06,v*.7)},tune(...n){n.forEach((f,i)=>S.tone(f,f,.24,.07,'square',i*.1))},
 // the discs themselves: more of them turning, louder
 clatter(n){if(!ac||off||n<1)return;const v=Math.min(.32,.025+n/1600);for(let i=0;i<Math.min(4,1+n/60);i++)S.hiss(2600+Math.random()*2600,3,.018+Math.random()*.02,v,Math.random()*.03)},
 motor(on,v=.07){if(!ac)return;if(!hum){hum=ac.createGain();hum.gain.value=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=240;for(const[t,q]of[['sawtooth',50],['square',100.7]]){const o=ac.createOscillator();o.type=t;o.frequency.value=q;o.connect(f);o.start()}f.connect(hum).connect(S.to)}hum.gain.setTargetAtTime(on?v:0,ac.currentTime,.2)},
 voice(w){const f={MOTHER:210,BISCUIT:520,AUDIT:330,NULL:95}[w]||160;S.tone(f*(1+Math.random()*.12),f*.92,.045,.045)}};return S})();

// Four bots live behind one wall. Whoever speaks, it becomes their face.
const FACE=(()=>{const P=(...a)=>WALL.px(...a);
const LOOKS={MOTHER:{rx:10,ry:12,lid:.4,mouth:'flat'},BISCUIT:{rx:11,ry:12,pup:.56,mouth:'grin'},AUDIT:{rx:11,ry:7,sq:true,brow:1,mouth:'line'},NULL:{rx:9,ry:11,hollow:true,mouth:''},'':{rx:10,ry:14,mouth:'smile'}};
function eye(cx,cy,o,side){const{rx,ry,open,lx,ly,look}=o,mood=o.mood;
 if(mood=='happy'){for(let i=-rx;i<=rx;i++)for(let k=0;k<Math.max(2,rx*.28);k++)P(cx+i,cy+(i/rx)**2*rx*.9-rx*.4+k,1);return}
 if(mood=='dead'){for(let i=-rx*.7;i<=rx*.7;i+=.5)for(let k=0;k<Math.max(2,rx*.25);k++){P(cx+i+k*.7,cy+i,1);P(cx+i+k*.7,cy-i,1)}return}
 const h=ry*open;if(h<1.4){const t=Math.max(1,Math.round(rx*.18));for(let i=-rx;i<=rx;i++){const s=(look.sq?0:2*rx/10)*(1-(i/rx)**2);for(let k=0;k<t;k++)P(cx+i,cy+s+k,1)}return}
 const X=lx*rx*.4,Y=ly*h*.42,r=Math.min(ry,rx)*(mood=='scared'?.2:look.pup||.44);
 for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const e=look.sq?Math.max(Math.abs(x)/(rx+.4),Math.abs(y)/(h+.4)):(x/(rx+.4))**2+(y/(h+.4))**2;if(e>1)continue;if(look.lid&&y<-h+2*h*look.lid*(.9+.1*open)-(side<0?-x:x)*.12)continue;const d=Math.hypot(x-X,y-Y);
  if(look.hollow){const rim=(x/(rx-1.6))**2+(y/(h-1.6))**2>1;if(side<0?rim||d<1.6*rx/9:Math.hypot(x,y)<1.5*rx/9)P(cx+x,cy+y,1);continue}
  P(cx+x,cy+y,Math.hypot(x-X+r*.42,y-Y+r*.5)<r*.34&&mood!='scared'?1:d<r?0:1)}
 if(look.lid)for(let i=-rx;i<=rx;i++)P(cx+i,cy-h+2*h*look.lid-(side<0?-i:i)*.12-1,1);
 if(look.brow||mood=='angry')for(let i=-rx;i<=rx;i++)for(let k=0;k<Math.max(2,rx*.2);k++)P(cx+i,cy-ry-rx*.55+(side<0?i:-i)*.32+k,1)}
function mouth(cx,cy,k,type,m){const w=Math.round(5*k);if(m>.08&&type!='o'){const W=Math.max(2,w*(type=='grin'?1:.75)),H=Math.max(1,(type=='grin'?5:3.4)*k*m);for(let y=-Math.ceil(H);y<=H;y++)for(let x=-Math.ceil(W);x<=W;x++){const q=type=='grin'&&y<0?9:(x/W)**2+(y/H)**2;if(q<=1.05)P(cx+x,cy+y+1,1)}return}
 if(type=='o'){const r=(2+m)*k;for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const q=Math.hypot(x,y);if(q<=r+.5&&q>r-.9)P(cx+x,cy+y,1)}return}
 if(!type)return;for(let i=-w;i<=w;i++){const c=(i/w)**2,y=type=='flat'?0:type=='line'?0:type=='sad'?2.4*k*c:type=='zig'?(Math.floor((i+w)/2)%2?1.5:-1)*k:2.4*k*(1-c);P(cx+i,cy+y,1);if(k>.8)P(cx+i,cy+y+1,1)}}
return{draw({who='',x,y,k=1,open=1,lx=0,ly=0,mood='',talk=0,sleep=false,noMouth=false}){const look=LOOKS[who]||LOOKS[''],rx=look.rx*k,ry=look.ry*k,g=14.5*k,o={rx,ry,open,lx,ly,look,mood};eye(x-g,y,o,-1);eye(x+g,y,o,1);if(!noMouth)mouth(x,y+LOOKS[''].ry*k+6.5*k,k,sleep?'o':mood=='sad'||mood=='dead'?'sad':mood=='scared'?'zig':mood=='happy'?'smile':look.mouth,talk)}}})();
