/* Coin Pets art. Draws with fillStyle and fillRect only, so the page and the server share it. */
(function(root){
const {floor,min,max,abs,ceil}=Math,K='#1a1440';
const C=[['#ff8a3d','#d9601a','#ffc48f'],['#5fd068','#339a45','#b8f0a0'],['#ff6f9f','#cc3d71','#ffc0d4'],['#9a7bff','#6a4bd0','#d3c4ff'],['#f7f3e8','#c9bfa6','#ffffff'],['#4fc3f7','#2589bd','#b8eaff'],['#ffd23f','#d99a12','#fff0a8'],['#6b7280','#444b59','#a9b1c0']];
/* draw a pet into a 40x40 grid, then outline it */
function pet(g,ox,oy,p,o={}){const G={},[m,s,l]=o.ghost?['#ffffff','#cfd8ff','#ffffff']:o.sick?['#a9c26b','#7b9347','#d6e3a8']:C[p.col],z=o.size??1,rx=[7,9,11][z],ry=[6,8,9][z],cx=20,cy=36-ry-2,q=(x,y,c)=>{G[x+','+y]=c},b=p.body;
const inside=(x,y)=>{const a=(x-cx+.5)/rx,d=(y-cy)/ry;if(b===0)return a*a+d*d<=1;if(b===1){const k=d<0?.74:1.04;return a*a/k/k+d*d<=1}if(b===2)return abs(a)<=.9&&d<=1&&(d>-.1||a*a/.81+d*d<=1)&&!(d>.8&&(x&3)===0);if(b===3)return abs(a)<=.95&&abs(d)<=.95&&abs(a)+abs(d)<1.75;return d<=1&&(d>0?a*a+d*d<=1:abs(a)<=(1+d*.92)*1.02)};
const top=cy-ry,e=p.ear,side=(f)=>{f(1);f(-1)},X=(n,i)=>n>0?cx+i:cx-1-i;
if(e===0)side(n=>{for(let i=0;i<5;i++)for(let j=0;j<=i;j++)q(X(n,rx-2-(j)),top+i-1,j&&i>2?s:m)});
if(e===1)side(n=>{for(let i=0;i<9;i++)for(let j=0;j<3;j++)q(X(n,2+j+(z>1?1:0)),top-6+i,j===1&&i>1?s:m)});
if(e===2)side(n=>{for(const[j,i]of[[4,1],[5,0],[5,1],[6,-1],[6,0],[6,-2],[6,1],[5,2],[4,2]])q(X(n,j),top+i-1,'#fff3c4')});
if(e===3){for(let i=0;i<4;i++)q(cx,top-i,s);for(const[x,y]of[[0,-5],[1,-5],[0,-6],[1,-6],[-1,-5],[0,-4]])q(cx+x,top+y,'#ffd52e')}
if(e===4){for(const[x,y]of[[0,0],[0,-1],[1,-2],[2,-2],[3,-3],[2,-3],[1,-3],[-1,-2],[-2,-2],[-3,-3],[-2,-3]])q(cx+x,top+y,'#4fae4a')}
if(e===5)side(n=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(!((i===0||i===3)&&(j===0||j===3)))q(X(n,rx-4+j),top+i-1,i&&j===1?s:m)});
for(let y=0;y<40;y++)for(let x=0;x<40;x++)if(inside(x,y)){const a=(x-cx)/rx,d=(y-cy)/ry;q(x,y,a+d>.92?s:a+d<-1.02?l:m);if(b!==3&&a*a/.3+(d-.62)**2/.24<1)q(x,y,l)}
if(o.dirty)for(const[x,y]of[[-5,-1],[-4,-1],[-4,0],[4,2],[5,2],[4,3],[1,-4],[2,-4],[-2,4],[-1,4]])if(G[(cx+x)+','+(cy+y)])q(cx+x,cy+y,'#7b4a24');
if(!o.ghost)side(n=>{const f=o.step?n:0;for(let j=0;j<3;j++)q(X(n,3+j),36-(f>0?1:0),s)});
const out=[];for(const k in G){const[x,y]=k.split(',').map(Number);for(const[a,d]of[[1,0],[-1,0],[0,1],[0,-1]])if(!G[(x+a)+','+(y+d)])out.push([x+a,y+d])}for(const[x,y]of out)G[x+','+y]=K;
const M=o.mood||'ok',ey=cy-1,R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)q(x+i,y+j,c)};
for(const x of[cx-5,cx+3]){if(M==='sleep'||o.blink)R(x,ey+1,2,1,K);else if(M==='joy'){q(x-1,ey+1,K);q(x,ey,K);q(x+1,ey,K);q(x+2,ey+1,K)}else if(M==='dead'){q(x,ey,K);q(x+2,ey,K);q(x+1,ey+1,K);q(x,ey+2,K);q(x+2,ey+2,K)}else{R(x,ey-1,2,3,K);q(x,ey-1,'#fff');if(M==='sad')R(x<cx?x-1:x+1,ey-3,2,1,K)}}
if(M==='eat')R(cx-2,ey+3,4,o.step?3:1,K);else if(M==='sad'||M==='dead'){R(cx-1,ey+3,2,1,K);q(cx-2,ey+4,K);q(cx+1,ey+4,K)}else if(M==='joy'){R(cx-2,ey+3,4,1,K);R(cx-1,ey+4,2,1,'#ff5c8a')}else{q(cx-2,ey+3,K);q(cx+1,ey+3,K);R(cx-1,ey+4,2,1,K)}
if(M!=='sad'&&M!=='dead'){R(cx-8+(z?0:1),ey+2,2,1,'#ff7d9c');R(cx+6-(z?0:1),ey+2,2,1,'#ff7d9c')}
for(const k in G){const[x,y]=k.split(',').map(Number);g.fillStyle=G[k];g.fillRect(ox+x,oy+y,1,1)}}
const bits=(g,x,y,a,m)=>a.forEach((r,j)=>[...r].forEach((c,i)=>{if(m[c]){g.fillStyle=m[c];g.fillRect(x+i,y+j,1,1)}}));
const POO=['...kk...','..kbbk..','.kbbbbk.','.kbbbbk.','kbbdbbbk','kbbbbbbk','.kkkkkk.'],MEAT=['..kkkk..','.krrrrk.','krrlrrrk','krrrrrrk','.krrrrk.','..kkkwk.','....kwwk','.....kk.'],HEART=['.k.k.','krkrk','krrrk','.krk.','..k..'],COL={k:K,b:'#8a5527',d:'#5e3614',r:'#ff4d5e',l:'#ffb3bb',w:'#fff'};
const FT={};for(const[c,h]of Object.entries({'%':'2313086462','!':'00005F0000','$':'242A7F2A12','+':'08083E0808','-':'0808080808','.':'0060600000','?':'0201510906','>':'0041221408','0':'3E5149453E','1':'00427F4000','2':'4261514946','3':'2141454B31','4':'1814127F10','5':'2745454539','6':'3C4A494930','7':'0171090503','8':'3649494936','9':'064949291E',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543'}))FT[c]=h.match(/../g).map(x=>parseInt(x,16));
const TH=[['#1fb8aa','#ffe45c','#ff5c4d','#ff9a4d',K],['#ff6fa5','#ffffff','#ffd52e','#6bd673',K],['#ffd52e','#3d7bff','#ff5c8a','#ff86ae',K],['#b5ec4b','#7a55f0','#ff6fa5','#b49cff',K],['#ff5340','#fff1cf','#ffd52e','#86d8ff',K],['#ffffff','#ff5c5c','#4a7bff','#5ccbf8',K],['#3d5bff','#ff5c8a','#ffd52e','#ffd23f',K],['#ff8f2e','#2b2f55','#7ff0c0','#3b4066','#ffffff']];
const eggAt=(c,cx,cy,col,crack,sh)=>{const f=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};for(let y=0;y<26;y++){const r=floor(Math.sqrt(max(0,1-((y-15)/(y<15?15.5:10.8))**2))*11);f(cx-r-1+sh,cy+y,r*2+2,1,K);if(r>0&&y<25&&y>0){f(cx-r+sh,cy+y,r*2,1,(y+3)%9<4?C[col][0]:'#fffaf0');f(cx+floor(r*.55)+sh,cy+y,r-floor(r*.55),1,(y+3)%9<4?C[col][1]:'#e9dcc0')}}if(crack)for(let i=0;i<21;i++)f(cx-10+i+sh,cy+11+[0,1,2,1][i%4],1,crack,K)};
const HR=['.kk.kk.','kkkkkkk','kkkkkkk','.kkkkk.','..kkk..','...k...'];
const text=(g,s,x,y,c=K,al=0,z=1)=>{s=String(s).toUpperCase();if(al)x-=al===1?floor((s.length*6-1)*z/2):(s.length*6-1)*z;g.fillStyle=c;for(const ch of s){(FT[ch]||[]).forEach((b,i)=>{for(let j=0;j<8;j++)if(b>>j&1)g.fillRect(x+i*z,y+j*z,z,z)});x+=6*z}};
const plain=s=>[...String(s||'').toUpperCase()].filter(c=>FT[c]||c===' ').join('').trim()||'COIN';
const MOOD={calm:'Calm',happy:'Happy',hyper:'Hyper',sleepy:'Sleepy',sad:'Sad',hungry:'Hungry',dirty:'Dirty',scared:'Scared',sick:'Sick',ghost:'Ghost'},BAD=['ghost','sick','hungry','dirty','scared'];
const BGS={sleepy:'#262a5e',ghost:'#bfc4d2'},GRASS={sleepy:'#363c78',ghost:'#a9aec0'},FACE={ghost:'dead',sleepy:'sleep',happy:'joy',hyper:'joy',calm:'ok'};
/* a pet standing in its little 40x40 room; f counts animation frames */
function scene(x,p,q,f=0,still=true){const hop=still?0:q.mood==='hyper'?(f%2)*4:q.mood==='sleepy'?0:f%2,o=q.mood==='scared'&&!still?f%2:0;x.fillStyle=BGS[q.mood]||'#dfeac6';x.fillRect(0,0,40,40);x.fillStyle=GRASS[q.mood]||'#c5d8a0';x.fillRect(0,33,40,7);
pet(x,o,-hop,p,{size:min(2,q.size),mood:FACE[q.mood]||'sad',ghost:q.mood==='ghost',sick:q.mood==='sick',dirty:q.mood==='dirty',step:f%2,blink:!still&&f%9===0&&q.mood==='calm'});
if(q.mood==='dirty')bits(x,1,32,POO,COL);if(q.mood==='hungry')bits(x,31,2,MEAT,COL);if(q.mood==='happy')bits(x,33,3,HEART,COL);if(q.mood==='sick'){x.fillStyle='#e0321f';x.fillRect(33,2,2,6);x.fillRect(31,4,6,2)}if(q.mood==='sleepy'){x.fillStyle='#fff';x.fillRect(32,3,4,1);x.fillRect(34,4,1,1);x.fillRect(33,5,1,1);x.fillRect(32,6,4,1)}}
/* a look is three digits: body, ears, color */
const fromLook=s=>({body:+s[0]%5,ear:+s[1]%6,col:+s[2]%8}),toLook=p=>`${p.body}${p.ear}${p.col}`;
const lookOf=id=>{const h=[...id].reduce((h,c)=>h*31+c.charCodeAt()>>>0,7);return`${h%5}${(h>>>4)%6}${(h>>>9)%8}`};
root.PetArt={C,TH,FT,K,POO,MEAT,HEART,COL,HR,MOOD,BAD,FACE,pet,bits,text,plain,eggAt,scene,fromLook,toLook,lookOf};if(typeof module!=='undefined')module.exports=root.PetArt;
})(typeof globalThis!=='undefined'?globalThis:this);
