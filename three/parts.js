// Pixel body parts. Any head fits any body fits any feet. A kind and a number always draw the same part
const Parts=(()=>{
const W=60,HT=[40,24,20],TOP=[0,40,64],H=84,INK='#1a1420',WH='#ffffff';
const rng=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(c,d,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+parseInt(d.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const dark=c=>mix(c,'#3a1060',.24),lite=c=>mix(c,'#fff6d8',.34);
class Grid{constructor(w,h){this.w=w;this.h=h;this.g=Array(w*h).fill(null)}
 p(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=c}
 at(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.g[y*this.w+x]:null}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
 m(x,y,w,h,c){this.r(x,y,w,h,c);this.r(60-x-w,y,w,h,c)}
 e(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)this.p(x,y,c)}
 em(cx,cy,rx,ry,c){this.e(cx,cy,rx,ry,c);this.e(60-cx,cy,rx,ry,c)}
 put(o,x,y,flip){for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){const c=o.g[j*o.w+(flip?o.w-1-i:i)];if(c)this.p(x+i,y+j,c)}}}
const cols=['#ff9ed2','#ff6a3d','#ffc03a','#7ed957','#3f9bff','#8f6bff','#f2553d','#2fc4b2','#c98a4b','#e8e2d0','#6c7a9c','#b8d94a'],loud=['#5a3fc0','#e8341f','#1d4fc4','#14885a','#c2257a','#d9711a','#2b2b3f','#0f8b9a'];
const pick=(r,l)=>l[Math.floor(r()*l.length)];
function eyes(g,y,r,t,gap=7,big=7){const s=pick(r,['wide','cross','tired','odd','wide','side']),a=30-gap-big+1,b=30+gap-1;g.eye={y,a,b,big};if(t%26==25){g.r(a,y+3,big,2,INK);g.r(b,y+3,big,2,INK);return}const lk=s=='side'?3:(t%40>28?0:1);
 [a,b].forEach((x,k)=>{const z=s=='odd'&&k?big-2:big;g.r(x,y+(s=='odd'&&k?1:0),z,z,WH);g.r(x+1+lk,y+2,3,z-3,INK);g.p(x+1+lk,y+2,'#8f86a8');if(s=='cross')for(let i=0;i<z+1;i++)g.r(k?x+i-1:x+i,y+(k?Math.floor((z-i)/3):Math.floor(i/3))-1,1,2,INK);if(s=='tired')g.r(x-1,y-1,z+2,4,INK)})}
function mouth(g,y,r,t){const s=pick(r,['flat','smile','teeth','oh','tongue','wonky']);if(s=='flat')g.r(25,y,10,2,INK);if(s=='smile'){g.r(24,y,12,1,INK);g.r(25,y+1,10,1,INK);g.r(27,y+2,6,1,INK)}if(s=='teeth'){g.r(23,y-1,14,4,INK);for(let i=0;i<4;i++)g.r(24+i*3,y,2,2,WH)}if(s=='oh'){g.r(28,y-1,4,4,INK)}if(s=='tongue'){g.r(24,y,12,2,INK);g.r(30,y+1,4,3,'#ff5f7e')}if(s=='wonky'){g.r(24,y+1,6,2,INK);g.r(29,y,7,2,INK)}}
// clothes that go on top of any part: a hat, something on the face, something in the hand
const HATS=['none','top','crown','party','cap','cone','beanie','wizard','halo','propeller','chef','bow','cowboy','flower','plunger','bucket','tinfoil','duckling','pinkhat','headset'],FACES=['none','shades','glasses','monocle','patch','3D','tash','blush','laser','tear'],HELD=['none','balloon','fish','coffee','umbrella','phone','broom','flower','flag','baguette','lolly','torch','saber','mic','icecream','tiara','spinner','goldphone'];
function hat(g,y,s,r){const c=pick(r,loud),R=(...a)=>g.r(...a);if(s=='top'){R(23,y-7,14,8,c);R(19,y,22,2,c);R(23,y-2,14,2,'#ffc03a')}
 if(s=='crown'){R(22,y-3,16,4,'#ffc03a');for(const x of[22,29,36])R(x,y-6,2,4,'#ffc03a');R(29,y-2,2,2,'#e8341f')}
 if(s=='party')for(let i=0;i<8;i++)R(30-Math.ceil(i/1.6)-1,y-7+i,Math.ceil(i/1.6)*2+2,1,i%3?c:WH);
 if(s=='cap'){for(let i=0;i<6;i++)R(20+(i<2?2-i:0),y-5+i,20-(i<2?4-i*2:0),1,c);R(30,y-1,18,3,dark(c))}
 if(s=='cone'){for(let i=0;i<8;i++)R(29-Math.floor(i/2),y-7+i,2+Math.floor(i/2)*2,1,i==3||i==4?WH:'#ff6a3d');R(21,y+1,18,1,'#ff6a3d')}
 if(s=='beanie'){R(28,y-7,4,3,WH);R(22,y-4,16,4,c);R(20,y-1,20,3,lite(c));for(let x=22;x<39;x+=4)R(x,y-1,1,3,dark(c))}
 if(s=='wizard'){for(let i=0;i<8;i++)R(29-i+(i<3?3:0),y-7+i,2+i*2-(i<3?i:0),1,'#5a3fc0');R(16,y,28,2,'#5a3fc0');R(28,y-3,2,2,'#ffc03a');R(33,y-1,2,1,'#ffc03a')}
 if(s=='halo'){R(21,y-6,18,1,'#ffc03a');R(19,y-5,3,2,'#ffc03a');R(38,y-5,3,2,'#ffc03a');R(21,y-3,18,1,'#ffc03a')}
 if(s=='propeller'){R(23,y-2,14,3,c);R(28,y-2,4,3,'#ffc03a');R(29,y-5,2,3,INK);R(22,y-6,7,2,'#e8341f');R(31,y-6,7,2,'#3f9bff')}
 if(s=='chef'){R(20,y-7,20,5,WH);R(18,y-6,24,3,WH);R(23,y-2,14,3,WH);R(27,y-5,1,3,'#cfc8dc');R(32,y-5,1,3,'#cfc8dc')}
 if(s=='bow'){for(let i=0;i<4;i++){R(20+i*2,y-5+i,3,7-i*2,c);R(37-i*2,y-5+i,3,7-i*2,c)}R(28,y-3,4,4,lite(c))}
 if(s=='cowboy'){R(23,y-6,6,3,'#9a5f30');R(31,y-6,6,3,'#9a5f30');R(23,y-4,14,5,'#9a5f30');R(23,y-1,14,1,'#e8341f');R(14,y,32,2,'#9a5f30');R(12,y-2,4,3,'#9a5f30');R(44,y-2,4,3,'#9a5f30')}
 if(s=='flower'){R(29,y-2,2,3,'#3fae5a');R(27,y-7,6,2,c);R(25,y-5,3,3,c);R(32,y-5,3,3,c);R(27,y-3,6,2,c);R(28,y-5,4,2,'#ffc03a')}
 if(s=='plunger'){R(29,y-7,2,6,'#d8a86a');R(25,y-2,10,2,'#e8341f');R(23,y,14,2,'#e8341f')}
 if(s=='tinfoil'){for(let i=0;i<8;i++)R(29-i,y-7+i,2+i*2,1,i%3?'#c9d0dc':WH);R(21,y+1,18,1,'#8a94ac')}
 if(s=='duckling'){R(26,y-3,10,4,'#ffd23a');R(31,y-7,5,5,'#ffd23a');R(36,y-5,3,2,'#ff8a2a');R(33,y-6,1,1,INK);R(24,y-4,3,2,'#ffd23a')}
 if(s=='pinkhat'){R(23,y-6,6,3,'#ff5fa8');R(31,y-6,6,3,'#ff5fa8');R(23,y-4,14,5,'#ff5fa8');R(23,y-1,14,1,WH);R(14,y,32,2,'#ff5fa8');R(12,y-2,4,3,'#ff5fa8');R(44,y-2,4,3,'#ff5fa8')}
 if(s=='headset'){R(18,y-3,24,2,INK);R(16,y-2,3,10,INK);R(41,y-2,3,10,INK);R(14,y+5,5,8,c);R(41,y+5,5,8,c)}
 if(s=='bucket'){for(let i=0;i<8;i++)R(23-(i>>2),y-6+i,14+(i>>2)*2,1,'#a9b4c8');R(20,y+1,20,1,'#a9b4c8');R(25,y-4,2,4,WH)}}
function wear(g,s,r){const q=g.eye;if(!q||s=='none')return;const{y,a,b,big:z}=q,c=pick(r,loud),R=(...x)=>g.r(...x),ring=(x,k)=>{R(x-1,y-1,z+2,1,k);R(x-1,y+z,z+2,1,k);R(x-2,y,1,z,k);R(x+z+1,y,1,z,k)};
 if(s=='shades'){R(a-2,y,b+z-a+4,2,INK);R(a-1,y+1,z+2,z-1,INK);R(b-1,y+1,z+2,z-1,INK);R(a+1,y+2,2,1,WH);R(b+1,y+2,2,1,WH)}
 if(s=='glasses'){ring(a,c);ring(b,c);R(a+z+1,y+2,b-a-z-1,1,c)}if(s=='monocle'){ring(b,'#ffc03a');R(b+z+2,y+z,1,7,'#ffc03a')}
 if(s=='patch'){R(a-1,y-1,z+2,z+1,INK);R(a-4,y-2,b+z-a+8,1,INK)}
 if(s=='3D'){R(a-2,y-1,b+z-a+4,z+1,WH);R(a,y+1,z-1,z-3,'#ff4f4f');R(b,y+1,z-1,z-3,'#37b6ff')}
 if(s=='laser'){for(const q of[a,b]){R(q+1,y+1,z-2,z-2,'#ff2f1f');R(q+2,y+2,2,2,WH)}R(b+z-1,y+2,60-b-z,2,'#ff2f1f');R(0,y+2,a+1,2,'#ff2f1f')}
 if(s=='tear'){R(a+1,y+z+1,3,6,'#6fd0ff');R(b+2,y+z+1,3,4,'#6fd0ff')}
 if(s=='tash'){const m=b-Math.round((b-a-z)/2)-1;R(m-6,y+z+1,13,2,'#5a3420');R(m-8,y+z,3,2,'#5a3420');R(m+6,y+z,3,2,'#5a3420')}
 if(s=='blush'){R(a-3,y+z+1,4,2,'#ff7f98');R(b+z-1,y+z+1,4,2,'#ff7f98')}}
function hold(g,s,r){const c=pick(r,loud),R=(...a)=>g.r(...a);if(s=='balloon'){g.e(55,4,4.5,4.5,c);R(53,2,1,2,WH);R(55,8,1,9,INK)}
 if(s=='fish'){g.e(54,11,3,5,'#6fb0c9');R(52,5,5,2,'#6fb0c9');R(55,13,1,1,INK)}if(s=='coffee'){R(51,11,7,7,WH);R(51,13,7,3,'#8a5a30');R(50,10,9,1,INK)}
 if(s=='umbrella'){R(54,3,1,16,INK);for(let i=0;i<4;i++)R(52-i,i+1,5+i*2-(i>2?1:0),1,i%2?WH:c)}if(s=='phone'){R(51,8,6,10,INK);R(52,9,4,7,'#8ff0e0')}
 if(s=='broom'){R(54,0,2,17,'#b9773a');R(51,17,8,6,'#ffc03a')}if(s=='flower'){R(54,6,1,12,'#3fae5a');R(52,2,5,5,c);R(51,3,7,3,c);R(54,4,1,1,'#ffc03a')}
 if(s=='flag'){R(50,0,1,18,INK);R(51,1,8,6,c);R(51,3,8,2,WH)}if(s=='baguette'){R(52,1,4,18,'#d8953f');for(let i=3;i<17;i+=4)R(53,i,3,1,'#ffe2a6')}
 if(s=='lolly'){R(54,8,1,11,WH);g.e(54.5,4.5,4,4,c);R(53,3,3,3,WH);R(54,4,1,1,c)}if(s=='saber'){const q=pick(r,['#7be07a','#6fd0ff','#ff5f5f','#c9a0ff']);R(52,0,4,14,q);R(53,0,2,14,WH);R(52,14,4,6,'#8a94ac')}
 if(s=='mic'){g.e(54,7,3.5,3.5,'#8a94ac');R(53,10,3,8,INK)}if(s=='icecream'){for(let i=0;i<7;i++)R(51+(i>>1),12+i,7-(i>>1)*2,1,'#d8953f');g.e(54.5,9,4,4,pick(r,['#ff9ed2','#5fe0b0','#fff3dc']));R(54,4,2,2,'#e8341f')}
 if(s=='tiara'){R(49,11,10,3,'#ffc03a');for(const x of[49,53,57])R(x,8,2,4,'#ffc03a');R(53,10,2,2,'#5fe0b0')}
 if(s=='spinner'){const a=(r()*3|0);for(const[x,y]of[[54,5],[50,12],[58,12]])g.e(x,y,2.6,2.6,c);g.e(54,10,3,3,lite(c));R(54,9,1,2,INK)}
 if(s=='goldphone'){R(51,8,6,10,'#ffc03a');R(52,9,4,7,INK)}if(s=='torch'){R(53,8,3,11,'#9a5f30');R(52,3,5,5,'#ff6a3d');R(53,1,3,5,'#ffc03a')}}
const heads={
 Owl(g,r,t){const c=pick(r,cols);g.r(15,9,5,8,c);g.r(40,9,5,8,c);g.e(30,20,16,13,c);g.r(17,20,26,12,c);g.em(22.5,19.5,7,7,lite(c));eyes(g,16,r,t);g.r(27,24,6,3,'#ffb020');g.r(29,27,2,2,'#ffb020')},
 Cat(g,r,t){const c=pick(r,cols);for(let i=0;i<8;i++){g.m(15,5+i,2+i,1,c)}g.e(30,20,17,12,c);g.r(20,24,20,8,c);g.m(18,8,2,4,'#ff9ed2');eyes(g,15,r,t);g.r(28,23,4,2,'#ff5f7e');mouth(g,27,r,t);g.m(8,22,7,1,INK);g.m(9,25,6,1,INK)},
 Frog(g,r,t){const c=pick(r,['#7ed957','#5fc46a','#b8d94a','#2fc4b2','#ff9ed2']);g.em(20,12,8,8,c);g.e(30,22,20,10,c);g.r(18,24,24,8,c);eyes(g,8,r,t,7,7);g.r(16,23,28,2,INK);g.m(15,21,2,3,INK);g.r(22,27,16,5,lite(c))},
 Pigeon(g,r,t){const c=pick(r,['#8296cf','#9aa3b8','#b98fd0','#6fb0c9']);g.e(29,17,13,12,c);g.r(19,18,20,14,c);eyes(g,13,r,t,6,6);g.r(27,20,14,3,'#ffc03a');g.r(29,23,9,2,'#e89a10');g.r(18,28,22,4,'#2fc4b2');g.r(18,30,22,1,'#c95fd0')},
 Dog(g,r,t){const c=pick(r,['#c98a4b','#e8e2d0','#8a6a55','#ffc03a','#9aa3b8']);g.e(30,18,16,12,c);g.r(19,22,22,10,c);g.m(10,11,7,16,dark(c));eyes(g,13,r,t);g.e(30,25,9,6,lite(c));g.r(27,20,6,4,INK);g.r(29,24,2,4,INK);g.r(31,28,4,4,'#ff5f7e')},
 Toast(g,r,t){const c='#c9803a',d=pick(r,['#ffe2a6','#ffd58a','#f7c6d8']);g.em(21,12,8,7,c);g.r(14,12,32,20,c);g.em(22,13,6,5,d);g.r(17,13,26,16,d);eyes(g,14,r,t);mouth(g,25,r,t);if(r()<.5){g.r(33,7,8,5,'#fff27a');g.r(38,12,2,3,'#fff27a')}},
 Egg(g,r,t){g.e(30,20,18,9,'#fdfdf6');g.em(17,25,8,6,'#fdfdf6');g.r(15,23,30,9,'#fdfdf6');g.e(30,16,13,11,'#ffb81f');g.r(21,9,5,2,'#fff0a0');eyes(g,13,r,t,6,6);mouth(g,22,r,t)},
 Mug(g,r,t){const c=pick(r,cols);g.r(44,14,8,3,c);g.r(49,14,3,12,c);g.r(44,23,8,3,c);g.r(15,9,30,23,c);g.r(17,9,26,3,'#5a3a24');if(r()<.6)g.r(15,27,30,2,WH);g.r(24+(t>>2)%2,2,2,5,'#ffffff');g.r(33-(t>>2)%2,3,2,4,'#ffffff');eyes(g,15,r,t);mouth(g,24,r,t)},
 TV(g,r,t){const c=pick(r,loud),s=pick(r,['#8ff0e0','#ffe48a','#ffb7de']);for(let i=0;i<6;i++){g.r(22+i,3+i,2,1,INK);g.r(37-i,3+i,2,1,INK)}g.r(11,9,38,22,c);g.r(14,12,27,16,s);g.r(43,13,4,3,'#ffc03a');g.r(43,19,4,3,WH);const o=new Grid(60,40);eyes(o,13,r,t,6,6);mouth(o,22,r,t);g.put(o,-2,0);g.eye={...o.eye,a:o.eye.a-2,b:o.eye.b-2}},
 Cactus(g,r,t){const c=pick(r,['#3fae5a','#2fa58c','#7dbb3c']);g.e(30,15,13,12,c);g.r(17,15,26,17,c);g.m(8,14,5,9,c);g.m(8,20,10,4,c);for(let y=8;y<30;y+=5)for(const x of[21,38])g.p(x+(y%2),y,WH);g.r(27,1,6,4,'#ff5fa8');g.r(29,2,2,2,'#ffe48a');eyes(g,13,r,t);mouth(g,24,r,t)},
 Onion(g,r,t){const c=pick(r,['#c65fa8','#e8b96a','#f0e6ee']);g.r(28,2,2,7,'#5fae4a');g.r(31,0,2,9,'#7ed957');g.r(25,5,2,4,'#7ed957');g.e(30,20,18,12,c);g.r(24,8,12,4,c);g.r(20,27,20,5,c);g.m(15,16,1,9,dark(c));g.m(19,12,1,3,dark(c));eyes(g,15,r,t);mouth(g,25,r,t);if(r()<.7)g.r(17,23+(t>>1)%6,2,3,'#6fd0ff')},
 Shark(g,r,t){const c=pick(r,['#6f8fc4','#7d8aa0','#55a8c9']);for(let i=0;i<9;i++)g.r(27,1+i,2+i,1,c);g.e(30,20,18,12,c);g.r(18,22,24,10,c);eyes(g,13,r,t);g.e(30,27,13,5,'#7a1030');for(let i=0;i<6;i++){g.r(19+i*4,23,2,2,WH);g.r(21+i*4,29,2,2,WH)}},
 Pig(g,r,t){const c=pick(r,['#ff9ed2','#ffb7a0','#c98a9b']);g.m(14,7,8,7,c);g.m(16,9,4,3,dark(c));g.e(30,20,18,12,c);g.r(19,24,22,8,c);eyes(g,13,r,t);g.r(24,21,12,7,lite(c));g.m(26,23,2,3,INK)},
 Bear(g,r,t){const c=pick(r,['#8a5a3a','#f4f1ea','#5a4a5f','#c98a4b']);g.em(17,9,5,5,c);g.e(30,19,18,12,c);g.r(18,22,24,10,c);eyes(g,13,r,t);g.e(30,26,8,5,lite(c));g.r(27,22,6,3,INK);g.r(26,28,8,1,INK)},
 Rabbit(g,r,t){const c=pick(r,['#f4f1ea','#c9b7a6','#9aa3b8','#ff9ed2']);g.m(18,0,6,14,c);g.m(20,2,2,10,'#ff9ed2');g.e(30,21,16,11,c);g.r(19,24,22,8,c);eyes(g,15,r,t);g.r(28,24,4,2,'#ff5f7e');g.r(27,27,6,4,WH);g.r(30,27,1,4,INK)},
 Penguin(g,r,t){const c=pick(r,['#2b2b3f','#1d4fc4','#5a3fc0']);g.e(30,18,16,14,c);g.r(16,18,28,14,c);g.em(24,20,8,9,WH);g.r(20,24,20,8,WH);eyes(g,14,r,t,6,6);g.r(26,22,8,3,'#ffb020');g.r(28,25,4,1,'#ffb020')},
 Burger(g,r,t){g.e(30,12,20,9,'#d8953f');g.r(11,12,38,4,'#d8953f');for(const[x,y]of[[18,7],[27,5],[38,7]])g.r(x,y,2,1,'#ffe9a8');eyes(g,9,r,t,7,6);g.r(10,18,40,3,'#5fc46a');for(let x=11;x<49;x+=6)g.r(x,20,3,2,'#5fc46a');g.r(12,22,36,4,'#7a3a20');g.r(14,21,8,3,'#ffc03a');g.r(12,27,36,5,'#d8953f')},
 Pizza(g,r,t){for(let i=0;i<25;i++)g.r(12+Math.floor(i*.55),7+i,36-Math.floor(i*.55)*2,1,'#ffc94a');g.r(10,4,40,5,'#c9803a');for(const[x,y]of[[15,11],[40,12],[28,28]])g.r(x,y,4,3,'#e8341f');eyes(g,13,r,t,6,6);mouth(g,23,r,t)},
 Moon(g,r,t){const c=pick(r,['#ffe48a','#c9d0dc','#b8a9ff']);g.e(30,18,16,15,c);g.r(20,26,20,6,c);g.r(17,20,4,3,dark(c));g.r(37,27,4,3,dark(c));g.r(36,7,3,2,dark(c));eyes(g,13,r,t);mouth(g,24,r,t)},
 Skull(g,r,t){const c=pick(r,['#f4f1ea','#d9f2d0','#ffd3e6']);g.e(30,15,17,12,c);g.r(14,14,32,8,c);g.r(20,21,20,11,c);eyes(g,12,r,t);g.r(29,21,2,3,INK);for(let x=22;x<39;x+=4)g.r(x,26,1,6,INK);g.r(20,27,20,1,INK)},
 Pumpkin(g,r,t){const c=pick(r,['#ff8a2a','#f2a83a','#7dbb3c']);g.r(28,3,4,6,'#4f8a3a');g.em(20,20,10,12,c);g.e(30,20,12,13,lite(c));g.r(18,26,24,6,c);eyes(g,13,r,t);g.r(20,23,20,5,INK);g.m(23,23,3,2,c);g.r(28,26,4,2,c)},
 Ghost(g,r,t){const c=pick(r,['#ffffff','#d9ceff','#c9f5e6']);g.e(30,16,16,13,c);g.r(14,16,32,16,c);eyes(g,13,r,t);mouth(g,24,r,t)},
 Bowl(g,r,t){const f=pick(r,['#ff8a2a','#ff5fa8','#ffc03a']);g.e(30,18,19,14,'#a9e4ff');g.r(19,28,22,4,'#a9e4ff');g.r(18,4,24,3,'#e6f8ff');const d=[0,1,2,1][(t>>2)%4];g.e(29+d,19,11,7,f);g.r(39+d,14,4,10,f);eyes(g,15,r,t,5,6);g.r(26,24,7,1,INK);g.p(44,10+(t>>1)%8,WH)},
 Banana(g,r,t){const c='#ffd84a';g.r(27,1,5,5,'#8a6a2a');g.e(30,17,11,14,c);g.r(20,16,20,16,c);g.r(36,8,2,24,dark(c));g.m(12,24,8,5,lite(c));eyes(g,12,r,t,6,6);mouth(g,22,r,t)},
 Bag(g,r,t){const c='#d8a86a';for(let i=0;i<8;i++)g.r(15+i*4,5+(i%2),4,3,c);g.r(15,7,32,25,c);g.r(18,10,1,18,dark(c));eyes(g,14,r,t);g.r(28,24,5,1,INK);g.r(32,25,1,2,INK);g.r(30,27,1,1,INK)}};
function arms(g,c,hand,t,w=6){const u=[0,1,1,0][(t>>2)%4];g.m(8,3,9,w,c);g.m(6,5,w,10,c);g.r(6,14+u,w,4,hand);g.r(60-6-w,14+(1-u),w,4,hand)}
const skin=['#ff9ed2','#ffd0a8','#c98a4b','#7ed957','#8f6bff','#ffffff'];
const bodies={
 Suit(g,r,t){const c=pick(r,loud),k=pick(r,['#e8341f','#ffc03a','#3f9bff','#7ed957']);arms(g,c,pick(r,skin),t);g.r(16,0,28,24,c);for(let i=0;i<13;i++)g.r(25+(i>>2),i,10-(i>>2)*2,1,WH);g.r(28,1,4,3,k);g.r(29,4,2,9,k);g.r(28,9,4,4,k);g.r(29,16,2,2,'#ffc03a');g.r(29,20,2,2,'#ffc03a');g.r(36,8,5,2,WH)},
 Hoodie(g,r,t){const c=pick(r,cols);arms(g,c,pick(r,skin),t,7);g.r(15,0,30,24,c);g.r(20,0,20,4,dark(c));g.m(25,4,1,7,WH);g.r(21,14,18,7,dark(c));g.r(23,15,14,5,c)},
 Knight(g,r,t){const c='#b8c2d6',k=pick(r,loud);arms(g,c,'#8a94ac',t);g.m(9,0,9,6,lite(c));g.r(16,0,28,24,c);g.r(21,3,18,14,k);for(let i=0;i<6;i++){g.r(29-i,5+i,3,4,WH);g.r(28+i,5+i,3,4,WH)}g.r(16,19,28,3,'#7a4a2a');g.r(28,18,5,5,'#ffc03a')},
 Muscles(g,r,t){const c=pick(r,skin.slice(0,5));g.em(11,5,7,5,c);g.em(8,12,4,6,c);g.em(9,18+((t>>2)%2),3,3,c);g.r(16,0,28,14,c);g.r(19,14,22,10,c);g.m(20,8,8,1,dark(c));g.r(29,2,2,20,dark(c));g.m(23,12,5,1,dark(c));g.m(23,16,5,1,dark(c));g.r(19,21,22,3,pick(r,loud))},
 Chef(g,r,t){const k=pick(r,loud);arms(g,'#f4f1ea',pick(r,skin),t);g.r(16,0,28,24,'#f4f1ea');g.r(22,0,16,3,k);for(const y of[6,11,16])g.m(25,y,2,2,INK);if(r()<.6){g.r(35,12,5,4,'#c98a2a');g.r(38,17,3,3,'#c98a2a')}g.r(50,3,2,13,'#8a5a30');g.r(48,0,6,5,'#c9d0dc')},
 Robe(g,r,t){const c=pick(r,cols);arms(g,c,pick(r,skin),t,7);g.r(14,0,32,24,c);for(let i=0;i<10;i++)g.r(24+(i>>1),i,12-(i>>1)*2,1,'#ffd0a8');for(let y=4;y<23;y+=6)for(const x of[18,40])g.r(x,y,2,2,lite(c));g.r(14,14,32,3,dark(c));g.r(27,13,6,5,dark(c));g.r(27,18,2,5,dark(c));g.r(32,18,2,5,dark(c))},
 Box(g,r,t){const c='#d2a064';g.m(6,4,6,3,pick(r,skin));g.m(6,6,4,9,INK);g.r(12,1,36,23,c);g.r(27,1,6,23,'#ecc98c');g.r(16,13,8,7,INK);g.r(17,14,6,5,c);g.r(19,14,2,5,INK);g.m(9,0,8,2,dark(c))},
 Puffer(g,r,t){const c=pick(r,['#e8341f','#ffc03a','#3f7bff','#7ed957','#c2257a']);for(let i=0;i<4;i++){g.e(30,3+i*6,19,4,c);if(i<3)g.em(9,5+i*5,5,4,c)}for(let i=0;i<3;i++)g.r(13,6+i*6,34,1,dark(c));g.r(29,0,2,24,WH);g.m(7,18,5,4,pick(r,skin))},
 Swimmer(g,r,t){const c=pick(r,skin.slice(0,4)),k=pick(r,['#e8341f','#3f7bff','#ffc03a']);arms(g,c,c,t);g.r(17,0,26,24,c);g.r(29,2,2,6,dark(c));g.e(30,16,20,6,WH);for(const x of[10,22,35,46])g.r(x,11,5,11,k);for(let y=0;y<24;y++)for(let x=0;x<60;x++)if(y>9&&((x+.5-30)/20)**2+((y+.5-16)/6)**2>1&&(x<17||x>42)&&y<23&&!(x<13||x>46))g.g[y*60+x]=null;g.r(26,14,8,2,c)},
 Dress(g,r,t){const c=pick(r,cols);arms(g,pick(r,skin),pick(r,skin),t,5);for(let i=0;i<24;i++){const w=i<9?20:20+Math.floor((i-9)*1.1);g.r(30-Math.floor(w/2),i,w,1,c)}g.r(20,8,20,2,pick(r,loud));for(const[x,y]of[[21,14],[29,17],[37,14],[24,20],[35,20]])g.r(x,y,2,2,WH)},
 Sailor(g,r,t){const c=pick(r,['#1d4fc4','#e8341f','#14885a','#2b2b3f']);arms(g,WH,pick(r,skin),t,7);g.r(16,0,28,24,WH);for(let y=3;y<24;y+=5){g.r(16,y,28,2,c);g.m(8,y%10+4,5,2,c)}g.r(26,0,8,4,c)},
 Astronaut(g,r,t){const c='#eef0f7',k=pick(r,loud);arms(g,c,k,t,8);g.r(14,0,32,24,c);g.r(20,0,20,3,'#a9b4c8');g.r(20,8,20,9,'#a9b4c8');g.r(22,10,3,3,'#e8341f');g.r(27,10,3,3,'#ffc03a');g.r(32,10,6,5,k);g.r(14,20,32,2,k)},
 Overalls(g,r,t){const c=pick(r,['#2f62c9','#6c4a2a','#c2257a']),s=pick(r,cols);arms(g,s,pick(r,skin),t);g.r(16,0,28,24,s);g.r(19,8,22,16,c);g.m(20,0,4,9,c);g.m(21,7,2,2,'#ffc03a');g.r(25,12,10,6,dark(c))},
 Football(g,r,t){const c=pick(r,loud),n=Math.floor(r()*10);arms(g,c,pick(r,skin),t,7);g.r(15,0,30,24,c);g.r(25,0,10,3,WH);g.m(16,3,2,21,WH);const D=['75557','26227','61247','61216','55711','74616','34757','71122','75757','75716'][n];for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+D[j]>>(2-i)&1)g.r(26+i*3,6+j*3,3,3,WH)},
 Leopard(g,r,t){const c=pick(r,['#e0a040','#ff9ed2','#e8e2d0']);arms(g,c,pick(r,skin),t,8);g.r(14,0,32,24,c);for(const[x,y]of[[16,3],[23,8],[17,13],[24,18],[33,4],[40,9],[34,14],[41,19],[18,20]]){g.r(x,y,3,2,'#5a3420')}g.r(29,0,2,24,INK);g.r(20,0,20,4,lite(c))},
 Mummy(g,r,t){const c='#e8e0c8';arms(g,c,c,t,7);g.r(16,0,28,24,c);for(let y=3;y<24;y+=4)g.r(16+(y%3),y,26,1,dark(c));g.r(42,17+(t>>2)%2,8,2,c)},
 Barrel(g,r,t){const c='#a8672f',s=pick(r,skin);arms(g,s,s,t);g.r(16,0,28,24,c);g.e(30,12,18,12,c);g.r(20,0,20,2,s);for(const y of[4,18])g.r(14,y,32,2,'#8a94ac');for(const x of[21,29,37])g.r(x,6,1,12,dark(c))},
 Slice(g,r,t){const c=pick(r,['#ff5f7e','#ffc03a','#ff9a3a']);g.m(6,4,9,3,INK);g.m(5,6,3,9,INK);g.r(14,0,32,3,'#5fae4a');g.r(14,3,32,2,'#e9f7c8');for(let i=0;i<19;i++)g.r(14+Math.floor(i/3),5+i,32-Math.floor(i/3)*2,1,c);for(const[x,y]of[[20,9],[29,8],[38,10],[25,15],[34,16],[30,20]])g.r(x,y,2,3,INK)}};
const legsUp=(t,k)=>((t>>2)%2==k?1:0);
const feet={
 Duck(g,r,t){const c='#ffb020',b=pick(r,loud);g.r(17,0,26,4,b);[0,1].forEach(k=>{const x=k?33:20,u=legsUp(t,k);g.r(x+1,3,4,11-u,c);g.r(x-3,14-u,12,3,c);for(const d of[-3,1,6])g.r(x+d,17-u,3,2,c)})},
 Boots(g,r,t){const c=pick(r,loud),b=pick(r,cols);g.r(17,0,26,4,b);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?32:20;g.r(x,3,8,6-u,b);g.r(x-1,8-u,10,9,c);g.r(k?x-1:x-5,13-u,14,4,c);g.r(k?x-1:x-5,17-u,14,2,INK);g.r(x+1,10-u,6,1,'#ffc03a')})},
 Heels(g,r,t){const c=pick(r,['#e8341f','#ff5fa8','#ffc03a','#8f6bff']),s=pick(r,skin);g.r(17,0,26,5,dark(c));[0,1].forEach(k=>{const u=legsUp(t,k),x=k?33:21;g.r(x,4,5,10-u,s);g.r(x-1,12-u,8,3,c);g.r(x+4,14-u,7,4,c);g.r(x-1,14-u,2,5,c)})},
 Wheels(g,r,t){const c=pick(r,loud);g.r(16,0,28,6,c);g.r(12,5,36,5,c);[17,43].forEach(x=>{g.e(x,13,6,6,INK);g.e(x,13,3,3,'#c9d0dc');const a=(t>>1)%4;g.p(x-1+[0,2,0,-2][a],12+[-2,0,2,0][a],INK)});g.r(46,6,3,2,'#ffe48a')},
 Tentacles(g,r,t){const c=pick(r,['#c65fa8','#8f6bff','#ff6a3d','#2fc4b2']);g.r(15,0,30,6,c);[15,23,32,40].forEach((x,k)=>{for(let i=0;i<13;i++){const d=Math.round(Math.sin(i*.55+t*.35+k*1.4)*(i/5));g.r(x+d,5+i,i>9?4:5,1,c);if(i%4==2)g.r(x+d+1,5+i,2,1,lite(c))}})},
 Table(g,r,t){const c='#b9773a';g.r(13,0,34,4,c);g.r(13,4,34,2,dark(c));[0,1].forEach(k=>{const u=legsUp(t,k),x=k?40:16;g.r(x,5,4,14-u,c);g.r(k?x-7:x+7,5,3,9-u,dark(c))})},
 Skates(g,r,t){const c=pick(r,cols),b=pick(r,loud);g.r(17,0,26,4,b);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?33:19;g.r(x+1,3,6,6-u,b);g.r(x-1,8-u,9,6,c);g.r(x-1,11-u,12,4,c);g.r(x+1,9-u,5,1,WH);g.r(x-1,14-u,12,2,'#c9d0dc');g.r(x,16-u,3,3,'#e8341f');g.r(x+7,16-u,3,3,'#e8341f')})},
 Sandals(g,r,t){const s=pick(r,skin.slice(0,4)),k2=pick(r,loud);g.r(17,0,26,5,k2);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?33:21;g.r(x,4,5,5-u,s);g.r(x-1,8-u,7,8,WH);g.r(x-1,10-u,7,1,k2);g.r(k?x-1:x-4,14-u,10,3,WH);g.r(k?x-2:x-5,17-u,12,2,'#7a4a2a');g.r(k?x+3:x-1,14-u,3,3,'#7a4a2a')})},
 Snail(g,r,t){const c=pick(r,['#d8c08a','#ff9ed2','#b8d94a']),w=(t>>2)%2;g.r(17,0,26,9,c);g.e(30,13,18+w,6,c);g.r(8-w,15,44+w*2,4,c);for(let x=12;x<48;x+=6)g.r(x+w,17,3,1,dark(c))},
 Spring(g,r,t){const c='#a9b4c8',u=(t>>2)%2;g.r(17,0,26,4,pick(r,loud));for(let i=0;i<4;i++){g.r(22,5+i*3,16,1,c);g.r(i%2?36:22,5+i*3,2,3,c)}g.r(19,16+u,22,3-u,c)},
 Flippers(g,r,t){const c=pick(r,['#ffc03a','#14885a','#ff5fa8']);g.r(17,0,26,4,'#2b2b3f');[0,1].forEach(k=>{const u=legsUp(t,k),x=k?34:21;g.r(x,4,5,10-u,'#2b2b3f');g.r(k?x-1:x-10,14-u,16,3,c);g.r(k?x+8:x-10,12-u,7,5,c)})},
 Rocket(g,r,t){const c=pick(r,loud);g.r(17,0,26,8,c);g.m(14,5,5,6,'#c9d0dc');g.r(22,8,16,3,'#8a94ac');const f=(t>>1)%3;for(let i=0;i<7+f;i++)g.r(23+Math.floor(i*.7),11+i,14-Math.floor(i*.7)*2,1,i<4?'#ffe48a':'#ff6a3d')},
 Jeans(g,r,t){const c=pick(r,['#3f6fc4','#2b2b5f','#8fb4e8','#1a8a7a']),s=pick(r,loud);g.r(16,0,28,6,c);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?32:18;g.r(x,4,10,10-u,c);g.r(x-1,12-u,12,2,lite(c));g.r(k?x:x-3,14-u,13,4,s);g.r(k?x:x-3,17-u,13,2,WH)})},
 Hooves(g,r,t){const c=pick(r,['#8a5a3a','#f4f1ea','#5a4a5f']);g.r(15,0,30,6,c);[16,24,32,40].forEach((x,i)=>{const u=legsUp(t,i%2);g.r(x,5,4,10-u,c);g.r(x-1,14-u,6,4,INK);g.r(x,14-u,4,1,'#6a5a70')})},
 Slippers(g,r,t){const c=pick(r,['#ff9ed2','#8fd3ff','#ffe48a']),s=pick(r,loud);g.r(17,0,26,8,s);for(let x=19;x<42;x+=5)g.r(x,2,2,2,WH);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?32:16;g.r(x+3,7,6,6-u,s);g.e(x+6,15-u,7,4,c);g.r(x+2,8-u,2,5,c);g.r(x+8,8-u,2,5,c);g.r(x+3,14-u,1,2,INK);g.r(x+8,14-u,1,2,INK)})},
 Chicken(g,r,t){const c='#ffc03a',b=pick(r,['#ffffff','#c9803a','#ff9ed2']);g.e(30,2,15,6,b);[0,1].forEach(k=>{const u=legsUp(t,k),x=k?35:22;g.r(x,6,2,9-u,c);g.r(x-4,15-u,10,2,c);g.r(x-4,16-u,2,3,c);g.r(x,16-u,2,3,c);g.r(x+4,16-u,2,3,c)})}};
const KITS=[heads,bodies,feet],WHAT=['head','body','feet'],kinds=KITS.map(k=>Object.keys(k).filter(n=>n!='Bag'));
// what this one is wearing, worked out from its number
const pinned={};
const extra=(k,p)=>{if(pinned[p.kind])return pinned[p.kind];const r=rng(p.seed*104729+k);return k==0?{hat:pick(r,HATS),face:pick(r,FACES)}:k==1?{held:p.kind.endsWith('Chef')?'none':pick(r,HELD)}:{}};
function raw(k,p,t){const w=extra(k,p),r=rng(p.seed*31+5);let g=new Grid(W,k?HT[k]:32);KITS[k][p.kind](g,rng(p.seed*7919+13),t|0);if(k==1)hold(g,w.held,r);if(k==0){wear(g,w.face,r);const o=new Grid(W,HT[0]);o.put(g,0,8);let y=0;const x=p.kind.endsWith('Frog')?22:29;while(y<30&&!o.at(x,y)&&!o.at(30,y))y++;y=Math.max(7,y);hat(o,y,w.hat,r);g=o}return g}
// light from the top left, dark on the lower right, then an ink line around everything
function finish(g){const o=new Grid(g.w,g.h);for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const c=g.g[y*g.w+x];if(!c){if(g.at(x-1,y)||g.at(x+1,y)||g.at(x,y-1)||g.at(x,y+1))o.p(x,y,INK);continue}if(c==INK){o.p(x,y,c);continue}const e=(a,b)=>!g.at(x+a,y+b);o.p(x,y,e(1,0)||e(2,0)||e(0,1)||e(0,2)?dark(c):e(-1,0)||e(0,-1)?lite(c):c)}return o}
const whole=(ps,t=0,off=[0,0,0])=>{const g=new Grid(W+4,H+4),b=[0,1,1,0][(t>>2)%4];[2,1,0].forEach(k=>{if(ps[k])g.put(raw(k,ps[k],t),2+off[k],TOP[k]+3-(k==2?0:b*(k?0:1)))});return finish(g)};
const one=(k,p,t=0)=>{const R=raw(k,p,t),f=k?null:raw(k,p,0).g.findIndex(Boolean),up=k?0:Math.max(0,Math.floor(f/W)-1),g=new Grid(W+4,HT[k]+3-up);g.put(R,2,2-up);const o=finish(g);return o};
// the coin picture: a square the creature fills from edge to edge, on its own background
const SQ=76,BGS=['plain','rays','check','dots','stripes','split','rings','stars','sunset','grid','confetti','bricks'],BGC=['#ffd84a','#ff7a3d','#ff9ed2','#8f6bff','#3f9bff','#5fe0b0','#b8e04a','#f2553d','#2fc4b2','#ffb0a0','#a9c4ff','#2b2450'];
const far=(a,b)=>[1,3,5].reduce((s,i)=>s+Math.abs(parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16)),0);
function backdrop(ps){const r=rng(ps[0].seed*7+ps[1].seed*13+ps[2].seed*29+ps[0].kind.length*101+ps[1].kind.length*977),n={};[0,1].forEach(k=>raw(k,ps[k],7).g.forEach(c=>{if(c&&c!=INK)n[c]=(n[c]||0)+1}));const top=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
 // never a background that hides the creature
 const ok=BGC.filter(c=>top.every(x=>far(c,x)>150));return{c:pick(r,ok.length?ok:BGC),s:pick(r,BGS)}}
function square(ps,t=0){const g=new Grid(SQ,SQ),own=ps[0].bg&&Parts.scenes?.[ps[0].bg],{c,s}=own?{c:own.c,s:'plain'}:backdrop(ps),d=mix(c,c=='#2b2450'?'#ffffff':'#3a1060',.13),m=SQ/2;
 for(let y=0;y<SQ;y++)for(let x=0;x<SQ;x++){const X=x-m+.5,Y=y-m+.5,q=s=='rays'?Math.floor(Math.atan2(Y,X)/Math.PI*8+.01)&1:s=='check'?(x>>3)+(y>>3)&1:s=='dots'?(x%10-5)**2+((y+(Math.floor(x/10)%2)*5)%10-5)**2<7:s=='stripes'?((x+y)>>3)&1:s=='split'?x>=m:s=='rings'?Math.floor(Math.hypot(X,Y)/7)&1:s=='stars'?(x*7+y*13)%97<2&&(x+y)%3==0||((x%19==9&&Math.abs(y%19-9)<3)||(y%19==9&&Math.abs(x%19-9)<3)):s=='sunset'?y>m&&(y>>2)&1||Math.hypot(X,Y+4)<27&&y<=m:s=='grid'?x%9==4||y%9==4:s=='confetti'?((x>>2)*31+(y>>2)*17)%23<4:s=='bricks'?y%9==0||(x+(Math.floor(y/9)%2)*8)%16==0:0;g.p(x,y,q?d:c)}
 if(own)own.draw(g,t);
 const f=new Grid(SQ,SQ),b=[0,1,1,0][(t>>2)%4],cut=(k,from,to,y)=>{const R=raw(k,ps[k],t);for(let j=from;j<to;j++)for(let i=0;i<60;i++){const v=R.g[j*60+i];if(v)f.p(i+8,y+j-from,v)}};cut(2,3,20,58);cut(1,0,21,38+b);cut(0,0,40,b-1);g.put(finish(f),0,0);if(Parts.game)Parts.game.sparks(g,ps,t);return g}
function paint(cv,g){if(cv.width!=g.w||cv.height!=g.h){cv.width=g.w;cv.height=g.h}const c=cv.getContext('2d'),I=c.createImageData(g.w,g.h);g.g.forEach((v,i)=>{if(v){const n=parseInt(v.slice(1),16);I.data.set([n>>16,n>>8&255,n&255,255],i*4)}});c.putImageData(I,0,0)}
// two robots
function bot(col,o={}){const g=new Grid(26,28),[c,d,l]=col;g.r(4,8,18,15,c);g.r(12,4,2,4,d);g.r(10,2+(o.up?-1:0),6,3,l);g.r(6,11,14,8,INK);g.r(4,21,18,2,d);g.r(1,12,3,5,d);g.r(22,12,3,5,d);const m=o.mood;if(o.blink||m=='sad'){g.r(8,14,3,1,l);g.r(15,14,3,1,l)}else if(m=='mad'){g.r(8,13,3,2,l);g.r(15,13,3,2,l);g.r(8,12,1,1,l);g.r(17,12,1,1,l)}else{g.r(8,12,3,3,l);g.r(15,12,3,3,l)}if(o.talk)g.r(9,16,8,2,l);else if(m=='sad'){g.r(10,16,6,1,l);g.r(9,17,1,1,l);g.r(16,17,1,1,l)}else g.r(10,17,6,1,l);if(m=='sad'&&o.drip!=null)g.r(18,15+o.drip%8,1,2,'#6fd0ff');return finish(g)}
const BOTS=[['#ff6a3d','#c43f16','#ffffff'],['#3f7bff','#1d4fc4','#ffd84a']];
return{kit:{INK,pick,dark,lite,eyes,mouth,arms,legsUp,skin,loud,cols},square,backdrop,SQ,BGS,raw,extra,HATS,FACES,HELD,W,H,INK,Grid,rng,pick,kinds,WHAT,KITS,one,whole,paint,pinned,bot,BOTS,finish}})();
