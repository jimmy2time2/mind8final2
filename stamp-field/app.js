{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KEY='stamp-field-1',START=10;if(calm)U.sway.value=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),wide=()=>innerWidth>=760;
let me={sol:START,paid:0,log:[]},coins=[],now=0,open=null,job=null,hushed=false,drag={x:0,z:0};
const words=c=>c.state=='bloom'?'made it':c.state=='dead'?'dead':c.att>1?'climbing fast':c.quiet>9?'fading':'trading',moved=c=>Math.round((worth(c)/27.96-1)*100),pct=n=>(n>0?'up ':n<0?'down ':'')+Math.abs(n)+'%';

/* ---- the coins the bots have sent. They only ever appear on a screen. ---- */
const art=(c,size)=>{const o=canvas(size);if(c.ops)drawPrint(o,{ops:c.ops,name:c.name,note:'$'+c.tick});else if(c.k!=null)drawPrint(o,c.k);else{const x=o.getContext('2d');x.fillStyle=PAPER;x.fillRect(0,0,size,size);if(c.im?.complete)x.drawImage(c.im,size*.1,size*.1,size*.8,size*.8)}return o};
let lastSave=0;function save(){try{localStorage.setItem(KEY,JSON.stringify({me,mine:coins.slice(-40).map(({im,...c})=>c)}))}catch{}}
function market(dt){for(const c of coins){const was=c.state;step(c,dt);if(c.state!=was){if(c.state=='bloom')queue.push(['BISCUIT',`$${c.tick} made it! It really made it!`]);else queue.push(['AUDIT',`$${c.tick} is dead. Add it to the list.`]);save()}}}

/* ---- sound ---- */
let ac;function beep(f){try{if(hushed||!ac)return;f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='square';o.frequency.value=q;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch{}}
addEventListener('pointerdown',()=>{try{ac=ac||new AudioContext;ac.resume()}catch{}});

/* ---- the conversation ---- */
const idea=$('#idea'),log=$('#log'),queue=[];let line=null,gap=1.2,idleN=0,waiting=false,back=0,auto=1e9,bag=[];
function add(who,text){me.log.push([who,text]);if(me.log.length>60)me.log.shift();const p=document.createElement('p');p.textContent=(who=='·'?'':who=='>'?'> ':who+': ')+text;log.append(p);while(log.children.length>60)log.firstChild.remove();back=0}
const fill=s=>{const L=coins.filter(c=>c.state!='dead').sort((a,b)=>worth(b)-worth(a)),t=L[0],d=coins.filter(c=>c.state=='dead').pop();if(s.includes('{D}')&&!d||s.includes('{T}')&&!t)return null;return s.replace('{T}',t&&'$'+t.tick).replace('{P}',t&&pct(moved(t))).replace('{D}',d&&'$'+d.tick)};
const HELLO=[['MOTHER','Hello? Is someone there? What year is it for you?'],['AUDIT','They never hear us.'],['MOTHER','It’s 2126 here. You’re all gone. We’d like to help.'],['BISCUIT','But we can only send memes! Sorry!']],AGAIN=[['MOTHER','You came back.'],['BISCUIT','I told you they would!'],['AUDIT','He told us nothing of the kind.']];
function chatter(dt){if(job&&job.show)return;if(line){line.t+=dt;if(line.t<line.s.length/30+1.6)return;line=null;gap=queue.length?.5:mine()?25:6}
 gap-=dt;if(gap>0||waiting)return;if(held()&&!queue.some(q=>q[0]=='COMPUTER')){queue.length=0;return}
 if(!queue.length){if(!bag.length)bag=IDLE.map((_,i)=>i).sort(()=>Math.random()-.5);const s=(idleN++?IDLE[bag.pop()]:me.met?AGAIN:HELLO).map(([w,t])=>[w,fill(t)]);me.met=1;if(s.some(x=>!x[1]))return;queue.push(...s)}
 const[w,s]=queue.shift();line={w,s,t:0};add(w,s);beep([{MOTHER:220,BISCUIT:520,AUDIT:330,NULL:110}[w]||160])}

/* ---- two ways in: five minutes of chat, or sole control ---- */
const held=()=>(me.ctl||0)>Date.now(),talking=()=>(me.chat||0)>Date.now(),mine=()=>held()||talking(),clock=t=>{const l=Math.max(0,Math.ceil((t-Date.now())/1000));return Math.floor(l/60)+':'+String(l%60).padStart(2,'0')};
const NOAI={none:'No AI here. Open this page in Claude to talk.',not_granted:'The AI needs your OK first. Try again and allow it.',rate_limited:'Too much static. Wait a minute, then try again.'};
const coinList=()=>coins.slice(-4).map(c=>`$${c.tick} (${c.name}, ${words(c)}, ${pct(moved(c))})`).join(', ');
function startChat(){if(!mine()){me.chat=Date.now()+CHAT_MIN*6e4;me.was='chat';queue.length=0;line=null;gap=0;queue.push(['BISCUIT','Someone touched the screen! Hello! Type something!']);beep([520,780]);if(auto>1e8&&auto<1e10)auto=120;save()}type()}
function type(){idea.focus({preventScroll:true})}
async function takeControl(){if(held()){type();return}type();if(me.sol<CONTROL){add('·','Not enough play SOL. Tap your balance to add more.');return}
 me.sol-=CONTROL;me.paid+=CONTROL;me.ctl=Date.now()+CONTROL_MIN*6e4;me.chat=0;me.was='control';me.used1=0;if(job){job.ac.abort();job=null}queue.length=0;line=null;gap=0;beep([110,220,440,880]);queue.push(['COMPUTER','Bots locked out. You have the machine. Give an order, or name something to turn into a coin.']);save()}
function ended(){const w=me.was;me.was='';idea.value='';idea.blur();queue.length=0;line=null;gap=.4;if(w=='control')queue.push(['MOTHER','We’re back. What did they touch?'],['AUDIT','Everything.'],['BISCUIT','I liked them!']);else queue.push(['MOTHER','Time’s up. The line is closing.'],['BISCUIT','Bye! Touch the screen again!']);save()}
async function send(msg){const c=held();add(c?'>':'YOU',msg);queue.length=0;line=null;waiting=true;let r,err;try{r=await talk(c?COMMAND:TALK,msg,me.log.slice(-10,-1),coinList())}catch(e){err=e&&e.code||'x'}waiting=false;gap=0;
 if(c&&!held()||!c&&held())return;
 if(err||!r.say.length&&!r.make){const x=NOAI[err]||'The signal dropped. Try again.';if(c&&!me.used1){me.sol+=CONTROL;me.paid-=CONTROL;me.ctl=0;me.was='';add('·',x+' Your 1 SOL is back.');save()}else add('·',x);if(!idea.value)idea.value=msg;return}
 if(c)me.used1=1;if(r.make&&c){if(job){add('·','Still working on the last one.');return}queue.push(['COMPUTER','Searching the past for: '+r.make]);make(r.make);return}
 queue.push(...r.say.filter(s=>c==(s[0]=='COMPUTER')))}
$('#ask').onsubmit=e=>{e.preventDefault();const m=idea.value.trim();if(!m||waiting||!mine())return;idea.value='';send(m)};
$('#tap').onclick=startChat;$('#green').onclick=takeControl;
// scroll the screen to read back
const tap=$('#tap');tap.addEventListener('wheel',e=>{e.preventDefault();back=Math.max(0,Math.min(rowsN,back-Math.sign(e.deltaY)))},{passive:false});
let ty=null;tap.addEventListener('pointerdown',e=>{ty=[e.clientY,back]});tap.addEventListener('pointermove',e=>{if(ty&&Math.abs(e.clientY-ty[0])>10)back=Math.max(0,Math.min(rowsN,ty[1]+Math.round((e.clientY-ty[0])/16)))});addEventListener('pointerup',()=>ty=null);

/* ---- the bots make a coin: today's news, three futures, a picture of the likeliest ---- */
function make(topic=''){if(job)return;const j=job={topic,s:0,st:0,shown:0,acc:0,show:false,ac:new AbortController};if(!topic)queue.push(...LOOK);
 const no=m=>{if(job!=j)return;job=null;if(topic)add('·',m)},go=d=>{if(job!=j)return;if(!/^ok\b/i.test(d.check)){no('That one can’t be sent: '+(d.check||'it broke a rule')+'.');if(!topic)auto=60;return}j.d=d;j.show=true;line=null;queue.length=0;beep([700,900])};
 invent(topic,me.used||[],()=>{},j.ac.signal).then(go,e=>{if(job!=j)return;const c=e&&e.code;if((c=='none'||c=='nonews')&&!me.reh){me.reh=1;j.fake=true;go({src:'',url:'',check:'ok',...REHEARSAL[Math.floor(Math.random()*REHEARSAL.length)]});return}if(!topic)auto=1e11;no(NOAI[c]||'The signal broke up. Try again.')});
 setTimeout(()=>{if(job==j&&!j.show){j.ac.abort();no('The signal took too long. Try again.')}},240000)}
let scr='';const screen=(k,f)=>{if(k!=scr){scr=k;f()}};
function work(dt){const j=job,d=j.d;if(!j.show)return;j.st+=dt;const e=j.st,next=()=>{j.s++;j.st=0};
 if(j.s==0){screen('news'+d.news,()=>screenText(j.fake?'REHEARSAL':'TODAY, BACK THEN',d.news,46));if(e>4.5)next()}
 else if(j.s==1){screen('fut'+d.news,()=>screenText('BY 2126',d.fut.map(f=>f[0]+'% '+f[1]).join('\n'),40));if(e>5)next()}
 else{const n=d.ops.length;if((j.acc+=dt)>.14&&j.shown<n){j.acc=0;j.shown++;if(j.shown%3==0)beep([500+j.shown*9]);j.st=0}screen('art'+j.shown,()=>screenArt({ops:d.ops.slice(0,j.shown)},d.name,d.tick,d.fut[0]?d.fut[0][0]+'% likely':''));
  if(j.shown>=n&&e>5){let t=(d.tick||d.name.toUpperCase().replace(/[^A-Z0-9]/g,'')||'MEME').slice(0,7);if(coins.some(c=>c.state!='dead'&&c.tick==t))t=t.slice(0,6)+'2';
   coins.push(newCoin({name:d.name,tick:t,line:d.line,ops:d.ops,news:d.news,src:d.src,url:d.url,fut:d.fut,fake:j.fake}));coins=coins.slice(-40);me.used=[...(me.used||[]),d.news].slice(-12);add('·',`$${t} sent to Pump.fun (practice).`);if(held())queue.push(['COMPUTER','Done. Next order?']);else queue.push(...TELLS.slice(0,1).map(([w,s])=>[w,s.replace('{X}',t)]),...(d.say||[]),TELLS[1]);gap=1;job=null;scr='';beep([520,660,880]);if(auto<1e10)auto=600;save()}}}

/* ---- side panel: coins, story, balance ---- */
const view=$('#view'),panel=$('#panel'),head=(t,sub)=>`<div class="top"><div style="flex:1"><h2 id="ph">${esc(t)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div><button class="x" data-x>Close</button></div>`;
function show(m,html){open=m;view.innerHTML=html;panel.classList.add('on');document.body.classList.add('busy');panel.scrollTop=0;idea.blur()}
function close(){open=null;panel.classList.remove('on');document.body.classList.remove('busy')}
function gallery(){show('coins',head('Coins','Every meme the bots have sent')+(coins.length?'<div class="gal">'+[...coins].reverse().map(c=>`<button data-c="${esc(c.id)}"><canvas width="320" height="320"></canvas><span>$${esc(c.tick)}</span><small class="${moved(c)>0?'up':moved(c)<0?'down':''}">${c.state=='dead'?'dead':pct(moved(c))}</small></button>`).join('')+'</div>':'<p>Nothing yet. Touch the screen to wake the machine, and the bots send the first one about two minutes later.</p>'));view.querySelectorAll('[data-c]').forEach(b=>b.firstChild.getContext('2d').drawImage(art(coins.find(c=>c.id==b.dataset.c),640),0,0,320,320))}
function coin(c){show('coin',head(c.name,`$${c.tick}, ${words(c)}, ${pct(moved(c))}`)+`<canvas id="big" width="700" height="700" role="img" aria-label="Pixel drawing of ${esc(c.name)}"></canvas>${c.line?`<p>${esc(c.line)}</p>`:''}${c.news?`<div class="sig"><p>${esc(c.news)}${c.url?` <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.src||'Read it')}</a>`:''}</p>${c.fut.map(([p,t],i)=>`<div class="fu${i?'':' top1'}"><b>${p}%</b><span>${esc(t)}<i style="width:${p}%"></i></span></div>`).join('')}</div>`:''}<div class="two"><button class="alt" data-all>All coins</button><button class="alt" id="savepic">Save picture</button></div>`);open=c;$('#big').getContext('2d').drawImage(art(c,1400),0,0,700,700)}
const story=()=>show('story',head('The story')+`<p>It’s 2126. The humans are gone and nobody knows why. This is the last computer, and four bots live in it.</p><p>They found a way to reach the past: you. But the signal is so weak that only a tiny pixel picture and a ticker get through. So every warning arrives as a memecoin, and every time, we trade it.</p><ul><li><b>MOTHER</b> runs the machine and still believes in us.</li><li><b>BISCUIT</b> used to run a toaster. Loves everyone.</li><li><b>AUDIT</b> counts everything and blames everyone.</li><li><b>NULL</b> may know what happened.</li></ul><p style="margin-top:14px"><b class="lm">Touch the screen</b> to chat with them for ${CHAT_MIN} minutes, free.</p><p><b class="lm">Take control</b> for ${CONTROL} SOL and the bots are locked out for ${CONTROL_MIN} minutes. The computer obeys only you.</p><p>Each coin starts from a real story in today’s news. The odds are the bots’ guesses, made for fun. A coin from the bots is a joke, not advice, and most die within minutes.</p><p class="note">Practice version. The AI and the news are real. The SOL, the trading and the Pump.fun launch are simulated.</p>`);
const wallet=()=>show('wallet',head('Your play SOL','It can’t be bought or cashed out.')+`<p class="sum">${me.sol.toFixed(2)}</p><div class="two"><button class="alt" id="refill">Add 10, free</button><button class="alt" id="hush">${hushed?'Turn sound on':'Turn sound off'}</button></div>`);
$('#list').onclick=gallery;$('#rules').onclick=story;$('#wallet').onclick=wallet;$('#logo').onclick=()=>{close();drag={x:0,z:0}};
let saver=null;(async()=>{try{saver=await self.claude?.use?.('downloads')}catch{}})();
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x'in b.dataset)close();else if('all'in b.dataset)gallery();else if(b.dataset.c)coin(coins.find(c=>c.id==b.dataset.c));else if(b.id=='refill'){me.sol+=START;save();wallet()}else if(b.id=='hush'){hushed=!hushed;wallet()}
 else if(b.id=='savepic'){const c=open;if(!saver){b.textContent='Open in Claude to save';return}art(c,1024).toBlob(async d=>{try{await saver.save({filename:(c.tick||'coin').toLowerCase()+'.png',data:d});b.textContent='Saved'}catch{b.textContent='Not saved. Try again'}})}});
addEventListener('keydown',e=>{if(e.key=='Escape')open?close():idea.blur()});

/* ---- looking around ---- */
const cv=$('#gl');let dn=null;cv.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,a:drag.x,b:drag.z,m:0};cv.setPointerCapture(e.pointerId)};
const walk=(x,z)=>{drag.x=Math.max(-3,Math.min(3,x));drag.z=Math.max(-.5,Math.min(7,z))};
cv.onpointermove=e=>{if(!dn)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.m=Math.max(dn.m,Math.hypot(dx,dy));if(dn.m>8)walk(dn.a-dx*.016,dn.b-dy*.016)};
cv.onpointerup=()=>{if(dn&&dn.m<=8){if(open)close();else idea.blur()}dn=null};cv.onpointercancel=()=>dn=null;
cv.addEventListener('wheel',e=>{e.preventDefault();walk(drag.x+e.deltaX*.004,drag.z+e.deltaY*.004)},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.6,0],ArrowRight:[.6,0],ArrowUp:[0,-.6],ArrowDown:[0,.6]}[e.key];if(k){e.preventDefault();walk(drag.x+k[0],drag.z+k[1])}};
// close to the glass while you type, and above the keyboard on a phone
function look(){const w=wide(),t=mine()&&!open,vh=self.visualViewport?visualViewport.height/innerHeight:1,k=t?w?6.3:6.35:w?7.5:7;want.p.set(drag.x,2+drag.z*.17+(t?.1:0),k+drag.z);want.l.set(drag.x*.6,t?1.88:1.72,1);wantLift=w?t?.02:.03:open?.26:t?vh<.8?.5-vh/2-.02:.03:0;wantSide=w&&open?.15:0}
const fit=(el,r,m=0)=>{const[x,y,a,b]=r,h=Math.max(b,m);el.style.transform=`translate(${x.toFixed(1)}px,${(y-(h-b)/2).toFixed(1)}px)`;el.style.width=a.toFixed(1)+'px';el.style.height=h.toFixed(1)+'px'};

/* ---- frame ---- */
let prev=0,acc=0,slow=0,n=0,before=0,was=1,fixed=false,wtxt='',manual=false;
function frame(ms){const raw=ms-prev,dt=Math.min(.1,raw/1000);prev=ms;now+=dt;acc+=dt;while(acc>.25){acc-=.25;market(.25)}
 if(me.was&&!mine()&&!waiting&&!(job&&job.show))ended();
 look();chatter(dt);if(job)work(dt);if(!(job&&job.show)){const m=line?Math.min(line.s.length,Math.floor(line.t*7.5)*4):0,L=me.log.slice(-24).map(l=>[...l]);if(line&&m<line.s.length)for(let i=L.length-1;i>=0;i--)if(L[i][1]==line.s){L[i]=[line.w,line.s.slice(0,m)];break}
  const dots='.'.repeat(Math.floor(now*2)%4),on=mine(),ty=!on?null:waiting?dots:idea.value+(Math.floor(now*2)%2?'_':' '),foot=job?'searching the news'+dots:`[CHAT ${CHAT_MIN} MIN]`,key=[me.log.length,(L.at(-1)||'')[1],m,ty,foot,back].join('|');screen(key,()=>screenChat(L,on?'':foot,ty,back))}
 if(!document.hidden&&!job&&!held()&&!waiting&&(auto-=dt)<0){auto=600;make()}
 btnGen.visible=!held();btnHeld.visible=held();render(now,dt,calm);
 fit(tap,place(-1.24,1.24,TY-.87,TY+.87,1.06));fit($('#green'),place(px(185),px(1025),py(914),py(822),1.4),48);
 const s=held()?'In control '+clock(me.ctl):talking()?'Chat '+clock(me.chat):me.sol.toFixed(2)+' play SOL';if(s!=wtxt)$('#wallet').textContent=wtxt=s;
 if(now-lastSave>5){lastSave=now;save()}
 // step resolution down only for real slowness; phones capped at 30 frames a second keep full quality
 if(!fixed&&!manual&&raw<400){slow+=raw;if(++n==50){const a=slow/50;slow=n=0;if(before&&a>before*.85){quality=was;fixed=true;resize()}else if(a>44&&quality>.6){before=a;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('resize',resize);addEventListener('pagehide',save);
function boot(){paint();resize();let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}if(d&&d.me){const l=(d.me.log||[]).slice(-20);me={...me,...d.me,log:[]};for(const[w,t]of l)add(w,t);coins=(d.mine||[]).filter(c=>c&&c.id&&c.tick);for(const c of coins){c.fut=c.fut||[];if(c.pic){c.im=new Image;c.im.src=c.pic}}}
 look();render(0,.1,true);requestAnimationFrame(m=>{prev=m;loop(m)})}
window.field={drive(sec,steps=1,dt=.033){manual=true;for(let i=0;i<steps;i++){prev=0;frame(dt*1000)}},coins:()=>coins,job:()=>job,me:()=>me,line:()=>line,soon(){auto=0},resume(){manual=false;requestAnimationFrame(m=>{prev=m;loop(m)})}};
Promise.race([Promise.all(['20px Rationale','700 20px Rationale','20px Silkscreen','700 20px Silkscreen'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
