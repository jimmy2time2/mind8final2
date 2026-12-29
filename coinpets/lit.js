/* The toy, drawn flat: a bold dark outline, plain color and one shine. Plain math, so the page, the videos and the server's
   link pictures all share it. Pictures come back as {w,h,d} with d = RGBA bytes. */
(function(root){
const {min,max,abs,sqrt,floor,ceil,round}=Math,cl=x=>x<0?0:x>1?1:x,hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},K=[26,20,64],WHITE=[255,255,255];
/* smooth curves as many short lines */
const bez=(a,b,c,d,n=28)=>Array.from({length:n},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])}),quad=(a,b,c,n=40)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*a[k]+2*u*t*b[k]+t*t*c[k])}),ring=(x,y,rx,ry=rx)=>Array.from({length:48},(_,i)=>[x+rx*Math.cos(i*Math.PI/24),y+ry*Math.sin(i*Math.PI/24)]);
const box=(x,y,w,r)=>{const o=[];for(const[cx,cy,a]of[[x+w-r,y+r,-1.5708],[x+w-r,y+w-r,0],[x+r,y+w-r,1.5708],[x+r,y+r,3.1416]])for(let i=0;i<9;i++)o.push([cx+r*Math.cos(a+i*.19635),cy+r*Math.sin(a+i*.19635)]);return o};
const EGG=[...bez([200,34],[294,34],[380,158],[380,284]),...bez([380,284],[380,398],[304,468],[200,468]),...bez([200,468],[96,468],[20,398],[20,284]),...bez([20,284],[20,158],[106,34],[200,34])];
const SHINE=[...bez([60,218],[72,146],[112,88],[162,66]),...bez([162,66],[174,61],[178,70],[169,76]),...bez([169,76],[126,104],[92,152],[79,218]),...bez([79,218],[76,231],[58,230],[60,218])];
const LOOP=[[176,48],[176,26],...bez([176,26],[176,14],[184,8],[200,8]),...bez([200,8],[216,8],[224,14],[224,26]),[224,26],[224,48]],SEAM=quad([20,300],[200,356],[380,300]);
/* the cracked shell around the screen */
const CRACK=(()=>{const p=[],T=[13,24,12,27,14,22,15,26,13],a=88,b=133,w=224;for(let i=0;i<9;i++)p.push([a+i*w/8,b-T[i]]);for(let i=1;i<9;i++)p.push([a+w+T[8-i]-2,b+i*w/8-(i===8?4:0)]);for(let i=1;i<9;i++)p.push([a+w-i*w/8,b+w+T[i]-4]);for(let i=1;i<8;i++)p.push([a-T[i]+2,b+w-i*w/8]);return p})(),CHAIN=[0,9,21,35,50,66,82,98,114].map((x,i)=>[200+x,[18,4,-6,-12,-14,-12,-7,1,11][i]]),CAPS=[[134,405],[200,419],[266,405]];
/* a small painter: filled shapes and round lines with soft edges, s pixels per unit, y starting at oy */
function paper(W,H,s,oy){const D=new Uint8ClampedArray(W*H*4),dot=(k,c,a)=>{if(a<=0)return;const q=k*4,A=D[q+3]/255,B=a+A*(1-a);for(let i=0;i<3;i++)D[q+i]=(c[i]*a+D[q+i]*A*(1-a))/B;D[q+3]=B*255},col=(c,x,y)=>typeof c==='function'?c(x,y):c;
return{D,fill(P,c,al=1){const n=P.length,ys=P.map(p=>p[1]),y0=max(0,floor((min(...ys)-oy)*s)),y1=min(H,ceil((max(...ys)-oy)*s));for(let j=y0;j<y1;j++){const row=new Float32Array(W);for(let q=0;q<4;q++){const y=(j+(q+.5)/4)/s+oy,X=[];for(let i=0;i<n;i++){const[a,b]=P[i],[e,f]=P[(i+1)%n];if((b<=y)!==(f<=y))X.push((a+(y-b)/(f-b)*(e-a))*s)}X.sort((u,v)=>u-v);for(let i=0;i+1<X.length;i+=2)for(let x=max(0,floor(X[i]));x<min(W,X[i+1]);x++)row[x]+=max(0,min(x+1,X[i+1])-max(x,X[i]))/4}
for(let x=0;x<W;x++)if(row[x]){const u=(x+.5)/s,v=(j+.5)/s+oy;dot(j*W+x,col(c,u,v),cl(row[x])*(typeof al==='function'?al(u,v):al))}}},
line(P,w,c,al=1,closed=0){const m=new Map(),r=w/2;for(let i=0;i<P.length-(closed?0:1);i++){const[a,b]=P[i],[e,f]=P[(i+1)%P.length],dx=e-a,dy=f-b,l=dx*dx+dy*dy||1;for(let j=max(0,floor((min(b,f)-r-oy)*s)-1);j<min(H,(max(b,f)+r-oy)*s+1);j++)for(let x=max(0,floor((min(a,e)-r)*s)-1);x<min(W,(max(a,e)+r)*s+1);x++){const u=(x+.5)/s-a,v=(j+.5)/s+oy-b,t=cl((u*dx+v*dy)/l),d=sqrt((u-t*dx)**2+(v-t*dy)**2),q=cl((r-d)*s+.5);if(q){const k=j*W+x;if(q>(m.get(k)||0))m.set(k,q)}}}for(const[k,q]of m)dot(k,c,q*al)}}}
/* soft color changes inside a shape, as alpha */
const near=(x,y,cx,cy,rx,ry)=>sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2);
const cap=(g,bt,X,Y)=>{g.fill(ring(X,Y,20),bt);const d=(x,y)=>near(x,y,X-18.5+37*.38,Y-18.5+37*.28,29.6,29.6);g.fill(ring(X,Y,18.5),WHITE,(x,y)=>.75*cl(1-d(x,y)/.45));g.fill(ring(X,Y,18.5),K,(x,y)=>.34*cl((d(x,y)-.45)/.55));g.line(ring(X,Y,20),3.5,K,1,1);g.fill(ring(X-6,Y-8,7,4),WHITE,.8)};
/* the toy, in its own 400 x 520 space (y starts at -30). o.caps, o.chain, o.sy: screen top. Small toys get thicker lines */
function toy(th,s,o={}){const W=round(400*s),H=round(520*s),g=paper(W,H,s,-30),[sh,fr,bt]=th.map(hex),b=o.sy?8/5:1,dy=(o.sy??129)-129;
if(o.chain)for(const[x,y]of CHAIN){g.fill(ring(x,y,6),(u,v)=>{const t=cl((v-y+6)/12);return[244-104*t,246-99*t,251-83*t]});g.line(ring(x,y,6),2.5,K,1,1)}
g.fill(LOOP,sh);g.line(LOOP,5*b,K);if(o.chain)g.fill(ring(200,27,8),K);
g.fill(EGG,sh);const d=(x,y)=>near(x,y,149.6,138,309.6,373);g.fill(EGG,WHITE,(x,y)=>.5*cl(1-d(x,y)/.38));g.fill(EGG,K,(x,y)=>.42*cl((d(x,y)-.74)/.26));
if(!o.sy){g.fill([...SEAM,...EGG.filter(p=>p[1]>300)],K,.07);g.line(SEAM,3,K,.38);g.line(SEAM.map(([x,y])=>[x,y+3.5]),2,WHITE,.5)}
g.line(EGG,6*b,K,1,1);g.fill(SHINE,WHITE,o.sy?.7:(x,y)=>.95*cl(1-(y-62)/166));
const C=CRACK.map(([x,y])=>[x,y+dy]);g.fill(C,fr);g.line(C,5,K,1,1);if(!o.sy)g.line(C.slice(0,9).map(([x,y])=>[x,y+6]),3,WHITE,.55);g.fill(box(84,129+dy,232,16),K);
for(const[x,y]of CAPS){g.fill(ring(x,y+4,25),K);if(o.caps)cap(g,bt,x,y)}
return{w:W,h:H,d:g.D}}
/* a single loose button, so it can really be pressed */
function button(col,s){const W=round(52*s),g=paper(W,W,s,0);cap(g,hex(col),26,26);return{w:W,h:W,d:g.D}}

/* browser side: a finished picture as a canvas */
const cv=m=>{const c=document.createElement('canvas');c.width=m.w;c.height=m.h;c.getContext('2d').putImageData(new ImageData(m.d,m.w,m.h),0,0);return c};
root.PetLit={toy,button,cv};if(typeof module!=='undefined')module.exports=root.PetLit;
})(globalThis);
