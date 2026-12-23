// Two things from two photographs have a fight. The same two always start from the same strengths
const Fight=(()=>{
const W=108,H=192,FLOOR=150,INK=0,WHITE=1,A=2,B=8,SKY=14,RAY=15,GRASS=16,SHADE=17,PINK=18,RED=19,GREEN=20,SUN=21,CROWD=22,NONE=31;
const FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71122',8:'75757',9:'75716','!':'22202','?':'61202',"'":'22000','.':'00002',',':'00024','-':'00700'};
const rng=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// strengths come from the picture itself: how much of it there is, how thin it is, how loud its colours are
function stats(s){let n=0,h=7;s.idx.forEach((v,i)=>{if(v>=0){n++;h=Math.imul(h^(v+i),16777619)}});const sat=s.look.reduce((a,c)=>a+(Math.max(...c)-Math.min(...c)),0)/s.look.length/255,cap=v=>Math.max(1,Math.min(10,Math.round(v)));return{hash:h>>>0,Weight:cap(n/(42*40)*13),Speed:cap(12-Math.min(s.W,s.H)/4.2+(h>>>9)%4),Attitude:cap(sat*11+(h>>>5)%4)}}
const WORDS=['BONK!','OOF!','SPLAT!','WHACK!','DOINK!','CRUNCH!','THWACK!','BOING!'],SAID=["THIS IS WHY I DON'T TIDY UP","SOMEBODY PAID FOR THAT ONE","I'VE SEEN WORSE. AT HOME.","MY NAN HITS HARDER","THAT WASN'T IN THE MANUAL","RIGHT IN THE WARRANTY","IT ONLY WANTED A QUIET LIFE","I'M NOT CLEANING THAT UP"];
function plan(a,b,round){const p=stats(a),q=stats(b),r=rng(p.hash^Math.imul(q.hash,31)^round*977),pw=p.Weight+p.Speed+p.Attitude*1.3+r()*12,qw=q.Weight+q.Speed+q.Attitude*1.3+r()*12,win=pw>=qw?0:1,order=[win,1-win,win,1-win,win];if(r()>.5)[order[0],order[1]]=[order[1],order[0]];const w=Math.floor(r()*8),c=Math.floor(r()*8);return{win,hits:order.map((who,i)=>({who,word:WORDS[(w+i*3)%8],say:SAID[(c+i*3)%8]}))}}
// three letters need more room than the rest to be readable
const BIG={M:[5,[17,27,21,17,17]],W:[5,[17,17,21,27,17]],N:[4,[9,13,11,9,9]]},glyph=c=>BIG[c]||[3,FONT[c]?[...FONT[c]].map(Number):[0,0,0,0,0]],wide=(t,z)=>[...t].reduce((a,c)=>a+(glyph(c)[0]+1)*z,-z);
function render(a,b,names,P){const F=[],fig=(s,move,f,happy)=>Snap.frame({...s,move},((f%16)+16)%16,happy,true),hp=[1,1];let tick=0;
 function shot(q){const o=new Uint8Array(W*H),px=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)o[y*W+x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
  const sx=q.shake?(tick%2?3:-3):0,sy=q.shake?(tick%2?-2:2):0;
  for(let y=0;y<FLOOR-10;y++)for(let x=0;x<W;x++){const an=Math.atan2(y-104,x-54)/Math.PI*10+tick*.05;o[y*W+x]=(Math.floor(an)&1)?RAY:SKY}
  for(let i=0;i<11;i++){const x=i*10.8-2,j=((i*7+tick)>>2&1)+(q.cheer?((i+tick)>>1&1)*4:0),y=FLOOR-16-(i%3)*2-j;box(x,y,9,20,CROWD);box(x+1,y-1,7,1,CROWD);px(x+2,y+3,WHITE);px(x+6,y+3,WHITE)}
  box(0,FLOOR-8,W,H,GRASS);box(0,162,W,30,INK);
  const text=(t,x,y,z,c,edge)=>{const go=(dx,dy,k)=>{let X=x;for(const ch of t){const[w,g]=glyph(ch);for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(g[j]>>(w-1-i)&1)box(X+i*z+dx,y+j*z+dy,z,z,k);X+=(w+1)*z}};if(edge)for(const[e,f]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,2],[0,2],[-1,2]])go(e,f,INK);go(0,0,c)},mid=(t,y,z,c,e)=>text(t,Math.round((W-wide(t,z))/2),y,z,c,e);
  [q.a,q.b].forEach((m,k)=>{const s=k?b:a,g=fig(s,m.move||'strut',m.f??tick,m.happy),R=m.rot||0,co=Math.cos(R),si=Math.sin(R),cx=m.x+sx,cy=FLOOR-20+(m.y||0)+sy,off=k?B-2:0,mir=(k?1:0)^(m.turn?1:0);
   if(!m.gone){const w=s.W*.42;for(let y=-2;y<3;y++)for(let x=-w;x<w;x++)if((x/w)**2+(y/2.5)**2<1)px(m.x+x,FLOOR+1+y,SHADE)}
   for(let y=-46;y<46;y++)for(let x=-46;x<46;x++){let u=Math.round(x*co+y*si),v=Math.round(-x*si+y*co)+37;u=mir?31-u:32+u;if(u<0||v<0||u>63||v>63)continue;const c=g[v*64+u];if(c<0)continue;px(cx+x,cy+y,m.flash?WHITE:c<2?c:c==11?PINK:c+off)}});
  [0,1].forEach(k=>{const x=k?58:4,n=names[k];box(x,14,46,8,INK);box(x+1,15,44,6,WHITE);const w=Math.round(44*hp[k]);box(k?x+45-w:x+1,15,w,6,hp[k]>.4?GREEN:RED);text(n,k?104-wide(n,1):4,25,1,INK)});
  mid('HMPH',4,1,INK);if(q.big)mid(q.big,q.by||48,q.z||4,q.c||WHITE,true);if(q.big2)mid(q.big2,q.by2||72,q.z2||2,WHITE,true);
  if(q.say){const L=[''];for(const w of q.say.split(' '))wide((L.at(-1)+' '+w).trim(),1)>98?L.push(w):L[L.length-1]=(L.at(-1)+' '+w).trim();L.forEach((t,i)=>mid(t,(L.length>1?169:173)+i*9,1,WHITE))}
  if(q.star)for(let i=0;i<12;i++){const an=i/12*6.283,r=q.star*(i&1?1:.6);for(let d=r*.5;d<r;d++){px(q.sx+Math.cos(an)*d,104+Math.sin(an)*d,WHITE);px(q.sx+Math.cos(an)*d+1,104+Math.sin(an)*d,SUN)}}
  F.push(o);tick++}
 const L=30,R=78,ease=t=>1-(1-t)**3;
 for(let i=0;i<9;i++)shot({a:{x:-30+(L+30)*ease(i/8)},b:{x:138-(138-R)*ease(i/8)}});
 for(let i=0;i<9;i++)shot({a:{x:L},b:{x:R},big:'VS',z:7,by:42,c:SUN,say:'IN A HOUSE NEAR YOU'});
 for(let i=0;i<5;i++)shot({a:{x:L},b:{x:R},big:'FIGHT!',z:4,by:48,c:SUN});
 let left=[0,0];P.hits.forEach((h,n)=>{const last=n==P.hits.length-1,k=h.who,dir=k?-1:1,home=[L,R];const put=(me,him,x)=>shot({...x,a:k?him:me,b:k?me:him});
  for(const d of[-6,-8,14,24])put({x:home[k]+dir*d,y:d>0?-7:0},{x:home[1-k]},{say:h.say});
  left[1-k]++;hp[1-k]=last?0:Math.max(.12,hp[1-k]-(k==P.win?.34:.27));const at=(home[k]+home[1-k])/2+dir*14;
  for(let i=0;i<(last?5:3);i++)put({x:home[k]+dir*27,y:-6},{x:home[1-k]+dir*(4+i*2),flash:i%2==0,rot:dir*.25},{shake:true,star:16+i*4,sx:at,big:h.word,z:wide(h.word,4)>100?3:4,by:46,c:SUN,say:h.say});
  if(!last)for(let i=0;i<5;i++)put({x:home[k]+dir*27*(1-ease(i/4))},{x:home[1-k]+dir*8*(1-i/4),rot:dir*.25*(1-i/4)},{big:i<2?h.word:'',z:wide(h.word,4)>100?3:4,by:46,c:SUN,say:h.say});
  else{for(let i=1;i<12;i++)put({x:home[k]+dir*(27-27*Math.min(1,i/6)),happy:true},{x:home[1-k]+dir*i*9,y:-i*9+i*i*.35,rot:dir*i*.75,gone:true},{big:'K.O.',z:6,by:44,c:RED,cheer:true});
   for(let i=0;i<30;i++){const t=ease(Math.min(1,i/7)),x=home[k]+(54-home[k])*t;put({x,happy:true,move:'hop',f:i},{x:-99,gone:true},{big:names[k],z:wide(names[k],3)>100?2:3,by:42,c:SUN,big2:'WINS',by2:wide(names[k],3)>100?58:63,z2:3,cheer:true,say:'WHAT HAVE YOU GOT THAT CAN BEAT '+names[k]+'?'})}}});
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),pad=l=>[...l,...Array(6).fill([120,120,120])].slice(0,6),pal=[[27,16,34],[255,255,255],...pad(a.look),...pad(b.look),...['#8f7bff','#7f69f2','#5fe0b0','#37ad82','#ff6f7d','#f2331f','#17b26a','#ffd84a','#4a35a8'].map(hex)];while(pal.length<32)pal.push([0,0,0]);
 return{frames:F,pal,names,W,H}}
function paint(ctx,r,i){const I=ctx.createImageData(W,H),F=r.frames[i];for(let k=0;k<F.length;k++){const c=r.pal[F[k]];I.data.set([c[0],c[1],c[2],255],k*4)}ctx.putImageData(I,0,0)}
// a GIF that only stores what changed. It stops for breath between frames, so the fight keeps playing while this works
async function gif(r,z=4){const w=W*z,h=H*z,out=[],s16=(b,v)=>b.push(v&255,v>>8),b=[...'GIF89a'].map(c=>c.charCodeAt(0));s16(b,w);s16(b,h);b.push(0xf4,0,0,...r.pal.flat(),0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);out.push(new Uint8Array(b));let was=null;
 for(let n=0;n<r.frames.length;n++){const F=r.frames[n],G=was?F.map((c,i)=>c==was[i]?NONE:c):F,p=[0x21,0xf9,4,5,n==r.frames.length-1?120:8,0,NONE,0,0x2c,0,0,0,0];s16(p,w);s16(p,h);p.push(0,5);was=F;let bits=0,nb=0,size=6,next=34,D=new Map(),cur=-1;const buf=[],emit=c=>{bits|=c<<nb;nb+=size;while(nb>=8){buf.push(bits&255);bits>>=8;nb-=8}};emit(32);
  for(let y=0;y<h;y++){const row=(y/z|0)*W;for(let x=0;x<w;x++){const c=G[row+(x/z|0)];if(cur<0){cur=c;continue}const k=cur*32+c,v=D.get(k);if(v!==undefined)cur=v;else{emit(cur);if(next<4096){D.set(k,next++);if(next-1==1<<size&&size<12)size++}else{emit(32);D=new Map();size=6;next=34}cur=c}}}
  emit(cur);emit(33);if(nb)buf.push(bits&255);for(let i=0;i<buf.length;i+=255){const q=buf.slice(i,i+255);p.push(q.length,...q)}p.push(0);out.push(new Uint8Array(p));if(n%2)await new Promise(q=>setTimeout(q,0))}
 out.push(new Uint8Array([0x3b]));return new Blob(out,{type:'image/gif'})}
return{stats,plan,render,paint,gif,W,H}})();
