// The wall: thousands of round discs that flip. Everything on it (eyes, words, buttons, coins) is discs turning over.
// A disc is dark (0), pale mint (1) or yellow (2). Write what you want to see into it with px/word, and frame() turns the discs that differ.
// A coin's picture starts as 60 by 60 discs. Each splits in four, twice, until all 240 by 240 dots of the picture are there.
const WALL=(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,PIC=60,KEYROWS=13;
const W={calm,PIC,KEYROWS,cols:60,rows:0,vis:0,css:6,flips:0,pic:{t:0,x:0,y:0,img:null},dark:0,inv:0,shake:0};
const FRAG=`#version 300 es
precision highp float;out vec4 O;uniform sampler2D C,P;uniform vec2 G,po,off;uniform float cell,pic,dark,inv,has;
float h(vec2 p){p=fract(p*vec2(.1031,.1030)+.17);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
const vec3 K=vec3(.016,.066,.047);
vec3 col(float i){if(inv>.5&&i<1.5)i=1.-i;return i<.5?vec3(.052,.185,.14)*(1.-dark*.86):i<1.5?vec3(.862,.984,.866):vec3(.859,1.,.27);}
vec3 disc(vec2 f,float a,vec3 A,vec3 B,float px,float fine){vec2 p=(f-.5)*2.,q=vec2(p.x+p.y,p.y-p.x)*.7071;float c=cos(a),k=max(abs(c),.05),r=length(vec2(q.x,q.y/k));vec3 face=c>=0.?A:B;
 face*=1.+.33*sin(a)*sign(c)+.07*p.y*-1.;face*=.9+.1*smoothstep(.93,.6,r);face+=.03*smoothstep(.3,1.,-p.y)*(1.-dark);
 vec3 bg=K*(1.-dark*.8)*(1.-.45*smoothstep(1.1,.8,length(p-vec2(.1,.14))));float m=smoothstep(.93+px,.93-px,r)*mix(smoothstep(.12-px*.5,.12+px*.5,length(p-vec2(-.66,-.66))),1.,fine);return mix(bg,face*mix(1.,1.16,fine),m);}
vec3 at(vec2 q,float l){return textureLod(P,q,l).rgb;}
void main(){vec2 f=vec2(gl_FragCoord.x,G.y*cell-gl_FragCoord.y)/cell+off,id=floor(f);float px=min(2.6/cell,.5);vec2 pr=id-po;
 if(has>.5&&pic>0.&&pr.x>=0.&&pr.y>=0.&&pr.x<60.&&pr.y<60.){float d=length(pr-30.)/42.,p0=pic-h(id)*.9-d*.5;if(p0>0.){float p1=pic-2.6-h(id+71.)*1.3-(1.-d)*.5,p2=pic-5.2-h(id+133.)*1.3-d*.6,l=p2>0.?2.:p1>0.?1.:0.,s=exp2(l),w=l<.5?p0:l<1.5?p1:p2;
  vec2 g=(f-po)*s,i=floor(g);float a=clamp((w-h(i+l*9.)*.25)*5.,0.,1.);vec3 to=max(at((i+.5)/(60.*s),2.-l),vec3(.03,.11,.08)),from=l<.5?col(0.):max(at((floor(i/2.)+.5)/(30.*s),3.-l),vec3(.03,.11,.08));
  vec3 c=disc(fract(g),a*3.14159,from,to,min(px*s,.5),l>1.5?1.:0.);O=vec4(inv>.5?vec3(1.)-c*vec3(.95,.86,.9):c*(1.-dark*.5),1);return;}}
 vec4 c=texelFetch(C,ivec2(clamp(id,vec2(0),G-1.)),0)*255.;O=vec4(disc(fract(f),c.b/255.*3.14159,col(c.r),col(c.g),px,0.)*(.965+.07*h(id+9.)),1);}`;
let cv,g=null,x2=null,U={},tex=[],cur,nxt,ang,buf,fresh=true,lastW=0,tall=0,scale=1,slow=0;
const VERT='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
function gpu(){g=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false});if(!g){x2=cv.getContext('2d');return}
 const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VERT],[g.FRAGMENT_SHADER,FRAG]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}
 g.linkProgram(p);g.useProgram(p);U={};for(const k of['C','P','G','po','off','cell','pic','dark','inv','has'])U[k]=g.getUniformLocation(p,k);
 tex=[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(i?U.P:U.C,i);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,i?g.LINEAR_MIPMAP_LINEAR:g.NEAREST);return t});if(W.pic.img)up(W.pic.img);fresh=true}
function up(i){if(!g||!i.naturalWidth)return;g.activeTexture(g.TEXTURE1);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);fresh=true}
W.init=c=>{cv=c;gpu();c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',gpu)};
// at least 60 discs wide and 108 high, whatever the screen. The keyboard only covers the wall, it doesn't rebuild it
W.size=(w,h)=>{if(w!=lastW||h>tall){lastW=w;tall=h;W.css=Math.min(w/60,h/108);const n=Math.max(60,Math.ceil(w/W.css-.01)),r=Math.ceil(h/W.css);W.css=w/n;W.cols=n;W.rows=Math.max(r,Math.ceil(h/W.css));const s=W.cols*W.rows,old=cur;cur=new Uint8Array(s);nxt=new Uint8Array(s);W.want=new Uint8Array(s);ang=new Float32Array(s);buf=new Uint8Array(s*4);paint()}W.vis=Math.floor(h/W.css);fresh=true};
function paint(){const d=Math.min(devicePixelRatio||1,3)*scale,p=Math.max(2,W.css*d);cv.width=Math.round(W.cols*p);cv.height=Math.round(W.rows*p);cv.style.height=W.rows*W.css+'px';fresh=true}
W.put=img=>{W.pic.img=img;if(img)up(img)};
/* ---- drawing with discs ---- */
W.px=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W.cols&&y<W.rows)W.want[y*W.cols+x]=c};
W.get=(x,y)=>x>=0&&y>=0&&x<W.cols&&y<W.rows?W.want[y*W.cols+x]:0;
W.rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)W.px(x+i,y+j,c)};
const FONT={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11191513111111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'11111115151B11',X:'11110A040A1111',Y:'11110A04040404',Z:'1F01020408101F',0:'0E11131519110E',1:'040C040404040E',2:'0E11010204081F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C','.':'00000000000C0C',',':'000000000C0408','$':'040F140E051E04','!':'04040404040004','?':'0E110102040004','’':'0C040800000000',"'":'0C040800000000','-':'0000001F000000','+':'0004041F040400',':':'000C0C000C0C00','/':'00010204081000','%':'18190204081303','&':'0C12140815120D','#':'0A0A1F0A1F0A0A','“':'0A0A0000000000','”':'0A0A0000000000','"':'0A0A0000000000','(':'02040808080402',')':'08040202020408','=':'00001F001F0000','…':'00000000000015',' ':'00000000000000'};
const plain=s=>String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');W.wide=(s,k=1)=>[...plain(s)].length*6*k-k;
const odd=new Map,glyph=c=>{if(FONT[c])return FONT[c];if(!odd.has(c)){const k=document.createElement('canvas');k.width=20;k.height=28;const x=k.getContext('2d',{willReadFrequently:true});x.font='bold 24px sans-serif';x.textAlign='center';x.fillText(c,10,24,20);const d=x.getImageData(0,0,20,28).data;let s='';for(let r=0;r<7;r++){let b=0;for(let q=0;q<5;q++){let n=0;for(let i=0;i<16;i++)n+=d[((r*4+(i>>2))*20+q*4+i%4)*4+3];if(n>1500)b|=16>>q}s+=b.toString(16).padStart(2,'0')}odd.set(c,s)}return odd.get(c)};
W.word=(s,x,y,c,k=1)=>{for(const ch of plain(s)){const b=glyph(ch);for(let r=0;r<7;r++){const v=parseInt(b.slice(r*2,r*2+2),16);for(let q=0;q<5;q++)if(v>>(4-q)&1)for(let i=0;i<k;i++)for(let j=0;j<k;j++)W.px(x+q*k+i,y+r*k+j,c)}x+=6*k}};
// words in the middle, broken into lines that fit
W.lines=(s,w)=>{const L=[];for(let t of plain(s).split(/\s+/)){while(t.length*6>w+1){const n=Math.floor((w+1)/6);if(L.length&&L.at(-1)=='')L.pop();L.push(t.slice(0,n));t=t.slice(n)}const l=L.at(-1);l!=null&&(l+' '+t).length*6<=w+1?L[L.length-1]=(l+' '+t).trim():L.push(t)}return L};
W.block=(s,cx,cy,c,w=W.cols-2,max=3,h=1e3)=>{let k=max,L;for(;k>1;k--){L=W.lines(s,w/k);if(L.length*9*k<h&&L.every(l=>W.wide(l,k)<=w)&&L.join(' ')==plain(s).trim().replace(/\s+/g,' '))break}if(k==1)L=W.lines(s,w);let y=Math.round(cy-(L.length*9*k-2*k)/2);for(const l of L){W.word(l,Math.round(cx-W.wide(l,k)/2),y,c,k);y+=9*k}};
/* ---- waves: rings that turn over everything they pass ---- */
let waves=[],now=0;W.wave=(x,y,o={})=>{if(!calm)waves.push({x,y,t:now,v:120,w:12,...o})};
const roll=()=>{waves=waves.filter(w=>(now-w.t)*w.v-w.w<Math.hypot(W.cols,W.rows));for(const w of waves){const r=(now-w.t)*w.v,a=Math.max(0,r-w.w)**2,b=r*r;for(let y=0,i=0;y<W.rows;y++)for(let x=0;x<W.cols;x++,i++){const d=(x-w.x)**2+(y-w.y)**2;if(d<b&&d>=a)W.want[i]=w.c??(W.want[i]?0:1)}}};
let was='';
W.frame=(dt,t)=>{now=t;roll();let n=0,moving=false;const s=W.want.length,go=Math.min(1,dt*38),sp=calm?1:dt*9,want=W.want;for(let i=0;i<s;i++){let a=ang[i];if(a<=0){if(want[i]!=cur[i]&&(calm||Math.random()<go)){nxt[i]=want[i];a=.001;n++}}if(a>0){moving=true;a+=sp;if(a>=1){cur[i]=nxt[i];a=0}ang[i]=a}const k=i*4;buf[k]=cur[i];buf[k+1]=a>0?nxt[i]:cur[i];buf[k+2]=a*255}
 W.flips=n;const q=W.pic,key=[q.t.toFixed(3),q.x,q.y,W.dark.toFixed(2),W.inv,W.shake>.01?now:0].join();if(!moving&&key==was&&!fresh)return;was=key;fresh=false;
 // a phone that can't keep up gets fewer pixels, not fewer frames
 if(dt>.034&&dt<.2){if(++slow>40&&scale>.45){scale*=.72;slow=0;paint()}}else slow=Math.max(0,slow-.5);
 const o=W.shake>.01&&!calm?[(Math.random()-.5)*W.shake,(Math.random()-.5)*W.shake]:[0,0];
 if(!g)return flat(q,o);if(g.isContextLost())return;g.viewport(0,0,cv.width,cv.height);g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,W.cols,W.rows,0,g.RGBA,g.UNSIGNED_BYTE,buf);
 g.uniform2f(U.G,W.cols,W.rows);g.uniform2f(U.po,q.x,q.y);g.uniform2f(U.off,...o);g.uniform1f(U.cell,cv.width/W.cols);g.uniform1f(U.pic,q.t);g.uniform1f(U.dark,W.dark);g.uniform1f(U.inv,W.inv);g.uniform1f(U.has,q.img?1:0);g.drawArrays(g.TRIANGLES,0,3)};
// for the few browsers without WebGL 2
function flat(q,o){const c=cv.width/W.cols,H=['#0d2f24','#dcfbdd','#dbff45'];x2.fillStyle='#04110c';x2.fillRect(0,0,cv.width,cv.height);for(let v=0;v<3;v++){x2.fillStyle=H[W.inv&&v<2?1-v:v];x2.beginPath();for(let i=0;i<cur.length;i++)if((ang[i]>.5?nxt[i]:cur[i])==v){const X=(i%W.cols+.5)*c,Y=((i/W.cols|0)+.5)*c;x2.moveTo(X+c*.45,Y);x2.arc(X,Y,c*.45,0,7)}x2.fill()}if(q.img&&q.t>0){x2.imageSmoothingEnabled=false;const p=Math.min(1,q.t/7);x2.drawImage(q.img,0,0,240,240*p,q.x*c,q.y*c,60*c,60*c*p)}}
return W})();
