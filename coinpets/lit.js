/* Real light for the toy and the pets: height maps lit by a small photo studio. Plain math, so the page and the server share it.
   Pictures come back as {w,h,d} with d = RGBA bytes. */
(function(root){
const {min,max,abs,sqrt,floor,exp,round}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2)},LUT=Float32Array.from({length:4097},(_,i)=>255*(i/4096)**(1/2.2)),srgb=v=>LUT[v<=0?0:v>=1?4096:v*4096+.5|0];
/* the studio: big softbox up left, strip light on the right, pale floor */
const env=(x,y,z)=>{let e=.22;if(y<.4)e+=.3*ss(.4,-.9,y);if(y>.5)e+=.3*ss(.5,1,y);if(x<-.24&&x>-.74&&y<-.3)e+=7.5*ss(-.74,-.66,x)*(1-ss(-.36,-.24,x))*ss(-.9,-.8,y)*(1-ss(-.5,-.3,y));if(x>.7&&x<.91&&y>-.55&&y<.5)e+=2.2*ss(.7,.76,x)*(1-ss(.86,.91,x))*ss(-.55,-.35,y)*(1-ss(.3,.5,y));const d=(x+.5)*(x+.5)+(y+.6)*(y+.6);return d<.6?e+.9*exp(-d/.12):e};
/* coverage of a closed shape, 3 lines per pixel */
const fill=(P,W,H,s,oy)=>{const a=new Float32Array(W*H),n=P.length;for(let j=0;j<H;j++)for(let q=0;q<3;q++){const y=(j+(q+.5)/3)/s+oy,X=[];for(let i=0;i<n;i++){const[x1,y1]=P[i],[x2,y2]=P[(i+1)%n];if((y1<=y)!==(y2<=y))X.push((x1+(y-y1)/(y2-y1)*(x2-x1))*s)}X.sort((u,v)=>u-v);for(let i=0;i+1<X.length;i+=2)for(let x=max(0,floor(X[i]));x<min(W,X[i+1]);x++)a[j*W+x]+=max(0,min(x+1,X[i+1])-max(x,X[i]))/3}return a};
const round4=(x,y,w,r)=>{const o=[];for(const[cx,cy,a]of[[x+w-r,y+r,-1.5708],[x+w-r,y+w-r,0],[x+r,y+w-r,1.5708],[x+r,y+r,3.1416]])for(let i=0;i<9;i++)o.push([cx+r*Math.cos(a+i*.19635),cy+r*Math.sin(a+i*.19635)]);return o};
/* the cracked zigzag around the screen */
const ZIG=(()=>{const o=[],T=[13,24,12,27,14,22,15,26,13],a=88,b=133,w=224;for(let i=0;i<9;i++)o.push([a+i*w/8,b-T[i]]);for(let i=1;i<9;i++)o.push([a+w+T[8-i]-2,b+i*w/8-(i===8?4:0)]);for(let i=1;i<9;i++)o.push([a+w-i*w/8,b+w+T[i]-4]);for(let i=1;i<8;i++)o.push([a-T[i]+2,b+w-i*w/8]);return o.map(([x,y])=>[200+(x-200)*1.018,245+(y-245)*1.018])})(),CHAIN=[0,9,21,35,50,66,82,98,114].map((x,i)=>[206+x,[14,2,-6,-11,-13,-11,-6,2,12][i]]);
function blur(a,w,h,r){r=max(1,round(r));const t=new Float32Array(a.length);for(let n=0;n<2;n++){for(let y=0;y<h;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=a[o+cl(x,0,w-1)];for(let x=0;x<w;x++){t[o+x]=s/(2*r+1);s+=a[o+min(w-1,x+r+1)]-a[o+max(0,x-r)]}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[cl(y,0,h-1)*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/(2*r+1);s+=t[min(h-1,y+r+1)*w+x]-t[max(0,y-r)*w+x]}}}return a}
/* half width of the egg at every height, from the same curve the page always used */
const HW=new Float32Array(1001).fill(0);{const bz=(a,b,c,d,t)=>{const u=1-t;return a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t};let q=[];for(let i=0;i<=600;i++)q.push([bz(34,34,158,284,i/600),bz(0,94,180,180,i/600)]);for(let i=1;i<=600;i++)q.push([bz(284,398,468,468,i/600),bz(180,180,104,0,i/600)]);let j=0;for(let i=0;i<=1000;i++){const y=i/2;if(y<34||y>468)continue;while(j<q.length-2&&q[j+1][0]<y)j++;const[a,b]=q[j],[c,d]=q[j+1];HW[i]=b+(d-b)*cl((y-a)/((c-a)||1))}}
const hw=y=>{const i=cl(y*2,0,999),k=floor(i);return HW[k]+(HW[k+1]-HW[k])*(i-k)};
/* one lit pixel: base color, normal, how glossy */
const shade=(c,nx,ny,nz,ao,gl,out)=>{const d=max(0,(nx*-.42+ny*-.62+nz*.66)*.82+.18),q=(1-nz)*(1-nz),f=.045+.6*q*q,rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1,e=env(rx,ry,rz)*f*gl*ao,k=(.34+.16*-ny+.92*d)*ao;for(let i=0;i<3;i++){const m=c[i]*k+c[i]*c[i]*.1;out[i]=m+e}return out};
const caps=[[134,403],[200,417],[266,403]];
/* the toy, in its own 400 x 520 space (y starts at -30). o.caps, o.chain, o.sy: screen top */
function toy(th,s,o={}){const W=round(400*s),H=round(520*s),Y0=-30,N=W*H,h=new Float32Array(N),al=new Float32Array(N),[sh,fr,bt]=th.map(hex),sy=o.sy??129;
const plate=fill(ZIG.map(([x,y])=>[x,y+sy-129]),W,H,s,Y0),hole=fill(round4(86,sy+2,228,15),W,H,s,Y0),pr=blur(plate.slice(),W,H,1.3*s),hr=blur(hole.slice(),W,H,1.6*s),pw=blur(plate.slice(),W,H,5*s),hs=blur(hole.slice(),W,H,4*s);
for(let j=0;j<H;j++){const y=(j+.5)/s+Y0,w=hw(y);if(w<=0)continue;const sl=s/sqrt(1+(hw(y+.5)-hw(y-.5))**2),dep=104*(w/180)**.85;for(let i=max(0,floor((199-w)*s)),e=min(W,(202+w)*s);i<e;i++){const x=(i+.5)/s-200,k=j*W+i,a=cl((w-abs(x))*sl+.5);if(!a)continue;al[k]=a;const u=x/w,v=(y-300-28*(1-x*x/32400))/1.9;h[k]=dep*sqrt(max(0,1-u*u))-(v*v<9?2.6*exp(-v*v):0)+5.5*pr[k]-13*hr[k]}}
const D=new Uint8ClampedArray(N*4),out=[0,0,0],bl=[.012,.011,.03];
const px=(k,c,a)=>{const q=k*4;if(a>=1){D[q]=srgb(c[0]);D[q+1]=srgb(c[1]);D[q+2]=srgb(c[2]);D[q+3]=255;return}const A=D[q+3]/255,B=a+A*(1-a);if(!B)return;for(let i=0;i<3;i++)D[q+i]=(srgb(c[i])*a+D[q+i]*A*(1-a))/B;D[q+3]=B*255};
/* loop and chain sit behind the egg */
const ball=(cx,cy,r,f)=>{for(let j=max(0,floor((cy-r-Y0)*s)-1);j<min(H,(cy+r-Y0)*s+1);j++)for(let i=max(0,floor((cx-r)*s)-1);i<min(W,(cx+r)*s+1);i++){const x=((i+.5)/s-cx)/r,y=((j+.5)/s+Y0-cy)/r,d=sqrt(x*x+y*y),a=cl((1-d)*r*s+.5);if(a)f(j*W+i,x,y,sqrt(max(.001,1-d*d)),a)}};
const metal=(k,x,y,z,a)=>{const e=env(2*z*x,2*z*y,2*z*z-1),m=.1+.75*e*(.55+.45*ss(.75,-.1,y))-.1*ss(.05,.25,y)*(1-ss(.3,.6,y));px(k,[m*.95,m*.97,m*1.04],a)};
if(o.chain){const C=CHAIN;for(let i=1;i<C.length;i++)for(let t=0;t<1;t+=.12)ball(C[i-1][0]+(C[i][0]-C[i-1][0])*t,C[i-1][1]+(C[i][1]-C[i-1][1])*t,1.5,metal);C.forEach(([x,y])=>ball(x,y,5.6,metal))}
for(let j=0;j<70*s;j++)for(let i=floor(168*s);i<232*s;i++){const x=(i+.5)/s-200,y=(j+.5)/s+Y0,yy=min(0,y-26),ax=y>26?abs(x):sqrt(x*x+yy*yy),d=(ax-15.5)/7.5,a=cl((1-abs(d))*7.5*s+.5);if(!a||y>60)continue;const z=sqrt(max(.02,1-d*d)),n=y>26?[Math.sign(x)*d,0]:[x/(ax||1)*d,yy/(ax||1)*d];shade(sh,n[0]*.97,n[1]*.97,z,.55+.45*ss(56,30,y),1,out);px(j*W+i,out,a)}
/* the body */
const c=[0,0,0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,a=al[k];if(!a)continue;const x=(i+.5)/s-200,y=(j+.5)/s+Y0;let l=i&&al[k-1]>.5?h[k-1]:h[k],r=i<W-1&&al[k+1]>.5?h[k+1]:h[k],u=j&&al[k-W]>.5?h[k-W]:h[k],d=j<H-1&&al[k+W]>.5?h[k+W]:h[k],nx=(l-r)*s/2,ny=(u-d)*s/2,q=1/sqrt(nx*nx+ny*ny+1),nz=q;nx*=q;ny*=q;
const ph=plate[k],ho=hole[k],v=(y-300-28*(1-x*x/32400))/1.5;let ao=(1-(v*v<9?.42*exp(-v*v)*(1-ph):0))*(1-1.05*max(0,pw[k]-ph)*(1-ph))*(1-.35*hs[k]*(1-ho));if(y>370)for(let m=0;m<3;m++){const X=x+200-caps[m][0],Y=y-caps[m][1],v=X*X+Y*Y;if(v<900){const e=sqrt(v);ao*=1-.6*(1-ss(21,30,e))*(e<26?1:.75)}}
for(let m=0;m<3;m++)c[m]=(sh[m]*(1-ph)+fr[m]*ph)*(1-ho)+bl[m]*ho;shade(c,nx,ny,nz,ao,1-.75*ho,out);px(k,out,a)}
caps.forEach(([x,y])=>o.caps?cap(bt,ball,px,x,y,out):cap(bt,(a,b,r,f)=>r>20&&ball(a,b,r,f),px,x,y,out));
return{w:W,h:H,d:D}}
const cap=(bt,ball,px,X,Y,out)=>{ball(X,Y+1,23.5,(k,x,y,z,a)=>{const e=ss(.86,1,sqrt(x*x+y*y))*ss(-.1,.9,y);px(k,[.012+.3*e,.01+.3*e,.025+.3*e],a*.92)});ball(X,Y,20,(k,x,y,z,a)=>{const r=sqrt(x*x+y*y),t=r>.72?(r-.72)/.28:0,m=r?1/r:0,b=.95*t**1.3+.42*r;shade(bt,x*m*b*.96,y*m*b*.96,sqrt(max(.03,1-b*b*.92)),1-.45*ss(.1,1,y),1.5,out);const w=ss(-.1,-.75,y)*ss(.86,.55,r)*ss(.62,.3,abs(x+.1));for(let i=0;i<3;i++)out[i]+=.42*w;px(k,out,a)})};
/* a single loose button, so it can really be pressed */
function button(col,s){const W=round(52*s),D=new Uint8ClampedArray(W*W*4),out=[0,0,0];const px=(k,c,a)=>{const q=k*4,A=D[q+3]/255,B=a+A*(1-a);if(!B)return;for(let i=0;i<3;i++)D[q+i]=(srgb(c[i])*a+D[q+i]*A*(1-a))/B;D[q+3]=B*255},ball=(cx,cy,r,f)=>{for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=((i+.5)/s-cx)/r,y=((j+.5)/s-cy)/r,d=sqrt(x*x+y*y),a=cl((1-d)*r*s+.5);if(a)f(j*W+i,x,y,sqrt(max(.001,1-d*d)),a)}};cap(hex(col),(x,y,r,f)=>r===20&&ball(x,y,r,f),px,26,26,out);return{w:W,h:W,d:D}}

/* pets: read the pixel drawing, puff it up into a solid body, light it in five steps. Works for every possible look. */
const X0=-4,Y0=-16,CW=48,CH=58,A=root.PetArt||require('./pets.js'),K=A.K;
const grab=(p,o)=>{const M=new Array(CW*CH).fill(null);let c='';A.pet({set fillStyle(v){c=v},fillRect(x,y){const i=x-X0,j=y-Y0;if(i>=0&&j>=0&&i<CW&&j<CH)M[j*CW+i]=c}},0,0,p,o);const E=M.map((v,k)=>v===K&&[1,-1,CW,-CW].some(d=>!M[k+d]));E.forEach((e,k)=>{if(e||(M[k]===K&&k>=(34-Y0)*CW))M[k]=null});return M};
function pet(p,o={}){const M=grab(p,o),B=grab({...p,hat:0},o),C=grab({...p,hat:0,ear:7},o),n=CW*CH,lab=new Uint8Array(n);
for(let i=0;i<CW;i++){const a=(35-Y0)*CW+i,b=a+CW;if(M[a]||M[b]){M[a]??=M[b];lab[a]=4;if(M[b])lab[b]=4}}
for(let k=0;k<n;k++)if(M[k]&&!lab[k])lab[k]=M[k]===C[k]?1:M[k]===B[k]?2:p.hat?p.hat===10&&C[k]?5:3:1;
const w=CW*2,h=CH*2,N=w*h,nx=new Float32Array(N),ny=new Float32Array(N),occ=new Float32Array(N);
for(let L=1;L<6;L++){const m=new Uint8Array(N),u=new Float32Array(N),I=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(lab[(j>>1)*CW+(i>>1)]===L){m[j*w+i]=1;I.push(j*w+i)}if(!I.length)continue;const J=Int32Array.from(I);for(let t=0;t<(L===1?120:40);t++)for(let i=0;i<J.length;i++){const k=J[i];u[k]+=1.7*((u[k-1]+u[k+1]+u[k-w]+u[k+w]+.5)/4-u[k])};
for(let k=0;k<N;k++)u[k]=sqrt(max(0,u[k]))*1.35;blur(u,w,h,1);for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;if(m[k]){const a=(u[k-1]-u[k+1])*.72,b=(u[k-w]-u[k+w])*.72,q=1/sqrt(a*a+b*b+1);nx[k]=a*q;ny[k]=b*q;if(L===1&&lab[((j>>1)-1)*CW+(i>>1)]===3)occ[k]=.5}}}
blur(occ,w,h,2);for(const a of[nx,ny]){const b=blur(a.slice(),w,h,1);for(let k=0;k<N;k++)a[k]=a[k]*.5+b[k]*.5}
const D=new Uint8ClampedArray(N*4),lin={};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=M[(j>>1)*CW+(i>>1)];if(!c)continue;const k=j*w+i,X=nx[k],Y=ny[k],v=((X*-.45+Y*-.66+sqrt(max(.03,1-X*X-Y*Y))*.6)*.78+.24)*(1-occ[k])*(1-.28*ss(28,37,j/2+Y0)),t=c===K?1:[.42,.66,.92,1.12,1.36][v<.2?0:v<.42?1:v<.76?2:v<.93?3:4],f=c===K?[1,1,1]:t>1?[1,.98,.92]:[.94,.9,1.12],q=lin[c]??=hex(c);for(let m=0;m<3;m++)D[k*4+m]=srgb(q[m]*t*f[m]+(t>1.3?.05:0));D[k*4+3]=o.ghost?219:255}
/* outline in the pet's own dark color instead of ink */
for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const q=(j*w+i)*4;if(!D[q+3])for(const d of[4,-4,w*4,-w*4])if(D[q+d+3]>200){D[q]=D[q+d]*.3;D[q+1]=D[q+d+1]*.26;D[q+2]=D[q+d+2]*.42;D[q+3]=200;break}}for(let q=3;q<N*4;q+=4)if(D[q]===200)D[q]=255;
return{w,h,d:D}}
/* how many little pixels tall a pet is, hat and ears included */
const highs=new Map(),tall=(p,size)=>{const k=A.toLook(p)+(p.rare||0)+size;let v=highs.get(k);if(!v){v=37-Y0-grab(p,{size,mood:'ok'}).findIndex(Boolean)/CW|0;highs.set(k,v);if(highs.size>999)highs.clear()}return v+1};
/* browser side: keep finished pets, put them on a canvas. k = screen pixels per little pixel */
const cv=m=>{const c=document.createElement('canvas');c.width=m.w;c.height=m.h;c.getContext('2d').putImageData(new ImageData(m.d,m.w,m.h),0,0);return c},memo=new Map();
function put(g,p,o,ox,oy,k){const key=[A.toLook(p),p.rare||0,o.size,o.mood,!!o.ghost,!!o.sick,!!o.dirty,o.step,!!o.blink].join();let c=memo.get(key);if(c)memo.delete(key);else c=cv(pet(p,o));memo.set(key,c);if(memo.size>400)memo.delete(memo.keys().next().value);
if(!o.ghost){const rx=[8,10.5,12.5][o.size??1]*k;g.save();g.translate((ox+20)*k,(oy+37.2+(o.lift||0))*k);g.scale(1,.2);const s=g.createRadialGradient(0,0,0,0,0,rx);s.addColorStop(0,'#1d1238a0');s.addColorStop(.55,'#1d123855');s.addColorStop(1,'#1d123800');g.fillStyle=s;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()}
g.imageSmoothingEnabled=false;g.drawImage(c,round((ox+X0)*k),round((oy+Y0)*k),round(CW*k),round(CH*k))}
root.PetLit={tall,toy,button,pet,put,cv,X0,Y0};if(typeof module!=='undefined')module.exports=root.PetLit;
})(globalThis);
