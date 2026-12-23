// Turns any picture into a small 8-bit creature that moves. Everything happens on this device.
const Snap=(()=>{
const N=96,S=64,INK=0,WHITE=1;
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)));
function lab(r,g,b){r=lin(r);g=lin(g);b=lin(b);const l=Math.cbrt(.4122*r+.5363*g+.0815*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]}
function rgb([L,a,b]){const l=(L+.3963*a+.2158*b)**3,m=(L-.1056*a-.0639*b)**3,s=(L-.0895*a-1.2914*b)**3;return[gam(4.0767*l-3.3077*m+.231*s),gam(-1.2684*l+2.6097*m-.3413*s),gam(-.0042*l-.7034*m+1.7076*s)]}
const d2=(p,q)=>(p[0]-q[0])**2+2.2*((p[1]-q[1])**2+(p[2]-q[2])**2),near=(p,C)=>{let m=9;for(const c of C)m=Math.min(m,d2(p,c));return m};
function groups(P,k){if(!P.length)return[];let C=[P[P.length>>1]];while(C.length<k){let far=null,m=1e-4;for(let i=0;i<P.length;i+=2){const d=near(P[i],C);if(d>m){m=d;far=P[i]}}if(!far)break;C.push(far)}
 for(let t=0;t<7;t++){const A=C.map(()=>[0,0,0,0]);for(const p of P){let b=0,m=9;C.forEach((c,i)=>{const d=d2(p,c);if(d<m){m=d;b=i}});const a=A[b];a[0]+=p[0];a[1]+=p[1];a[2]+=p[2];a[3]++}C=A.map((a,i)=>a[3]?[a[0]/a[3],a[1]/a[3],a[2]/a[3],a[3]]:[...C[i].slice(0,3),0]).filter(c=>c[3]>0)}return C}
const board=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
// shrink in halves, so thin things such as chair legs survive
function shrink(src,x,y,w,h,W,H){let c=board(Math.max(W,Math.round(w)),Math.max(H,Math.round(h))),g=c.getContext('2d');g.drawImage(src,x,y,w,h,0,0,c.width,c.height);while(c.width>W*2||c.height>H*2){const n=board(Math.max(W,c.width>>1),Math.max(H,c.height>>1));n.getContext('2d').drawImage(c,0,0,n.width,n.height);c=n}const o=board(W,H);g=o.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,W,H);return g.getImageData(0,0,W,H).data}
const pixels=D=>{const o=[];for(let i=0;i<D.length;i+=4)o.push(lab(D[i],D[i+1],D[i+2]));return o};
function islands(M,n,want){const seen=new Int32Array(n*n).fill(-1),L=[];for(let s=0;s<n*n;s++)if(M[s]==want&&seen[s]<0){const q=[s],id=L.length;seen[s]=id;let edge=false,mid=0;for(let i=0;i<q.length;i++){const p=q[i],x=p%n,y=p/n|0;if(!x||!y||x==n-1||y==n-1)edge=true;mid+=Math.max(0,1-Math.hypot(x-n/2,y-n/2)/(n*.55));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,t=Y*n+X;if(X>=0&&Y>=0&&X<n&&Y<n&&M[t]==want&&seen[t]<0){seen[t]=id;q.push(t)}}}L.push({q,edge,mid})}return L}
// what is the thing, and what is only behind it? The edges of the picture are mostly behind it
function cut(P,loose){const rim=[],n=N;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(y<4||((x<4||x>=n-4)&&y<n*.92)||(y>=n-3&&(x<n*.22||x>n*.78)))rim.push(P[y*n+x]);
 const B=groups(rim,7),far=P.map(p=>near(p,B)),pr=P.map((_,i)=>{const x=(i%n-n/2)/(n/2),y=((i/n|0)-n*.52)/(n/2);return x*x+y*y});
 let M=far.map((f,i)=>f>.006&&pr[i]<.75?1:0);if(M.reduce((a,b)=>a+b)<n*n*.03)M=pr.map(r=>r<.25?1:0);
 for(let t=0;t<5;t++){const F=groups(P.filter((_,i)=>M[i]),8).filter(c=>near(c,B)>.0045);if(!F.length)break;let s=P.map((p,i)=>Math.sqrt(near(p,F))-Math.sqrt(far[i])+(pr[i]-(loose?1:.6))*(loose?.11:.04));
  for(let k=0;k<1;k++)s=s.map((v,i)=>{const x=i%n,y=i/n|0;let a=v*3,c=3;for(let b=-1;b<2;b++)for(let e=-1;e<2;e++)if(x+e>=0&&x+e<n&&y+b>=0&&y+b<n){a+=s[(y+b)*n+x+e];c++}return a/c});M=s.map(v=>v<0?1:0)}
 const L=islands(M,n,1).sort((a,b)=>b.mid-a.mid);M=new Array(n*n).fill(0);if(L[0])for(const l of L)if(l==L[0]||l.mid>L[0].mid*.3)for(const p of l.q)M[p]=1;
 for(const h of islands(M,n,0))if(!h.edge&&(h.q.length<n*n*.004||h.q.reduce((a,p)=>a+far[p],0)/h.q.length>.0022))for(const p of h.q)M[p]=1;
 const a=M.reduce((x,y)=>x+y)/n/n;return a>.035&&a<.72?M:null}
function make(src,mode=0){const W0=src.naturalWidth||src.width,H0=src.naturalHeight||src.height,q=Math.min(W0,H0),ox=(W0-q)/2,oy=(H0-q)/2,u=q/N;const small=pixels(shrink(src,ox,oy,q,q,N,N)),solid=M=>{if(!M)return 0;let a=0,l=N,r=0,t=N,b=0;M.forEach((m,i)=>{if(m){a++;const x=i%N,y=i/N|0;l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}});return a/((r-l)*(b-t))};
 let M=mode==2?null:cut(small,mode==1);if(!mode&&solid(M)<.4){const m=cut(small,true);if(solid(m)>solid(M))M=m}const box=!M;
 let x0=N,y0=N,x1=0,y1=0;if(M)M.forEach((m,i)=>{if(m){const x=i%N,y=i/N|0;x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}});else{x0=y0=N*.1;x1=y1=N*.9}
 const w=x1-x0,h=y1-y0,k=Math.min(42/w,40/h),W=Math.max(12,Math.round(w*k)),H=Math.max(12,Math.round(h*k)),P=pixels(shrink(src,ox+x0*u,oy+y0*u,w*u,h*u,W,H));
 let on=P.map((_,i)=>{const x=i%W,y=i/W|0;if(box){const r=5,a=Math.max(r-x-1,x-(W-r),0),b=Math.max(r-y-1,y-(H-r),0);return a*a+b*b<=r*r}let c=0;for(const[a,b]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]])c+=M[Math.min(N-1,Math.floor(y0+(y+b)/H*h))*N+Math.min(N-1,Math.floor(x0+(x+a)/W*w))];return c>=2});
 // few colours, pushed apart, the way a small machine would keep them
 let C=groups(P.filter((_,i)=>on[i]),6),lo=Math.min(...C.map(c=>c[0])),hi=Math.max(...C.map(c=>c[0])),span=Math.max(.12,hi-lo),mid=(lo+hi)/2,to=Math.min(.74,Math.max(.56,mid)),gain=Math.min(1.8,Math.max(1,.5/span));
 const look=C.map(c=>[Math.min(.97,Math.max(.3,to+(c[0]-mid)*gain)),...(()=>{const h=Math.hypot(c[1],c[2]),k=h>.012?Math.min(h*1.45,Math.max(h,.17))/h:1;return[c[1]*k,c[2]*k]})()]);
 let idx=P.map((p,i)=>{if(!on[i])return -1;let b=0,m=9;C.forEach((c,j)=>{const d=d2(p,c);if(d<m){m=d;b=j}});return b+2});
 idx=idx.map((v,i)=>{if(v<0)return v;const x=i%W,y=i/W|0,n={};let best=v,m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(x+a>=0&&x+a<W&&y+b>=0&&y+b<H){const t=idx[(y+b)*W+x+a];if(t>=0){n[t]=(n[t]||0)+(a||b?1:2);if(n[t]>m){m=n[t];best=t}}}return best});
 // the face goes where there is most room for it, a little above the middle
 const e=Math.max(7,Math.min(9,Math.round(W*.22))),fw=e*2+2,fh=e+5;let face=[(W-fw)/2|0,H*.25|0],top=-1e9;for(let y=0;y<=Math.max(0,H-fh);y++)for(let x=Math.min(0,W-fw);x<=Math.max(0,W-fw);x++){let c=0;for(let b=0;b<fh;b++)for(let a=0;a<fw;a++)if(x+a>=0&&x+a<W&&idx[(y+b)*W+x+a]>=0)c++;const v=c/(fw*fh)-Math.abs(y+fh/2-H*.42)/H*.35-Math.abs(x+fw/2-W/2)/W*.5;if(v>top){top=v;face=[x,y]}}
 const avg=C.reduce((a,c)=>[a[0]+c[0]*c[3],a[1]+c[1]*c[3],a[2]+c[2]*c[3],a[3]+c[3]],[0,0,0,0]).map((v,_,A)=>v/A[3]);
 return{W,H,idx,look:look.map(rgb),e,face,avg:look.reduce((a,c)=>a.map((v,i)=>v+c[i]/look.length),[0,0,0]),box}}
const SETS=[['#ffd84a','#f29f05'],['#8fd3ff','#3b8fd1'],['#ff9ed2','#e0559f'],['#5fe0b0','#1f9c74'],['#b9a2ff','#7450d6'],['#ff8a4c','#cf5416']].map(s=>s.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
const FR=16,MOVES=['hop','strut','dance'];
function dress(s,seed){const L=SETS.map((c,i)=>[i,d2(lab(...c[0]),s.avg)]).sort((a,b)=>b[1]-a[1]).slice(0,4),set=SETS[L[seed%4][0]];return{...s,move:MOVES[seed%3],colors:[[27,16,34],[255,255,255],...s.look,...Array(8).fill([0,0,0])].slice(0,8).concat([set[0],set[1],set[1].map(v=>Math.round(v*.72)),[255,111,125]])}}
const BG=8,GROUND=9,SHADE=10,PINK=11;
function frame(s,f,happy,raw){const o=new Uint8Array(S*S).fill(BG),t=f/FR*Math.PI*2,m=s.move;let up=0,sq=1,sh=0,l1=0,l2=0,arm=0;
 if(m=='hop'){const j=Math.sin(t*2-.6);up=Math.max(0,j)*9;sq=j<-.55?.86:j>.1?1.05:1;arm=j>0?1:0}else if(m=='strut'){sh=Math.sin(t*2)*2.4;l1=Math.max(0,Math.sin(t*2))*3;l2=Math.max(0,-Math.sin(t*2))*3;up=Math.abs(Math.sin(t*2))*2;arm=Math.sin(t*2)>0?1:0}else{sh=Math.sin(t)*6;sq=1+Math.sin(t*2)*.07;up=Math.max(0,Math.sin(t*2))*2;arm=f>>2&1}
 const foot=57,leg=6,h=Math.round(s.H*sq),w=Math.round(s.W*(2-sq)),by=Math.round(foot-leg-up-h),bx=Math.round((S-w)/2);
 for(let y=53;y<S;y++)o.fill(GROUND,y*S,y*S+S);const sw=w*.42*(1-up*.035);for(let y=-2;y<3;y++)for(let x=-sw;x<sw;x++)if((x/sw)**2+(y/2.6)**2<1)o[(foot+1+y)*S+(32+x|0)]=SHADE;
 let wx=3;for(const L of[[4,4,7,5,5],[0,0,31,21,21],[0,7,5,7,4],[4,4,7,5,5]]){const wide=L[2]>7?5:3;L.forEach((b,y)=>{for(let x=0;x<wide;x++)if(b>>(wide-1-x)&1)o[(57+y)*S+wx+x]=INK});wx+=wide+1}
 const g=new Int8Array(S*S).fill(-1),put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&x<S&&y>=0&&y<S)g[y*S+x]=c};
 // legs first, so the body stands on them
 const low=[];for(let x=0;x<s.W;x++)for(let y=s.H-1;y>=0;y--)if(s.idx[y*s.W+x]>=0){low[x]=y;break}const L=[],mx=Math.max(...low.filter(v=>v>=0));low.forEach((v,x)=>{if(v>=mx-s.H*.3)L.push(x)});const pick=q=>L[Math.min(L.length-1,Math.floor(L.length*q))]||s.W*q;
 [[pick(.2),l1],[pick(.8),l2]].forEach(([x,l],i)=>{const X=bx+Math.round(x/s.W*w),Y=by+Math.round((low[x]??s.H)/s.H*h)-1,end=Math.round(foot-up*(m=='hop'?1:.3)-l);for(let y=Math.min(Y,end-3);y<end;y++){put(X,y,INK);put(X+1,y,INK)}for(let a=-1;a<4;a++){put(X+(i?a:a-1),end,INK);put(X+(i?a:a-1),end+1,INK)}});
 const at=y=>Math.round(sh*(1-y/h));let ay=Math.round(h*.52),lx=-1,rx=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=s.idx[Math.min(s.H-1,Math.floor(y/h*s.H))*s.W+Math.min(s.W-1,Math.floor(x/w*s.W))];if(v>=0){put(bx+x+at(y),by+y,v);if(y==ay){if(lx<0)lx=x;rx=x}}}
 if(lx>=0)[[lx,-1,arm],[rx,1,m=='dance'?1-arm:arm]].forEach(([x,d,a])=>{const X=bx+x+at(ay)+d,Y=by+ay;for(let i=0;i<5;i++){put(X+d*i,Y+(a?-i:Math.min(3,i)),INK);put(X+d*i,Y+1+(a?-i:Math.min(3,i)),INK)}});
 const out=[];for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(g[y*S+x]<0&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>x+a>=0&&x+a<S&&y+b>=0&&y+b<S&&g[(y+b)*S+x+a]>=2))out.push(y*S+x);for(const p of out)g[p]=INK;
 const e=s.e,fy=Math.round(s.face[1]/s.H*h),fx=bx+Math.round((s.face[0]+(e*2+3)/2)/s.W*w)-e-1+at(fy+e/2),Y=by+fy,shut=f==11||f==12;
 for(let k=0;k<2;k++){const X=fx+k*(e+1);for(let y=-1;y<=e;y++)for(let x=-1;x<=e;x++){const c=(x<0||x==e)&&(y<0||y==e);if(!c)put(X+x,Y+y,x<0||y<0||x==e||y==e?INK:WHITE)}
  const lid=happy?0:1;for(let x=0;x<e;x++){const slope=happy?0:Math.round((k?e-1-x:x)/(e-1)*e*.36);for(let y=0;y<lid+slope;y++)put(X+x,Y+y,INK)}
  const r=Math.max(2,Math.round(e*.42)),px=X+(k?1:e-r-1)+(m=='dance'?0:0),py=Y+e-r-1;for(let y=0;y<r;y++)for(let x=0;x<r;x++)put(px+x,py+y,INK);if(happy)put(px,py,WHITE);
  if(shut)for(let y=0;y<e;y++)for(let x=0;x<e;x++)put(X+x,Y+y,y==(e>>1)?INK:WHITE)}
 const mw=Math.max(5,e),mxx=fx+e+1-(mw>>1),my=Y+e+3;if(happy){for(let x=0;x<mw;x++){put(mxx+x,my-1,INK);if(x&&x<mw-1){put(mxx+x,my,x>1&&x<mw-2?PINK:INK);put(mxx+x,my+1,INK)}}}else for(let x=0;x<mw;x++){const d=x==0||x==mw-1?1:0;put(mxx+x,my+d,INK);put(mxx+x,my-1+d,INK)}
 if(raw)return g;for(let i=0;i<S*S;i++)if(g[i]>=0)o[i]=g[i];return o}
const reel=(s,happy)=>Array.from({length:FR},(_,f)=>frame(s,f,happy));
function paint(ctx,s,F){const I=ctx.createImageData(S,S);for(let i=0;i<S*S;i++){const c=s.colors[F[i]];I.data.set([c[0],c[1],c[2],255],i*4)}ctx.putImageData(I,0,0)}
// a looping GIF, written by hand: it plays anywhere and can be saved by pressing on it
function gif(s,R,z=8){const w=S*z,b=[],s16=v=>b.push(v&255,v>>8),str=t=>{for(const c of t)b.push(c.charCodeAt(0))};str('GIF89a');s16(w);s16(w);b.push(0xf3,0,0);for(let i=0;i<16;i++)b.push(...(s.colors[i]||[0,0,0]));b.push(0x21,0xff,11);str('NETSCAPE2.0');b.push(3,1,0,0,0);
 for(const F of R){b.push(0x21,0xf9,4,4,8,0,0,0,0x2c);s16(0);s16(0);s16(w);s16(w);b.push(0,4);let bits=0,nb=0,buf=[],size=5,next=18,D=new Map();const emit=c=>{bits|=c<<nb;nb+=size;while(nb>=8){buf.push(bits&255);bits>>=8;nb-=8}};emit(16);let cur=-1;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const c=F[(y/z|0)*S+(x/z|0)];if(cur<0){cur=c;continue}const k=cur*16+c,v=D.get(k);if(v!==undefined)cur=v;else{emit(cur);if(next<4096){D.set(k,next++);if(next-1==1<<size&&size<12)size++}else{emit(16);D=new Map();size=5;next=18}cur=c}}
  emit(cur);emit(17);if(nb)buf.push(bits&255);for(let i=0;i<buf.length;i+=255){const p=buf.slice(i,i+255);b.push(p.length,...p)}b.push(0)}
 b.push(0x3b);return new Blob([new Uint8Array(b)],{type:'image/gif'})}
return{frame,make,dress,reel,paint,gif,S,FR}})();
