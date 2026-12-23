const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
// The dusk field. Every surface writes tone, normal and distance; one post pass turns that into green pencil and ink.
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,sat=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>mix(a,b,rnd());
const U={time:{value:0},reveal:{value:0},dissolve:{value:0},belt:{value:0},sway:{value:1},clip:{value:1e3}};
const canvasTex=(c,wrap)=>{const t=new T3.CanvasTexture(c);t.anisotropy=16;if(wrap)t.wrapT=T3.RepeatWrapping;return t};

/* ---------- material ---------- */
function ink(o={}){
  const d={};for(const k of['SWAY','GRASS','GROUND','SCREEN','PAPER','CUT','REVEAL','INSIDE','PERF','BELT','FLAT','LILY','LAMP','GREEN','PAGE'])if(o[k])d[k]=1;if(o.map)d.MAP=1;
  return new T3.ShaderMaterial({defines:d,side:T3.DoubleSide,uniforms:{...U,tone:{value:o.tone??.8},map:{value:o.map||null},off:{value:V(0,0,0)}},
  vertexShader:`attribute float tn,vein;uniform float time,sway,ext,wilt,seed;uniform vec2 hang;varying float bell;varying vec3 wq;varying vec2 u;varying vec3 vn,wn,vp,wp;varying float t,ve;
  void main(){u=uv;t=tn;ve=vein;vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;n=mat3(instanceMatrix)*n;t*=.9+.1*sin(instanceMatrix[3].x*31.+instanceMatrix[3].z*17.);
  #endif
  #ifdef SWAY
   float h=max(p.y,0.);p.x+=sway*h*h*.018*sin(time*1.1+p.x*.0+instanceMatrix[3].z*.8+instanceMatrix[3].x);p.z+=sway*h*h*.01*cos(time*.8+instanceMatrix[3].x*1.3);
  #endif
  #ifdef LILY
   bell=step(.8,tn);vec2 hg=hang;
   if(bell>.5){p.xz=vec2(hg.x,0.)+(p.xz-vec2(hg.x,0.))*mix(1.,.5,wilt);}
   float H=clamp(p.y/hg.y,0.,1.3);p.y+=ext*(bell>.5?1.:smoothstep(.02,.95,H));
   float q=wilt*1.15*pow(min(H,1.),1.6)+sway*.03*H*H*sin(time*1.2+seed);p.xy=vec2(p.x*cos(q)+p.y*sin(q),p.y*cos(q)-p.x*sin(q));p.z+=sway*.03*H*H*cos(time*.9+seed);
  #endif
  #ifdef GRASS
   n=vec3(0.,1.,0.);
  #endif
   wn=mat3(modelMatrix)*n;vec4 w=modelMatrix*p;wp=p.xyz;wq=w.xyz;vec4 m=viewMatrix*w;vp=m.xyz;vn=mat3(viewMatrix)*wn;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float hot,wilt;varying float bell;uniform float tone,time,reveal,dissolve,belt,clip;varying vec3 wq;uniform sampler2D map;varying vec2 u;varying vec3 vn,wn,vp,wp;varying float t,ve;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
  #ifndef INSIDE
   if(wq.z>clip)discard;
   // once the screen opens, nothing behind the machine may show through it
   if(dissolve>0.&&wq.z<.9){float cz=cameraPosition.z-1.;if(cz<=0.)discard;vec2 k=abs(mix(cameraPosition,wq,cz/(cameraPosition.z-wq.z)).xy-vec2(0.,2.177));if(k.x<1.34&&k.y<.96)discard;}
  #endif
   vec3 n=normalize(vn),w=normalize(wn);if(dot(n,vp)>0.){n=-n;w=-w;}
   float b=tone*t,l=dot(w,normalize(vec3(.55,.75,.5)))*.5+.5;b*=mix(.52,1.06,smoothstep(.15,.85,l));vec2 q=u;float ds=length(vp);
  #ifdef BELT
   q.y+=belt;
  #endif
  #ifdef MAP
   vec4 m=texture2D(map,q);
   #ifdef CUT
    if(m.a<.5)discard;
   #endif
   #ifdef REVEAL
    if(1.-u.y>reveal*1.02-.01+.004*sin(u.x*60.))discard;
   #endif
   #ifdef PAPER
    b=smoothstep(.1,.85,m.r)*mix(.8,1.,l);
   #else
    b*=m.r;
   #endif
  #endif
   b*=1.-.55*smoothstep(.86,.97,ve);
  #ifdef PERF
   vec2 e=min(u,1.-u);float a=e.x<e.y?u.y:u.x;if(length(vec2((fract(a*15.)-.5)/15.,min(e.x,e.y)))<.019)discard;
  #endif
  #ifdef GROUND
   float r=length(max(abs(wp.xz-vec2(-.25,-.1))-vec2(1.75,1.25),0.));b=.72+.16*ns(wp.xz*vec2(1.3,.5))-.22*ns(wp.xz*vec2(26.,5.))*smoothstep(26.,4.,ds)-.12*ns(wp.xz*.35);b*=.62*mix(.3,1.,smoothstep(0.,1.1,r));b+=.42*exp(-length((wp.xz-vec2(0.,2.6))*vec2(.55,.42))*1.1);n=normalize((viewMatrix*vec4(0,1,0,0)).xyz);
  #endif
  #ifdef GRASS
   float r=length(max(abs(wp.xz-vec2(-.25,-.1))-vec2(1.75,1.25),0.));b=tone*.7*mix(.5,1.15,u.y)*(.8+.3*t)*mix(.5,1.,smoothstep(0.,.9,r));b+=.3*exp(-length((wp.xz-vec2(0.,2.6))*vec2(.55,.42))*1.1);
  #endif
  #ifdef SCREEN
   vec2 c=u-.5;float R=length(c*vec2(1.,1.1));
   if(R+.05*ns(u*26.)<dissolve*.85)discard;
   float e=pow(pow(abs(c.x*2.08),5.)+pow(abs(c.y*2.08),5.),.2),an=atan(c.y,c.x);
   b=.47+.13*(1.-u.y)*u.x+.1*smoothstep(.5,.0,length(c-vec2(.12,-.1)))-.2*smoothstep(.55,1.,e);b+=.018*(ns(vec2(u.x*20.+u.y*20.,u.y*120.-u.x*80.))-.5);
   float win=smoothstep(-.05,.5,an)*smoothstep(1.9,.95,an),hot=smoothstep(.66,.93,e)*smoothstep(.985,.955,e);b=mix(b,1.,win*hot*.6);
   b+=.1*smoothstep(-.4,-.9,an)*smoothstep(-2.6,-1.6,an)*smoothstep(.8,.95,e)*smoothstep(1.,.96,e);
   b=mix(b,-.08,min(1.,(1.-texture2D(map,u).r)*1.15));b+=dissolve*.4*smoothstep(.12,0.,R-dissolve*.85);
  #endif
  #ifdef LILY
   b*=mix(1.,.36,wilt);if(bell>.5&&hot>.5){b=clamp(b*b*.95+.02,.0,.96)+2.;}
  #endif
  #ifdef PAGE
   b=mix(b,.64,b<.64?.72:.5); // files and text sit on this glass, so it stays bright and even
  #endif
  #ifdef LAMP
   b=1.3*b+.12;
  #endif
  #ifdef GREEN
   b=clamp((b-.3)*1.5,-.25,1.)+4.;
  #elif defined(PAPER)
   b=clamp(b,0.,1.)+2.;
  #elif defined(LILY)
   if(b<2.)b=clamp(b,0.,1.);
  #else
   b=clamp(b,0.,1.);
  #endif
  #ifdef FLAT
   n=vec3(0.,0.,1.); // fine trim: shaded, but its lines come from the artwork
  #endif
  #ifdef INSIDE
   ds=-ds;
  #endif
   gl_FragColor=vec4(b,n.xy,ds);}`})}

/* ---------- geometry ---------- */
const PI=Math.PI;
function part(fn,nu,nv,wrap,tone=1){const pos=[],uv=[],tn=[],ve=[],ix=[],W=wrap?nu:nu+1;
  for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const r=fn(i/nu,j/nv);pos.push(r[0],r[1],r[2]);uv.push(r[3]??i/nu,r[4]??j/nv);tn.push(r[5]??tone);ve.push(r[6]??0)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i,b=j*W+(i+1)%W,c=a+W,d=b+W;ix.push(a,b,c,b,d,c)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return{pos,uv,tn,ve,ix,n:[...g.attributes.normal.array]}}
function merge(ps){const o={pos:[],uv:[],tn:[],ve:[],n:[],ix:[]};for(const p of ps){const b=o.pos.length/3;for(const k of['pos','uv','tn','ve','n'])for(const v of p[k])o[k].push(v);for(const i of p.ix)o.ix.push(i+b)}
  const g=new T3.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new T3.Float32BufferAttribute(a,n));f('position',o.pos,3);f('normal',o.n,3);f('uv',o.uv,2);f('tn',o.tn,1);f('vein',o.ve,1);g.setIndex(o.ix);return g}
function outline(w,h,r,bulge=0,cx=0,cy=0){const p=[],K=18,E=8,c=[[1,-1],[1,1],[-1,1],[-1,-1]];
  for(let k=0;k<4;k++){const[a,b]=c[k],a0=-PI/2+k*PI/2,q=[];for(let i=0;i<=K;i++){const t=a0+i/K*PI/2;q.push([a*(w/2-r)+r*Math.cos(t),b*(h/2-r)+r*Math.sin(t)])}
    p.push(...q);const[a2,b2]=c[(k+1)%4],t=a0+PI/2,e=[a2*(w/2-r)+r*Math.cos(t),b2*(h/2-r)+r*Math.sin(t)],l=q[K];for(let i=1;i<=E;i++)p.push([mix(l[0],e[0],i/(E+1)),mix(l[1],e[1],i/(E+1))])}
  return p.map(([x,y])=>[x+bulge*(1-(2*y/h)**2)*2*x/w+cx,y+bulge*(1-(2*x/w)**2)*2*y/h+cy])}
const NO=108;
const strip=(rings,tone,uvf)=>part((a,b)=>{const j=Math.round(b*(rings.length-1)),[o,z]=rings[j],p=o[Math.round(a*NO)%NO];return uvf?[p[0],p[1],z,...uvf(p[0],p[1])]:[p[0],p[1],z]},NO,rings.length-1,true,tone);
const cap=(o,z,tone,uvf,dome=0)=>{let cx=0,cy=0;for(const p of o){cx+=p[0]/NO;cy+=p[1]/NO}return part((a,b)=>{const p=o[Math.round(a*NO)%NO],x=mix(cx,p[0],b),y=mix(cy,p[1],b);return[x,y,z+dome*(1-b*b),...(uvf?uvf(x,y):[])]},NO,dome?8:1,true,tone)};
const box01=(w,h,cx=0,cy=0)=>(x,y)=>[(x-cx)/w+.5,(y-cy)/h+.5];
function slab(w,h,d,r=.03,bev=.02,tone=1){const f=box01(w,h),a=outline(w,h,r),b=outline(w-2*bev,h-2*bev,Math.max(.004,r-bev*.5));return[cap(a,-d/2,tone*.8,f),strip([[a,-d/2],[a,d/2-bev]],tone*.85,f),strip([[a,d/2-bev],[b,d/2]],tone*1.1,f),cap(b,d/2,tone,f)]}
// quarter-round edge from outline size w,h at z0 up to z1, shrinking by z1-z0 scaled k: smooth, no facets
const round=(w,h,rad,z0,z1,inset,cx=0,cy=0,tone=1,uvf,n=10)=>strip(Array.from({length:n+1},(_,i)=>{const a=i/n*PI/2,q=inset*(1-Math.cos(a));return[outline(w-2*q,h-2*q,Math.max(.004,rad-q*.6),0,cx,cy),z0+(z1-z0)*Math.sin(a)]}),tone,uvf);
const rim=(w,h,rad,t,z,up,cx,cy,tone=1)=>strip(Array.from({length:13},(_,i)=>{const a=i/12*PI,q=t*(1-Math.cos(a))/2;return[outline(w-2*q,h-2*q,Math.max(.004,rad-q),0,cx,cy),z+up*Math.sin(a)]}),tone);
const mesh=(g,m,p,to)=>{const o=new T3.Mesh(Array.isArray(g)?merge(g):g,m);if(p)o.position.set(...p);if(to)to.add(o);return o};
function tube(pts,rad,seg=20,sides=8,tone=1){const c=new T3.CatmullRomCurve3(pts),f=c.computeFrenetFrames(seg,false);return part((a,b)=>{const j=Math.round(b*seg),p=c.getPointAt(j/seg),r=typeof rad=='function'?rad(b):rad,N=f.normals[j],B=f.binormals[j],x=Math.cos(a*2*PI)*r,y=Math.sin(a*2*PI)*r;return[p.x+N.x*x+B.x*y,p.y+N.y*x+B.y*y,p.z+N.z*x+B.z*y]},sides,seg,true,tone)}

const gl=document.getElementById('gl');
const scene=new T3.Scene(),camera=new T3.PerspectiveCamera(50,1,.08,160);
const outside=new T3.Group(),inside=new T3.Group(),machine=new T3.Group();scene.add(outside);outside.add(machine);
const TY=2.177,HIT=[];

/* ---------- machine ---------- */
const px=x=>(x-605)/300,py=y=>(1110-y)/300;
{const M=ink({tone:.8}),rec=outline(2.98,2.12,.2,0,.007,TY),back=outline(3.1,2.9,.4,0,0,1.75),i1=outline(3.44,3.34,.31-.08*.6,0,0,1.75);
 // front plate artwork: 3072px across, drawn in the recording's own pixel grid
 const Q=3072,c=canvas(Q,Math.round(Q*3.5/3.6)),x=c.getContext('2d'),S=Q/1080;x.scale(S,S);x.translate(-65,-60);
 const R=(a,b,w,h,r)=>{const p=new Path2D();p.moveTo(a+r,b);p.arcTo(a+w,b,a+w,b+h,r);p.arcTo(a+w,b+h,a,b+h,r);p.arcTo(a,b+h,a,b,r);p.arcTo(a,b,a+w,b,r);p.closePath();return p};
 x.fillStyle='#fff';x.fillRect(65,60,1080,1050);let g=x.createLinearGradient(95,92,1115,1082);g.addColorStop(0,'#c9c9c9');g.addColorStop(.5,'#dadada');g.addColorStop(1,'#d2d2d2');x.fillStyle=g;x.fill(R(95,92,1020,990,46));
 x.lineWidth=2.1;x.strokeStyle='#4a4a4a';x.stroke(R(95,92,1020,990,46));
 x.lineCap='round';for(let i=0;i<420;i++){const a=100+rnd()*1000,b=95+rnd()*980,l=8+rnd()*30;x.strokeStyle=rnd()<.5?'#00000012':'#ffffff30';x.lineWidth=.5+rnd()*.6;x.beginPath();x.moveTo(a,b);x.lineTo(a+l,b-l*.9);x.stroke()}
 const uf=(a,b)=>[(a+1.8)/3.6,b/3.5];
 mesh([strip([[i1,1.3],[rec,1.3]],1,uf)],ink({tone:.8,map:canvasTex(c)}),0,machine);
 // shell: one continuous rounded edge, then the sides
 mesh([round(3.6,3.5,.31,1.08,1.3,.08,0,1.75,1.12,0,18),strip([[outline(3.6,3.5,.31,0,0,1.75),1.08],[outline(3.6,3.5,.31,0,0,1.75),.42]],.84),strip([[outline(3.6,3.5,.31,0,0,1.75),.42],[outline(3.56,3.46,.3,0,0,1.75),.4],[outline(3.56,3.46,.3,0,0,1.75),.37],[outline(3.6,3.5,.31,0,0,1.75),.35]],.5),strip([[outline(3.6,3.5,.31,0,0,1.75),.35],[outline(3.6,3.5,.31,0,0,1.75),-.7]],.84),
  // recess: rolled lip, sloped walls, dark rubber gasket with its own rounded profile
  strip(Array.from({length:9},(_,i)=>{const a=i/8*PI/2;return[outline(2.98-.05*Math.sin(a),2.12-.05*Math.sin(a),.2+.01*i/8,0,.007*(1-i/8),TY),1.3-.03*(1-Math.cos(a))]}),1.1),
  strip(Array.from({length:7},(_,i)=>{const k=i/6;return[outline(mix(2.93,2.74,k),mix(2.07,1.94,k),mix(.21,.3,k),.03*k,0,TY),mix(1.27,1.0,k)]}),1.05),
  strip(Array.from({length:15},(_,i)=>{const a=i/14*PI,q=.095*(1-Math.cos(a));return[outline(2.74-q,1.94-q,.3-q*.1,.03+.02*i/14,0,TY),1.0+.07*Math.sin(a)]}),.34),
  strip([[outline(2.55,1.75,.28,.05,0,TY),1.0],[outline(2.5,1.7,.27,.05,0,TY),1.02]],.12),
  ...[-1.3,1.3].flatMap(a=>[.9,-.9].flatMap(z=>[tube([V(a,.05,z),V(a,-.1,z)],b=>.13-.02*b,6,32,.6)]))],M,0,machine);
 for(let i=0;i<12;i++)for(const k of[-1,1]){const v=mesh([round(.9,.045,.022,0,.012,.012,0,0,.3),cap(outline(.876,.021,.01),.012,.12)],M,[k*1.801,2.75-i*.1,-.2],machine);v.rotation.y=k*PI/2}
 mesh([strip([[outline(3.6,3.5,.31,0,0,1.75),-.7],[back,-1.35]],.7),cap(back,-1.35,.7)],M,0,machine).name='back';
 const sc=outline(2.53,1.76,.27,.05,0,TY);
 mesh([part((a,b)=>{const p=sc[Math.round(a*NO)%NO],X=p[0]*b,Y=mix(TY,p[1],b);return[X,Y,1.03+.13*(1-b*b),X/2.63+.5,(Y-TY)/1.86+.5]},NO,20,true)],null,0,machine).name='screen'}
const scrC=canvas(2048,1460),scrT=canvasTex(scrC),screenMat=ink({SCREEN:1,LAMP:1,map:scrT});const screenMesh=machine.getObjectByName('screen');screenMesh.material=screenMat;HIT.push([screenMesh,'try']);
const scrX=()=>{const x=scrC.getContext('2d');x.setTransform(2,0,0,2,0,0);x.fillStyle='#fff';x.fillRect(0,0,1024,730);x.fillStyle='#000';return x},mono=(s,b='')=>`${b} ${s}px Silkscreen,"Courier Prime",monospace`;
function wrap(s,n){const o=[''];for(let q of s.split(' ')){while(q.length>n){o.push(q.slice(0,n));q=q.slice(n)}const l=o[o.length-1];if((l+' '+q).length>n&&l)o.push(q);else o[o.length-1]=l?l+' '+q:q}return o.filter((l,i)=>l||!i)}
function screenText(a,b,s=50){const x=scrX();x.font=mono(54,'700');x.fillText(a,130,185);x.font=mono(s);b.split('\n').flatMap(q=>wrap(q,Math.floor(1180/s))).slice(0,8).forEach((l,i)=>x.fillText(l,130,270+i*s*1.3));scrT.needsUpdate=true}
// the conversation, newest at the bottom, as on an old terminal
// wrap by real width: the bold letters are wider, and a long word is cut rather than run off the glass
const wrapPx=(x,s,W)=>{const o=[];let l='';for(let q of s.split(' ')){const t=l?l+' '+q:q;if(x.measureText(t).width<=W){l=t;continue}if(l)o.push(l);while(x.measureText(q).width>W){let n=q.length;while(x.measureText(q.slice(0,n)).width>W)n--;o.push(q.slice(0,n));q=q.slice(n)}l=q}o.push(l);return o};
let rowsN=0;function screenChat(lines,o){const x=scrX(),S=o.size,lh=Math.round(S*1.2),X=94,WD=838,top=o.title?134:88,rows=[],B=mono(S,'700'),N=mono(S);
 if(o.title){x.fillRect(X-10,70,WD+20,50);x.fillStyle='#fff';x.font=mono(34,'700');x.fillText('2126',X,107);x.textAlign='right';x.fillText(o.title,X+WD,107);x.textAlign='left';x.fillStyle='#000'}
 // a name in bold, then what they said; the first line leaves room for the name
 for(const[w,t]of lines){const n=w=='·'?'':w=='>'||w=='YOU'?'>':w+':';x.font=B;const d=n?x.measureText(n+' ').width:0;x.font=N;const first=wrapPx(x,t,WD-d),a=first[0],rest=t.slice(a.length).trimStart();rows.push([a,n,d]);if(rest)for(const r of wrapPx(x,rest,WD))rows.push([r,'',0])}
 let T=null;if(o.typed!=null){x.font=B;T=wrapPx(x,'> '+o.typed+(o.typed.endsWith(' ')?'\u00a0':''),WD-S*.8).slice(-3)}
 const bottom=664,used=(T?T.length:0)+(o.busy?1:0),n=Math.max(1,Math.floor((bottom-top)/lh)-used);rowsN=Math.max(0,rows.length-n);const k=Math.min(o.back||0,rowsN),E=rows.slice(Math.max(0,rows.length-n-k),rows.length-k);let y=top+S*.8;
 for(const[s,q,d]of E){if(q){x.font=B;x.fillText(q,X,y)}x.font=N;x.fillText(s,X+d,y);y+=lh}
 if(o.busy){x.font=N;x.fillText(o.busy,X,y);y+=lh}
 if(T){x.font=B;T.forEach((s,i)=>{x.fillText(s,X,y);if(i==T.length-1&&o.cur)x.fillRect(X+x.measureText(s+(s=='>'?' ':'')).width+S*.12,y-S*.72,S*.55,S*.78);y+=lh})}
 scrT.needsUpdate=true}
// the drawing in progress, with the coin's name beside it
// The glass only knows ink and no ink, so the greens become a pattern of dots. up: how much of it has arrived, from the top
const INKS={4:1,24:.8,84:.45,160:.16,241:0,219:0},BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const dotsOf=im=>{if(im.ink)return im.ink;const n=240,c=canvas(n),x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,n,n);for(let i=0;i<n*n;i++){const k=INKS[d.data[i*4]]??0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=0;d.data[i*4+3]=k>(BAYER[(i%n%4)+4*((i/n|0)%4)]+.5)/16?255:0}x.putImageData(d,0,0);return im.ink=c};
function screenArt(im,up,name,tick,foot){const x=scrX();if(im&&up>0){x.imageSmoothingEnabled=false;x.drawImage(dotsOf(im),0,0,240,240*up,70,68,590,590*up);if(up<1)x.fillRect(70,68+590*up,590,5)}x.font=mono(40,'700');const l=wrap(name||'',9).slice(0,3);l.forEach((t,i)=>x.fillText(t,690,215+i*58));x.font=mono(38);if(tick)x.fillText('$'+tick,690,225+l.length*58);x.font=mono(30);wrap(foot,12).forEach((t,i)=>x.fillText(t,690,520+i*44));scrT.needsUpdate=true}
screenText('','');
// two plain rounded keys: a word, then its price beside the Solana sign
function button(word,price,x0,x1,y0,y1,lime){const w=(x1-x0)/300,h=(y1-y0)/300,W=1536,H=Math.round(W*h/w),u=W/w,c=canvas(W,H),g=c.getContext('2d'),big=`700 ${.17*u}px Rationale`,small=`${.15*u}px Rationale`;
 g.fillStyle='#ececec';g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle='#141414';g.textBaseline='middle';const r=.043*u,p=.075*u;price=''+price;g.font=small;const b=price?g.measureText(price).width:0;g.font=big;const a=g.measureText(word).width;let x=(W-(a+(price?p*1.3+r*2+p*.45+b:0)))/2,y=H/2+.006*u;
 g.fillText(word,x,y);if(price){x+=a+p*1.3+r;g.lineWidth=.011*u;g.beginPath();g.arc(x,H/2,r,0,7);g.stroke();g.beginPath();g.arc(x,H/2,r*.38,0,7);g.fill();g.font=small;g.fillText(price,x+r+p*.45,y)}
 const q=box01(w,h),R=h/2-.002,m=mesh([strip([[outline(w,h,R),-.1],[outline(w,h,R),.02]],.62,q),round(w,h,R,.02,.06,.03,0,0,1.04,q,12),cap(outline(w-.06,h-.06,R-.018),.06,1,q)],ink({tone:.9,map:canvasTex(c),...(lime?{GREEN:1}:{})}),[px((x0+x1)/2),py((y0+y1)/2),1.36],machine);return m}

/* ---------- stickers: die-cut, slightly thick ---------- */
const STICK=[];
{const face='M42 46v6M58 46v6M42 60Q50 69 58 60',star='M50 10L62 36L90 39L69 58L76 87L50 71L24 87L31 58L10 39L38 36Z';
 const fl=Array.from({length:8},(_,i)=>{const a=i*PI/4;return`M${50+27*Math.cos(a)+13} ${50+27*Math.sin(a)}a13 13 0 1 0 -26 0a13 13 0 1 0 26 0`}).join('|')+'|M69 50a19 19 0 1 0 -38 0a19 19 0 1 0 38 0';
 const St=[[fl,face,165,152,170],[star,'M43 42v7M57 42v7M46 58Q50 66 55 58Z',315,120,92],['M78 47a27 27 0 1 0 -54 0a27 27 0 1 0 54 0M26 58Q4 78 12 84Q24 88 60 62Q96 34 90 22Q84 16 72 28Q88 24 82 34Q70 50 46 64Q24 76 22 72Z','M36 32Q32 38 32 46M42 28l3-2',965,120,175],['M88 50a38 38 0 1 0 -76 0a38 38 0 1 0 76 0','M38 36v12M58 44l10-5l-1 10M32 58Q48 78 68 60M60 84Q62 68 84 62',1068,250,118],
 ['M49 52Q56 74 46 90L53 93Q62 74 54 52Z|M51.5 32a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M81.5 32a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M51.5 60a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M81.5 60a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M58 46a8 8 0 1 0 -16 0a8 8 0 1 0 16 0','M30 26L50 46L70 26M30 66L50 46L70 66',133,312,118],
 ['M12 28L30 26V20H52V25L78 24L94 52L80 70L76 72L68 90L20 92L18 74L12 72Z','M62 48a14 14 0 1 0 -28 0a14 14 0 1 0 28 0M55 48a7 7 0 1 0 -14 0a7 7 0 1 0 14 0M18 72L78 70M30 78H64L60 86H28ZM72 34h6',132,615,118],
 ['M10 12H68L90 26V88L74 92H8Z','M68 12L72 90M18 20H60V58H18ZM32 32v8M46 32v8M30 46Q39 55 48 46M34 70H58v4H34M78 60h8M78 66h8M78 72h8',185,1026,140],
 [star,'M43 42v7M57 42v7M45 58Q50 62 56 57Q52 70 45 58',946,1045,105],['M42 70a17 17 0 1 0 -34 0a17 17 0 1 0 34 0M84 74a17 17 0 1 0 -34 0a17 17 0 1 0 34 0M22 54L34 14Q70 -2 92 20Q70 34 40 20L62 58L56 60L38 26L28 54Z','M16 66q2-6 8-6M58 70q2-6 8-6M46 16Q66 10 82 20',1066,955,112]];
 for(const[o,d,X,Y,s]of St){const mk=f=>{const c=canvas(768),x=c.getContext('2d');x.scale(6.6,6.6);x.translate(8.2,8.2);x.lineJoin=x.lineCap='round';f(x,o.split('|').map(q=>new Path2D(q)),new Path2D(d));return ink({tone:.92,map:canvasTex(c),CUT:1})};
  const side=mk((x,P)=>{x.strokeStyle=x.fillStyle='#777';x.lineWidth=13;for(const p of P){x.stroke(p);x.fill(p)}}),top=mk((x,P,q)=>{x.lineWidth=13;x.strokeStyle='#444';P.forEach(p=>x.stroke(p));x.lineWidth=10;x.strokeStyle='#ccc';P.forEach(p=>x.stroke(p));x.fillStyle='#fff';x.strokeStyle='#333';x.lineWidth=2.6;for(const p of P){x.fill(p);x.stroke(p)}x.lineWidth=2.8;x.stroke(q)});
  const w=s/300*1.08,g=merge([part((a,b)=>[(a-.5)*w,(b-.5)*w,0],1,1)]);STICK.push([g,side,top]);for(let i=0;i<9;i++)mesh(g,i<8?side:top,[px(X),py(Y),1.304+i*.0035],machine)}}

function lilyGeo(H,S,lean,lo){const top=V(lean*.55,H,0),hang=V(lean,H-.32*S,0),R=.42*S,L=.78*S,hi=lo===2,nu=hi?96:lo?18:48,nv=hi?36:lo?4:14;if(hi)lo=0;
 const st=tube([V(0,-.1,0),V(-.04,H*.45,0),V(.06*lean,H*.82,.02),top,V(lean*.94,H-.1*S,0),hang],b=>mix(.05,.026,b)*S,hi?64:lo?8:26,hi?20:lo?4:9,.72);
 const bell=part((a,v)=>{const g=1-Math.abs(2*((a*6)%1)-1),l=L*(.7+.3*g**.8),r=R*(.13+.87*Math.sin(Math.min(1,v*1.7)*PI/2)**.85)*(1+.25*Math.max(0,v-.62)*(1+g)),t=a*2*PI;return[hang.x+r*Math.cos(t),hang.y-.06*S-l*v**1.1,r*Math.sin(t),a,v,mix(.86,1.12,v),g]},nu,nv,true);
 const knob=part((a,b)=>{const t=b*PI,r=.085*S*Math.sin(t);return[hang.x+r*Math.cos(a*2*PI),hang.y+.085*S*Math.cos(t)-.02*S,r*Math.sin(a*2*PI)]},hi?32:lo?6:14,hi?18:lo?3:8,true,.62);
 const leaf=(ang,len,up)=>part((a,b)=>{const w=(a-.5)*.17*S*Math.sin(PI*Math.min(1,.12+b*.88))**.7,d=len*b,y=up*Math.sin(b*2.1)*1.05;return[Math.cos(ang)*d-Math.sin(ang)*w,y+Math.abs(a-.5)*.08,Math.sin(ang)*d+Math.cos(ang)*w,a,b,.64,1-Math.abs(a-.5)*2>.9?.93:0]},4,hi?32:lo?4:12,false);
 const g=merge([st,bell,knob,leaf(2.6,.9*S,H*.55),leaf(-1.5,.7*S,H*.28),...(lo?[]:[leaf(4.4,.5*S,H*.6)])]);g.hang=[hang.x,hang.y];return g}
/* ---------- post ---------- */
const R=new T3.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'});R.setClearColor(0,0);
R.getContext().getExtension('EXT_color_buffer_float');R.getContext().getExtension('EXT_color_buffer_half_float');
const rt=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});
const post=new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},px:{value:new T3.Vector2},ip:{value:camera.projectionMatrixInverse},cw:{value:camera.matrixWorld},pr:{value:1},time:U.time},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform mat4 ip,cw;uniform float pr,time;varying vec2 u;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec3 ramp(float x){vec3 a=vec3(.02,.065,.055),b=vec3(.06,.2,.155),c=vec3(.17,.39,.3),d=vec3(.42,.7,.54),e=vec3(.86,.98,.83);return x<.3?mix(a,b,x/.3):x<.55?mix(b,c,(x-.3)/.25):x<.76?mix(c,d,(x-.55)/.21):mix(d,e,min(1.,(x-.76)/.24));}
 vec3 sky(vec3 r){float y=r.y,az=atan(r.x,-r.z);vec3 c=mix(vec3(.13,.5,.37),vec3(.012,.085,.09),smoothstep(-.02,.62,y));c+=.03*(ns(vec2(az*6.+y*9.,y*60.-az*20.))-.5);
  vec2 m=vec2(az-.3,y-.17)*vec2(1.,1.08);float md=length(m);c+=vec3(.5,.8,.5)*.35*exp(-md*5.);float disc=smoothstep(.128,.1255,md);{float cr=abs(m.x*.8+m.y*.55-.03+.03*(ns(m*40.)-.5));float gone=step(.0,m.x*.8+m.y*.55-.03);disc*=smoothstep(.006,.009,cr);vec2 ms=m-gone*vec2(.022,.016);disc=smoothstep(.128,.1255,length(ms))*smoothstep(.006,.009,cr);
   for(int i=0;i<7;i++){float k=float(i);vec2 q=m-vec2(.13+.03*k,.095+.028*h(vec2(k,2.))*3.-.012*k);disc=max(disc,smoothstep(.0135-.0014*k,.0115-.0014*k,abs(q.x)+abs(q.y)*(.7+.5*h(vec2(k,5.)))));}
   c=mix(c,vec3(.86,.93,.76)-.2*ns(m*24.),disc);}
  vec2 g=floor(vec2(az,y)*70.),f=fract(vec2(az,y)*70.)-.5;float st=h(g);c+=vec3(.75,1.,.8)*smoothstep(.16,.02,length(f-.5*(vec2(h(g+3.),h(g+7.))-.5)))*step(.965,st)*smoothstep(.12,.4,y)*(1.-disc)*(.5+.5*sin(time*2.+st*900.));
  float h2=.035+.04*ns(vec2(az*4.,5.));c=mix(vec3(.06,.31,.235),c,smoothstep(h2-.004,h2+.008,y));for(int l=0;l<2;l++){float L=float(l),sc=l==0?46.:30.,cx=floor(az*sc+L*7.),fx=fract(az*sc+L*7.),r1=h(vec2(cx,3.+L)),r2=h(vec2(cx,9.+L));float top=.03+(.05+.1*r1*r1)*step(.32,r2)*(.55+.45*smoothstep(.12,.55,abs(az)))-L*.012;top-=(.03*r2)*abs(fx-r1)*step(.5,r1)+.012*step(.5,ns(vec2(az*260.,L)));vec2 wn=fract(vec2(az*sc*5.,y*170.));float win=step(.35,wn.x)*step(.4,wn.y)*step(.45,h(floor(vec2(az*sc*5.,y*170.))+L));vec3 bc=mix(vec3(.075,.3,.24),vec3(.045,.225,.175),L);c=mix(bc+win*.05,c,smoothstep(top-.0015,top+.0015,y));}
  float hl=.012+.018*ns(vec2(az*7.,1.))+.012*ns(vec2(az*40.,3.));c=mix(vec3(.03,.2,.15),c,smoothstep(hl-.004,hl+.008,y));return c;}
 vec3 shade(vec4 s,vec3 S){if(abs(s.w)<.01)return S;float d=abs(s.w);vec3 c;if(s.x>3.5)c=mix(vec3(.0,.12,.05),vec3(.2,1.,.4),s.x-4.);else if(s.x>1.5)c=mix(vec3(.03,.13,.08),vec3(.87,1.,.27),s.x-2.);else c=ramp(s.x);
  return s.w<0.?mix(c,vec3(.04,.27,.17),1.-exp(-max(0.,d-4.)*.055)):mix(c,s.x>1.5?c*.7:vec3(.045,.27,.2),1.-exp(-max(0.,d-8.)*.04));}
 void main(){vec4 v=ip*vec4(u*2.-1.,.5,1.);vec3 r=normalize((cw*vec4(v.xyz/v.w,0.)).xyz),S=sky(r);
  vec2 wob=(vec2(ns(u/px*.02/pr),ns(u/px*.02/pr+9.))-.5)*px*.7*pr;vec2 o=px*max(.75,pr*.62),q=u+wob;
  vec4 c=texture2D(t,q),a[8];vec2 g=o*.71;a[4]=texture2D(t,q+g);a[5]=texture2D(t,q-g);a[6]=texture2D(t,q+vec2(g.x,-g.y));a[7]=texture2D(t,q+vec2(-g.x,g.y));a[0]=texture2D(t,q+vec2(o.x,0));a[1]=texture2D(t,q-vec2(o.x,0));a[2]=texture2D(t,q+vec2(0,o.y));a[3]=texture2D(t,q-vec2(0,o.y));
  vec3 col=shade(c,S)*2.;float d=abs(c.w)<.01?400.:abs(c.w),m=d,ne=0.;vec2 nl=vec2(0.);
  for(int i=0;i<8;i++){col+=shade(a[i],S);float e=abs(a[i].w)<.01?400.:abs(a[i].w);m=min(m,e);nl+=a[i].yz-c.yz;}ne=length(nl);
  float l2=0.;for(int i=0;i<8;i++){float e=abs(a[i].w)<.01?400.:abs(a[i].w);l2+=min(e,d*2.)-d;}
  col/=10.;l2*=.62;float gr=smoothstep(.1,.02,length(c.yz-vec2(cw[0].y,cw[1].y)))*step(0.,c.w);float E=max(smoothstep(.05,.16,abs(l2)/d),smoothstep(.8,2.,ne)*step(.01,abs(c.w)));E*=mix(1.,.12,smoothstep(5.,34.,m))*(1.-gr*mix(.55,.97,smoothstep(2.5,8.,m)));
  vec3 ik=c.w<0.?vec3(.02,.12,.075):vec3(.008,.06,.045);col=mix(col,ik,E*.9);
  vec2 p=u/px/pr;float dark=1.-dot(col,vec3(.3,.5,.2));float hh=smoothstep(.3,.9,ns(vec2(p.x+p.y,(p.x-p.y)*.07)*.38));col*=1.-.095*hh*smoothstep(.32,.7,dark);col+=(ns(p*.9)-.5)*.022;
  gl_FragColor=vec4(col,1.);}`});
const qs=new T3.Scene(),qc=new T3.OrthographicCamera(-1,1,1,-1,0,1);qs.add(new T3.Mesh(new T3.PlaneGeometry(2,2),post));qs.children[0].frustumCulled=false;
const rt2=new T3.WebGLRenderTarget(4,4,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false});
const smooth=new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt2.texture},px:post.uniforms.px},vertexShader:post.vertexShader,
 fragmentShader:`uniform sampler2D t,g;uniform float time,ash;uniform vec2 px;varying vec2 u;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec3 m=texture2D(t,u).rgb;float a=L(texture2D(t,u+vec2(-1,1)*px).rgb),b=L(texture2D(t,u+px).rgb),c=L(texture2D(t,u-px).rgb),d=L(texture2D(t,u+vec2(1,-1)*px).rgb),l=L(m),lo=min(l,min(min(a,b),min(c,d))),hi=max(l,max(max(a,b),max(c,d)));
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*px;
 vec3 A=.5*(texture2D(t,u-r/6.).rgb+texture2D(t,u+r/6.).rgb),B=A*.5+.25*(texture2D(t,u-r*.5).rgb+texture2D(t,u+r*.5).rgb);float k=L(B);vec3 o=hi-lo<.04?m:(k<lo||k>hi)?A:B;o+=texture2D(g,u).rgb*.55;for(int i=0;i<3;i++){float k=float(i),sc=9.+k*7.;vec2 q=(u-.5)*vec2(px.y/px.x,1.)*sc+vec2(time*(.25+.1*k)+sin(time*.4+k)*.4,time*(.5+.12*k));vec2 id=floor(q);float r=fract(sin(dot(id,vec2(12.9,78.2))+k)*43758.5);vec2 f=fract(q)-.5-.35*vec2(sin(r*40.),cos(r*70.));o+=ash*step(.8,r)*smoothstep(.05,.015,length(f*vec2(1.,1.6)));}o*=1.-.35*smoothstep(.45,.95,length((u-.5)*vec2(.9,1.)));gl_FragColor=vec4(o,1.);}`});
const ga=new T3.WebGLRenderTarget(4,4,{depthBuffer:false}),gb=new T3.WebGLRenderTarget(4,4,{depthBuffer:false});
const pickGlow=new T3.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},px:post.uniforms.px},vertexShader:post.vertexShader,fragmentShader:`uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 s=texture2D(t,u+(vec2(float(i),float(j))-1.5)*px*2.);c+=s.x>3.5?vec3(.1,1.,.3)*(s.x-4.):s.x>1.5?vec3(.8,1.,.25)*(s.x-2.):vec3(.5,1.,.7)*max(0.,s.x-.93)*4.;}gl_FragColor=vec4(c/16.,1.);}`});
const blurM=new T3.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new T3.Vector2}},vertexShader:post.vertexShader,fragmentShader:`uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.16;for(int i=1;i<8;i++){float f=float(i);float w=.13*exp(-f*f/18.);c+=w*(texture2D(t,u+d*f).rgb+texture2D(t,u-d*f).rgb);}gl_FragColor=vec4(c,1.);}`});
const ps=new T3.Scene(),pq=new T3.Mesh(new T3.PlaneGeometry(2,2),pickGlow);pq.frustumCulled=false;ps.add(pq);
smooth.uniforms.g={value:gb.texture};smooth.uniforms.time=U.time;smooth.uniforms.ash={value:.22};
function glow(){pq.material=pickGlow;R.setRenderTarget(ga);R.render(ps,qc);pq.material=blurM;for(const k of[1,2.2]){blurM.uniforms.t.value=ga.texture;blurM.uniforms.d.value.set(k/ga.width,0);R.setRenderTarget(gb);R.render(ps,qc);blurM.uniforms.t.value=gb.texture;blurM.uniforms.d.value.set(0,k/ga.height);R.setRenderTarget(ga);R.render(ps,qc)}smooth.uniforms.g.value=ga.texture}
const fs=new T3.Scene();fs.add(new T3.Mesh(new T3.PlaneGeometry(2,2),smooth));fs.children[0].frustumCulled=false;
let W=1,H=1,quality=1,fov=50;
function resize(){W=gl.clientWidth||1;H=gl.clientHeight||1;const d=Math.min(devicePixelRatio||1,3);R.setPixelRatio(d);R.setSize(W,H,false);
 // the scene is drawn larger than the screen where there is room, then smoothed down; the canvas itself always stays at full resolution
 const pr=Math.max(Math.min(d,1.5),Math.min(d<2?2:d<3?2.5:3,Math.sqrt(5.6e6/(W*H)))*quality),a=Math.round(W*pr),b=Math.round(H*pr);rt.setSize(a,b);rt2.setSize(a,b);{const q=Math.max(2,Math.round(b/220));ga.setSize(Math.round(a/q),Math.round(b/q));gb.setSize(Math.round(a/q),Math.round(b/q))}post.uniforms.px.value.set(1/a,1/b);post.uniforms.pr.value=pr;
 const asp=W/H;camera.aspect=asp;fov=2*Math.atan(Math.min(.8,Math.max(.4,.36/asp)))*180/PI}


/* ---------- field ---------- */
const heightAt=(x,z)=>.3*Math.sin(x*.21+1)*Math.sin(z*.17)*ss(6,12,Math.abs(x)),UP=V(0,1,0),mtx=new T3.Matrix4(),qt=new T3.Quaternion();
mesh([part((a,b)=>{const x=(a-.5)*110,z=mix(30,-50,b);return[x,heightAt(x,z),z]},90,60,false)],ink({GROUND:1}),0,outside);
// the lilies: the only thing that still grows. Far ones are small and bent, near ones frame the machine without covering it
{const m0=ink({tone:.62,SWAY:1,LILY:1}),F=lilyGeo(1.4,.95,.5,1),L=[];let g=0;Object.assign(m0.uniforms,{ext:{value:0},wilt:{value:.82},hot:{value:0},seed:{value:2},hang:{value:new T3.Vector2(...F.hang)}});while(L.length<62&&g++<4000){const x=(rnd()<.5?-1:1)*(6.8+rnd()**1.5*20),z=rr(-22,16);if(L.some(p=>Math.hypot(p[0]-x,p[1]-z)<.8))continue;L.push([x,z])}while(L.length<84){const x=rr(-7,7),z=rr(-16,-3);if(Math.abs(x)>2.3)L.push([x,z])}
 const m=new T3.InstancedMesh(F,m0,L.length);L.forEach(([x,z],i)=>{const s=rr(.34,.66);m.setMatrixAt(i,mtx.compose(V(x,heightAt(x,z),z),qt.setFromAxisAngle(UP,rnd()*7),V(s,s,s)))});m.frustumCulled=false;outside.add(m);}
const LILIES=[];{const G=[lilyGeo(1.55,.95,.5),lilyGeo(1.3,1.0,.45),lilyGeo(1.75,.9,.58)],put=(x,z,s,i)=>{const k=i%3,m=ink({tone:.92,LILY:1}),r=(i*.618)%1,bent=r>.8;Object.assign(m.uniforms,{ext:{value:bent?0:.1+r*.3},wilt:{value:bent?.85:r>.62?.4:0},hot:{value:i%4==0&&!bent?1:0},seed:{value:i*1.7},hang:{value:new T3.Vector2(...G[k].hang)}});const l=mesh(G[k],m,[x,heightAt(x,z),z],outside);l.scale.set(s,s,s);l.rotation.y=(x>0?PI-.3:.3)+rr(-.4,.4);l.frustumCulled=false;LILIES.push(V(x,s*1.2,z))};let i=0;
 for(const[x,z,s]of[[-2.5,1.9,.92],[2.55,1.5,.84],[-3.3,.4,1.1],[3.5,.2,1.12],[-3.9,2.6,.95],[4.1,2.4,1],[-5.1,.9,1.15],[5.3,1.1,1.1],[-2.7,-1.6,1.1],[3,-2,1.1],[-6.2,-1.4,1.2],[6.4,-1.8,1.2],[-1.45,3.5,.52],[1.5,3.4,.5],[-.55,4.3,.42],[.75,4.5,.4],[-1.1,5,.4],[1.35,5.1,.42],[-2.3,4.2,.6],[2.4,4,.62],[-3.4,4.4,.7],[3.5,4.3,.72],[.1,3.6,.34],[-.2,5.3,.3]])put(x+rr(-.12,.12),z+rr(-.12,.12),s,i++)}
{ const blade=(ox,oz,a,h,b0)=>part((u,v)=>{const w=(u-.5)*.034*(1-v*.8),b=b0*v*v;return[ox+Math.cos(a)*b-Math.sin(a)*w,h*v,oz+Math.sin(a)*b+Math.cos(a)*w,u,v]},1,4,false);
 const gg=merge([blade(0,0,.4,.3,.13),blade(.06,.03,2.4,.24,.12),blade(-.05,.05,4.1,.34,.16),blade(.02,-.06,5.4,.2,.08)]),n=innerWidth<700?6000:9500,q=new T3.InstancedMesh(gg,ink({tone:.56,GRASS:1,SWAY:1}),n);
 for(let i=0;i<n;i++){let x,z;do{x=(rnd()-.5)*2*(1.5+rnd()**1.4*13);z=rr(-8,15)}while(Math.abs(x)<1.85&&Math.abs(z)<1.38);const s=rr(.4,1.05);q.setMatrixAt(i,mtx.compose(V(x,heightAt(x,z),z),qt.setFromAxisAngle(UP,rnd()*7),V(s,s,s)))}q.frustumCulled=false;outside.add(q)}

// what is left: dead trees, and leaning power poles whose wire still feeds the machine
{const T=[],twig=(p,d,l,r,n)=>{const q=p.clone().addScaledVector(d,l),m=p.clone().lerp(q,.5).add(V((rnd()-.5)*l*.16,0,(rnd()-.5)*l*.16));T.push(tube([p,m,q],b=>r*(1-.38*b),n>2?6:3,n>2?8:5,.42));if(n)for(let i=0;i<(n>2?3:2);i++)twig(p.clone().lerp(q,i?.98:.68),d.clone().add(V((rnd()-.5)*1.7,(rnd()-.25)*.8,(rnd()-.5)*1.4)).normalize(),l*(.56+rnd()*.2),r*.56,n-1)};
 for(const[x,z,l]of[[-7.4,-3.5,2.7],[8.6,-6.5,3.2],[-13,-11,3.4],[5.2,-13,2.8]])twig(V(x,heightAt(x,z)-.2,z),V((rnd()-.5)*.3,1,0).normalize(),l,l*.07,4);
 const tops=[];for(const[x,z,a]of[[4.3,-3.2,.13],[7.8,-9.5,-.2],[12.5,-17,.3],[-5.6,-9,-.42]]){const y=heightAt(x,z),t=V(x+Math.sin(a)*5.4,y+Math.cos(a)*5.4,z),c=V(x+Math.sin(a)*4.8,y+Math.cos(a)*4.8,z),e=V(Math.cos(a)*.95,-Math.sin(a)*.95,.12);T.push(tube([V(x,y-.3,z),t],b=>.105-.03*b,4,10,.5),tube([c.clone().sub(e),c.clone().add(e)],.05,2,8,.55));tops.push([c.clone().sub(e),c.clone().add(e)])}
 const sag=(a,b,s)=>{const m=a.clone().lerp(b,.5);m.y-=s;T.push(tube([a,a.clone().lerp(m,.5).add(V(0,-s*.25,0)),m,b.clone().lerp(m,.5).add(V(0,-s*.25,0)),b],.014,20,5,.35))};
 for(let i=0;i<2;i++)for(const k of[0,1])sag(tops[i][k],tops[i+1][k],1.1);sag(tops[0][0],V(1.3,3.42,-.6),.55);const h=tops[3][1];T.push(tube([h,h.clone().add(V(.25,-1.6,.1)),h.clone().add(V(.1,-3.1,.3)),h.clone().add(V(.7,-4.1,.5))],.014,14,5,.35));
 mesh(T,ink({tone:.75}),0,outside)}

// fireflies wander from lily to lily
const FN=90,flies=new T3.InstancedMesh(new T3.SphereGeometry(.026,8,6),ink({PAPER:1,tone:1,NOP:1}),FN),FL=[];{const g=flies.geometry,n=g.attributes.position.count;g.setAttribute('tn',new T3.Float32BufferAttribute(Array(n).fill(1.4),1));g.setAttribute('vein',new T3.Float32BufferAttribute(Array(n).fill(0),1))}flies.frustumCulled=false;outside.add(flies);for(let i=0;i<FN;i++)FL.push({t:9,d:1});let fi=0;
function drawFlies(dt,time){FL.forEach((f,i)=>{f.t+=dt/f.d;if(!(f.t<1)){const n=()=>LILIES[Math.floor(Math.random()*LILIES.length)].clone().add(V((Math.random()-.5)*1.6,Math.random()*1.3,(Math.random()-.5)));f.a=f.b||n();f.b=n();f.t=f.on?-Math.random()*2:-Math.random()*9;f.on=1;f.d=5+Math.random()*6;f.w=Math.random()*6}const k=sat(f.t),on=f.a&&f.t>0&&f.t<1;let s=on?Math.sin(k*PI)**.5:0,x=0,y=-9,z=0;if(on){const e=k*k*(3-2*k);x=mix(f.a.x,f.b.x,e)+.18*Math.sin(k*9+f.w);y=mix(f.a.y,f.b.y,e)+.12*Math.sin(k*7+f.w);z=mix(f.a.z,f.b.z,e);s*=sat((Math.hypot(x-cam.p.x,y-cam.p.y,z-cam.p.z)-.8)/6)}flies.setMatrixAt(i,mtx.makeScale(s||.001,s||.001,s||.001).setPosition(x,y,z))});flies.instanceMatrix.needsUpdate=true}
const KEYS=[[195,590,846,938],[620,1015,846,938]];const CAPS=[{},{}];function keycaps(k,dip){for(const i of[0,1]){const id=k[i][0]+k[i][1],c=CAPS[i];c[id]=c[id]||button(k[i][0],k[i][1],...KEYS[i],i);for(const q in c){c[q].visible=q==id;c[q].position.z=1.36-.06*dip[i]}}}
// camera: wanders freely over the field, or eases to a view
const cam={p:V(0,2.9,11),l:V(0,1.6,1)},want={p:V(0,2,8),l:V(0,1.6,1)};let shake=0,lift=0,wantLift=0,side=0,wantSide=0;
function render(time,dt,snap){U.time.value=time;const k=snap?1:1-Math.exp(-dt*3.6);cam.p.lerp(want.p,k);cam.l.lerp(want.l,k);lift=mix(lift,wantLift,k);side=mix(side,wantSide,k);
 shake*=Math.exp(-dt*9);camera.position.copy(cam.p);camera.position.y+=shake*Math.sin(time*70);camera.position.x+=shake*Math.cos(time*57);camera.lookAt(cam.l);camera.fov=fov;camera.setViewOffset(W,H,side*W,lift*H,W,H);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 drawFlies(dt,time);
 R.setRenderTarget(rt);R.clear();R.render(scene,camera);glow();R.setRenderTarget(rt2);R.render(qs,qc);R.setRenderTarget(null);R.render(fs,qc)}
// the machine seen from its own desktop: the same plate, lip, rubber and curved glass, rebuilt to fit any page shape.
// Drawn once into a picture behind the desktop. Returns how far the glass starts from each edge, in pixels
let rig,rigScreen,rigPlate;function drawGlass(to,w,h){const was=quality;quality=1;resize(); // always sharp, it is drawn only once
 const big=w>=760,S=big?120:62,m=big?.2:.1,mb=big?.24:.14,FV=30,vis=2*6*Math.tan(FV*PI/360),f=vis/(H/S);
 if(!rig){rig=new T3.Group();rig.position.set(0,300,0);scene.add(rig);const c=canvas(8),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,8,8);rigScreen=ink({SCREEN:1,LAMP:1,PAGE:1,map:canvasTex(c)});rigPlate=ink({tone:.8})}
 rig.children.slice().forEach(o=>{if(!o.userData.keep)o.geometry.dispose();rig.remove(o)});rig.scale.set(f,f,f);
 const rw=w/S-2*m,rh=h/S-m-mb,cy=(mb-m)/2,o=(k,r)=>outline(rw-2*k,rh-2*k,r,0,0,cy);
 mesh([strip([[outline(w/S+3,h/S+3,.4),1.3],[o(0,.3),1.3]],1),strip(Array.from({length:9},(_,i)=>{const a=i/8*PI/2;return[o(.025*Math.sin(a),.3),1.3-.03*(1-Math.cos(a))]}),1.1),strip(Array.from({length:7},(_,i)=>{const k=i/6;return[o(mix(.025,.12,k),mix(.3,.32,k)),mix(1.27,1,k)]}),1.05),strip(Array.from({length:15},(_,i)=>{const a=i/14*PI,q=.0475*(1-Math.cos(a));return[o(.12+q,.32-q*.2),1+.07*Math.sin(a)]}),.34),strip([[o(.213,.3),1],[o(.235,.29),1.02]],.12)],rigPlate,0,rig);
 const gw=rw-.44,gh=rh-.44,sc=o(.22,.3);mesh([part((a,b)=>{const p=sc[Math.round(a*NO)%NO],X=p[0]*b,Y=mix(cy,p[1],b);return[X,Y,1.03+.06*(1-b*b),X/(gw*1.04)+.5,(Y-cy)/(gh*1.04)+.5]},NO,24,true)],rigScreen,0,rig);
 // the same stickers, holding on to the corners
 const L=-w/S/2,T=h/S/2,q=big?.3:.21,k=big?1:.72;for(const[n,x,y,s]of[[0,L+q,T-q,1],[2,-L-q,T-q,1],[6,L+q,q-T,1],[8,-L-q,q-T,1],...(big?[[1,L+1.05,T-.17,.9],[4,L+.17,T-1.5,.9],[3,-L-.18,T-1.3,.9],[7,-L-1.2,.2-T,.9],[5,L+.18,-.4,.9]]:[])]){const[g,side,top]=STICK[n];for(let i=0;i<9;i++){const e=mesh(g,i<8?side:top,[x,y,1.304+i*.0035],rig);e.scale.set(s*k,s*k,1);e.userData.keep=1}}
 outside.visible=false;rig.visible=true;smooth.uniforms.ash.value=0;const d=6+1.3*f;camera.clearViewOffset();camera.fov=FV;camera.position.set(0,300,d);camera.rotation.set(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 R.setRenderTarget(rt);R.clear();R.render(scene,camera);glow();R.setRenderTarget(rt2);R.render(qs,qc);R.setRenderTarget(null);R.render(fs,qc);
 const p=gl.width/W;to.width=Math.round(w*p);to.height=Math.round(h*p);to.getContext('2d').drawImage(gl,(W-w)/2*p,(H-h)/2*p,w*p,h*p,0,0,to.width,to.height);outside.visible=true;rig.visible=false;smooth.uniforms.ash.value=.22;quality=was;if(was!=1)resize();
 const z=6/(6+.28*f),e=(half,v)=>half-(half-(v+.235)*S)*z; // the glass lies deeper than the plate, so it looks a little smaller
 return{x:e(w/2,m),t:e(h/2,m),b:e(h/2,mb),r:.27*S}}
// where a flat piece of the machine sits on the page, so real buttons can lie over it
const tv=V(0,0,0);function place(x0,x1,y0,y1,z){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const x of[x0,x1])for(const y of[y0,y1]){machine.localToWorld(tv.set(x,y,z)).project(camera);const X=(tv.x+1)/2*W,Y=(1-tv.y)/2*H;a=Math.min(a,X);b=Math.max(b,X);c=Math.min(c,Y);d=Math.max(d,Y)}return[a,c,b-a,d-c]}
