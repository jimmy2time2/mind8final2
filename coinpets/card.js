/* Pictures without any image library: a tiny pixel canvas and a PNG writer. */
const zlib=require('node:zlib'),A=require('./pets.js');
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
function canvas(w,h){const px=Buffer.alloc(w*h*3);let c=[0,0,0];const memo={};return{w,h,px,set fillStyle(v){c=memo[v]??=rgb(v)},fillRect(x,y,W,H){x|=0;y|=0;for(let j=Math.max(0,y);j<Math.min(h,y+H);j++)for(let i=Math.max(0,x);i<Math.min(w,x+W);i++){const k=(j*w+i)*3;px[k]=c[0];px[k+1]=c[1];px[k+2]=c[2]}}}}
const crc=b=>{const z=Buffer.alloc(4);z.writeUInt32BE(zlib.crc32(b));return z};
function png(c,z){const W=c.w*z,H=c.h*z,raw=Buffer.alloc((W*3+1)*H);for(let y=0;y<c.h;y++){const row=Buffer.alloc(W*3+1);for(let x=0;x<c.w;x++){const k=(y*c.w+x)*3;for(let i=0;i<z;i++)c.px.copy(row,1+(x*z+i)*3,k,k+3)}for(let i=0;i<z;i++)row.copy(raw,(y*z+i)*(W*3+1))}
const part=(t,d)=>{const n=Buffer.alloc(4);n.writeUInt32BE(d.length);const b=Buffer.concat([Buffer.from(t),d]);return Buffer.concat([n,b,crc(b)])},h=Buffer.alloc(13);h.writeUInt32BE(W,0);h.writeUInt32BE(H,4);h.set([8,2,0,0,0],8);
return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',h),part('IDAT',zlib.deflateSync(raw)),part('IEND',Buffer.alloc(0))])}
/* g that draws everything z times bigger, moved to ox, oy */
const at=(g,ox,oy,z)=>({set fillStyle(v){g.fillStyle=v},fillRect:(x,y,w,h)=>{const a=Math.floor(ox+x*z),b=Math.floor(oy+y*z);g.fillRect(a,b,Math.floor(ox+(x+w)*z)-a,Math.floor(oy+(y+h)*z)-b)}});
function egg(g,cx,top,w,h,t){const wide=y=>{const u=(y+.5)/h,k=u<.58?Math.sqrt(1-((.58-u)/.58)**2)**.92:Math.sqrt(1-((u-.58)/.42)**2);return Math.round(w/2*k)};
for(let y=0;y<h;y++){const r=wide(y);if(!r)continue;g.fillStyle=A.K;g.fillRect(cx-r,top+y,r*2,1);const q=y>2&&y<h-3?r-3:0;if(q>0){g.fillStyle=t[0];g.fillRect(cx-q,top+y,q*2,1);g.fillStyle=mix(t[0],A.K,.22);const s=Math.round(q*(y/h>.6?.5:.22));g.fillRect(cx+q-s,top+y,s,1);if(y>h*.09&&y<h*.3){g.fillStyle=mix(t[0],'#ffffff',.65);g.fillRect(cx-q+4,top+y,Math.max(2,Math.round(q*.12)),1)}}}}
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
function screen(g,x,y,w,h,t){const z=[0,2,3,1,4,2,0,3,1,2,4,1];g.fillStyle=A.K;for(let i=-3;i<w+3;i+=3){const d=6+z[(i/3+12)%12|0];g.fillRect(x+i,y-d-1,3,d);g.fillRect(x+i,y+h,3,d+1)}for(let i=-3;i<h+3;i+=3){const d=6+z[(i/3+5+12)%12|0];g.fillRect(x-d-1,y+i,d,3);g.fillRect(x+w,y+i,d+1,3)}
g.fillStyle=t[1];for(let i=-3;i<w+3;i+=3){const d=4+z[(i/3+12)%12|0];g.fillRect(x+i,y-d,3,d);g.fillRect(x+i,y+h,3,d)}for(let i=-3;i<h+3;i+=3){const d=4+z[(i/3+5+12)%12|0];g.fillRect(x-d,y+i,d,3);g.fillRect(x+w,y+i,d,3)}g.fillStyle=A.K;g.fillRect(x-2,y-2,w+4,h+4)}
const dots=(g,w,h,c)=>{g.fillStyle=c;for(let y=4;y<h;y+=22)for(let x=(y/22|0)%2?15:4;x<w;x+=22){g.fillRect(x+2,y,2,6);g.fillRect(x,y+2,6,2)}};
/* the link preview people see on X: 1200 x 630 */
function share(p,q,info){const t=A.themeOf(p),c=canvas(240,126),dark=t[4]!==A.K,ink=dark?'#ffffff':A.K;c.fillStyle=t[3];c.fillRect(0,0,240,126);dots(c,240,126,mix(t[3],'#ffffff',.22));
egg(c,56,4,98,119,t);screen(c,26,33,60,56,t);const s=canvas(40,40);A.scene(s,p,q);c.fillStyle='#dfeac6';for(let y=0;y<56;y++)for(let x=0;x<60;x++){const X=Math.min(39,x/1.5|0),Y=Math.min(39,y/1.4|0),k=(Y*40+X)*3;const o=((33+y)*240+26+x)*3;s.px.copy(c.px,o,k,k+3)}
for(const[x,y]of[[38,103],[56,108],[74,103]]){c.fillStyle=A.K;c.fillRect(x-6,y-5,12,12);c.fillRect(x-5,y-6,10,14);c.fillStyle=t[2];c.fillRect(x-4,y-4,8,8)}
const n=A.plain(info.n).slice(0,11),z=n.length>6?2:3;A.text(c,n,116,20,ink,0,z);const m=A.MOOD[q.mood],bad=A.BAD.includes(q.mood),good=q.mood==='happy'||q.mood==='hyper';c.fillStyle=bad?'#d42c1a':good?'#1f7a35':'#ffffff';c.fillRect(116,50,m.length*12+10,22);A.text(c,m,121,54,bad||good?'#ffffff':A.K,0,2);A.text(c,info.line,116,82,ink);A.text(c,'COIN PETS',116,104,ink,0,2);return png(c,5)}
/* the coin's own picture for pump.fun: 1000 x 1000, a big face that still reads when tiny */
function coin(p){const t=A.themeOf(p),c=canvas(125,125);c.fillStyle=t[3];c.fillRect(0,0,125,125);dots(c,125,125,mix(t[3],'#ffffff',.22));egg(c,62,1,122,123,t);screen(c,22,26,81,74,t);c.fillStyle='#dfeac6';c.fillRect(22,26,81,74);c.fillStyle='#c5d8a0';c.fillRect(22,88,81,12);const h=A.headroom(p),z=h>4?2.5:3;A.pet(at(c,Math.round(62-20*z),Math.round(94-36*z),z),0,0,p,{size:2,mood:'ok'});for(const x of[38,62,86]){const y=x===62?113:109;c.fillStyle=A.K;c.fillRect(x-6,y-5,12,11);c.fillStyle=t[2];c.fillRect(x-4,y-3,8,7)}return png(c,8)}
module.exports={share,coin,canvas,png};
