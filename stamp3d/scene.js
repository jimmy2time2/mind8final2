// Stamp's world. Every surface writes tone, normal and distance; one post pass turns that into green pencil and ink.
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,sat=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>mix(a,b,rnd());
const U={time:{value:0},reveal:{value:0},dissolve:{value:0},belt:{value:0},sway:{value:1},clip:{value:1e3}};
const canvasTex=(c,wrap)=>{const t=new T3.CanvasTexture(c);t.anisotropy=16;if(wrap)t.wrapT=T3.RepeatWrapping;return t};

/* ---------- material ---------- */
function ink(o={}){
  const d={};for(const k of['SWAY','GRASS','GROUND','SCREEN','PAPER','CUT','REVEAL','INSIDE','PERF','BELT','FLAT'])if(o[k])d[k]=1;if(o.map)d.MAP=1;
  return new T3.ShaderMaterial({defines:d,side:T3.DoubleSide,uniforms:{...U,tone:{value:o.tone??.8},map:{value:o.map||null},off:{value:V(0,0,0)}},
  vertexShader:`attribute float tn,vein;uniform float time,sway;varying vec3 wq;varying vec2 u;varying vec3 vn,wn,vp,wp;varying float t,ve;
  void main(){u=uv;t=tn;ve=vein;vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;n=mat3(instanceMatrix)*n;t*=.9+.1*sin(instanceMatrix[3].x*31.+instanceMatrix[3].z*17.);
  #endif
  #ifdef SWAY
   float h=max(p.y,0.);p.x+=sway*h*h*.018*sin(time*1.1+p.x*.0+instanceMatrix[3].z*.8+instanceMatrix[3].x);p.z+=sway*h*h*.01*cos(time*.8+instanceMatrix[3].x*1.3);
  #endif
  #ifdef GRASS
   n=vec3(0.,1.,0.);
  #endif
   wn=mat3(modelMatrix)*n;vec4 w=modelMatrix*p;wp=p.xyz;wq=w.xyz;vec4 m=viewMatrix*w;vp=m.xyz;vn=mat3(viewMatrix)*wn;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float tone,time,reveal,dissolve,belt,clip;varying vec3 wq;uniform sampler2D map;varying vec2 u;varying vec3 vn,wn,vp,wp;varying float t,ve;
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
   float r=length(max(abs(wp.xz-vec2(-.25,-.1))-vec2(1.75,1.25),0.));b=.72+.16*ns(wp.xz*vec2(1.3,.5))-.22*ns(wp.xz*vec2(26.,5.))*smoothstep(26.,4.,ds)-.12*ns(wp.xz*.35);b*=mix(.3,1.,smoothstep(0.,1.1,r));n=normalize((viewMatrix*vec4(0,1,0,0)).xyz);
  #endif
  #ifdef GRASS
   float r=length(max(abs(wp.xz-vec2(-.25,-.1))-vec2(1.75,1.25),0.));b=tone*mix(.62,1.12,u.y)*(.8+.3*t)*mix(.5,1.,smoothstep(0.,.9,r));
  #endif
  #ifdef SCREEN
   vec2 c=u-.5;float R=length(c*vec2(1.,1.1));
   if(R+.05*ns(u*26.)<dissolve*.85)discard;
   float e=pow(pow(abs(c.x*2.08),5.)+pow(abs(c.y*2.08),5.),.2),an=atan(c.y,c.x);
   b=.47+.13*(1.-u.y)*u.x+.1*smoothstep(.5,.0,length(c-vec2(.12,-.1)))-.2*smoothstep(.55,1.,e);b+=.018*(ns(vec2(u.x*20.+u.y*20.,u.y*120.-u.x*80.))-.5);
   float win=smoothstep(-.05,.5,an)*smoothstep(1.9,.95,an),hot=smoothstep(.66,.93,e)*smoothstep(.985,.955,e);b=mix(b,1.,win*hot*.95);
   b+=.1*smoothstep(-.4,-.9,an)*smoothstep(-2.6,-1.6,an)*smoothstep(.8,.95,e)*smoothstep(1.,.96,e);
   b=mix(b,.07,(1.-texture2D(map,u).r)*.92);b+=dissolve*.4*smoothstep(.12,0.,R-dissolve*.85);
  #endif
  #ifdef PAPER
   b=clamp(b,0.,1.)+2.;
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
const outside=new T3.Group(),inside=new T3.Group(),machine=new T3.Group();scene.add(outside,inside);outside.add(machine);
const TY=2.177,HIT=[];

/* ---------- machine ---------- */
const px=x=>(x-605)/300,py=y=>(1110-y)/300;
{const M=ink({tone:.8}),rec=outline(2.98,2.12,.2,0,.007,TY),back=outline(3.1,2.9,.4,0,0,1.75),i1=outline(3.44,3.34,.31-.08*.6,0,0,1.75);
 // front plate artwork: 3072px across, drawn in the recording's own pixel grid
 const Q=3072,c=canvas(Q,Math.round(Q*3.5/3.6)),x=c.getContext('2d'),S=Q/1080;x.scale(S,S);x.translate(-65,-60);
 const R=(a,b,w,h,r)=>{const p=new Path2D();p.moveTo(a+r,b);p.arcTo(a+w,b,a+w,b+h,r);p.arcTo(a+w,b+h,a,b+h,r);p.arcTo(a,b+h,a,b,r);p.arcTo(a,b,a+w,b,r);p.closePath();return p};
 x.fillStyle='#fff';x.fillRect(65,60,1080,1050);let g=x.createLinearGradient(95,92,1115,1082);g.addColorStop(0,'#c9c9c9');g.addColorStop(.5,'#dadada');g.addColorStop(1,'#d2d2d2');x.fillStyle=g;x.fill(R(95,92,1020,990,46));
 x.lineWidth=2.1;x.strokeStyle='#4a4a4a';x.stroke(R(95,92,1020,990,46));
 x.lineWidth=1.9;x.strokeStyle='#444';x.stroke(R(151.2,807.7,907.6,127.6,24));x.stroke(R(164.2,950.9,877.6,36.2,10));
 x.fillStyle='#d6d6d6';x.fill(R(157,812,896,119,20));x.stroke(R(159.4,815.9,891.2,111.2,17));
 g=x.createLinearGradient(170,0,358,0);g.addColorStop(0,'#a4a4a4');g.addColorStop(1,'#c4c4c4');x.fillStyle=g;x.fill(R(172,827,185,88,13));
 // cast shadows, falling down and left as in the drawing
 const cast=(a,b,w,h,r)=>{x.save();x.clip(R(157,812,896,119,20));x.shadowColor='#000000a8';x.shadowBlur=12*S;x.shadowOffsetX=-13*S;x.shadowOffsetY=11*S;x.fillStyle='#999';x.fill(R(a,b,w,h,r));x.restore()};cast(440,829,380,82,10);cast(868,831,167,76,10);
 x.save();x.clip(R(172,827,185,88,13));x.shadowColor='#0009';x.shadowBlur=9*S;x.shadowOffsetX=-14*S;x.shadowOffsetY=6*S;x.fillStyle='#777';x.fill(R(298,828,22,96,9));x.restore();
 // engraved SOL: light lower edge, dark face
 x.font='700 34px Rationale';x.fillStyle='#ffffffb0';x.fillText('SOL',209.2,883.4);x.fillStyle='#3a3a3a';x.fillText('SOL',208,882);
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
  // raised rims: control panel, coin plate, paper slot
  ...[-1.3,1.3].flatMap(a=>[.9,-.9].flatMap(z=>[tube([V(a,.05,z),V(a,-.1,z)],b=>.13-.02*b,6,32,.6)]))],M,0,machine);
 mesh([rim(3.02,.42,.075,.022,1.298,.014,px(605),py(871.5),1.1),rim(.64,.315,.05,.018,1.3,.012,px(264.5),py(871),1.1),rim(2.92,.115,.03,.026,1.298,.016,px(603),py(969),1.2)],ink({tone:.84,FLAT:1}),0,machine);mesh([cap(outline(2.87,.066,.014,0,px(603),py(969)),1.302,1)],ink({tone:.02}),0,machine);
 for(let i=0;i<12;i++)for(const k of[-1,1]){const v=mesh([round(.9,.045,.022,0,.012,.012,0,0,.3),cap(outline(.876,.021,.01),.012,.12)],M,[k*1.801,2.75-i*.1,-.2],machine);v.rotation.y=k*PI/2}
 mesh([strip([[outline(3.6,3.5,.31,0,0,1.75),-.7],[back,-1.35]],.7),cap(back,-1.35,.7)],M,0,machine).name='back';
 const sc=outline(2.53,1.76,.27,.05,0,TY);
 mesh([part((a,b)=>{const p=sc[Math.round(a*NO)%NO],X=p[0]*b,Y=mix(TY,p[1],b);return[X,Y,1.03+.13*(1-b*b),X/2.63+.5,(Y-TY)/1.86+.5]},NO,20,true)],null,0,machine).name='screen'}
const scrC=canvas(2048,1460),scrT=canvasTex(scrC),screenMat=ink({SCREEN:1,map:scrT});const screenMesh=machine.getObjectByName('screen');screenMesh.material=screenMat;HIT.push([screenMesh,'try']);
function screenText(a,b){const x=scrC.getContext('2d');x.fillStyle='#fff';x.setTransform(2,0,0,2,0,0);x.fillRect(0,0,1024,730);x.fillStyle='#000';x.font='700 44px "Courier Prime",monospace';x.fillText(a,150,300);x.font='44px "Courier Prime",monospace';b.split('\n').forEach((l,i)=>x.fillText(l,150,372+i*56));scrT.needsUpdate=true}
screenText('','');
// keycaps: rounded shoulders, a dished inner face and engraved lettering, sitting in a dark collar
function button(label,x0,x1,y0,y1,act){const w=(x1-x0)/300,h=(y1-y0)/300,W=2048,H=Math.round(W*h/w),u=W/w,c=canvas(W,H),g=c.getContext('2d'),rr2=(i,r)=>{const p=new Path2D(),a=i*u,b=W-a,t=i*u,m=H-t;r*=u;p.moveTo(a+r,t);p.arcTo(b,t,b,m,r);p.arcTo(b,m,a,m,r);p.arcTo(a,m,a,t,r);p.arcTo(a,t,b,t,r);p.closePath();return p};
 g.fillStyle='#fff';g.fillRect(0,0,W,H);const f=g.createLinearGradient(0,0,W*.25,H);f.addColorStop(0,'#cfcfcf');f.addColorStop(.55,'#e2e2e2');f.addColorStop(1,'#efefef');g.fillStyle=f;g.fill(rr2(.045,.022));g.lineWidth=.0055*u;g.strokeStyle='#5a5a5a';g.stroke(rr2(.045,.022));g.lineWidth=.006*u;g.strokeStyle='#fff';g.stroke(rr2(.054,.018));
 g.textAlign='center';g.textBaseline='middle';g.font=`700 ${.118*u}px Rationale`;const T=label.toUpperCase().split('').join('\u200a');g.lineJoin='round';g.lineWidth=.0045*u;g.fillStyle='#fff';g.fillText(T,W/2+.005*u,H/2+.011*u);g.fillStyle=g.strokeStyle='#1c1c1c';g.fillText(T,W/2,H/2+.004*u);g.strokeText(T,W/2,H/2+.004*u);
 const q=box01(w,h),m=mesh([strip([[outline(w,h,.036),-.1],[outline(w,h,.036),.03]],.62,q),round(w,h,.036,.03,.075,.034,0,0,1.06,q,12),cap(outline(w-.068,h-.068,.036-.034*.6),.075,1,q)],ink({tone:.9,map:canvasTex(c)}),[px((x0+x1)/2),py((y0+y1)/2),1.36],machine);
 mesh([rim(w+.05,h+.05,.055,.022,1.299,.012,m.position.x,m.position.y,.5)],ink({tone:.8,FLAT:1}),0,machine);HIT.push([m,act]);return m}
let btnGen,btnMint;
mesh([rim(.1,.36,.045,.016,1.3,.014,px(309),py(872),.9),cap(outline(.07,.33,.034,0,px(309),py(872)),1.303,1)],ink({tone:.03}),0,machine);
const coin=new T3.Group();coin.position.set(px(307),py(884),1.42);machine.add(coin);
{const o=[];for(let i=0;i<NO;i++)o.push([.16*Math.cos(i/NO*2*PI),.16*Math.sin(i/NO*2*PI)]);const o2=o.map(p=>p.map(v=>v*.78));const f=[1,-1].flatMap(s=>[strip([[o,s*.022],[o2,s*.022]],1.1),strip([[o2,s*.022],[o2,s*.012]],.6),cap(o2,s*.012,.9)]);const m=mesh([strip([[o,-.022],[o,.022]],.8),part((a,b)=>{const k=1+.012*(Math.round(a*192)%2),t=a*2*PI;return[.1605*k*Math.cos(t),.1605*k*Math.sin(t),mix(-.016,.016,b),a,b,Math.round(a*192)%2?1.05:.6]},192,1,true),...f],ink({tone:.95}),0,coin);m.rotation.y=PI/2;HIT.push([m,'try'])}

/* ---------- stickers: die-cut, slightly thick ---------- */
{const face='M42 46v6M58 46v6M42 60Q50 69 58 60',star='M50 10L62 36L90 39L69 58L76 87L50 71L24 87L31 58L10 39L38 36Z';
 const fl=Array.from({length:8},(_,i)=>{const a=i*PI/4;return`M${50+27*Math.cos(a)+13} ${50+27*Math.sin(a)}a13 13 0 1 0 -26 0a13 13 0 1 0 26 0`}).join('|')+'|M69 50a19 19 0 1 0 -38 0a19 19 0 1 0 38 0';
 const St=[[fl,face,165,152,170],[star,'M43 42v7M57 42v7M46 58Q50 66 55 58Z',315,120,92],['M78 47a27 27 0 1 0 -54 0a27 27 0 1 0 54 0M26 58Q4 78 12 84Q24 88 60 62Q96 34 90 22Q84 16 72 28Q88 24 82 34Q70 50 46 64Q24 76 22 72Z','M36 32Q32 38 32 46M42 28l3-2',965,120,175],['M88 50a38 38 0 1 0 -76 0a38 38 0 1 0 76 0','M38 36v12M58 44l10-5l-1 10M32 58Q48 78 68 60M60 84Q62 68 84 62',1068,250,118],
 ['M49 52Q56 74 46 90L53 93Q62 74 54 52Z|M51.5 32a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M81.5 32a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M51.5 60a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M81.5 60a16.5 16.5 0 1 0 -33 0a16.5 16.5 0 1 0 33 0|M58 46a8 8 0 1 0 -16 0a8 8 0 1 0 16 0','M30 26L50 46L70 26M30 66L50 46L70 66',133,312,118],
 ['M12 28L30 26V20H52V25L78 24L94 52L80 70L76 72L68 90L20 92L18 74L12 72Z','M62 48a14 14 0 1 0 -28 0a14 14 0 1 0 28 0M55 48a7 7 0 1 0 -14 0a7 7 0 1 0 14 0M18 72L78 70M30 78H64L60 86H28ZM72 34h6',132,615,118],
 ['M10 12H68L90 26V88L74 92H8Z','M68 12L72 90M18 20H60V58H18ZM32 32v8M46 32v8M30 46Q39 55 48 46M34 70H58v4H34M78 60h8M78 66h8M78 72h8',185,1026,140],
 [star,'M43 42v7M57 42v7M45 58Q50 62 56 57Q52 70 45 58',946,1045,105],['M42 70a17 17 0 1 0 -34 0a17 17 0 1 0 34 0M84 74a17 17 0 1 0 -34 0a17 17 0 1 0 34 0M22 54L34 14Q70 -2 92 20Q70 34 40 20L62 58L56 60L38 26L28 54Z','M16 66q2-6 8-6M58 70q2-6 8-6M46 16Q66 10 82 20',1066,955,112]];
 for(const[o,d,X,Y,s]of St){const mk=f=>{const c=canvas(768),x=c.getContext('2d');x.scale(6.6,6.6);x.translate(8.2,8.2);x.lineJoin=x.lineCap='round';f(x,o.split('|').map(q=>new Path2D(q)),new Path2D(d));return ink({tone:.92,map:canvasTex(c),CUT:1})};
  const side=mk((x,P)=>{x.strokeStyle=x.fillStyle='#777';x.lineWidth=13;for(const p of P){x.stroke(p);x.fill(p)}}),top=mk((x,P,q)=>{x.lineWidth=13;x.strokeStyle='#444';P.forEach(p=>x.stroke(p));x.lineWidth=10;x.strokeStyle='#ccc';P.forEach(p=>x.stroke(p));x.fillStyle='#fff';x.strokeStyle='#333';x.lineWidth=2.6;for(const p of P){x.fill(p);x.stroke(p)}x.lineWidth=2.8;x.stroke(q)});
  const w=s/300*1.08,g=merge([part((a,b)=>[(a-.5)*w,(b-.5)*w,0],1,1)]);for(let i=0;i<9;i++)mesh(g,i<8?side:top,[px(X),py(Y),1.304+i*.0035],machine)}}

/* ---------- field ---------- */
const heightAt=(x,z)=>.25*Math.sin(x*.21+1)*Math.sin(z*.17)*ss(2.5,8,Math.abs(x));
mesh([part((a,b)=>{const x=(a-.5)*110,z=mix(45,-60,b);return[x,heightAt(x,z),z]},110,60,false)],ink({GROUND:1}),0,outside);
function lilyGeo(H,S,lean,lo){const top=V(lean*.55,H,0),hang=V(lean,H-.32*S,0),R=.42*S,L=.78*S,hi=lo===2,nu=hi?96:lo?18:48,nv=hi?36:lo?4:14;if(hi)lo=0;
 const st=tube([V(0,-.1,0),V(-.04,H*.45,0),V(.06*lean,H*.82,.02),top,V(lean*.94,H-.1*S,0),hang],b=>mix(.05,.026,b)*S,hi?64:lo?8:26,hi?20:lo?4:9,.72);
 const bell=part((a,v)=>{const g=1-Math.abs(2*((a*6)%1)-1),l=L*(.7+.3*g**.8),r=R*(.13+.87*Math.sin(Math.min(1,v*1.7)*PI/2)**.85)*(1+.25*Math.max(0,v-.62)*(1+g)),t=a*2*PI;return[hang.x+r*Math.cos(t),hang.y-.06*S-l*v**1.1,r*Math.sin(t),a,v,mix(.86,1.12,v),g]},nu,nv,true);
 const knob=part((a,b)=>{const t=b*PI,r=.085*S*Math.sin(t);return[hang.x+r*Math.cos(a*2*PI),hang.y+.085*S*Math.cos(t)-.02*S,r*Math.sin(a*2*PI)]},hi?32:lo?6:14,hi?18:lo?3:8,true,.62);
 const leaf=(ang,len,up)=>part((a,b)=>{const w=(a-.5)*.17*S*Math.sin(PI*Math.min(1,.12+b*.88))**.7,d=len*b,y=up*Math.sin(b*2.1)*1.05;return[Math.cos(ang)*d-Math.sin(ang)*w,y+Math.abs(a-.5)*.08,Math.sin(ang)*d+Math.cos(ang)*w,a,b,.64,1-Math.abs(a-.5)*2>.9?.93:0]},4,hi?32:lo?4:12,false);
 return merge([st,bell,knob,leaf(2.6,.9*S,H*.55),leaf(-1.5,.7*S,H*.28),...(lo?[]:[leaf(4.4,.5*S,H*.6)])])}
const lilyMat=ink({tone:.92,SWAY:1}),mtx=new T3.Matrix4(),qt=new T3.Quaternion(),UP=V(0,1,0);
function plant(geo,list){const m=new T3.InstancedMesh(geo,lilyMat,list.length);list.forEach(([x,z,s,r],i)=>m.setMatrixAt(i,mtx.compose(V(x,heightAt(x,z),z),qt.setFromAxisAngle(UP,r),V(s,s,s))));m.frustumCulled=false;outside.add(m)}
{const phone=innerWidth<700,G=[lilyGeo(1.55,.95,.5),lilyGeo(1.15,.85,.4),lilyGeo(1.9,1,.62)],X=[lilyGeo(1.55,.95,.5,2),lilyGeo(1.15,.85,.4,2),lilyGeo(1.9,1,.62,2)],F=[lilyGeo(1.5,.95,.5,1),lilyGeo(1.1,.85,.4,1)];
 // the lilies that frame the first view, then part as you scroll
 plant(X[2],[[-1.75,4.9,.82,.1],[2.3,4.7,.7,2.9],[-2.5,3.1,.8,.4],[2.75,2.9,.75,2.6]]);
 plant(X[0],[[-1.0,3.8,.78,.15],[1.95,3.5,.74,3],[-.35,5.95,.6,.1],[1.25,6.2,.55,3.0]]);
 plant(X[1],[[-1.75,2.5,.8,.4],[2.2,2.1,.85,2.8],[-.85,6.7,.62,0]]);
 const near=[[],[],[]],far=[[],[]],used=[];let guard=0;
 while(used.length<(phone?330:520)&&guard++<9000){const z=rr(-34,39),x=(rnd()<.5?-1:1)*(1.7+rnd()**1.7*22),in2=z>9;if(z<2.2&&z>-3&&Math.abs(x)<2.7)continue;if(z<=-3&&Math.abs(x)<2)continue;if(!in2&&z>2&&Math.abs(x)<2.9)continue;if(in2&&Math.abs(x)<2.9)continue;
  if(used.some(p=>Math.hypot(p[0]-x,p[1]-z)<.55))continue;used.push([x,z]);const e=[x,z,rr(.65,1.15),rr(-.6,.6)+(x>0?PI:0)];Math.abs(x)<6.5&&z>-6?near[used.length%3].push(e):far[used.length%2].push(e)}
 near.forEach((l,i)=>plant(G[i],l));far.forEach((l,i)=>plant(F[i],l));
 // grass tufts
 const blade=(ox,oz,a,h,b0)=>part((u,v)=>{const w=(u-.5)*.032*(1-v*.8),b=b0*v*v;return[ox+Math.cos(a)*b-Math.sin(a)*w,h*v,oz+Math.sin(a)*b+Math.cos(a)*w,u,v]},1,4,false);
 const g=merge([blade(0,0,.4,.34,.13),blade(.06,.03,2.4,.27,.12),blade(-.05,.05,4.1,.4,.18),blade(.02,-.06,5.4,.22,.08)]),n=phone?6500:11000,m=new T3.InstancedMesh(g,ink({tone:.74,GRASS:1,SWAY:1}),n);
 for(let i=0;i<n;i++){let x,z;do{x=(rnd()-.5)*2*(1+rnd()**1.6*15);z=rr(-10,38)}while(Math.abs(x)<1.85&&Math.abs(z)<1.38);const s=rr(.35,1.05)*(rnd()<.05?1.7:1);m.setMatrixAt(i,mtx.compose(V(x,heightAt(x,z),z),qt.setFromAxisAngle(UP,rnd()*7),V(s,s,s)))}m.frustumCulled=false;outside.add(m)}

/* ---------- gallery ---------- */
const printTex=[],PRINTS=[];const stampGeo=merge([part((a,b)=>[(a-.5)*1.75,(b-.5)*1.75,0],1,1)]);
SUBJECTS.slice(0,MEMES).forEach((s,k)=>{printTex[k]=canvasTex(canvas(1536),true);const g=new T3.Group(),side=k%2?1:-1;g.position.set(side*1.28,1.62,28.2-k*3.6);g.rotation.y=-side*.42;outside.add(g);
 const m=mesh(stampGeo,ink({PAPER:1,PERF:1,map:printTex[k]}),0,g);mesh(stampGeo,ink({tone:.62,PERF:1}),[0,0,-.03],g);mesh([tube([V(0,-1.75,0),V(0,.6,0)],.035,2,8,.55)],lilyMat0(),[0,0,-.08],g);PRINTS.push(g);HIT.push([m,'print',k])});
function lilyMat0(){return lilyMat0.m||(lilyMat0.m=ink({tone:.8}))}
const fresh=mesh([part((a,b)=>[(a-.5)*1.5,(b-.5)*1.5,.05*Math.sin(b*PI)*0,a,b],1,8)],ink({PAPER:1,map:printTex[0]}),0,machine);fresh.visible=false;HIT.push([fresh,'fresh']);

/* ---------- inside ---------- */
inside.position.y=TY;const spin=[];
const IM=(o={})=>ink({INSIDE:1,tone:.55,...o}),END=-36.4;
{const P=[],size=z=>{const k=ss(.8,-3.5,z);return[mix(2.5,8.8,k),mix(1.76,7.2,k),mix(.28,1.3,k)]};let z=.98,i=0;
 while(z>END){const n=Math.max(END,z-(z>-3?.75:1.5)),a=outline(...size(z)),b=outline(...size(n)),s=size(n),d=z>-3?.12:.42,c=outline(s[0]-d,s[1]-d,s[2]);P.push(strip([[a,z],[b,n+.16]],i%2?.62:.78),strip([[b,n+.16],[c,n+.16]],1.05),strip([[c,n+.16],[c,n]],1.25));z=n;i++}
 const e=outline(...size(END)),slot=outline(6.2,2.1,.3,0,0,.1);P.push(strip([[e,END],[slot,END]],.9),strip([[slot,END],[slot,END-.5]],1.5));mesh(P,IM(),0,inside);
 const C=[];for(let k=0;k<8;k++){const a=(k<4?.5:PI+.5)+(k%4)*.13-.25,p=[];for(let q=0;q<=12;q++)p.push(V(Math.cos(a+.1*Math.sin(q*1.7+k))*3.95,Math.sin(a+.1*Math.sin(q+k))*3.1,-3-q*2.75));C.push(tube(p,.05+.02*(k%3),90,7,k%2?.5:1.1))}mesh(C,IM({tone:.8}),0,inside);
 const gear=(R,n)=>{const o=(q)=>{const a=[];for(let i=0;i<n*4;i++){const t=(i+.5)/(n*4)*2*PI,r=R*q*((i%4)<2?1:.84);a.push([r*Math.cos(t),r*Math.sin(t)])}return a},N=n*4,A=o(1),H=.13,ring=(f,r,z0,z1,t)=>part((a,b)=>{const p=A[Math.round(a*N)%N],l=Math.hypot(...p),g=v=>v<0?1:v*R/l,k=mix(g(f),g(r),b);return[p[0]*k,p[1]*k,mix(z0,z1,b)]},N,1,true,t);return merge([ring(-1,-1,-H,H,.7),ring(-1,.66,H,H,1),ring(.66,.62,H,.04,.6),ring(.62,.25,.04,.04,.75),ring(.25,.22,.04,H*1.5,1.1),ring(.22,.0,H*1.5,H*1.5,1.1),ring(-1,.0,-H,-H,.6)])};
 const g1=gear(1,14),g2=gear(.62,9),gm=IM({tone:.85});for(let k=0;k<14;k++){const s=k%2?1:-1,big=k%4<2,m=new T3.Mesh(big?g1:g2,gm);m.position.set(s*(big?3.65:3.45),(k%3-1)*1.5+(big?0:.5),-5.2-k*2.15);m.rotation.y=-s*.75;inside.add(m);spin.push([m,s*(big?1:1.6)])}
}
// research: subjects circle a lens
const cards=[];for(let i=0;i<10;i++){const c=canvas(512);const m=mesh(slab(1.05,1.05,.05,.04,.02),IM({tone:1,map:canvasTex(c)}),0,inside);m.userData={c,k:i%6};cards.push(m)}
const lens=new T3.Group();lens.position.set(0,0,-10.2);inside.add(lens);mesh([part((a,b)=>{const t=a*2*PI,q=b*2*PI,r=1.15+.09*Math.cos(q);return[r*Math.cos(t),r*Math.sin(t),.14*Math.sin(q)]},64,10,true),tube([V(.85,-.85,0),V(1.95,-1.95,0)],b=>.1+.05*ss(.15,.3,b),12,12,.7)],IM({tone:.95}),0,lens);
// drawing table, then the exploded sheet
const SHEET=V(0,.1,-17),layers=[],L5=[['paper','Chartreuse paper'],['hatch','Hatching'],['line','Linework'],['border','Border'],['marks','Registration marks']];
const sheetGeo=merge([part((a,b)=>[(a-.5)*2.5,(b-.5)*2.5,0],1,1)]);
L5.forEach(([k],i)=>{const c=canvas(1536),m=mesh(sheetGeo,IM(i?{tone:.05,map:canvasTex(c),CUT:1,REVEAL:1}:{PAPER:1,map:canvasTex(c)}),[SHEET.x,SHEET.y,SHEET.z+i*.004],inside);m.userData={c,k};layers.push(m)});
const board=mesh(slab(3,3,.08,.08,.03),IM({tone:.6}),[SHEET.x,SHEET.y,SHEET.z-.08],inside);
const gantry=new T3.Group(),nib=new T3.Group();inside.add(gantry);gantry.add(nib);
mesh([tube([V(-1.6,0,.22),V(1.6,0,.22)],.045,2,10,1.1),tube([V(-1.6,.12,.22),V(1.6,.12,.22)],.03,2,8,.8)],IM({tone:.9}),0,gantry);for(const s of[-1,1])mesh(slab(.2,.36,.3,.04,.03),IM({tone:.8}),[s*1.6,.06,.18],gantry);
const rails=mesh([-1,1].map(s=>tube([V(s*1.6,-1.45,.1),V(s*1.6,1.6,.1)],.03,2,8,.8)),IM({tone:.8}),[0,.1,-17],inside);
mesh([...slab(.34,.32,.22,.05,.03),tube([V(0,.05,.1),V(0,-.05,.55),V(.05,.25,1.0)],b=>.02+.05*ss(0,.25,b),14,12,1)],IM({tone:.95}),[0,.06,.25],nib);
mesh([tube([V(0,.02,.3),V(0,0,.0)],b=>mix(.06,.004,b),6,8,.4)],IM({tone:.6}),0,nib);
// press
const beltY=z=>-1.35+.22*Math.sin((z+20)*1.05);
mesh([part((a,b)=>{const z=mix(-20.4,END-.6,b);return[(a-.5)*2.2,mix(beltY(z),-.55,ss(-33,END,z)),z,a,-(z+20)/2.2]},1,90,false)],IM({PAPER:1,BELT:1,map:printTex[0]}),0,inside).name='belt';
const roller=merge([tube([V(-1.6,0,0),V(1.6,0,0)],.36,2,26,.9),tube([V(-2.4,0,0),V(2.4,0,0)],.1,2,10,.6),...[-1.6,1.6].map(x=>part((a,b)=>[x,b*.36*Math.cos(a*2*PI),b*.36*Math.sin(a*2*PI),a,b,(Math.floor(a*6)%2)?.6:1.1],24,1,true))]);
for(let i=0;i<10;i++){const z=-21.5-i*1.496*1,m=new T3.Mesh(roller,IM({tone:.85})),up=Math.sin((z+20)*1.05)>0;m.position.set(0,beltY(z)+(up?-.38:.38),z);if(z<-33.5)m.position.y=-.55-.62+mix(-.2,0,ss(-33,END,z));inside.add(m);spin.push([m,up?3:-3,1])}

/* ---------- post ---------- */
const R=new T3.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'});R.setClearColor(0,0);
R.getContext().getExtension('EXT_color_buffer_float');R.getContext().getExtension('EXT_color_buffer_half_float');
const rt=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});
const post=new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},px:{value:new T3.Vector2},ip:{value:camera.projectionMatrixInverse},cw:{value:camera.matrixWorld},pr:{value:1},time:U.time},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform mat4 ip,cw;uniform float pr;varying vec2 u;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec3 ramp(float x){vec3 a=vec3(.05,.2,.13),b=vec3(.1,.56,.35),c=vec3(.36,.85,.57),d=vec3(.62,.94,.74),e=vec3(.87,.985,.85);return x<.3?mix(a,b,x/.3):x<.55?mix(b,c,(x-.3)/.25):x<.76?mix(c,d,(x-.55)/.21):mix(d,e,min(1.,(x-.76)/.24));}
 vec3 sky(vec3 r){float y=r.y,az=atan(r.x,-r.z);vec3 c=mix(vec3(.85,.975,.84),vec3(.5,.925,.7),smoothstep(-.02,.5,y));c+=.018*(ns(vec2(az*6.+y*9.,y*60.-az*20.))-.5);
  float hl=.035+.03*ns(vec2(az*7.,1.))+.012*ns(vec2(az*40.,3.));c=mix(vec3(.6,.93,.71),c,smoothstep(hl-.006,hl+.012,y));return c;}
 vec3 shade(vec4 s,vec3 S){if(abs(s.w)<.01)return S;float d=abs(s.w);vec3 c;if(s.x>1.5){float k=s.x-2.;c=mix(vec3(.06,.2,.12),vec3(.85,.99,.29),k);}else c=ramp(s.x);
  return s.w<0.?mix(c,vec3(.04,.27,.17),1.-exp(-max(0.,d-4.)*.055)):mix(c,vec3(.77,.97,.8),1.-exp(-max(0.,d-5.)*.034));}
 void main(){vec4 v=ip*vec4(u*2.-1.,.5,1.);vec3 r=normalize((cw*vec4(v.xyz/v.w,0.)).xyz),S=sky(r);
  vec2 wob=(vec2(ns(u/px*.02/pr),ns(u/px*.02/pr+9.))-.5)*px*.7*pr;vec2 o=px*max(.75,pr*.62),q=u+wob;
  vec4 c=texture2D(t,q),a[8];vec2 g=o*.71;a[4]=texture2D(t,q+g);a[5]=texture2D(t,q-g);a[6]=texture2D(t,q+vec2(g.x,-g.y));a[7]=texture2D(t,q+vec2(-g.x,g.y));a[0]=texture2D(t,q+vec2(o.x,0));a[1]=texture2D(t,q-vec2(o.x,0));a[2]=texture2D(t,q+vec2(0,o.y));a[3]=texture2D(t,q-vec2(0,o.y));
  vec3 col=shade(c,S)*2.;float d=abs(c.w)<.01?400.:abs(c.w),m=d,ne=0.;vec2 nl=vec2(0.);
  for(int i=0;i<8;i++){col+=shade(a[i],S);float e=abs(a[i].w)<.01?400.:abs(a[i].w);m=min(m,e);nl+=a[i].yz-c.yz;}ne=length(nl);
  float l2=0.;for(int i=0;i<8;i++){float e=abs(a[i].w)<.01?400.:abs(a[i].w);l2+=min(e,d*2.)-d;}
  col/=10.;l2*=.62;float gr=smoothstep(.1,.02,length(c.yz-vec2(cw[0].y,cw[1].y)))*step(0.,c.w);float E=max(smoothstep(.05,.16,abs(l2)/d),smoothstep(.8,2.,ne)*step(.01,abs(c.w)));E*=mix(1.,.12,smoothstep(5.,34.,m))*(1.-gr*mix(.55,.97,smoothstep(2.5,8.,m)));
  vec3 ik=c.w<0.?vec3(.02,.12,.075):vec3(.06,.26,.165);col=mix(col,ik,E*.86);
  vec2 p=u/px/pr;float dark=1.-dot(col,vec3(.3,.5,.2));float hh=smoothstep(.3,.9,ns(vec2(p.x+p.y,(p.x-p.y)*.07)*.38));col*=1.-.095*hh*smoothstep(.32,.7,dark);col+=(ns(p*.9)-.5)*.022;
  gl_FragColor=vec4(col,1.);}`});
const qs=new T3.Scene(),qc=new T3.OrthographicCamera(-1,1,1,-1,0,1);qs.add(new T3.Mesh(new T3.PlaneGeometry(2,2),post));qs.children[0].frustumCulled=false;
const rt2=new T3.WebGLRenderTarget(4,4,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false});
const smooth=new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt2.texture},px:post.uniforms.px},vertexShader:post.vertexShader,
 fragmentShader:`uniform sampler2D t;uniform vec2 px;varying vec2 u;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec3 m=texture2D(t,u).rgb;float a=L(texture2D(t,u+vec2(-1,1)*px).rgb),b=L(texture2D(t,u+px).rgb),c=L(texture2D(t,u-px).rgb),d=L(texture2D(t,u+vec2(1,-1)*px).rgb),l=L(m),lo=min(l,min(min(a,b),min(c,d))),hi=max(l,max(max(a,b),max(c,d)));
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*px;
 vec3 A=.5*(texture2D(t,u-r/6.).rgb+texture2D(t,u+r/6.).rgb),B=A*.5+.25*(texture2D(t,u-r*.5).rgb+texture2D(t,u+r*.5).rgb);float k=L(B);gl_FragColor=vec4(hi-lo<.04?m:(k<lo||k>hi)?A:B,1.);}`});
const fs=new T3.Scene();fs.add(new T3.Mesh(new T3.PlaneGeometry(2,2),smooth));fs.children[0].frustumCulled=false;
let W=1,H=1,quality=1,fov=50;
function resize(){W=gl.clientWidth||1;H=gl.clientHeight||1;const d=Math.min(devicePixelRatio||1,3);R.setPixelRatio(d);R.setSize(W,H,false);
 // the scene is drawn larger than the screen where there is room, then smoothed down; the canvas itself always stays at full resolution
 const pr=Math.max(Math.min(d,1.5),Math.min(d<2?2:d<3?2.5:3,Math.sqrt(5.6e6/(W*H)))*quality),a=Math.round(W*pr),b=Math.round(H*pr);rt.setSize(a,b);rt2.setSize(a,b);post.uniforms.px.value.set(1/a,1/b);post.uniforms.pr.value=pr;
 const asp=W/H;camera.aspect=asp;fov=2*Math.atan(Math.max(.41,.364/asp))*180/PI}

/* ---------- textures that need the web fonts ---------- */
function paint(){printTex.forEach((_,k)=>{drawPrint(printTex[k].image,k);printTex[k].needsUpdate=true});
 for(const m of cards){const x=drawPrint(m.userData.c,m.userData.k).getContext('2d');m.material.uniforms.map.value.needsUpdate=true}
 for(const m of layers){drawPrint(m.userData.c,0,{[m.userData.k]:1});m.material.uniforms.map.value.needsUpdate=true}
 btnGen=btnGen||button('Generate photo',440,820,828,912,'try');btnMint=btnMint||button('Mint',868,1035,830,908,'mint')}

/* ---------- camera path: t is chapter index + progress ---------- */
const OFF=-72,KEYS=[[0,0,1.95,8.3,0,1.72,1.3],[3,0,2.05,5.5,0,1.0,1.3],[4.1,0,1.95,5.3,0,1.7,1.3],[5,0,TY,4.7,0,TY,0],[5.45,0,TY,3.9,0,TY,-1],[5.75,0,TY,.9,0,TY,-4],
[6,0,TY,-2.4,0,TY,-9],[6.5,0,TY,-4.2,0,TY,-10],[6.8,0,TY,-10.2,0,TY,-15],[7,0,TY,-11.9,0,TY+.1,-17],[7.5,0,TY+.1,-12.5,0,TY+.1,-17],[8,2.5,TY+.95,-13,0,TY,-16.3],[8.5,2.75,TY+.9,-13.6,.05,TY,-16.3],[8.82,2.5,TY+1.1,-17.4,.3,TY-.7,-22],[9.1,.6,TY+.7,-20.6,0,TY-1,-27],[9.55,0,TY+.65,-26,0,TY-.9,-33],[9.85,0,TY+.12,-34,0,TY-.3,-45],
[10,0,1.8,-37.7,0,1.55,-48],[10.25,.1,1.75,-45,-.05,1.62,-54],[10.5,-.1,1.7,-52,.05,1.6,-61],[10.8,0,1.8,-60,0,1.7,-70.7],[11,0,1.9,-65.1,0,1.75,-70.7]];
const camv=Array(6);
function pathAt(t){t=Math.min(11,Math.max(0,t));let i=0;while(i<KEYS.length-2&&t>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],p=KEYS[i-1]||a,n=KEYS[i+2]||b,h=b[0]-a[0],s=(t-a[0])/h,s2=s*s,s3=s2*s;
 for(let k=1;k<7;k++){const d1=(b[k]-a[k])/h,d0=p===a?0:(a[k]-p[k])/(a[0]-p[0]),d2=n===b?0:(n[k]-b[k])/(n[0]-b[0]),lim=(x,y)=>x*y<=0?0:2*x*y/(x+y),m0=lim(d0,d1)*h,m1=lim(d1,d2)*h;camv[k-1]=(2*s3-3*s2+1)*a[k]+(s3-2*s2+s)*m0+(3*s2-2*s3)*b[k]+(s3-s2)*m1}return camv}
const COIN=1.5; // seconds from pressing Generate to the coin being swallowed; drawing starts then
let sample=null; // {k, s: start time}
const tagEls=L5.map(([,n])=>{const e=document.createElement('div');e.className='tag';e.textContent=n;gl.parentElement.append(e);return e}),pv=V(0,0,0);
function render(t,time,mx=0,my=0){U.time.value=time;const deep0=t>5.52;
 const c=pathAt(t),e=sample?time-sample.s:99;
 // lean in to watch the coin go into its slot, then back out
 if(U.sway.value&&(t<.5||t>10.5)){const k=ss(0,.55,e)*(1-ss(1.35,2.1,e)),o=t>9?OFF:0;[-.6,1.62,4.1+o,-.62,.86,1.3+o].forEach((v,i)=>c[i]=mix(c[i],v,k))}
camera.position.set(c[0]+mx*.12,c[1]-my*.06,c[2]);camera.lookAt(c[3],c[4],c[5]);
 camera.fov=fov*(1+.24*ss(7.7,8.12,t)*(1-ss(8.5,8.9,t)));camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const z=c[2],deep=deep0&&z<4&&z>END-.2;
 inside.visible=t>5&&z>END-1.2;outside.visible=z>.55||z<-14;outside.position.z=z<-14?OFF:0;
 U.dissolve.value=t<8?ss(5.42,5.72,t):0;machine.getObjectByName('back').visible=!U.dissolve.value;U.clip.value=z<-14?END-.4:1e3;
 {const k=Math.max(ss(3.15,3.6,t)*(1-ss(8,9,t)),e<COIN+3.9?ss(.6,1.25,e):0),back=ss(COIN+3.9,COIN+4.5,e); // a fresh coin drops into place after the print
 coin.position.z=mix(1.42,1.12,k);coin.position.y=py(884)+(sample?.45*(1-back)*(e>=COIN+3.9?1:0):0);coin.rotation.x=t*4-k*5;coin.visible=k<.98}
 let pr3=ss(3.7,3.9,t)*(1-ss(4,4.2,t)),pr4=0;if(e>=0&&e<.4)pr3=Math.max(pr3,Math.sin(e/.4*PI));
 if(btnGen){btnGen.position.z=1.36-.07*pr3;btnMint.position.z=1.36-.07*pr4}
 const f=e-COIN;fresh.visible=!!sample&&f>1.6;if(fresh.visible){fresh.material.uniforms.map.value=printTex[sample.k];const a=ss(1.6,3,f),b=ss(2.9,4.1,f);fresh.position.set(0,mix(.47,1.85,b),mix(.55,2.1,a)+b*.6);fresh.rotation.x=mix(-PI/2,0,b)+.04*Math.sin(time*1.4)*b;fresh.rotation.y=.12*Math.sin(time*.9)*b}
 PRINTS.forEach((g,k)=>{g.rotation.z=.025*Math.sin(time*.9+k*2)*U.sway.value});
 for(const[m,s,rx]of spin)rx?m.rotation.x=t*s*5:m.rotation.z=t*s*3+time*.15*s*U.sway.value;
 cards.forEach((m,k)=>{const a=k*2.4+(t-6)*1.5,r=1.55+.4*(k%3);m.position.set(Math.cos(a)*r,Math.sin(a)*r*.86,-5.6-k*.55);m.rotation.set(-Math.sin(a)*.25,-Math.cos(a)*.45,.15*Math.sin(a*2))});lens.rotation.z=(t-6.4)*.8;
 const rv=ss(6.85,7.62,t);U.reveal.value=rv;const ex=ss(7.72,8.12,t)*(1-ss(8.55,8.8,t));layers.forEach((m,k)=>{m.position.z=SHEET.z+k*(.004+.42*ex)});
 gantry.position.set(0,SHEET.y+1.25-2.5*rv-4*ss(7.62,7.95,t),SHEET.z);gantry.visible=rails.visible=t<8.9;nib.position.x=Math.sin(rv*70)*1.05;rails.position.y=.1-5*ss(7.66,8,t);
 U.belt.value=-t*2.2;
 R.setRenderTarget(rt);R.clear();R.render(scene,camera);R.setRenderTarget(rt2);R.render(qs,qc);R.setRenderTarget(null);R.render(fs,qc);
 tagEls.forEach((el,k)=>{const o=ss(8,8.12,t)*(1-ss(8.45,8.55,t));el.style.opacity=o;if(!o)return;pv.set(1.25,[1.05,.62,.12,-.4,-1.0][k],0).add(V(0,TY,layers[k].position.z)).project(camera);const w=el.offsetWidth;el.style.transform=`translate(${Math.min(W-w-10,(pv.x*.5+.5)*W+22)}px,${(.5-pv.y*.5)*H-14}px)`});
 return deep}
const ray=new T3.Raycaster();
function pick(x,y){const b=gl.getBoundingClientRect();x-=b.left;y-=b.top;ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},camera);if(!outside.visible)return;const h=ray.intersectObjects(HIT.map(a=>a[0]).filter(m=>m.visible))[0];return h&&HIT.find(a=>a[0]===h.object)}
