// The last computer's desktop: icons, windows you can drag, stack and close, and a bar of what is open.
const ICON=(()=>{const P='#e6fbe6',I='#04190f',G='#1fe065',D={
 chat:[[I,1,2,14,10],[P,2,3,12,8],[I,4,12,3,1],[I,4,13,2,1],[I,4,14,1,1],[I,4,5,8,1],[I,4,7,8,1],[I,4,9,5,1]],
 control:[[I,5,0,6,5],[G,6,1,4,3],[I,7,5,2,4],[I,2,9,12,6],[P,3,10,10,4],[I,4,11,3,2],[I,10,11,2,2]],
 folder:[[I,1,2,7,2],[I,1,3,14,11],[P,2,3,5,1],[P,2,5,12,8]],
 coins:[[I,1,2,7,2],[I,1,3,14,11],[P,2,3,5,1],[P,2,5,12,8],[I,6,6,4,6],[I,5,7,6,4],[G,6,7,4,4],[I,7,8,2,2]],
 news:[[I,1,2,14,12],[P,2,3,12,10],[I,3,4,10,2],[I,3,7,4,5],[I,8,7,5,1],[I,8,9,5,1],[I,8,11,5,1]],
 text:[[I,3,1,10,14],[P,4,2,8,12],[I,5,4,6,1],[I,5,6,6,1],[I,5,8,6,1],[I,5,10,4,1]],
 sheet:[[I,1,2,14,12],...[0,1,2].flatMap(y=>[0,1,2].map(x=>[y||x?P:G,2+x*4+(x>1?1:0),3+y*4,x>1?3:4-1,3]))],
 trash:[[I,6,1,4,2],[I,2,3,12,2],[I,3,5,10,10],[P,4,5,8,9],[I,5,6,1,7],[I,7,6,2,7],[I,10,6,1,7]],
 settings:[[I,1,2,14,12],[P,2,3,12,10],[I,3,5,10,1],[I,3,8,10,1],[I,3,11,10,1],[I,5,4,2,3],[I,10,7,2,3],[I,7,10,2,3]]},o={};
 for(const k in D){const c=canvas(16),x=c.getContext('2d');for(const[f,a,b,w,h]of D[k]){x.fillStyle=f;x.fillRect(a,b,w,h)}o[k]=c.toDataURL()}
 // the four bots, ten by ten
 const F={MOTHER:'.########.#........##.##..##.##........##.##..##.##..##..##.#........#.########....####...##########',BISCUIT:'..######...########.##########.########..#.####.#..########..##.##.##..###..###..########..########.',AUDIT:'########..#......#..#.####.#..#......#..########..#.#..#.#..########..#.#..#.#..########............',NULL:'##..####.##.....#..#..#....#.##..#......#..##.##.........#..#..#.#..##...#....#..#..#..#.#.###..##.#'};
 for(const k in F){const c=canvas(12),x=c.getContext('2d');x.fillStyle=P;x.fillRect(0,0,12,12);x.fillStyle=I;[...F[k]].forEach((q,i)=>q=='#'&&x.fillRect(1+i%10,1+(i/10|0),1,1));o[k]=c.toDataURL()}return o})();

const OS=(()=>{const $=s=>document.querySelector(s),desk=$('#desk'),tasks=$('#tasks'),wins=new Map,el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};let z=1,n=0;
 const wide=()=>innerWidth>=760,top=()=>[...wins.values()].sort((a,b)=>b.z-a.z)[0];
 function front(id){const w=wins.get(id);if(!w)return;w.z=++z;w.el.style.zIndex=z;for(const q of wins.values()){q.el.classList.toggle('front',q==w);q.task.setAttribute('aria-pressed',q==w)}}
 function close(id){const w=wins.get(id);if(!w)return;w.end&&w.end();w.el.remove();w.task.remove();wins.delete(id);const t=top();if(t)front(t.id);OS.onchange&&OS.onchange()}
 function place(w,x,y){const mx=Math.max(0,desk.clientWidth-w.el.offsetWidth),my=Math.max(0,desk.clientHeight-w.el.offsetHeight);w.x=Math.max(0,Math.min(mx,x));w.y=Math.max(0,Math.min(my,y));w.el.style.left=w.x+'px';w.el.style.top=w.y+'px'}
 // build(body) fills the window; at 'right' it sits beside the icons at full height
 function open(id,title,build,{width=440,right=false,end}={}){if(wins.has(id)){front(id);return wins.get(id)}
  const w={id,build,end,z:0,el:el('section','win'+(right?' tall':'')),task:el('button','',title)};w.el.setAttribute('role','dialog');w.el.setAttribute('aria-label',title);w.el.style.width=width+'px';
  const bar=el('div','tb'),x=el('button','shut');w.title=el('b','',title);x.setAttribute('aria-label','Close '+title);x.type='button';bar.append(w.title,x);w.body=el('div','body');w.el.append(bar,w.body);desk.append(w.el);tasks.append(w.task);wins.set(id,w);build(w.body);
  x.onclick=()=>close(id);w.task.onclick=()=>front(id);w.el.addEventListener('pointerdown',()=>front(id),true);
  let d=null;bar.onpointerdown=e=>{if(!wide()||e.target==x)return;d=[e.clientX-w.x,e.clientY-w.y];bar.setPointerCapture(e.pointerId)};bar.onpointermove=e=>{if(d)place(w,e.clientX-d[0],e.clientY-d[1])};bar.onpointerup=bar.onpointercancel=()=>d=null;
  if(right)place(w,1e5,0);else{const k=n++%6;place(w,230+k*34,14+k*30)}front(id);OS.onchange&&OS.onchange();return w}
 const refresh=id=>{const w=wins.get(id);if(w){const s=w.body.scrollTop;w.body.textContent='';w.build(w.body);w.body.scrollTop=s}};
 function icons(to,list){const g=el('div','icons');for(const[src,name,act,sub]of list){const b=el('button','file');b.type='button';if(typeof src=='string'){const i=el('img');i.src=src;i.alt='';b.append(i)}else b.append(src);b.append(el('span','',name));if(sub){const s=el('small',sub[1]||'',sub[0]);if(sub[2])s.dataset.pct=sub[2];b.append(s)}b.onclick=act;g.append(b)}to.append(g);return g}
 addEventListener('resize',()=>wins.forEach(w=>place(w,w.el.classList.contains('tall')?1e5:w.x,w.y)));
 return{open,close,front,refresh,icons,el,top:()=>top()?.id,has:id=>wins.has(id),title:(id,t)=>{const w=wins.get(id);if(w&&w.title.textContent!=t){w.title.textContent=t;w.task.textContent=t}},each:f=>wins.forEach(f)}})();
