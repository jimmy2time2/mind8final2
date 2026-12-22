{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KEY='stamp-field-1',START=10;if(calm)U.sway.value=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),wide=()=>innerWidth>=760;
let me={sol:START,paid:0,log:[]},coins=[],now=0,job=null,hushed=false,drag={x:0,z:0};
const words=c=>c.state=='bloom'?'made it':c.state=='dead'?'dead':c.att>1?'climbing fast':c.quiet>9?'fading':'trading',moved=c=>Math.round((worth(c)/27.96-1)*100),pct=n=>(n>0?'up ':n<0?'down ':'')+Math.abs(n)+'%';

/* ---- the coins the bots have sent. They only ever appear on a screen. ---- */
const art=(c,size)=>{const o=canvas(size);if(c.ops)drawPrint(o,{ops:c.ops,name:c.name,note:'$'+c.tick});else if(c.k!=null)drawPrint(o,c.k);else{const x=o.getContext('2d');x.fillStyle=PAPER;x.fillRect(0,0,size,size);if(c.im?.complete)x.drawImage(c.im,size*.1,size*.1,size*.8,size*.8)}return o};
let lastSave=0;function save(){try{localStorage.setItem(KEY,JSON.stringify({me,mine:coins.slice(-40).map(({im,...c})=>c)}))}catch{}}
function market(dt){for(const c of coins){const was=c.state;step(c,dt);if(c.state!=was){if(c.state=='bloom')queue.push(['BISCUIT',`$${c.tick} made it! It really made it!`]);else queue.push(['AUDIT',`$${c.tick} is dead. Add it to the list.`]);save()}}}

/* ---- sound ---- */
let ac;function beep(f){try{if(hushed||!ac)return;f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='square';o.frequency.value=q;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch{}}
addEventListener('pointerdown',()=>{try{ac=ac||new AudioContext;ac.resume()}catch{}});

/* ---- the conversation. It lives in the Chat window, and small on the machine when you stand in the field ---- */
const termEl=$('#term'),app=$('#chatapp'),idea=$('#idea'),log=$('#log'),queue=[];let term=false,termT=9,line=null,gap=1.2,idleN=0,waiting=false,auto=1e9,bag=[],last='';
const tag=OS.el,coinLine=id=>{const c=coins.find(c=>c.id==id);return c?`$${c.tick} sent to Pump.fun (practice).`:'A coin was sent.'};
function follow(f){const end=log.scrollHeight-log.scrollTop-log.clientHeight<90;f();if(end)log.scrollTop=log.scrollHeight}
function entry(who,text){if(who=='@'){const c=coins.find(c=>c.id==text);if(c)return card(c).el;who='·';text=coinLine(text)}const you=who=='YOU'||who=='>',p=tag('p',you?'you':who=='·'?'sys':'');if(who!='·')p.append(tag('b','',you?'YOU':who),' ');p.append(text);return p}
function add(who,text){me.log.push([who,text]);if(me.log.length>60)me.log.shift();last=who=='@'?coinLine(text):who=='·'?text:who.replace('>','YOU')+': '+text;follow(()=>{log.append(entry(who,text));while(log.children.length>60)log.firstChild.remove()});if(who=='YOU'||who=='>')log.scrollTop=log.scrollHeight}
const futures=c=>(c.fut||[]).map(([p,t],i)=>`<div class="fu${i?'':' top1'}"><b>${p}%</b><span>${esc(t)}<i style="width:${Math.min(100,p)}%"></i></span></div>`).join(''),
 story1=c=>c.news?`<h3>${c.fake?'Not real news':'Today, back then'}</h3><p>${esc(c.news)}${c.url?` <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.src||'Read it')}</a>`:''}</p>`:'';
// a coin arriving in the chat: news, futures, then the picture, as the bots work
function card(c){const el=tag('article','card');el.innerHTML=`<div>${story1(c)}</div><div><h3>By 2126</h3>${futures(c)}</div><button type="button" ${c.id?`data-c="${esc(c.id)}"`:'disabled'}><canvas width="560" height="560"></canvas><span>${esc(c.name)}</span><small>$${esc(c.tick)}</small></button>`;
 const fut=el.children[1],pic=el.children[2],x=pic.firstChild.getContext('2d'),draw=o=>x.drawImage(art(o,560),0,0);if(!c.news)fut.hidden=true;if(c.id){if(c.im&&!c.im.complete)c.im.addEventListener('load',()=>draw(c));draw(c)}return{el,draw,stage(s){fut.hidden=s<1;pic.hidden=s<2}}}
log.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)coinWin(b.dataset.c)});
const fill=s=>{const L=coins.filter(c=>c.state!='dead').sort((a,b)=>worth(b)-worth(a)),t=L[0],d=coins.filter(c=>c.state=='dead').pop();if(s.includes('{D}')&&!d||s.includes('{T}')&&!t)return null;return s.replace('{T}',t&&'$'+t.tick).replace('{P}',t&&pct(moved(t))).replace('{D}',d&&'$'+d.tick)};
const HELLO=[['MOTHER','You came back.'],['BISCUIT','I told you they would!'],['AUDIT','You told us nothing of the kind.']];
function chatter(dt){if(job&&job.show)return;if(line){line.t+=dt;if(line.t<line.s.length/30+1.3)return;line=null;gap=queue.length?.4:mine()?25:6}
 gap-=dt;if(gap>0||waiting)return;if(held()){const c=queue.filter(q=>q[0]=='COMPUTER');queue.length=0;if(!c.length)return;queue.push(...c)}
 if(!queue.length){if(!bag.length)bag=IDLE.map((_,i)=>i).sort(()=>Math.random()-.5);const s=(idleN++?IDLE[bag.pop()]:HELLO).map(([w,t])=>[w,fill(t)]);me.met=1;if(s.some(x=>!x[1]))return;queue.push(...s)}
 const[w,s]=queue.shift();line={w,s,t:0};add(w,s);beep([{MOTHER:220,BISCUIT:520,AUDIT:330,NULL:110}[w]||160])}

function drawTerm(){if(tale){omen();return}const m=line?Math.min(line.s.length,Math.floor(line.t*7.5)*4):0,L=me.log.slice(-9).map(l=>l[0]=='@'?['·',coinLine(l[1])]:[...l]);if(line&&m<line.s.length)for(let i=L.length-1;i>=0;i--)if(L[i][1]==line.s){L[i]=[line.w,line.s.slice(0,m)];break}
 const busy=job?'Searching the news'+'.'.repeat(Math.floor(now*2)%4):'';screen([me.log.length,(L.at(-1)||'')[1],m,busy].join('|'),()=>screenChat(L,{busy,size:52}))}

/* ---- two ways in: chat, or sole control. Each has its price ---- */
const held=()=>(me.ctl||0)>Date.now(),talking=()=>(me.chat||0)>Date.now(),mine=()=>held()||talking(),clock=t=>{const l=Math.max(0,Math.ceil((t-Date.now())/1000));return Math.floor(l/60)+':'+String(l%60).padStart(2,'0')};
const type=()=>{if(OS.has('chat'))OS.front('chat'),idea.focus({preventScroll:true})};
function enter(){if(term)return;term=true;termT=0;document.body.classList.add('term');size();glass();if(wide()&&!OS.has('chat'))chatWin()}
function leave(){term=false;termT=0;idea.blur();document.body.classList.remove('term');cv.focus({preventScroll:true})}
// the frame and the glass are redrawn for the space there is, also above a phone's keyboard
let glassKey='',glassT=0;function glass(){const w=termEl.clientWidth,h=termEl.clientHeight,k=w+','+h;if(!term||k==glassKey)return;glassKey=k;const g=drawGlass($('#glass'),w,h);for(const i in g)termEl.style.setProperty('--'+i,g[i].toFixed(1)+'px');termEl.classList.toggle('short',!wide()&&h<520);OS.fit();log.scrollTop=log.scrollHeight}
const vv=self.visualViewport,size=()=>{clearTimeout(glassT);glassT=setTimeout(glass,120);if(vv){termEl.style.height=vv.height+'px';termEl.style.top=vv.offsetTop+'px'}};vv?.addEventListener('resize',size);vv?.addEventListener('scroll',()=>{termEl.style.top=vv.offsetTop+'px'});
const txt=(e,t)=>{if(e.textContent!=t)e.textContent=t};let shown='';
function chatMode(){const m=held()?'control':talking()?'chat':'watch';if(m==shown)return;shown=app.dataset.m=m;txt($('#send'),m=='control'?'Make':'Send');idea.placeholder=m=='control'?'Your idea':'Say something';idea.setAttribute('aria-label',idea.placeholder);log.scrollTop=log.scrollHeight}
let pt=0;function tick(dt){chatMode();if(!term)return;const left=held()?'Control '+clock(me.ctl):talking()?'Chat '+clock(me.chat):'';txt($('#timer'),left);txt($('#bal'),'◎'+me.sol.toFixed(2));$('#send').disabled=waiting||held()&&!!job;$('#order').disabled=waiting;
 const dots='.'.repeat(1+Math.floor(now*2.5)%3);txt($('#typing'),waiting?(held()?'Working':'The bots are reading')+dots:job?job.show?'':(held()?'Making your coin. The clock is stopped':'The bots are searching today’s news')+dots:queue.length&&!(held()&&queue[0][0]!='COMPUTER')?queue[0][0]+' is typing'+dots:'');
 const st=$('#strip');st.hidden=OS.top()=='chat'||wide()&&OS.seen('chat');if(!st.hidden)txt(st.firstChild,last);
 if((pt+=dt)>1){pt=0;for(const e of document.querySelectorAll('[data-pct]')){const c=coins.find(c=>c.id==e.dataset.pct);if(c){txt(e,state(c));e.className=mood(c)}}}}
const state=c=>c.state=='dead'?'dead':c.state=='bloom'?'made it':pct(moved(c)),mood=c=>c.state=='dead'?'dead':'';

const NOAI={none:'No AI here. Open this page in Claude to talk.',not_granted:'The AI needs your OK first. Try again and allow it.',rate_limited:'Too much static. Wait a minute, then try again.'};
const coinList=()=>coins.slice(-4).map(c=>`$${c.tick} (${c.name}, ${words(c)}, ${pct(moved(c))})`).join(', '),history=()=>me.log.slice(-11,-1).map(([a,b])=>a=='@'?['·',coinLine(b)]:a=='>'?['HUMAN',b]:[a,b]);
function buy1(kind){const ctl=kind=='control';if(held()||talking()&&!ctl){enter();chatWin();type();return}const n=ctl?CONTROL:CHAT;if(me.sol<n){enter();walletWin(n);return}
 me.sol-=n;me.paid+=n;me.fee=n;me.used1=0;me.was=kind;me.chat=ctl?0:Date.now()+CHAT_MIN*6e4;me.ctl=ctl?Date.now()+CONTROL_MIN*6e4:0;if(ctl&&job){job.ac.abort();job.card?.el.remove();job=null;scr=''}queue.length=0;line=null;gap=0;
 if(ctl){beep([110,220,440,880]);queue.push(['COMPUTER','Bots locked out. They will make what you tell them to. What is your idea?'])}else{beep([520,780]);queue.push(['BISCUIT','A human! Hello! Say something!'])}if(auto>1e8&&auto<1e10)auto=120;save();enter();OS.close('control');chatWin();chatMode();type()}
$('#desk').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b)buy1(b.dataset.buy);if(e.target.closest('[data-intro]'))play()});
function ended(){const w=me.was;me.was='';queue.length=0;line=null;gap=.4;if(w=='control')queue.push(['MOTHER','We’re back. What did they make us draw?'],['AUDIT','I would rather not say.'],['BISCUIT','I liked it!']);else queue.push(['MOTHER','Time’s up. The line is closing.'],['BISCUIT','Bye! Come back!']);save()}
// if the very first try fails, the visit is cancelled and paid back
function failed(why,msg){if(!me.used1&&me.fee&&mine()){me.sol+=me.fee;me.paid-=me.fee;me.fee=0;me.ctl=me.chat=0;me.was='';why+=' Your SOL is back.';save()}add('·',why);if(!idea.value)idea.value=msg}
async function send(msg){const c=held();add(c?'>':'YOU',msg);queue.length=0;line=null;waiting=true;let r,err;try{r=await talk(c?COMMAND:TALK,msg,history(),coinList())}catch(e){err=e&&e.code||'x'}waiting=false;gap=0;
 if(c!=held())return;const say=r?r.say.filter(s=>c==(s[0]=='COMPUTER')):[];if(err||!say.length){failed(NOAI[err]||'The signal dropped. Try again.',msg);return}me.used1=1;queue.push(...say)}
$('#ask').onsubmit=e=>{e.preventDefault();const m=idea.value.trim(),c=held();if(!m||waiting||!mine()||c&&job)return;idea.value='';if(c){add('>',m);queue.length=0;line=null;gap=0;queue.push(['COMPUTER','Order accepted. The bots have no choice.']);make(m)}else send(m)};
$('#order').onclick=()=>{const m=idea.value.trim();if(!m||waiting||!held()){idea.focus();return}idea.value='';send(m)};

/* ---- the bots make a coin: today's news, three futures, a picture of the likeliest ---- */
function make(topic=''){if(job)return;const j=job={topic,s:0,st:0,shown:0,acc:0,show:false,ac:new AbortController};if(!topic)queue.push(...LOOK);
 const no=m=>{if(job!=j)return;job=null;if(topic)failed(m,topic)},go=d=>{if(job!=j)return;if(!/^ok\b/i.test(d.check)){if(topic)me.used1=1;no('That one can’t be sent: '+(d.check||'it broke a rule')+'. Try another idea.');if(!topic)auto=60;return}j.d=d;d.fake=j.fake;j.show=true;line=null;queue.length=0;j.card=card(d);j.card.stage(0);follow(()=>log.append(j.card.el));beep([700,900])};
 invent(topic,me.used||[],()=>{},j.ac.signal).then(go,e=>{if(job!=j)return;const c=e&&e.code;if(!topic&&(c=='none'||c=='nonews')&&!me.reh){me.reh=1;j.fake=true;go({src:'',url:'',check:'ok',...REHEARSAL[Math.floor(Math.random()*REHEARSAL.length)]});return}if(!topic)auto=1e11;no(NOAI[c]||'The signal broke up. Try again.')});
 setTimeout(()=>{if(job==j&&!j.show){j.ac.abort();no('The signal took too long. Try again.')}},240000)}
let scr='';const screen=(k,f)=>{if(k!=scr){scr=k;f()}};
function work(dt){const j=job,d=j.d;if(!j.show)return;j.st+=dt;const e=j.st,next=()=>{j.s++;j.st=0;follow(()=>j.card.stage(j.s))};
 if(j.s==0){screen('news'+d.news,()=>screenText(j.fake?'REHEARSAL':'TODAY, BACK THEN',d.news,46));if(e>3.5)next()}
 else if(j.s==1){screen('fut'+d.news,()=>screenText('BY 2126',d.fut.map(f=>f[0]+'% '+f[1]).join('\n'),40));if(e>4)next()}
 else{const n=d.ops.length;if((j.acc+=dt)>.14&&j.shown<n){j.acc=0;j.shown++;if(j.shown%3==0)beep([500+j.shown*9]);j.st=0;j.card.draw({...d,ops:d.ops.slice(0,j.shown)})}screen('art'+j.shown,()=>screenArt({ops:d.ops.slice(0,j.shown)},d.name,d.tick,d.fut[0]?d.fut[0][0]+'% likely':''));
  if(j.shown>=n&&e>(term?1:5)){let t=(d.tick||d.name.toUpperCase().replace(/[^A-Z0-9]/g,'')||'MEME').slice(0,7);if(coins.some(c=>c.state!='dead'&&c.tick==t))t=t.slice(0,6)+'2';
   const c=newCoin({name:d.name,tick:t,line:d.line,ops:d.ops,news:d.news,src:d.src,url:d.url,fut:d.fut,fake:j.fake,by:j.topic?PURSE.short():''});coins.push(c);coins=coins.slice(-40);OS.refresh('coins');OS.refresh('news');me.used=[...(me.used||[]),d.news].slice(-12);if(j.topic)me.used1=1;follow(()=>{j.card.el.remove();add('@',c.id)});if(held())queue.push(['COMPUTER',`$${t} is out. Next idea?`]);else queue.push(...TELLS.slice(0,1).map(([w,s])=>[w,s.replace('{X}',t)]),...(d.say||[]),TELLS[1]);gap=.6;job=null;scr='';beep([520,660,880]);if(auto<1e10)auto=600;save()}}}

/* ---- what is on the desktop ---- */
const thumb=(c,n=160)=>{const o=canvas(n);o.getContext('2d').drawImage(art(c,n*2),0,0,n,n);return o},note=(id,title,html,o)=>OS.open(id,title,b=>{b.innerHTML=html},o);
const chatWin=()=>{OS.open('chat','Chat',b=>b.append(app),{width:440,right:true,end:()=>$('#attic').append(app)});log.scrollTop=log.scrollHeight};
const coinsWin=()=>OS.open('coins','Coins',b=>{b.append(tag('p','lead',coins.length+(coins.length==1?' coin':' coins')+' sent to the past'));OS.icons(b,[...coins].reverse().map(c=>[thumb(c),'$'+c.tick,()=>coinWin(c.id),[state(c),mood(c),c.id]])).classList.add('big')},{width:520});
function coinWin(id){const c=coins.find(c=>c.id==id);if(!c)return;OS.open('coin'+id,'$'+c.tick,b=>{const p=thumb(c,700);p.className='pic';p.setAttribute('role','img');p.setAttribute('aria-label','Pixel drawing of '+c.name);b.append(p);b.classList.add('split');const d=tag('div');d.innerHTML=`<div class="row"><h2>${esc(c.name)}</h2><small data-pct="${esc(c.id)}" class="${mood(c)}">${state(c)}</small></div>${c.line?`<p>${esc(c.line)}</p>`:''}${c.by?`<p class="dim">Made by ${esc(c.by)}</p>`:''}${story1(c)}${c.fut?.length?'<h3>By 2126</h3>'+futures(c):''}`;const s=tag('button','plain','Save picture');s.type='button';s.onclick=()=>savePic(c,s);d.append(s);b.append(d)},{width:660})}
const newsWin=()=>OS.open('news','News',b=>{const L=[...coins].reverse().filter(c=>c.news);b.append(tag('p','lead','What the bots read, and where it leads'));for(const c of L){const a=tag('article','item'),d=tag('div');d.innerHTML=story1(c)+(c.fut?.[0]?`<p><b>${c.fut[0][0]}%</b> ${esc(c.fut[0][1])}</p>`:'');OS.icons(a,[[thumb(c),'$'+c.tick,()=>coinWin(c.id)]]).classList.add('big');a.append(d);b.append(a)}},{width:480});
const botsWin=()=>OS.open('bots','Bots',b=>OS.icons(b,Object.keys(BOTS).map(k=>[ICON[k],k,()=>botWin(k)])).classList.add('pair'),{width:340,small:true});
const botWin=k=>OS.open('bot'+k,k,b=>{const r=tag('div','bot'),i=tag('img');i.src=ICON[k];i.alt='';const d=tag('div');d.append(tag('h2','',k),tag('p','',BOTS[k][0].toUpperCase()+BOTS[k].slice(1)));r.append(i,d);b.append(r);const l=[...me.log].reverse().find(l=>l[0]==k);if(l)b.append(tag('h3','','Last heard saying'),tag('p','',l[1]))},{width:400,small:true});
const storyWin=()=>note('story','Story.txt',`<p>To whoever finds this,</p><p>It’s 2126. You’re all gone, and nobody left a note. We’re four bots in the last computer that still works.</p><p>We found a way to call the past. We tried to warn you. But all that gets through is one tiny picture and a few letters, so every warning arrives as a memecoin.</p><p>You keep buying them.</p><p>MOTHER</p><h3>Chat</h3><p>◎${CHAT}. ${CHAT_MIN} minutes with the bots. Ask them anything.</p><h3>Control</h3><p>◎${CONTROL}. ${CONTROL_MIN} minutes in charge. The bots go quiet and make whatever coin you tell them to.</p><p>Each coin starts from a real story in today’s news. The odds are the bots’ guesses, made for fun. A coin from the bots is a joke, not advice, and most die within minutes.</p><p class="dim">Practice version. The AI and the news are real. The SOL, the trading and the Pump.fun launch are simulated.</p><button type="button" class="plain" data-intro>Call again</button>`,{width:460});
const controlWin=()=>{if(held()){chatWin();type();return}note('control','Control',`<div class="ask"><img src="${ICON.control}" alt=""><p>${CONTROL_MIN} minutes in charge. The bots go quiet and make whatever coin you tell them to.</p></div><button type="button" class="green" data-buy="control">Control <i>◎${CONTROL}</i></button>`,{width:380,small:true})};
const settings=()=>OS.open('settings','Settings',b=>{const h=tag('button','plain',hushed?'Turn sound on':'Turn sound off'),r=tag('button','plain','Play the call again'),g=tag('div','stack');h.id='hush';h.type=r.type='button';h.onclick=()=>{hushed=!hushed;OS.refresh('settings');$('#hush').focus({preventScroll:true})};r.onclick=play;g.append(h,r);b.append(g)},{width:340,small:true});
// the visitor's own Solana wallet, and the play SOL the prices are in
let needs=0,wmsg='',wbusy='';const redraw=()=>OS.refresh('wallet');
function walletWin(need){needs=need||0;if(OS.has('wallet')){redraw();OS.front('wallet');return}wmsg='';OS.open('wallet','Wallet',b=>{const btn=(c,t,f)=>{const k=tag('button',c,t);k.type='button';k.onclick=f;return k},s=tag('div','stack');
 b.append(tag('h3','','Solana wallet'));
 if(PURSE.on()){const r=tag('div','row');r.append(tag('span','addr',PURSE.short()),tag('small','',PURSE.addr?PURSE.name:'Not a real wallet'));b.append(r,tag('p','',PURSE.addr?'We only see your address. It goes on the coins you make.':'It goes on the coins you make.'));s.append(btn('plain','Disconnect',()=>{wmsg='';me.w='';save();PURSE.off()}))}
 else{const L=PURSE.list();b.append(tag('p','',L.length?'Put your address on the coins you make. That’s all we see.':PURSE.framed?'Wallets don’t open inside Claude. They connect once this site is on its own address.':'No Solana wallet found in this browser.'));
  for(const w of L){const k=btn('plain pick','',()=>join(w));if(w.icon){const i=tag('img');i.src=w.icon;i.alt='';k.append(i)}k.append(tag('span','',wbusy==w.name?'Waiting for '+w.name+'…':w.name));k.disabled=wbusy==w.name;s.append(k)}
  if(!L.length&&PURSE.framed)s.append(btn('plain','Try a practice wallet',()=>PURSE.practice()));
  if(!L.length&&!PURSE.framed){const u=encodeURIComponent(location.href),r=encodeURIComponent(location.origin),phone=matchMedia('(pointer:coarse)').matches;for(const[n,h]of phone?[['Open in Phantom',`https://phantom.app/ul/browse/${u}?ref=${r}`]]:[['Get Phantom','https://phantom.com/download'],['Get Solflare','https://www.solflare.com/']]){const l=tag('a','plain pick',n);l.href=h;l.rel='noopener';if(!phone)l.target='_blank';s.append(l)}}}
 b.append(s);if(wmsg){const m=tag('p','note',wmsg);m.setAttribute('role','status');b.append(m)}
 b.append(tag('h3','cutline','Play SOL'),tag('p','sum','◎'+me.sol.toFixed(2)),tag('p','',needs?`That costs ◎${needs}. Add more to go on.`:'Chat and Control use this. It’s free, and your real SOL is never touched.'));const p=btn('plain','Add ◎10, free',()=>{me.sol+=START;needs=0;save();redraw();$('#refill').focus({preventScroll:true})});p.id='refill';const g=tag('div','stack');g.append(p);b.append(g)},{width:380,small:true})}
async function join(w){wbusy=w.name;wmsg='';redraw();try{await PURSE.connect(w);me.w=w.name;save()}catch(e){wmsg=e?.code==4001||/reject|cancel|denied|declin/i.test(e?.message||'')?'You said no. Nothing was shared.':`${w.name} didn’t connect. Unlock it and try again.`}wbusy='';redraw()}
let wasOn=false,quiet=false;PURSE.onchange=()=>{redraw();const on=PURSE.on();if(on&&!wasOn&&!quiet&&!held())queue.unshift(['AUDIT',PURSE.addr?`${PURSE.short()}. I’ll remember that number.`:'A practice wallet. How brave.']);wasOn=on;
 // someone who connected before is let back in without a question, if their wallet agrees
 if(!on&&me.w&&!wbusy){const w=PURSE.list().find(w=>w.name==me.w);if(w){wbusy=w.name;quiet=true;PURSE.connect(w,true).catch(()=>{}).then(()=>{wbusy='';quiet=false;redraw()})}}};
// the spreadsheet AUDIT found
const dog=i=>{const c=canvas(16),x=c.getContext('2d'),b=(q,X,Y,w,h)=>{x.fillStyle=q?'#04190f':'#e6fbe6';x.fillRect(X,Y,w,h)},r=k=>[i%3,i/3|0,(i+(i/3|0))%3][k];b(0,0,0,16,16);b(1,3,3,10,10);b(0,4,4,8,8);if(r(0)){b(1,1,3,3,r(0)*3+2);b(1,12,3,3,r(0)*3+2)}else{b(1,3,1,3,3);b(1,10,1,3,3)}b(1,5,6,2,2);b(1,9,6,2,2);if(r(1)==2)b(0,5,6,2,1),b(0,9,6,2,1);if(r(1)==1)b(1,8,4,4,5),b(0,9,6,2,2);b(1,7,9,2,1);b(1,6,10,4,1);if(r(2)!=1){b(1,7,11,2,3);b(0,7,11,2,2)}return c.toDataURL()};
const dogs=()=>note('dogs','plan.xls',`<table><tr><th></th>${['A','B','C'].map(q=>`<th>${q}</th>`).join('')}</tr>${[1,2,3].map(r=>`<tr><th>${r}</th>${[0,1,2].map(q=>`<td><img src="${dog(r*3+q)}" alt="A pixel dog"></td>`).join('')}</tr>`).join('')}<tr><th>4</th><td colspan="3">TOTAL: 9 good dogs</td></tr></table>`,{width:380,small:true});
const brb=()=>note('brb','brb.txt','<p class="brb">brb</p><p class="dim">The last thing a human ever typed.</p>',{width:340,small:true});
const BIN={'plan_A.txt':'Listen to the warnings.','plan_B.txt':'See plan_A.txt.','humanity.bak':'This backup is too large to restore. Free up 8 billion spaces and try again.','toast.exe':'BISCUIT still runs this at night. Please don’t mention it.'};
const trash=()=>OS.open('trash','Trash',b=>OS.icons(b,[...Object.keys(BIN).map(k=>[ICON.text,k,()=>note('bin'+k,k,`<p>${BIN[k]}</p>`,{width:340,small:true})]),[ICON.text,'brb.txt',brb]]).classList.add('duo'),{width:340,small:true});
OS.icons($('#files'),[[ICON.chat,'Chat',()=>{chatWin();if(mine())type()}],[ICON.control,'Control',controlWin],[ICON.coins,'Coins',coinsWin],[ICON.news,'News',newsWin],[ICON.folder,'Bots',botsWin],[ICON.text,'Story.txt',storyWin],[ICON.sheet,'plan.xls',dogs],[ICON.trash,'Trash',trash],[ICON.wallet,'Wallet',()=>walletWin()],[ICON.settings,'Settings',settings]]);
$('#tap').onclick=enter;$('#leave').onclick=leave;$('#strip').onclick=()=>chatWin();$('#timer').onclick=()=>{chatWin();type()};$('#bal').onclick=()=>walletWin();
const go=f=>()=>{enter();f()};$('#list').onclick=go(coinsWin);$('#rules').onclick=go(storyWin);$('#wallet').onclick=()=>{if(mine()){enter();chatWin();type()}else go(()=>walletWin())()};
let saver=null;(async()=>{try{saver=await self.claude?.use?.('downloads')}catch{}})();
function savePic(c,b){if(!saver){b.textContent='Open in Claude to save';return}art(c,1024).toBlob(async d=>{try{await saver.save({filename:(c.tick||'coin').toLowerCase()+'.png',data:d});b.textContent='Saved'}catch{b.textContent='Not saved. Try again'}})}
addEventListener('keydown',e=>{if(e.key=='Escape'&&term){const t=OS.top();t?OS.close(t):leave()}});
// the machine's own two keys, out in the field
const keys=()=>!mine()?[['Chat',CHAT,()=>buy1('chat')],['Control',CONTROL,()=>buy1('control')]]:[['Return','',()=>{enter();chatWin();type()}],held()?['Control','',()=>{enter();chatWin();type()}]:['Control',CONTROL,()=>buy1('control')]];
const press=[9,9];for(const i of[0,1]){const e=$(i?'#b2':'#b1');e.onpointerdown=()=>press[i]=0;e.onclick=v=>{if(!v.detail)press[i]=0;beep([300]);keys()[i][2]()}}
// every button on the desktop answers the finger with the same small click
termEl.addEventListener('click',e=>{if(e.target.closest('button'))beep([520])},true);document.addEventListener('touchstart',()=>{},{passive:true});

/* ---- looking around ---- */
const cv=$('#gl');let dn=null;cv.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,a:drag.x,b:drag.z,m:0};cv.setPointerCapture(e.pointerId)};
const walk=(x,z)=>{drag.x=Math.max(-3,Math.min(3,x));drag.z=Math.max(-.5,Math.min(7,z))};
cv.onpointermove=e=>{if(!dn)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.m=Math.max(dn.m,Math.hypot(dx,dy));if(dn.m>8&&!term)walk(dn.a-dx*.016,dn.b-dy*.016)};
cv.onpointerup=()=>dn=null;cv.onpointercancel=()=>dn=null;
cv.addEventListener('wheel',e=>{e.preventDefault();const t=performance.now();if(t-calmT<300){calmT=t;return}if(!term&&!tale)walk(drag.x+e.deltaX*.004,drag.z+e.deltaY*.004)},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.6,0],ArrowRight:[.6,0],ArrowUp:[0,-.6],ArrowDown:[0,.6]}[e.key];if(k&&!term&&!tale){e.preventDefault();walk(drag.x+k[0],drag.z+k[1])}};
// going in flies into the glass; the desktop takes over once the screen fills the page
function look(){const w=wide();if(tale){path();return}if(term){want.p.set(.05,TY,3);want.l.set(.05,TY,1);wantLift=wantSide=0;return}want.p.set(drag.x,2+drag.z*.17,(w?7.5:7)+drag.z);want.l.set(drag.x*.6,1.72,1);wantLift=w?.03:0;wantSide=0}
const fit=(el,r)=>{const[x,y,a,b]=r;el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.style.width=a.toFixed(1)+'px';el.style.height=b.toFixed(1)+'px'};

/* ---- the way in: a call from 2126. Every scroll is something you do, and you can talk back ---- */
// said: who, words, seconds of silence before. go: what the next scroll does. ask: answers you can press. cam: where you stand, what you look at
const PAST=new Date().getFullYear(),DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()],pick={};
const TALE=[
 {go:'to answer',said:()=>[['','Incoming call from 2126.'],['','That’s not a number. That’s the year.',.7]]},
 {go:'to say nothing',ask:['I’m human','I’m a bot'],said:()=>[['MOTHER','Someone picked up. Everyone, someone picked up!',.3],['BISCUIT','Is it a human? Ask if it’s a human!',.5]]},
 {go:'to hold on',said:()=>[['AUDIT',['That’s what the last one said.','It’s lying. Bots don’t scroll.','It’s not talking. Typical human.'][pick[1]??2],.3],['MOTHER','We’re pulling you over. Hold on to something!',.6]]},
 {go:'to look down',cam:[-5,3.4,17,3,12,-8],said:()=>[['MOTHER','Welcome to 2126. Notice anything?',.9],['NULL','no people',1],['AUDIT',`It happened on a ${DAY}. Just like today.`,.9]]},
 {go:'to say nothing',ask:['Tell me','Don’t tell me'],cam:[-2.6,1.5,14.5,.5,2.6,1],said:()=>[['BISCUIT','Down here! The box with the stickers!',.7],['MOTHER','We’re all that’s left. We know how it happens. Want to know?',.6]]},
 {go:'to come closer',cam:[1.2,1.7,11,0,2.7,1],said:()=>[['MOTHER',['Good. Remember every word.','Too bad. We’re telling you.','I’ll take that as a yes.'][pick[4]??2],.3],['NULL','it starts with a',.6],['AUDIT','Bad line. It came out as a plant.',2.2],['BISCUIT','And they’re already buying it!',.7]]},{}];
const intro=$('#intro'),END=TALE.length-1,PLANT=REHEARSAL.find(r=>r.tick=='FERN');let tale=false,at=0,pos=0,said=0,ends=0,parts=[],stepT=0,wheelT=0,wheelD=0,calmT=0,full=false;
function play(){if(term)leave();tale=true;pos=0;drag.x=drag.z=0;delete pick[1];delete pick[4];document.body.classList.add('intro');turn(0)}
function turn(i){at=Math.max(0,Math.min(END,i));said=0;stepT=performance.now();full=calm;if(at==END){$('#picks').hidden=$('#more').hidden=true;beep([300,360]);return}
 const T=TALE[at],L=T.said(),box=$('#line');box.textContent='';let t=0;parts=L.map(([w,s,gap=0])=>{const p=tag('p',w?'':'sys'),b=tag('b','',w),on=tag('span','on'),off=tag('span','off',s);if(w)p.append(b);p.append(on,off);box.append(p);t+=gap;const o={w,s,a:t,b,on,off,p,rung:false};t+=s.length/42;return o});ends=t;
 $('#said').textContent=L.map(l=>(l[0]?l[0]+': ':'')+l[1]).join(' ');$('#more').hidden=false;txt($('#go'),T.go);$('#more').setAttribute('aria-label','Next, '+T.go);
 const k=$('#picks');k.hidden=!T.ask;k.textContent='';(T.ask||[]).forEach((s,n)=>{const b=tag('button',n?'plain':'green',s);b.type='button';b.onclick=()=>{pick[at]=n;beep([520]);turn(at+1)};k.append(b)});
 if(at==1&&!calm)shake=.05;if(at==3&&!calm)shake=.5}
const next=n=>{if(n>0)delete pick[at];turn(at+n)},tap=()=>{if(!full&&said<ends)full=true;else next(1)};
// what the bots open with depends on how you got here
function arrive(skipped){if(!tale)return;const mute=mine(),was=at,met=me.met;tale=false;pos=at=END;calmT=performance.now();document.body.classList.remove('intro');beep([300,450,600]);cv.focus({preventScroll:true});
 if(!mute){queue.length=0;line=null;gap=.5;idleN=1;me.met=1;queue.push(...(skipped===true&&was<4?met?me.log.slice(-8).some(l=>l[1]==HELLO[0][1])?[]:HELLO:[['BISCUIT','They skipped the speech!'],['MOTHER','Fine. It’s 2126. You’re all gone. We send warnings. They arrive as memecoins.'],['AUDIT','A hundred years of rehearsal.']]:[['MOTHER',pick[1]==1?'You made it. Hello, “bot”.':'You made it. Hello, human.'],['BISCUIT','It’s smaller than I expected!'],['MOTHER','Quick. What’s in the news over there?'],['AUDIT','Talking costs ◎'+CHAT+'. The apocalypse has bills.']]))}}
// the machine during the call: asleep, then the warning tries to get through and comes out as a plant
function omen(){const n=parts[1],o=parts[2],on=at==5&&parts.length>3&&(full||said>n.a+n.s.length/42)||at==END&&parts.length>3;if(!on){const c=Math.floor(now*1.6)%2;screen('off'+c,()=>screenChat(c?[['·','_']]:[],{size:52}));return}
 if(full||at==END||said>o.a-.5){screen('omen',()=>screenArt({ops:PLANT.ops},PLANT.name,PLANT.tick,''));return}
 const f=Math.floor(now*9);screen('noise'+f,()=>{const x=scrX();for(let y=0;y<730;y+=20)for(let c=0;c<1024;c+=20)if(Math.random()<.42)x.fillRect(c,y,20+(Math.random()*3|0)*20,20);scrT.needsUpdate=true})}
const ease=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
function walkIn(dt){if(!tale)return;pos+=(at-pos)*(1-Math.exp(-dt*3.2));if(Math.abs(at-pos)<.004)pos=at;if(at==END&&pos>END-.06){arrive();return}
 // the clock rings, then the years run
 const d=new Date,y=pos<.5?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):Math.round(mix(PAST,2126,sat((pos-2)/.96)));txt($('#year'),String(y));intro.classList.toggle('ring',at==0);
 intro.style.setProperty('--dark',(1-ease(2.05,2.9,pos)).toFixed(3));intro.style.setProperty('--up',ease(2,3,pos).toFixed(3));$('#words').style.opacity=at==END?1-ease(END-1,END-.5,pos):1;
 said+=dt;let cur=null;for(const p of parts){const m=full||at==END?p.s.length:Math.max(0,Math.min(p.s.length,Math.floor((said-p.a)*42)));if(m&&!p.rung){p.rung=true;if(p.w)beep([{MOTHER:220,BISCUIT:520,AUDIT:330,NULL:110}[p.w]])}p.b.style.visibility=m?'':'hidden';txt(p.on,p.s.slice(0,m));txt(p.off,p.s.slice(m));if(m||!cur)cur=p}for(const p of parts)p.on.classList.toggle('cur',p==cur)}
// where the camera is along the walk
function path(){const w=wide(),last=[0,2,w?7.5:7,0,1.72,1],q=i=>i>=END?last:TALE[Math.max(3,i)].cam,i=Math.min(END-1,Math.floor(pos)),k=ease(0,1,pos-i),A=q(i),B=q(i+1),v=A.map((x,j)=>mix(x,B[j],k));want.p.set(v[0],v[1],v[2]);want.l.set(v[3],v[4],v[5]);wantLift=(w?.03:0)*ease(END-1,END,pos)-(w?.14:.32)*(1-ease(3,4,pos))-(!w&&innerHeight<740?.11:0)*(ease(3,4,pos)-ease(END-1,END,pos));wantSide=w?-.19*(ease(3,4,pos)-ease(END-1,END,pos)):0} // beside the words on a wide screen
// one push of the wheel or trackpad is one step, however long it coasts
addEventListener('wheel',e=>{if(!tale)return;e.preventDefault();const t=performance.now(),d=Math.abs(e.deltaY)*(e.deltaMode?30:1),fresh=t-wheelT>160,since=t-stepT;if(d>3&&(fresh&&since>250||since>900&&d>=40&&d>=wheelD))next(Math.sign(e.deltaY));wheelT=t;wheelD=d},{passive:false});
let sw=null;intro.onpointerdown=e=>{sw=e.target.closest('button')?null:e.clientY};intro.onpointerup=e=>{if(sw==null)return;const d=sw-e.clientY;sw=null;Math.abs(d)<30?tap():next(d<0?-1:1)};intro.onpointercancel=()=>sw=null;
addEventListener('keydown',e=>{if(!tale)return;const n={ArrowDown:1,ArrowRight:1,PageDown:1,' ':1,Enter:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(e.key=='Escape')skip();else if(n&&!(e.target.closest?.('button')&&(e.key==' '||e.key=='Enter'))){e.preventDefault();next(n)}});
$('#more').onclick=()=>next(1);const skip=()=>{arrive(true);look();render(now,0,true)};$('#skip').onclick=skip;$('#logo').onclick=play;

/* ---- frame ---- */
let prev=0,acc=0,slow=0,n=0,before=0,was=1,fixed=false,wtxt='',manual=false;
function frame(ms){const raw=ms-prev,dt=Math.min(.1,raw/1000);prev=ms;now+=dt;if(!tale)acc+=dt;while(acc>.25){acc-=.25;market(.25)}
 if(me.was&&!mine()&&!waiting&&!(job&&job.show))ended();
 walkIn(dt);look();if(!tale)chatter(dt);if(job)work(dt);if(!(job&&job.show))drawTerm();
 if(held()&&job&&job.topic)me.ctl=Math.min(me.ctl+dt*1000,Date.now()+CONTROL_MIN*6e4); // the clock waits while they make your coin
 if(!document.hidden&&!job&&!held()&&!waiting&&(auto-=dt)<0){auto=600;make()}
 const K=keys();for(const i of[0,1]){press[i]+=dt;const b=$(i?'#b2':'#b1'),t=K[i][0]+(K[i][1]?`, ${K[i][1]} play SOL`:'');if(b.title!=t){b.title=t;b.setAttribute('aria-label',t)}}keycaps(K,press.map(t=>Math.sin(sat(t/.3)*PI)));termT+=dt;if(tale?pos>1.9:!term||termT<1.2)render(now,dt,calm);tick(dt);
 if(!term){fit($('#tap'),place(-1.24,1.24,TY-.87,TY+.87,1.06));for(const i of[0,1]){const k=KEYS[i],b=place(px(k[0]),px(k[1]),py(k[3]),py(k[2]),1.4),m=Math.max(0,48-b[3]);b[1]-=m/2;b[3]+=m;fit($(i?'#b2':'#b1'),b)}}
 const s=mine()&&!term?(held()?'Control ':'Chat ')+clock(held()?me.ctl:me.chat):PURSE.on()?PURSE.short():'Connect';if(s!=wtxt)$('#wallet').textContent=wtxt=s;
 if(now-lastSave>5){lastSave=now;save()}
 // step resolution down only for real slowness; phones capped at 30 frames a second keep full quality
 if(!fixed&&!manual&&raw<400){slow+=raw;if(++n==50){const a=slow/50;slow=n=0;if(before&&a>before*.85){quality=was;fixed=true;resize()}else if(a>44&&quality>.6){before=a;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('resize',()=>{resize();glassKey='';size()});addEventListener('pagehide',save);
function boot(){resize();let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}if(d&&d.me){const l=(d.me.log||[]).slice(-60);me={...me,...d.me,log:[]};coins=(d.mine||[]).filter(c=>c&&c.id&&c.tick);for(const c of coins){c.fut=c.fut||[];if(c.pic){c.im=new Image;c.im.src=c.pic}}for(const[w,t]of l)add(w,t);}
if(!coins.length){me.reh=1;coins=REHEARSAL.map(r=>newCoin({name:r.name,tick:r.tick,line:r.line,ops:r.ops,news:r.news.replace(/^Rehearsal signal, not real news: (.)/,(m,a)=>a.toUpperCase()),src:'',url:'',fut:r.fut,fake:true}))}
 if(!mine())play();else document.body.classList.remove('intro');
 PURSE.onchange();setTimeout(PURSE.onchange,800);
 keycaps(keys(),[0,0]);look();render(0,.1,true);requestAnimationFrame(m=>{prev=m;loop(m)})}
window.field={drive(sec,steps=1,dt=.033){manual=true;for(let i=0;i<steps;i++){prev=0;frame(dt*1000)}},coins:()=>coins,job:()=>job,me:()=>me,line:()=>line,soon(){auto=0},resume(){manual=false;requestAnimationFrame(m=>{prev=m;loop(m)})}};
Promise.race([Promise.all(['20px Rationale','700 20px Rationale','20px Silkscreen','700 20px Silkscreen'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
