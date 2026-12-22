{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KEY='stamp-field-1',START=10;if(calm)U.sway.value=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),n2=v=>(v<=-.005?'−':'')+Math.abs(v).toFixed(2),signed=v=>(v>=.005?'+':'')+n2(v),tone=v=>v>=.005?'up':v<=-.005?'down':'';
let me={sol:START,put:0,got:0,paid:0,seen:{}},now=0,sel=null,mode='',job=null,hushed=false;
const live=()=>PLANTS.filter(p=>p.c),words=p=>{const c=p.c;return c.state=='bloom'?'In full bloom':c.state=='dead'?'Dead':c.quiet>9?'Wilting':c.att>1?'Growing fast':c.quiet>5?'Thirsty':'Growing'};

/* ---- coin pictures ---- */
const art=(c,size)=>{const o=canvas(size);base(c,size,o,o.getContext('2d'));return o};
const base=(c,size,o,x)=>{if(c.ops)drawPrint(o,{ops:c.ops,name:c.name,note:'$'+c.tick});else if(c.k!=null)drawPrint(o,c.k);else{x.fillStyle=PAPER;x.fillRect(0,0,size,size);if(c.im){x.drawImage(c.im,size*.1,size*.1,size*.8,size*.8);x.strokeStyle=INK;x.lineWidth=size*.009;x.strokeRect(size*.08,size*.08,size*.84,size*.84)}}};
function sign(p){const c=p.c,x=p.cv.getContext('2d'),S=384;x.setTransform(1,0,0,1,0,0);const a=art(c,512);x.fillStyle=PAPER;x.fillRect(0,0,S,S);x.drawImage(a,40,44,432,388,18,14,348,276);x.fillStyle=INK;x.fillRect(0,300,S,84);x.fillStyle=PAPER;x.textAlign='center';x.textBaseline='middle';let f=74;x.font=f+'px Rationale';const w=x.measureText('$'+c.tick).width;if(w>350){f*=350/w;x.font=f+'px Rationale'}x.fillText('$'+c.tick,S/2,344);
 x.strokeStyle=INK;x.lineWidth=7;x.strokeRect(3.5,3.5,S-7,S-7);if(c.mine){x.fillStyle=INK;x.beginPath();x.moveTo(S,0);x.lineTo(S-112,0);x.lineTo(S,112);x.fill();x.fillStyle=PAPER;x.save();x.translate(S-34,34);x.rotate(.785);x.font='34px Rationale';x.fillText('mine',0,0);x.restore()}
 if(c.state=='dead'){x.save();x.translate(S/2,150);x.rotate(-.28);x.strokeStyle=INK;x.lineWidth=9;x.fillStyle='#d6fb45e8';x.beginPath();x.rect(-168,-42,336,84);x.fill();x.stroke();x.fillStyle=INK;x.font='66px Rationale';x.fillText('DEAD',0,4);x.restore()}p.tx.needsUpdate=true}
/* ---- keeping your garden between visits ---- */
let lastSave=0;function save(){try{localStorage.setItem(KEY,JSON.stringify({me,mine:live().filter(p=>p.c.mine||p.c.held||p.c.news).map(p=>{const{im,...c}=p.c;return c})}))}catch{}}
function put(c,p){p=p||free();if(!p)return;p.c=c;p.gr=0;p.wl=0;p.gone=0;p.g.visible=true;p.u.hot.value=0;if(c.pic&&!c.im){c.im=new Image;c.im.onload=()=>p.c==c&&sign(p);c.im.src=c.pic}sign(p);return p}
const order=PLANTS.map((_,i)=>i).sort((a,b)=>Math.abs(PLANTS[a].x)+Math.abs(PLANTS[a].z-7)*.8-Math.abs(PLANTS[b].x)-Math.abs(PLANTS[b].z-7)*.8);
const free=mine=>{const f=order.map(i=>PLANTS[i]).filter(p=>!p.c);return f.length?mine?f[0]:f[Math.floor(Math.random()*f.length)]:null};
function clear(p){p.c=null;p.g.visible=false;if(sel==p)close()}

/* ---- simulated visitors planting coins ---- */
const NAMES=[['Very Doge','DOGE2',0],['Dinner Cat','SALAD',1],['Poptart Cat','NYAN',2],['All Fine','FINE',3],['Stonks Only','STONK',4],['Stare Coin','STARE',5],['Such Wow','WOW',0],['No Salad','NOSAL',1],['Rainbow Run','RAINB',2],['Mug Dog','MUG',3],['Line Go Up','UP',4],['Dun Dun Dun','DUN',5],['Side Eye','SIDE',0],['White Cat','SMUDG',1],['Loop Cat','LOOP',2],['Room Temp','ROOM',3],['Suit Man','SUIT',4],['Tiny Paws','PAWS',5]];let ni=Math.floor(Math.random()*18);
const visitor=()=>{const[a,b,k]=NAMES[ni++%NAMES.length];return newCoin({name:a,tick:b,k})};
let nextBot=4;const queue=[];const say=(s,hot)=>{if(hot)queue.push(['AUDIT',s])};
function trade(p){return(c,s)=>{p.bump=1;spark(p,Math.min(9,1+Math.ceil(Math.abs(s)*2)),s);if(Math.abs(s)>1.6||0)say(`$${c.tick} ${s>0?'bought':'sold'} for ${Math.abs(s).toFixed(2)}`,c.mine)}}
function market(dt){for(const p of live()){const c=p.c,was=c.state;step(c,dt,trade(p));if(c.state!=was){sign(p);if(c.state=='bloom'){say(`$${c.tick} is in full bloom!`,1);spark(p,26);beep([660,880,1320])}else{if(c.mine)say(`$${c.tick} has died`,1);beep([220,150])}save()}
  if(c.state!='live'){p.gone+=dt;if(!c.mine&&!c.held&&sel!=p&&p.gone>(c.news?240:c.state=='dead'?16:70))clear(p)}}
 nextBot-=dt;if(nextBot<0&&PLANTS.length-live().length>5){nextBot=2.5+Math.random()*5;const p=put(visitor());if(p)say(`New seed: $${p.c.tick}`)}}

/* ---- sound ---- */
let ac;function beep(f){try{if(hushed)return;ac=ac||new AudioContext;f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)})}catch{}}

/* ---- views ---- */
const view=$('#view'),panel=$('#panel'),wide=()=>innerWidth>=760;let drag={x:0,z:0};
function look(){const w=wide();
 if(sel){want.p.set(sel.x*.82,2.35,sel.z+4.7);want.l.set(sel.x,1.45+sel.u.ext.value*.45,sel.z);wantLift=w?0:.24;wantSide=w?.15:0}
 else if(mode=='list'||mode=='wallet'){want.p.set(drag.x,w?3.1:4.7,w?14:15.4);want.l.set(drag.x*.8,w?1.75:1.35,1);wantLift=w?0:.3;wantSide=w?.13:0}
 else{const c=chat||mode;want.p.set(drag.x,2+drag.z*.17,(c?w?8.7:8.3:w?7.5:7.5)+drag.z);want.l.set(drag.x*.6,1.72,1);wantLift=w?c?0:.03:c?.245:.1;wantSide=w&&c?.15:0}}
function open(m){mode=m;panel.classList.add('on');document.body.classList.add('busy');panel.scrollTop=0;panel.setAttribute('aria-label',m)}
function close(){mode='';sel=null;ring.visible=false;panel.classList.remove('on');document.body.classList.remove('busy')}
const head=(t,sub,k)=>`<div class="top">${k?'<canvas id="th" width="192" height="192"></canvas>':''}<div style="flex:1"><h2 id="ph">${esc(t)}</h2>${sub?`<p id="st">${esc(sub)}</p>`:''}</div><button class="x" data-x>Close</button></div>`;
function pick(p){sel=p;open('coin');const c=p.c;ring.visible=true;ring.position.set(p.x,p.g.position.y,p.z);view.innerHTML=head(c.name,'x',1)+`<canvas id="spark"></canvas><div class="nums"><div><span>Worth, SOL</span><b style="font-weight:400" id="v1"></b></div><div${c.cost?'':' hidden'}><span>You hold</span><b style="font-weight:400" id="v2"></b></div><div${c.cost?'':' hidden'}><span>You are</span><b style="font-weight:400" id="v3"></b></div></div>
 ${signal(c)}<button class="go" id="sell" style="max-width:none"></button><p class="note" id="mk"></p>${c.news?'<button class="alt" id="savepic" style="width:100%;margin-top:12px">Save picture</button>':''}`;$('#th').getContext('2d').drawImage(art(c,384),0,0,192,192);coinView()}
function coinView(){if(mode!='coin'||!sel||!sel.c)return;const c=sel.c,q=quote(c,c.held),pl=q+c.back-c.cost;$('#st').textContent=`$${c.tick} · ${words(sel)}`;$('#v1').textContent=worth(c).toFixed(1);$('#v2').textContent=n2(q);$('#v3').textContent=c.cost?signed(pl):'not in';$('#v3').className=c.cost?tone(pl):'';
 $('#sell').hidden=c.held<=0;$('#sell').textContent=`Sell yours for ${n2(q)}`;if(c.state!='live'&&c.mine&&c.held<=0){$('#sell').hidden=false;$('#sell').textContent='Clear this plot'}
 $('#mk').textContent=(c.state=='dead'?'Traders left, so it died.':c.state=='bloom'?'It filled its pool, which few coins do.':`${Math.round(c.sol/FULL*100)}% of the way to full bloom.`);
 const cv=$('#spark'),d=Math.min(3,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!=Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const x=cv.getContext('2d'),a=[...c.hist,worth(c)],lo=Math.min(...a)*.98,hi=Math.max(...a)*1.02+.01;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.beginPath();a.forEach((v,i)=>x.lineTo(i/Math.max(1,a.length-1)*(w-4)+2,h-4-(v-lo)/(hi-lo)*(h-8)));x.strokeStyle=c.state=='dead'?'#94c9ae':'#dbff45';x.lineWidth=2.5;x.lineJoin='round';x.stroke();x.lineTo(w-2,h);x.lineTo(2,h);x.fillStyle=c.state=='dead'?'#94c9ae1c':'#dbff4526';x.fill()}
function harvest(p){const c=p.c;if(c.held<=0){clear(p);save();return}const g=sell(c,c.held);c.held=0;c.back+=g;me.sol+=g;me.got+=g;spark(p,12,-1);beep([780,520]);save()}
function listView(){const L=live().sort((a,b)=>(b.c.mine||b.c.held>0)-(a.c.mine||a.c.held>0)||worth(b.c)-worth(a.c));view.innerHTML=head('Coins','Every coin the bots have sent')+'<div class="list">'+L.map(p=>{const c=p.c,pl=quote(c,c.held)+c.back-c.cost;return`<button data-i="${PLANTS.indexOf(p)}"><canvas width="96" height="96"></canvas><span>${esc(c.name)}<small>$${esc(c.tick)}, ${words(p).toLowerCase()}</small></span><span>${worth(c).toFixed(1)} SOL<small class="${c.cost?tone(pl):''}">${c.cost?'you '+signed(pl):c.mine?'yours':''}</small></span></button>`}).join('')+'</div>';view.querySelectorAll('.list button').forEach(b=>b.firstChild.getContext('2d').drawImage(art(PLANTS[b.dataset.i].c,256),0,0,96,96));open('list')}
function walletView(){const h=live().reduce((s,p)=>s+quote(p.c,p.c.held),0),t=me.sol+h-(me.refills||0)*START-START;view.innerHTML=head('Your pocket','Play money. It can’t be bought or cashed out.')+`<div class="nums"><div><span>In hand</span>${n2(me.sol)}</div><div><span>In lilies</span>${n2(h)}</div><div><span>Overall</span><span class="${tone(t)}" style="font-size:24px;${tone(t)?'':'color:inherit'}">${signed(t)}</span></div></div><p class="note" style="margin:0 0 14px">You have spent ${me.paid.toFixed(2)} talking to the bots.</p><div class="two"><button class="alt" id="refill">Add 10, free</button><button class="alt" id="hush">${hushed?'Turn sound on':'Turn sound off'}</button></div>`;open('wallet')}
const rules=()=>{view.innerHTML=head('The story')+`<p>It’s 2126. The humans are gone and nobody knows why. This is the last computer, and four bots live in it.</p><p>They found a way to reach the past: you. But the signal is so weak that only a tiny pixel picture and a ticker get through. So every warning arrives as a memecoin, and every time, we trade it.</p><ul><li><b>MOTHER</b> runs the machine and still believes in us.</li><li><b>BISCUIT</b> used to run a toaster. Loves everyone.</li><li><b>AUDIT</b> counts everything and blames everyone.</li><li><b>NULL</b> may know what happened.</li></ul><p style="margin-top:14px">Each warning starts from a real story in today’s news. The odds on each future are the bots’ guesses, made for fun. They aren’t forecasts.</p><p>The bots make the coins. Add SOL to a message to get their attention: the more you add, the more they do. A coin from the bots is a joke, not advice, and most of them die within minutes.</p><p class="note">Practice version. The AI and the news are real. The SOL, the traders and the Pump.fun launch are simulated.</p>`;open('rules')};

/* ---- what the bots found, and where it leads ---- */
const signal=c=>c.news?`<div class="sig"><p>${esc(c.news)}${c.url?` <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.src||'Read it')}</a>`:''}</p>${c.fut.map(([p,t],i)=>`<div class="fu${i?'':' top1'}"><b>${p}%</b><span>${esc(t)}<i style="width:${p}%"></i></span></div>`).join('')}</div>`:'';

/* ---- the bots, talking ---- */
const idea=$('#idea'),log=$('#log'),say2=s=>{$('#news').textContent=s};let chat=false,pay=ANSWER,auto=1e9,line=null,gap=1.2,idleN=0,waiting=false,lastMsg='';me.log=[];
function add(who,text,id){me.log.push(id?[who,text,id]:[who,text]);if(me.log.length>40)me.log.shift();const p=document.createElement('p'),b=document.createElement('b');p.className=who=='YOU'?'you':who=='·'?'sys':'';if(who!='·')b.textContent=who;p.append(b,' '+text);if(id){const q=document.createElement('button');q.textContent='See it';q.dataset.c=id;p.append(' ',q)}log.append(p);while(log.children.length>40)log.firstChild.remove();log.scrollTop=log.scrollHeight}
log.onclick=e=>{const id=e.target.dataset.c;if(id){const p=live().find(p=>p.c.id==id);p?pick(p):e.target.replaceWith('(gone)')}};
const fill=s=>{const L=live(),t=L.filter(p=>p.c.state!='dead').sort((a,b)=>worth(b.c)-worth(a.c))[0],d=L.find(p=>p.c.state=='dead');if(s.includes('{D}')&&!d||s.includes('{T}')&&!t)return null;const pc=t?Math.round((worth(t.c)/27.96-1)*100):0;return s.replace('{T}',t&&'$'+t.c.tick).replace('{P}',(pc>0?'up ':pc<0?'down ':'')+Math.abs(pc)+'%').replace('{D}',d&&'$'+d.c.tick)};
let bag=[];function chatter(dt){if(job&&job.show)return;if(line){line.t+=dt;if(line.t<line.s.length/30+1.7)return;line=null;gap=queue.length?.5:7}
 gap-=dt;if(gap>0||waiting)return;if(!queue.length){if(!bag.length)bag=IDLE.map((_,i)=>i).sort(()=>Math.random()-.5);const s=(idleN++?IDLE[bag.pop()]:me.met?[['MOTHER','You came back.'],['BISCUIT','I told you they would!'],['AUDIT','He told us nothing of the kind.']]:[['MOTHER','Hello? Is someone there? What year is it for you?'],['AUDIT','They never hear us.'],['MOTHER','It’s 2126 here. You’re all gone. We’d like to help.'],['BISCUIT','But we can only send memes! Sorry!']]).map(([w,t])=>[w,fill(t)]);me.met=1;if(s.some(x=>!x[1]))return;queue.push(...s)}
 const[w,s]=queue.shift();line={w,s,t:0};add(w,s);if(!hushed&&ac)beep([{MOTHER:220,BISCUIT:520,AUDIT:330,NULL:110}[w]||260])}
const inControl=()=>(me.ctl||0)>Date.now(),coinList=()=>live().filter(p=>p.c.mine).slice(-4).map(p=>`$${p.c.tick} (${p.c.name}, ${words(p).toLowerCase()})`).join(', ');
const NOAI={none:'The bots can only hear you when this page is open in Claude.',not_granted:'The bots need your OK to use the AI. Send it again to allow it.',rate_limited:'Too much static. Wait a minute and try again.'};
const poor='Not enough play SOL. Tap your balance to add more.',charge=n=>{me.sol-=n;me.paid+=n;save()};
async function send(msg){const ctl=inControl(),n=pay==COIN&&ctl?0:pay;if(waiting)return false;if(me.sol<n){say2(poor);return false}
 if(pay==COIN){if(job){say2('They’re already making a coin. Wait for it to land.');return false}add('YOU',msg);queue.length=0;line=null;say2('');insert();make(msg,n,true);return true}
 add('YOU',msg);queue.length=0;line=null;waiting=true;if(n)insert();say2('');const order=ctl||n==CONTROL?msg:'';let r=null,err;
 try{r=await talk(msg,me.log.slice(-10,-1),coinList(),n>0||ctl,order)}catch(e){err=e&&e.code||'x'}waiting=false;
 if(err||!r.length&&(n||ctl)){say2(NOAI[err]||'The signal dropped. You weren’t charged. Try again.');if(!idea.value)idea.value=msg;return true}
 if(!r.length){add('·','They read it and moved on.');gap=5;return true}
 if(n&&!(ctl&&n==ANSWER))charge(n);if(n==CONTROL){me.ctl=Math.max(Date.now(),me.ctl||0)+180000;me.on=1;setPay(0)}gap=0;queue.push(...r);return true}
$('#ask').onsubmit=async e=>{e.preventDefault();const m=idea.value.trim();if(!m){idea.focus();return}const t=idea.value;idea.value='';if(!await send(m))idea.value=t};
const PAYS=[[0,'Free','They may ignore you.'],[ANSWER,ANSWER,'They will answer you.'],[COIN,COIN,'They make a coin about it.'],[CONTROL,CONTROL,'They obey you for 3 minutes.']];
$('#pay').innerHTML=PAYS.map(([v,l])=>`<button type="button" data-p="${v}">${l}</button>`).join('');$('#pay').onclick=e=>{if(e.target.dataset.p)setPay(+e.target.dataset.p)};
function setPay(v){pay=v;[...$('#pay').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p==v));hint()}
function hint(){const l=Math.max(0,(me.ctl||0)-Date.now()),t=l?`You’re in control for ${Math.floor(l/60000)}:${String(Math.floor(l/1000)%60).padStart(2,'0')}. They do what you say, free.`:PAYS.find(p=>p[0]==pay)[2];if($('#hint').textContent!=t)$('#hint').textContent=t;if(!l&&me.on){me.on=0;setPay(ANSWER);queue.push(['MOTHER','We have the controls back.'],['AUDIT','Checking for damage.'])}}
// a coin drops into the slot whenever SOL is added
let slot=9,btnT=9;const insert=()=>{slot=0;beep([1900,2600])};
function toggle(v=!chat){chat=v;btnT=0;beep([v?420:300]);document.body.classList.toggle('chat',v);btnGen.visible=!v;btnShut.visible=v;$('#toggle').setAttribute('aria-expanded',v);if(mode)close();drag={x:0,z:0};if(v){log.scrollTop=log.scrollHeight;if(auto>1e8&&auto<1e10)auto=25;if(wide())idea.focus()}else idea.blur()}

/* ---- the bots make a coin: today's news, three futures, a picture of the likely one ---- */
function make(topic='',fee=0,asked=false){if(job)return;const j=job={fee,topic,t:0,s:0,st:0,shown:0,acc:0,show:false,ac:new AbortController};if(!asked)queue.push(...LOOK);
 const no=m=>{if(job!=j)return;job=null;if(asked){say2(m);if(!idea.value)idea.value=topic}},go=d=>{if(job!=j)return;if(!/^ok\b/i.test(d.check)){no(`They couldn’t send that one: it ${/^(it|uses|shows|has|is)\b/i.test(d.check)?d.check.replace(/^it /i,''):'broke a rule'}. You weren’t charged.`);if(!asked)auto=60;return}j.d=d;j.show=true;line=null;queue.length=0;beep([700,900])};
 invent(topic,me.used||[],()=>{},j.ac.signal).then(go,e=>{const c=e&&e.code;if(!asked&&(c=='none'||c=='nonews')&&!me.reh){me.reh=1;j.fake=true;go({src:'',url:'',check:'ok',...REHEARSAL[Math.floor(Math.random()*REHEARSAL.length)]});return}if(!asked)auto=1e11;no(NOAI[c]||'The signal broke up. You weren’t charged. Try again.')});
 setTimeout(()=>{if(job==j&&!j.show){j.ac.abort();no('The signal took too long. You weren’t charged. Try again.')}},240000)}
const show=c=>{const m=fresh.material.uniforms.map.value;m.image.getContext('2d').drawImage(art(c,1024),0,0);m.needsUpdate=true};

/* ---- the machine at work ---- */
let scr='';const screen=(k,f)=>{if(k!=scr){scr=k;f()}};
function work(dt){const j=job,d=j.d;if(!j.show)return;j.st+=dt;const e=j.st,next=()=>{j.s++;j.st=0};
 if(j.s==0){screen('news'+d.news,()=>screenText(j.fake?'REHEARSAL':'TODAY, BACK THEN',d.news,46));if(e>4.5)next()}
 else if(j.s==1){screen('fut'+d.news,()=>screenText('BY 2126',d.fut.map(f=>f[0]+'% '+f[1]).join('\n'),40));if(e>5)next()}
 else if(j.s==2){const n=d.ops.length;if((j.acc+=dt)>.14&&j.shown<n){j.acc=0;j.shown++;if(j.shown%3==0)beep([500+j.shown*9]);j.st=0}screen('art'+j.shown,()=>screenArt({ops:d.ops.slice(0,j.shown)},d.name,d.tick,d.fut[0]?d.fut[0][0]+'% likely':''));
  if(j.shown>=n&&e>1.8){let t=(d.tick||d.name.toUpperCase().replace(/[^A-Z0-9]/g,'')||'MEME').slice(0,7);if(live().some(p=>p.c.state!='dead'&&p.c.tick==t))t=t.slice(0,6)+'2';
   j.c=newCoin({name:d.name,tick:t,line:d.line,ops:d.ops,news:d.news,src:d.src,url:d.url,fut:d.fut,mine:!!j.topic});me.used=[...(me.used||[]),d.news].slice(-12);if(j.fee)charge(j.fee);show(j.c);
   const F=order.map(i=>PLANTS[i]).filter(p=>p.z<5.4&&Math.abs(p.x)<(wide()?3.6:2.3));let p=F.find(p=>!p.c)||F.filter(p=>!p.c.mine&&!p.c.held&&!p.c.news&&p!=sel).sort((a,b)=>worth(a.c)-worth(b.c))[0]||free(true)||live().filter(p=>!p.c.held&&p!=sel).sort((a,b)=>worth(a.c)-worth(b.c))[0];if(p.c)clear(p);j.p=p;next();beep([420,420,420])}}
 else{const p=j.p,a=ss(0,.8,e),b=ss(.7,1.5,e),f=ss(2.6,3.8,e),s=mix(.8,.4,f);fresh.visible=true;fresh.position.set(mix(0,p.x+(p.x>0?-.62:.62),f),mix(mix(.47,1.7,b),.42,f)+Math.sin(f*PI)*1.1,mix(mix(.55,2.1,a)+b*.6,p.z+.3,f));fresh.rotation.set(mix(-PI/2,0,b)-f*.12,f*6.283,0);fresh.scale.set(s,s,s);
  if(e>3.85){fresh.visible=false;put(j.c,p);spark(p,18);beep([520,660,880]);add('·',`$${j.c.tick} landed in the field.`,j.c.id);queue.push(...TELLS.slice(0,1).map(([w,t])=>[w,t.replace('{X}',j.c.tick)]),...(d.say||[]),TELLS[1]);gap=1;job=null;scr='';if(auto<1e10)auto=600;save()}}}
/* ---- input ---- */
const cv=$('#gl');let dn=null;cv.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,a:drag.x,b:drag.z,m:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dn){if(e.pointerType=='mouse')cv.style.cursor=cast(e.clientX,e.clientY)?'pointer':'grab';return}const dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.m=Math.max(dn.m,Math.hypot(dx,dy));if(dn.m>8&&!sel){walk(dn.a-dx*.016,dn.b-dy*.016)}};
const walk=(x,z)=>{drag.x=Math.max(-3,Math.min(3,x));drag.z=Math.max(-1.2,Math.min(7,z))};
cv.onpointerup=e=>{const d=dn;dn=null;if(!d||d.m>8)return;const h=cast(e.clientX,e.clientY);if(h=='machine')toggle();else if(h)pick(h);else if(mode)close()};cv.onpointercancel=()=>dn=null;
cv.addEventListener('wheel',e=>{e.preventDefault();if(!sel)walk(drag.x+e.deltaX*.004,drag.z+e.deltaY*.004)},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.6,0],ArrowRight:[.6,0],ArrowUp:[0,-.6],ArrowDown:[0,.6]}[e.key];if(k){e.preventDefault();walk(drag.x+k[0],drag.z+k[1])}};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(mode)close();else if(chat)toggle(false)}});
$('#toggle').onclick=$('#shut').onclick=()=>{toggle();$(chat?'#shut':'#toggle').focus({preventScroll:true})};const view1=f=>()=>{sel=null;ring.visible=false;f()};
$('#list').onclick=view1(listView);$('#rules').onclick=view1(rules);$('#wallet').onclick=view1(walletView);$('#logo').onclick=()=>{close();drag={x:0,z:0}};
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x'in b.dataset)close();else if(b.id=='savepic')savePic(sel.c);else if(b.id=='sell'){harvest(sel);coinView()}else if(b.dataset.i&&b.closest('.list')){const p=PLANTS[b.dataset.i];p.c?pick(p):listView()}else if(b.id=='refill'){me.sol+=START;me.refills=(me.refills||0)+1;save();walletView()}else if(b.id=='hush'){hushed=!hushed;walletView()}});

let saver=null;(async()=>{try{saver=await self.claude?.use?.('downloads')}catch{}})();
function savePic(c){const b=$('#savepic'),o=art(c,1024);if(!saver){b.textContent='Open in Claude to save';return}o.toBlob(async d=>{try{await saver.save({filename:(c.tick||'coin').toLowerCase()+'.png',data:d});b.textContent='Saved'}catch{b.textContent='Not saved. Try again'}})}
/* ---- frame ---- */
let prev=0,acc=0,slow=0,n=0,before=0,was=1,fixed=false,wtxt='',vt=0,manual=false;
function plants(dt){for(const p of PLANTS){if(!p.c)continue;const c=p.c,g=c.state=='dead'?Math.max(.12,Math.sqrt(c.sol/FULL)):Math.sqrt(c.sol/FULL),k=1-Math.exp(-dt*2.2);p.gr=mix(p.gr,1,k);const s=mix(.05,mix(.72,1.08,sat(g*1.6)),p.gr)*(1+.05*p.bump);p.bump*=Math.exp(-dt*5);const o=sel,near=o?p!=o&&p.z>o.z+.3&&Math.abs(p.x-o.x)<2.3:p.z>cam.p.z-3.1;p.hide=mix(p.hide||0,near?1:0,1-Math.exp(-dt*7));const v=1-p.hide*.999;p.l.scale.set(s*v,s*v,s*v);p.u.ext.value=mix(p.u.ext.value,g*1.5,k);p.wl=mix(p.wl,c.state=='dead'?1:c.state=='bloom'?0:sat((c.quiet-6)/16)*.55,1-Math.exp(-dt*1.4));p.u.wilt.value=p.wl;p.sm.uniforms.tone.value=c.state=='dead'?.5:.78;p.u.hot.value=c.state=='bloom'||(c.state=='live'&&(c.sol>9||c.att>1.4))?1:0;const q=mix(.2,1,p.gr);p.s.scale.set(q*v,q*v,q*v)}}
function frame(ms){const raw=ms-prev,dt=Math.min(.1,raw/1000);prev=ms;now+=dt;acc+=dt;while(acc>.25){acc-=.25;market(.25)}look();if(job)work(dt);if(!(job&&job.show)){const n=line?Math.min(line.s.length,Math.floor(line.t*7.5)*4):0,L=me.log.slice(-7).map(l=>l.slice(0,2));if(line&&n<line.s.length){for(let i=L.length-1;i>=0;i--)if(L[i][1]==line.s){L[i]=[line.w,line.s.slice(0,n)];break}}const bl=Math.floor(now*2)%4,f=waiting?'READING'+'.'.repeat(bl):job?'SEARCHING THE NEWS'+'.'.repeat(bl):'';screen(me.log.length+(L.at(-1)||'')[1]+n+f,()=>screenChat(L,f))}
 if(chat&&!document.hidden&&!job&&(auto-=dt)<0){auto=600;make()}
 slot+=dt;btnT+=dt;{const k=ss(.1,.6,slot)*(1-ss(1.3,1.4,slot));coin.position.z=mix(1.42,1.12,k);coin.rotation.x=-k*5;coin.visible=k<.98}btnGen.position.z=btnShut.position.z=1.36-.07*Math.sin(sat(btnT/.35)*PI)
 plants(dt);render(now,dt,calm);vt+=dt;if(vt>.25){vt=0;coinView();hint()}const w=me.sol.toFixed(2)+' play SOL';if(w!=wtxt)$('#wallet').textContent=wtxt=w;
 chatter(dt);if(now-lastSave>5){lastSave=now;save()}
 // step resolution down only for real slowness; phones capped at 30 frames a second keep full quality
 if(!fixed&&!manual&&raw<400){slow+=raw;if(++n==50){const a=slow/50;slow=n=0;if(before&&a>before*.85){quality=was;fixed=true;resize()}else if(a>44&&quality>.6){before=a;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('resize',resize);addEventListener('pagehide',save);
function boot(){paint();setPay(ANSWER);resize();let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}if(d&&d.me){me={...me,...d.me};for(const l of me.log.splice(0))if(l[0]!='·'||l[2])add(...l);for(const c of d.mine||[])put(c,free(true))}
 // the field is already mid-evening when you arrive
 let dead=0;for(let i=0;i<17&&PLANTS.some(p=>!p.c);i++){const c=visitor(),T=Math.random()*70;for(let k=0;k<T;k+=.5){step(c,.5);if(c.state=='dead')break}if(c.state=='dead'&&++dead>2){i--;dead=2;continue}put(c)}
 look();PLANTS.forEach(p=>{p.gr=1});for(let i=0;i<8;i++)plants(.5);render(0,.1,true);requestAnimationFrame(m=>{prev=m;loop(m)})}
window.field={drive(sec,steps=1,dt=.033){manual=true;for(let i=0;i<steps;i++){prev=0;const r=i==steps-1?render:null;frame(dt*1000)}},live,job:()=>job,me:()=>me,sel:()=>sel,make,soon(){auto=0},resume(){manual=false;requestAnimationFrame(m=>{prev=m;loop(m)})}};
Promise.race([Promise.all(['20px Rationale','20px Silkscreen','700 20px Silkscreen','700 20px "Courier Prime"','20px "Courier Prime"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
