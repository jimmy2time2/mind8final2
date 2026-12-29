/* Pictures without any image library: a tiny pixel canvas and a PNG writer. */
const zlib=require('node:zlib'),A=require('./pets.js'),Lit=require('./lit.js');
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
function canvas(w,h){const px=Buffer.alloc(w*h*3);let c=[0,0,0];const memo={};return{w,h,px,set fillStyle(v){c=memo[v]??=rgb(v)},fillRect(x,y,W,H){x|=0;y|=0;for(let j=Math.max(0,y);j<Math.min(h,y+H);j++)for(let i=Math.max(0,x);i<Math.min(w,x+W);i++){const k=(j*w+i)*3;px[k]=c[0];px[k+1]=c[1];px[k+2]=c[2]}}}}
const crc=b=>{const z=Buffer.alloc(4);z.writeUInt32BE(zlib.crc32(b));return z};
function png(c,z){const W=c.w*z,H=c.h*z,raw=Buffer.alloc((W*3+1)*H);let up=Buffer.alloc(W*3);for(let y=0;y<c.h;y++){const row=Buffer.alloc(W*3);for(let x=0;x<c.w;x++){const k=(y*c.w+x)*3;for(let i=0;i<z;i++)c.px.copy(row,(x*z+i)*3,k,k+3)}for(let i=0;i<z;i++){const o=(y*z+i)*(W*3+1);raw[o]=2;for(let q=0;q<row.length;q++)raw[o+1+q]=row[q]-up[q];up=row}}
const part=(t,d)=>{const n=Buffer.alloc(4);n.writeUInt32BE(d.length);const b=Buffer.concat([Buffer.from(t),d]);return Buffer.concat([n,b,crc(b)])},h=Buffer.alloc(13);h.writeUInt32BE(W,0);h.writeUInt32BE(H,4);h.set([8,2,0,0,0],8);
return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',h),part('IDAT',zlib.deflateSync(raw)),part('IEND',Buffer.alloc(0))])}
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
/* bigger copy, then lit pictures laid on top. w and h stretch them with sharp pixels */
const grow=(c,z)=>{const o=canvas(c.w*z,c.h*z);for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const k=((y/z|0)*c.w+(x/z|0))*3;c.px.copy(o.px,(y*o.w+x)*3,k,k+3)}return o};
const over=(o,m,X,Y,w=m.w,h=m.h)=>{X=Math.round(X);Y=Math.round(Y);w=Math.round(w);h=Math.round(h);for(let y=Math.max(0,-Y);y<Math.min(h,o.h-Y);y++)for(let x=Math.max(0,-X);x<Math.min(w,o.w-X);x++){const k=((y*m.h/h|0)*m.w+(x*m.w/w|0))*4,a=m.d[k+3]/255;if(a){const q=((y+Y)*o.w+x+X)*3;for(let i=0;i<3;i++)o.px[q+i]=m.d[k+i]*a+o.px[q+i]*(1-a)}}};
const dark=(o,x0,y0,w,h,f)=>{for(let y=Math.max(0,y0|0);y<Math.min(o.h,y0+h);y++)for(let x=Math.max(0,x0|0);x<Math.min(o.w,x0+w);x++){const a=f((x-x0)/w,(y-y0)/h);if(a>0){const q=(y*o.w+x)*3;for(let i=0;i<3;i++)o.px[q+i]=o.px[q+i]*(1-a)+[26,20,64][i]*a}}};
const kept=new Map(),toy=(t,s,op)=>{const k=t.slice(0,3)+s;let m=kept.get(k);if(!m){m=Lit.toy(t,s,op);kept.set(k,m);if(kept.size>4)kept.delete(kept.keys().next().value)}return m};
/* the toy with its left edge at X and its zero line at Y, s pixels per unit; z = how big the pet is */
function hold(o,p,q,X,Y,s,z,chain){dark(o,X+50*s,Y+462*s,300*s,24*s,(u,v)=>Math.hypot(u*2-1,v*2-1)<1?.28:0);over(o,toy(A.themeOf(p),s,{caps:1,chain}),X,Y-30*s);const W=Math.round(216*s),sx=Math.round(X+92*s),sy=Math.round(Y+137*s),c=canvas(40,40);if(z>1){c.fillStyle='#dfeac6';c.fillRect(0,0,40,40);c.fillStyle='#c5d8a0';c.fillRect(0,33,40,7)}else A.scene(c,p,q);const big=canvas(W,W);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const k=((y*40/W|0)*40+(x*40/W|0))*3;c.px.copy(big.px,(y*W+x)*3,k,k+3)}
if(z>1){const k=W/40*z,ox=W/2-20*k,oy=W*.95-37*k;A.pet({set fillStyle(v){big.fillStyle=v},fillRect:(x,y,w,h)=>{const a=Math.floor(ox+x*k),b=Math.floor(oy+y*k);big.fillRect(a,b,Math.floor(ox+(x+w)*k)-a,Math.floor(oy+(y+h)*k)-b)}},0,0,p,{size:2,mood:'ok'})}dark(big,0,0,W,W*.09,(u,v)=>.3*(1-v));dark(big,0,0,W*.09,W,u=>.22*(1-u));
const r=W*.035;for(let y=0;y<W;y++)for(let x=0;x<W;x++){const a=Math.max(0,r-x,x-W+r+1),b=Math.max(0,r-y,y-W+r+1);if(a*a+b*b>r*r)continue;const g=0,i=(y*W+x)*3,j=((sy+y)*o.w+sx+x)*3;for(let q=0;q<3;q++)o.px[j+q]=big.px[i+q]*(1-g)+255*g}}
const dots=(g,w,h,c)=>{g.fillStyle=c;for(let y=4;y<h;y+=22)for(let x=(y/22|0)%2?15:4;x<w;x+=22){g.fillRect(x+2,y,2,6);g.fillRect(x,y+2,6,2)}};
/* the link preview people see on X: 1200 x 630 */
function share(p,q,info){const t=A.themeOf(p),c=canvas(240,126),night=t[4]!==A.K,ink=night?'#ffffff':A.K;c.fillStyle=t[3];c.fillRect(0,0,240,126);dots(c,240,126,mix(t[3],'#ffffff',.22));
const n=A.plain(info.n).slice(0,11),z=n.length>6?2:3;A.text(c,n,116,20,ink,0,z);const m=A.MOOD[q.mood],bad=A.BAD.includes(q.mood),good=q.mood==='happy'||q.mood==='hyper';c.fillStyle=bad?'#d42c1a':good?'#1f7a35':'#ffffff';c.fillRect(116,50,m.length*12+10,22);A.text(c,m,121,54,bad||good?'#ffffff':A.K,0,2);A.text(c,info.line,116,82,ink);A.text(c,'COIN PETS',116,104,ink,0,2);const o=grow(c,5);hold(o,p,q,36,34,1.22,1,1);return png(o,1)}
/* the coin's own picture for pump.fun: 1000 x 1000, a big face that still reads when tiny */
function coin(p){const t=A.themeOf(p),c=canvas(125,125);c.fillStyle=t[3];c.fillRect(0,0,125,125);dots(c,125,125,mix(t[3],'#ffffff',.22));const o=grow(c,8);hold(o,p,{mood:'calm',size:2},50,-66,2.25,A.headroom(p)+([3,4,9].includes(p.ear)?6:p.ear===1?8:0)>7?1.15:1.4);return png(o,1)}
module.exports={share,coin,canvas,png};
