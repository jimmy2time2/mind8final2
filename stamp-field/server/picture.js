// The computer's screen: turns a painted picture into its few greens, and puts that on a photo of the machine.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createCanvas,loadImage,Image}=require('@napi-rs/canvas');
const {BOTS}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','bots.js'),'utf8')+';({BOTS})',{});
const frame=new Image;frame.src=fs.readFileSync(path.join(__dirname,'..','frame.jpg'));
// five greens from dark to light, and the one colour that glows
const N=240,TONE=[[4,25,15],[24,84,60],[84,168,128],[160,218,180],[241,255,240],[219,255,69]],STEP=[.2,.42,.64,.84],GLASS=[.5,.494,.372];
const jpg=(c,q=88)=>c.toBuffer('image/jpeg',q);
// a painting becomes 240 by 240 dots. Kept as a small PNG
async function dots(buf){const im=await loadImage(buf),W=im.width,H=im.height,s=Math.min(W,H);if(s<N)throw Error('picture too small');const c=createCanvas(N*3,N*3),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,(W-s)/2,(H-s)/2,s,s,0,0,N*3,N*3);const d=x.getImageData(0,0,N*3,N*3).data,L=new Float32Array(N*N),lime=new Uint8Array(N*N);
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){let r=0,g=0,b=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const k=((v*3+j)*N*3+u*3+i)*4;r+=d[k];g+=d[k+1];b+=d[k+2]}r/=9;g/=9;b/=9;const m=Math.min(r,g);L[v*N+u]=.3*r+.59*g+.11*b;lime[v*N+u]=m-b>70&&m>130?1:0}
 const o=Float32Array.from(L).sort(),lo=o[Math.floor(o.length*.03)],hi=o[Math.floor(o.length*.93)];if(hi-lo<40)throw Error('empty picture');
 const e=createCanvas(N,N),y=e.getContext('2d'),q=y.createImageData(N,N);for(let i=0;i<N*N;i++){const l=(L[i]-lo)/(hi-lo),t=TONE[lime[i]?5:STEP.filter(z=>l>=z).length];q.data.set([...t,255],i*4)}y.putImageData(q,0,0);return e.toBuffer('image/png')}
// the coin: those dots behind the curved glass
async function coin(png,W=1000){const im=await loadImage(png),k=createCanvas(N,N),kx=k.getContext('2d');kx.drawImage(im,0,0);const D=kx.getImageData(0,0,N,N).data,[cx,cy,R]=GLASS,S=Math.round(R*2*W),px=Math.round((cx-R)*W),py=Math.round((cy-R)*W),o=createCanvas(W,W),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(frame,0,0,W,W);
 const a=createCanvas(S,S),ax=a.getContext('2d'),A=ax.createImageData(S,S),g=createCanvas(S,S),gx=g.getContext('2d'),G=gx.createImageData(S,S);
 for(let v=0;v<S;v++)for(let u=0;u<S;u++){const p=u/S*2-1,q=v/S*2-1,i=Math.min(N-1,Math.max(0,Math.floor((p*(1+.045*q*q)+1)/2*N))),j=Math.min(N-1,Math.max(0,Math.floor((q*(1+.045*p*p)+1)/2*N))),s=(j*N+i)*4,t=(v*S+u)*4;A.data[t]=D[s];A.data[t+1]=D[s+1];A.data[t+2]=D[s+2];A.data[t+3]=255;if(D[s]==219&&D[s+2]==69)G.data.set([219,255,69,190],t)}
 ax.putImageData(A,0,0);gx.putImageData(G,0,0);x.save();x.beginPath();x.roundRect((cx-.366)*W,(cy-.362)*W,.732*W,.728*W,.075*W);x.clip();x.drawImage(a,px,py);x.filter=`blur(${W*.014}px)`;x.drawImage(g,px,py);x.filter='none';
 if(W>=600){x.fillStyle='rgba(4,25,15,.1)';for(let i=0;i<N;i++)x.fillRect(px,py+i*S/N,S,S/N*.4)}
 const l=x.createLinearGradient(px+S,py,px+S*.45,py+S*.55);l.addColorStop(0,'rgba(255,255,255,.42)');l.addColorStop(.32,'rgba(255,255,255,.08)');l.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=l;x.fillRect(px,py,S,S);x.restore();return o}
module.exports={BOTS:{...BOTS},dots,
 png:async d=>(await coin(d)).toBuffer('image/png'),small:async d=>jpg(await coin(d,400)),tiny:async d=>jpg(await coin(d,72)),
 // the wide version for links people share: the machine's own green carries on to both sides
 async card(d){const o=createCanvas(1200,630),x=o.getContext('2d'),k=await coin(d);x.imageSmoothingQuality='high';x.drawImage(k,0,0,12,1000,0,0,600,630);x.drawImage(k,988,0,12,1000,600,0,600,630);x.drawImage(k,285,0,630,630);return jpg(o,90)}};
