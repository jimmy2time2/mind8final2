// The computer's pictures: paintings turned into 8-bit pixels in its few greens, and the small things it draws itself.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createCanvas,loadImage,Image}=require('@napi-rs/canvas');
const {BOTS}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','bots.js'),'utf8')+';({BOTS})',{});
// five greens from dark to light, and the one colour that glows
const N=240;
const jpg=(c,q=88)=>c.toBuffer('image/jpeg',q);
// a painting becomes 8-bit: 60 by 60 square pixels, flat colours, clean edges. Each is one disc on the wall. Kept as a small PNG, four dots to a pixel
const P=60,F=4;
async function dots(buf){const im=await loadImage(buf),W=im.width,H=im.height,s=Math.min(W,H);if(s<N)throw Error('picture too small');const n=N*2,c=createCanvas(n,n),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,(W-s)/2,(H-s)/2,s,s,0,0,n,n);const d=x.getImageData(0,0,n,n).data,L=new Float32Array(N*N),lime=new Uint8Array(N*N);
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){let r=0,g=0,b=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=((v*2+j)*n+u*2+i)*4;r+=d[k];g+=d[k+1];b+=d[k+2]}r/=4;g/=4;b/=4;const m=Math.min(r,g);L[v*N+u]=.3*r+.59*g+.11*b;lime[v*N+u]=m-b>70&&m>130?1:0}
 const o=Float32Array.from(L).sort(),lo=o[Math.floor(o.length*.03)],hi=o[Math.floor(o.length*.95)];if(hi-lo<40)throw Error('empty picture');
 // each pixel is the colour most of it has, not a blend; outlines and the glow win a close vote
 let T=new Uint8Array(P*P);for(let v=0;v<P;v++)for(let u=0;u<P;u++){let y=0,a=0,min=1,dark=0;for(let j=0;j<F;j++)for(let i=0;i<F;i++){const k=(v*F+j)*N+u*F+i,l=(L[k]-lo)/(hi-lo);y+=lime[k];a+=l;if(l<.2)dark++}a/=F*F;T[v*P+u]=y>=6?4:dark>=7?0:a<.2?0:a<.45?1:a<.74?2:3}
 // no lonely pixels: one that matches none of its neighbours becomes what they are
 for(let r=0;r<2;r++){const Q=T.slice();for(let v=0;v<P;v++)for(let u=0;u<P;u++){const me=T[v*P+u],c=[0,0,0,0,0];let same=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&u+i>=0&&v+j>=0&&u+i<P&&v+j<P){const q=T[(v+j)*P+u+i];c[q]++;if(q==me)same++}if(same<2)Q[v*P+u]=c.indexOf(Math.max(...c))}T=Q}
 return sheet(T)}
const INK=[[4,25,15],[28,92,66],[96,184,140],[236,255,238],[219,255,69]];
function sheet(T){const e=createCanvas(N,N),y=e.getContext('2d');for(let i=0;i<P*P;i++){y.fillStyle=`rgb(${INK[T[i]]})`;y.fillRect(i%P*F,(i/P|0)*F,F,F)}return e.toBuffer('image/png')}
// the coin: those pixels, sharp to the edge at any size
async function coin(png,W=960){const im=await loadImage(png),o=createCanvas(W,W),x=o.getContext('2d');x.imageSmoothingEnabled=W<N;x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,W);return o}
// a small object it drew itself, 16 by 16, on a wall of discs
function thing(art,W=1200,H=630,at=W/2){const c=createCanvas(W,H),x=c.getContext('2d'),D=W==H?W/20:H/21;x.fillStyle='#04110c';x.fillRect(0,0,W,H);const n=Math.ceil(W/D/2)*2,m=Math.ceil(H/D),ox=(W-n*D)/2,oy=(H-m*D)/2,sx=Math.round((n-16)/2),sy=Math.round((m-16)/2);
 for(let v=0;v<m;v++)for(let u=0;u<n;u++){const i=u-sx,j=v-sy,q=i>=0&&j>=0&&i<16&&j<16?art[j*16+i]:'.';x.fillStyle=q=='#'?'#dcfbdd':q=='*'?'#dbff45':'#0d2f24';x.beginPath();x.arc(ox+(u+.5)*D,oy+(v+.5)*D,D*.45,0,7);x.fill()}return c}
module.exports={BOTS:{...BOTS},dots,thing:(a,w,h)=>thing(a,w,h).toBuffer('image/png'),
 png:async d=>(await coin(d)).toBuffer('image/png'),small:async d=>jpg(await coin(d,480)),tiny:async d=>jpg(await coin(d,72)),
 // the wide version for links people share
 async card(d){const o=createCanvas(1200,630),x=o.getContext('2d');x.fillStyle='#04110c';x.fillRect(0,0,1200,630);x.fillStyle='#0d2f24';for(let v=0;v<35;v++)for(let u=0;u<67;u++){x.beginPath();x.arc(u*18+6,v*18+9,8,0,7);x.fill()}x.drawImage(await coin(d,600),300,15);return jpg(o,92)}};
