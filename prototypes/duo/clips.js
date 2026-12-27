// the two things people post: a slot-machine reveal, and the whole argument
const Clips=(()=>{const P=Parts,G=P.Grid,INK=P.INK,WH='#ffffff';
const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71122',8:'75757',9:'75716','!':'22202','?':'61202',"'":'22000','.':'00002',',':'00024','-':'00700',':':'02020',$:'36763'},BIG={M:[5,[17,27,21,17,17]],W:[5,[17,17,21,27,17]],N:[4,[9,13,11,9,9]]};
const gl=c=>BIG[c]||[3,F[c]?[...F[c]].map(Number):[0,0,0,0,0]],wide=(t,z)=>[...t].reduce((a,c)=>a+(gl(c)[0]+1)*z,-z);
const up=t=>t.toUpperCase().normalize('NFD').replace(/[’‘]/g,"'").replace(/[^A-Z0-9 !?'.,$:-]/g,'');
function text(g,t,x,y,z,c,edge){const go=(dx,dy,k)=>{let X=x;for(const ch of t){const[w,q]=gl(ch);for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(q[j]>>(w-1-i)&1)g.r(X+i*z+dx,y+j*z+dy,z,z,k);X+=(w+1)*z}};if(edge)for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,2],[0,2],[-1,2]])go(a,b,INK);go(0,0,c)}
const mid=(g,t,y,z,c,e)=>{while(z>1&&wide(t,z)>g.w-6)z--;text(g,t,Math.round((g.w-wide(t,z))/2),y,z,c,e)};
function wrap(t,max){const L=[''];for(const w of up(t).split(/\s+/)){const n=(L.at(-1)+' '+w).trim();if(wide(n,1)>max&&L.at(-1))L.push(w);else L[L.length-1]=n}return L}
// three reels spin, then each person's part lands
function reveal(ps,who,name){const W=108,H=140,out=[],land=[14,24,34],r=P.rng(ps[0].seed+ps[2].seed*3),col=['#8f6bff','#ff9ed2','#ffc03a'],HT=[40,24,20],TOP=[0,40,64];
 for(let t=0;t<78;t++){const g=new G(W,H),done=t>=40;g.r(0,0,W,H,done?'#ffe9a8':'#d9ceff');if(done)for(let y=0;y<112;y++)for(let x=0;x<W;x++)if(Math.floor(Math.atan2(y-66,x-54)/Math.PI*9+t*.06)&1)g.p(x,y,'#ffdc7a');g.r(0,112,W,28,INK);
  if(!done){land.forEach((L,k)=>g.r(19,20+TOP[k],70,HT[k],t>=L?WH:col[k]));const now=[0,1,2].map(k=>t>=land[k]?ps[k]:{kind:P.pick(r,P.kinds[k]),seed:1+Math.floor(r()*40)});g.put(P.whole(now,0,land.map(L=>t==L?-3:0)),22,17);for(const y of[60,84])g.r(19,y,70,1,INK);mid(g,'THREE PEOPLE. ONE BODY.',7,1,INK)}
  else{const d=t-40,j=d<4?[-6,3,-2,1][d]:0;g.r(34,108,40,3,'#d9b45a');g.put(P.whole(ps,d),22,22+j)}
  const L=[0,1,2].filter(k=>t>=land[k]);if(!done&&L.length){const k=L.at(-1);mid(g,up(P.WHAT[k]+' by '+who[k]),122,1,WH)}if(done){mid(g,up(name),116,2,'#ffd84a');mid(g,'WHAT WOULD YOU ADD?',130,1,WH)}out.push(g)}
 return{frames:out,W,H,hold:120}}
const bg='#ffffff';
function row(o,b,t,x={}){return[P.bot(P.BOTS[0],{...o,blink:t%23==22}),P.bot(P.BOTS[1],{...b,blink:t%29==28})]}
// the argument, line by line, then the winner's drawing
function fight(word,lines,win,ps,name,lose){const W=108,H=158,out=[],L=lines.slice(0,6);let T=0;
 const base=(o,b)=>{const g=new G(W,H);g.r(0,0,W,H,bg);const[a,c]=row(o,b,T);g.put(a,6,16+(o.talk?-(T>>1&1):0));g.put(c,W-32,16+(b.talk?-(T>>1&1):0));mid(g,up('SOMEBODY SAID '+word).slice(0,30),5,1,INK);T++;return g};
 L.forEach((l,i)=>{const q=wrap(l.t,82),h=q.length*8+7,full=i==L.length-1?14:11;for(let f=0;f<full;f++){const me=l.w,g=base({mood:i>1?'mad':'',talk:me==0&&f<8&&f%4<2},{mood:i>1?'mad':'',talk:me==1&&f<8&&f%4<2});
  const pr=L[i-1];if(pr){const p=wrap(pr.t,82),y=136-h-(p.length*8+7);box(g,pr.w,y,p)}box(g,me,142-h+(f==0?4:0),q);out.push(g)}});
 for(let f=0;f<44;f++){const g=new G(W,H);g.r(0,0,W,H,win?'#c9dcff':'#ffd3c2');for(let y=0;y<134;y++)for(let x=0;x<W;x++)if(Math.floor(Math.atan2(y-70,x-54)/Math.PI*9+f*.06)&1)g.p(x,y,win?'#b4cdff':'#ffc3ad');g.put(P.whole(ps,f),22,26+(f<4?[-6,3,-2,1][f]:0));mid(g,win?'BLUE WON.':'ORANGE WON.',5,2,INK);g.r(0,132,W,26,INK);mid(g,up(name),136,2,'#ffd84a');mid(g,"WHO'S RIGHT?",149,1,WH);const s=P.bot(P.BOTS[1-win],{mood:'sad',drip:f});g.put(s,win?-4:W-22,106);out.push(g)}
 return{frames:out,W,H,hold:140};
 function box(g,w,y,q){const m=Math.max(...q.map(s=>wide(s,1)))+10,h=q.length*8+4,x=w?W-m-4:4;g.r(x+1,y,m-2,h,w?'#a9c4ff':'#ffb79f');g.r(x,y+1,m,h-2,w?'#a9c4ff':'#ffb79f');q.forEach((s,i)=>text(g,s,x+5,y+4+i*8,1,INK))}}
async function gif(r,z=4){const w=r.W*z,h=r.H*z,ids=new Map(),pal=[],out=[],s16=(b,v)=>b.push(v&255,v>>8);const near=c=>{if(ids.has(c))return ids.get(c);const n=parseInt(c.slice(1),16),v=[n>>16,n>>8&255,n&255];let i;if(pal.length<255){i=pal.length;pal.push(v)}else{let b=1e9;pal.forEach((q,k)=>{const d=(q[0]-v[0])**2+(q[1]-v[1])**2+(q[2]-v[2])**2;if(d<b){b=d;i=k}})}ids.set(c,i);return i};
 // colours from the last frame first, so the finished creature always gets its own
 r.frames.at(-1).g.forEach(near);const FR=r.frames.map(g=>Uint8Array.from(g.g,near));while(pal.length<256)pal.push([0,0,0]);
 const b=[...'GIF89a'].map(c=>c.charCodeAt(0));s16(b,w);s16(b,h);b.push(0xf7,0,0,...pal.flat(),0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);out.push(new Uint8Array(b));let was=null;
 for(let n=0;n<FR.length;n++){const A=FR[n],D=was?A.map((c,i)=>c==was[i]?255:c):A,p=[0x21,0xf9,4,5,n==FR.length-1?r.hold:9,0,255,0,0x2c,0,0,0,0];s16(p,w);s16(p,h);p.push(0,8);was=A;let bits=0,nb=0,size=9,next=258,M=new Map(),cur=-1;const buf=[],emit=c=>{bits|=c<<nb;nb+=size;while(nb>=8){buf.push(bits&255);bits>>>=8;nb-=8}};emit(256);
  for(let y=0;y<h;y++){const o=(y/z|0)*r.W;for(let x=0;x<w;x++){const c=D[o+(x/z|0)];if(cur<0){cur=c;continue}const k=cur*256+c,v=M.get(k);if(v!==undefined)cur=v;else{emit(cur);if(next<4096){M.set(k,next++);if(next-1==1<<size&&size<12)size++}else{emit(256);M=new Map();size=9;next=258}cur=c}}}
  emit(cur);emit(257);if(nb)buf.push(bits&255);for(let i=0;i<buf.length;i+=255){const q=buf.slice(i,i+255);p.push(q.length,...q)}p.push(0);out.push(new Uint8Array(p));if(n%2)await new Promise(q=>setTimeout(q,0))}
 out.push(new Uint8Array([0x3b]));return new Blob(out,{type:'image/gif'})}
return{reveal,fight,gif}})();
