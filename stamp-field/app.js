{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KEY='last-computer-1';if(calm)U.sway.value=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),wide=()=>innerWidth>=760;
// me: what this browser remembers. S: what the server says is true for everyone
let me={w:''},S={up:false,open:false,net:'',you:'',by:'',byLeft:0,price:{chat:{sol:.1,min:5},control:{sol:1,min:3}},pass:{kind:'',left:0,stop:false,next:false,coin:false,wait:false,to:''},here:0,bot:null,mood:'',look:false,ink:false,hack:{by:'',bots:{}}},said1=[],coins=[],now=0,job=null,hushed=false,drag={x:0,z:0};
const cost=k=>S.price[k].sol,mins=k=>S.price[k].min,pct=n=>(n>0?'up ':n<0?'down ':'')+Math.abs(n)+'%',words=c=>state(c);

/* ---- the coins the bots have sent. They only ever appear on a screen. ---- */
const PIC=new Map,pic=src=>{let i=PIC.get(src);if(!i){PIC.set(src,i=new Image);i.src=src;i.onload=()=>scr=''}return i},ok1=i=>i.complete&&i.naturalWidth>0,dotsUrl=c=>'/m/'+c.id+'.dots.png';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}};

/* ---- sound ---- */
let ac;function beep(f){try{if(hushed||!ac)return;f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='square';o.frequency.value=q;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch{}}
addEventListener('pointerdown',()=>{try{ac=ac||new AudioContext;ac.resume()}catch{}});

/* ---- the conversation. It lives in the Chat window, and small on the machine when you stand in the field ---- */
const termEl=$('#term'),app=$('#chatapp'),idea=$('#idea'),log=$('#log'),queue=[];let term=false,termT=9,line=null,gap=1.2,waiting=false,last='';
const tag=OS.el,coinLine=id=>{const c=coins.find(c=>c.id==id);return c?`The bots made $${c.tick}.`:'The bots made a coin.'};
function follow(f){const end=log.scrollHeight-log.scrollTop-log.clientHeight<90;f();if(end)log.scrollTop=log.scrollHeight}
// a source is a name and an address
const src1=t=>{const i=t.indexOf('|');return[t.slice(0,i),t.slice(i+1)]};
function entry(who,text){if(who=='~'){const[n,u]=src1(text),p=tag('p','sys'),a=tag('a','',n);if(/^https:\/\//.test(u))a.href=u;a.target='_blank';a.rel='noopener';p.append('Source: ',a);return p}if(who=='@'){const c=coins.find(c=>c.id==text);if(c)return card(c).el;who='·';text=coinLine(text)}const you=who=='YOU'||who=='>',p=tag('p',you?'you':who=='·'?'sys':!(who in BOTS)&&who!='COMPUTER'?'hum':'');if(who!='·')p.append(tag('b','',you?'YOU':who),' ');p.append(text);return p}
function add(who,text){said1.push([who,text]);if(said1.length>60)said1.shift();last=who=='@'?coinLine(text):who=='~'?'Source: '+src1(text)[0]:who=='·'?text:who.replace('>','YOU')+': '+text;follow(()=>{log.append(entry(who,text));while(log.children.length>60)log.firstChild.remove()});if(who=='YOU'||who=='>')log.scrollTop=log.scrollHeight}
const futures=c=>(c.fut||[]).map(([p,t],i)=>`<div class="fu${i?'':' top1'}"><b>${p}%</b><span>${esc(t)}<i style="width:${Math.min(100,p)}%"></i></span></div>`).join(''),
 story1=c=>c.news?`<h3>Today, back then</h3><p>${esc(c.news)}${c.url?` <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.src||'Read it')}</a>`:''}</p>`:'';
// a coin arriving in the chat: news, futures, then the picture, as the bots work
function card(c){const el=tag('article','card');el.innerHTML=`<div>${story1(c)}</div><div><h3>Where it could lead</h3>${futures(c)}</div><button type="button" ${c.id?`data-c="${esc(c.id)}"`:'disabled'}><canvas width="400" height="400"></canvas><span>${esc(c.name)}</span><small>$${esc(c.tick)}</small></button>`;
 const fut=el.children[1],shotB=el.children[2],x=shotB.firstChild.getContext('2d'),draw=up=>{x.drawImage(pic('frame.jpg'),0,0,400,400);const m=pic('/m/'+(c.id||c.pid)+'.small.jpg'),h=Math.round(52+up*292);if(!up)return;ok1(m)?x.drawImage(m,0,0,400,up<1?h:400,0,0,400,up<1?h:400):m.addEventListener('load',()=>draw(up),{once:true})};if(!c.news)fut.hidden=true;if(c.id)draw(1);return{el,draw,stage(s){fut.hidden=s<1;shotB.hidden=s<2}}}
log.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)coinWin(b.dataset.c)});
const HELLO=[['MOTHER','You came back.'],['BISCUIT','I told you they would!'],['AUDIT','You told us nothing of the kind.']];
function chatter(dt){if(job&&job.show)return;if(line){line.t+=dt;if(line.t<line.s.length/30+1.3)return;line=null;gap=queue.length?.3:0}
 gap-=dt;if(gap>0||!queue.length)return;
 const[w,s]=queue.shift();if(w=='~'){add(w,s);return}line={w,s,t:0};add(w,s);if(w!='·')beep([{MOTHER:220,BISCUIT:520,AUDIT:330,NULL:110}[w]||160])}

function drawTerm(){if(tale){omen();return}const m=line?Math.min(line.s.length,Math.floor(line.t*7.5)*4):0,L=said1.slice(-9).map(l=>l[0]=='@'?['·',coinLine(l[1])]:l[0]=='~'?['·','Source: '+src1(l[1])[0]]:[...l]);if(line&&m<line.s.length)for(let i=L.length-1;i>=0;i--)if(L[i][1]==line.s){L[i]=[line.w,line.s.slice(0,m)];break}
 const busy=job?'Making a coin'+'.'.repeat(Math.floor(now*2)%4):'';screen([said1.length,(L.at(-1)||'')[1],m,busy].join('|'),()=>screenChat(L,{busy,size:52}))}

/* ---- two ways in: chat, or sole control. Each has its price ---- */
const held=()=>S.pass.kind=='control',talking=()=>S.pass.kind=='chat',mine=()=>!!S.pass.kind,clock=(t=S.pass.left)=>{const l=Math.max(0,Math.ceil(t/1000));return Math.floor(l/60)+':'+String(l%60).padStart(2,'0')};
const type=()=>{if(OS.has('chat'))OS.front('chat'),idea.focus({preventScroll:true})};
function enter(){if(term)return;term=true;termT=0;document.body.classList.add('term');size();glass();if(wide()&&!OS.has('chat'))chatWin()}
function leave(){term=false;termT=0;idea.blur();document.body.classList.remove('term');cv.focus({preventScroll:true})}
// the frame and the glass are redrawn for the space there is, also above a phone's keyboard
let glassKey='',glassT=0;function glass(){const w=termEl.clientWidth,h=termEl.clientHeight,k=w+','+h;if(!term||k==glassKey)return;glassKey=k;const g=drawGlass($('#glass'),w,h);for(const i in g)termEl.style.setProperty('--'+i,g[i].toFixed(1)+'px');termEl.classList.toggle('short',!wide()&&h<520);OS.fit();log.scrollTop=log.scrollHeight}
const vv=self.visualViewport,size=()=>{clearTimeout(glassT);glassT=setTimeout(glass,120);if(vv){termEl.style.height=vv.height+'px';termEl.style.top=vv.offsetTop+'px'}};vv?.addEventListener('resize',size);vv?.addEventListener('scroll',()=>{termEl.style.top=vv.offsetTop+'px'});
const txt=(e,t)=>{if(e.textContent!=t)e.textContent=t};let shown='';
function chatMode(){const m=held()?'control':talking()?'chat':'watch';if(m==shown)return;shown=app.dataset.m=m;txt($('#send'),m=='control'?'Run':'Send');idea.setAttribute('aria-label',m=='control'?'Type anything':'Ask the bots');hint();log.scrollTop=log.scrollHeight}
// what you could type, one idea at a time
const HINTS={chat:['Ask the news','What’s big today?','Where could it go?','What if cash ends?','And for my dog?'],control:['Type anything','Make Biscuit a pirate','Shake the ground','Turn off the lights','Coin about the moon','Read an old email','Audit, apologise']};let hi=0,ht=0;
const hint=()=>{const L=HINTS[shown];if(L)idea.placeholder=L[hi++%L.length]};
let pt=0,lt=1;function tick(dt){if((ht+=dt)>3.5){ht=0;if(!idea.value&&mine()&&!waiting)hint()}if((lt+=dt)>.5){lt=0;pulse();if(dropT>0&&(dropT-=.5)<=0){$('#drop').hidden=true;calmTab()}}chatMode();if(!term)return;txt($('#timer'),mine()?(held()?'Hack ':'Chat ')+clock():'');$('#send').disabled=waiting||held()&&!!job;
 const dots='.'.repeat(1+Math.floor(now*2.5)%3);txt($('#typing'),!S.up?'Looking for a signal'+dots:waiting?(held()?'Working':'The bots are reading')+dots:job?job.show?'':(held()?'Making your coin. The clock is stopped':'It’s making a coin')+dots:S.look?'It’s reading the news'+dots:S.by&&!held()?`${S.by} is hacking it. ${talking()?'Your time is paused':clock(S.byLeft)+' left'}`:S.pass.next?'You’re next':S.pass.wait?'Your coin is in line'+dots:'');
 const st=$('#strip');st.hidden=OS.top()=='chat'||wide()&&OS.seen('chat');if(!st.hidden)txt(st.firstChild,last);
 if((pt+=dt)>1){pt=0;for(const e of document.querySelectorAll('[data-pct]')){const c=coins.find(c=>c.id==e.dataset.pct);if(c){txt(e,state(c));e.className=mood(c)}}}}
const state=c=>c.state=='new'?(!c.maker&&Date.now()-c.at>6e5?'lost':'on its way'):c.state=='dead'?'dead':c.state=='done'?'made it':pct(c.pct),mood=c=>c.state=='dead'?'dead':'';

/* ---- the line to the server ---- */
async function call(what,o){let r;try{r=await fetch('/api/'+what,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)})}catch{throw Error('No signal. Check your connection.')}const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.why||'Something broke. Try again.');return d}
const upsert=c=>{const i=coins.findIndex(x=>x.id==c.id);if(i<0)coins.push(c);else Object.assign(coins[i],c);OS.refresh('coins');OS.refresh('top');OS.refresh('news');OS.refresh('coin'+c.id)},mineLine=l=>[l.sid&&l.sid==S.you?'YOU':l.who,l.text];
const setPass=p=>{const was=S.pass.kind,had=S.pass.coin;S.pass=p;$('#mint').hidden=!p.coin;if(!p.coin)OS.close('make');if(p.kind&&p.kind!=was){OS.close('pay');OS.close('control');beep(p.kind=='control'?[110,220,440,880]:[520,780]);if(tale)arrive(true);enter();chatWin();chatMode();type()}else if(was&&!p.kind){const w=was=='chat';add('·',w?'Time’s up.'+(had?' The bots will pick your coin.':''):'Time’s up. The bots have the machine back.')}};
let ready=false,held0=[],want1=(/^\/c\/(\w+)$/.exec(location.pathname)||[])[1]||'';
/* ---- the moment everyone is here for ---- */
const TITLE='The Last Computer',calmTab=()=>document.title=TITLE,bell=()=>me.bell&&self.Notification?.permission=='granted';let dropped=null,dropT=0;
function wake(t){document.title='● '+t;beep(t.startsWith('$')?[660,880,1320,1760]:[110,140,110,140]);if(!calm&&!t.startsWith('$'))shake=.5;if(document.hidden&&bell())try{const n=new Notification(t,{body:t.startsWith('$')?'Open it on Pump.fun.':'Come and watch.',tag:'coin'});n.onclick=()=>{focus();n.close()}}catch{}}
function drop(c){dropped=c;dropT=60;const d=$('#drop');d.textContent='';const l=tag('a','green','Open');l.href=out1(c);l.target='_blank';l.rel='noopener';const x=tag('button','x','×');x.type='button';x.setAttribute('aria-label','Close');x.onclick=()=>{d.hidden=true;calmTab()};const p=tag('p','');p.append(PURSE.addr&&c.maker==PURSE.addr?'Your ':'',tag('b','','$'+c.tick),' is live');d.append(thumb(c),p,l,x);d.hidden=false}
const out1=c=>S.net=='mainnet'?'https://pump.fun/coin/'+c.mint:`https://solscan.io/token/${c.mint}?cluster=${S.net}`,since=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/6e4));return m<1?'just now':m<60?m+' min ago':m<2880?Math.floor(m/60)+' h ago':Math.floor(m/1440)+' days ago'};
function pulse(){const L=coins.filter(c=>c.mint).pop(),N=coins.filter(c=>!c.mint&&Date.now()-c.at<6e5).pop(),e=$('#now');txt(e,!S.up?'Looking for a signal…':job?'It’s making a coin. Watch the screen.':N?`$${N.tick} is on its way to Pump.fun…`:S.look?'It woke up. It’s reading the news.':S.by?S.by+' is hacking it':L?`Last coin ${since(L.at)}. Next: nobody knows.`:'No coin yet. Nobody knows when.');$('#live').classList.toggle('hot',!!(job||N||S.look));txt($('#here'),S.here>1?S.here+' watching':'');const b=$('#bell');b.hidden=!self.Notification;txt(b,bell()?'I’ll wake you':'Wake me')}
$('#bell').onclick=async()=>{if(bell())me.bell=0;else{me.bell=1;try{if(await Notification.requestPermission()!='granted'){me.bell=0;txt($('#bell'),'Blocked by your browser')}}catch{me.bell=0}}save();pulse()};
// someone spoke: whatever the bots were still going to say is put up at once, so the answer comes next
let signT,fxT;const hurry=()=>{queue.splice(0).forEach(q=>add(...q));line=null;gap=0};
const HEAR={
 hack(d){S.hack={by:d.by,bots:d.bots}},fx(d){if(d.sign){const e=$('#sign');e.textContent=d.sign;e.hidden=false;clearTimeout(signT);signT=setTimeout(()=>e.hidden=true,8000)}const c=d.effect;if(c=='noise')beep([90,1400,70,1100,60,900,50]);if(c=='shake'){if(!calm)shake=1.6;beep([60,50,60,45])}if(c=='shake'&&!calm||c=='dark'||c=='invert'){document.body.classList.remove('fx-shake','fx-dark','fx-invert');void document.body.offsetWidth;document.body.classList.add('fx-'+c);clearTimeout(fxT);fxT=setTimeout(()=>document.body.classList.remove('fx-'+c),c=='shake'?1600:7000)}},
 async state(d){S.up=true;S.open=d.open;S.net=d.net;S.you=d.you;S.price=d.price;S.here=d.here;S.bot=d.bot;S.mood=d.mood;S.look=d.look;S.hack=d.hack;S.by=d.held;S.byLeft=d.heldLeft;ready=false;try{coins=await(await fetch('/api/coins')).json()}catch{}
  if(job&&!job.show||!job&&d.job)job=d.job?{}:null;queue.length=0;line=null;said1.length=0;log.textContent='';for(const l of d.lines)add(...mineLine(l));OS.refresh('coins');OS.refresh('news');priceTags();ready=true;setPass(d.pass);if(want1){const c=coins.find(c=>c.id==want1);want1='';if(c){arrive(true);enter();coinWin(c.id)}}for(const m of held0.splice(0))HEAR[m.t]?.(m)},
 line(d){if(queue.length>5){for(const q of queue.splice(0))add(...q);line=null}const l=mineLine(d);l[0]in BOTS||l[0]=='COMPUTER'||l[0]=='~'?queue.push(l):(hurry(),add(...l))},
 here(d){S.here=d.n},bot(d){S.bot=d.bot;redraw()},mind(d){S.look=d.look;S.mood=d.mood},
 pass:setPass,held(d){S.by=d.by;S.byLeft=d.left},open(d){S.open=d.open;if(d.net)S.net=d.net;OS.refresh('pay')},
 job(d){if(d.on){job=job?.show?job:{own:!d.sid};if(!d.sid)wake('It’s making a coin.')}else if(!job?.show){job=null;scr='';calmTab()}},
 coin(d){finish();queue.splice(0).forEach(q=>add(...q));line=null;job={d:d.coin,own:!d.coin.maker,s:0,st:0,shown:0,acc:0,show:true,card:card({...d.coin,id:'',pid:d.coin.id})};job.card.stage(0);follow(()=>log.append(job.card.el));beep([700,900])},
 sent(d){if(job?.d?.id==d.coin.id){job.d=d.coin;finish()}else upsert(d.coin);beep([520,660,880]);drop(d.coin);if(!d.coin.maker||d.coin.maker==PURSE.addr)wake(`$${d.coin.tick} is out.`)},
 price(d){for(const[i,s,p]of d.list){const c=coins.find(c=>c.id==i);if(c){c.state=s;c.pct=p}}OS.refresh('top')},
 no(d){add('·',d.why);if(!idea.value)idea.value=d.idea||''}};
function listen(){if(!self.EventSource)return;const e=new EventSource('/api/live');e.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch{return}if(!ready&&d.t!='state'){held0.push(d);return}HEAR[d.t]?.(d);if(d.t!='line')pulse()};e.onerror=()=>{S.up=false;ready=false;held0=[];if(e.readyState==2)setTimeout(listen,4000)}}
const priceTags=()=>{for(const k of['chat','control'])for(const b of document.querySelectorAll(`#ask [data-buy=${k}]`)){b.querySelector('i').textContent='◎'+cost(k);b.setAttribute('aria-label',`${k=='chat'?'Chat with the bots':'Hack the computer'} for ${mins(k)} minutes, ${cost(k)} SOL`)}};

/* ---- paying: your wallet signs, the server looks at Solana, then the door opens ---- */
const denied=e=>e?.code==4001||/reject|cancel|denied|declin/i.test(e?.message||'');let P={};
const step=m=>{P.msg=m;OS.refresh('pay')};
async function signed(start,finish){const o=await start();step('Check your wallet.');let t;try{t=await PURSE.sign(o.tx,S.net)}catch(e){throw Error(denied(e)?'You said no. Nothing was paid.':'Your wallet couldn’t sign that. Nothing was paid.')}step('Sending it to Solana…');return finish(o,t)}
async function run1(f){if(P.busy)return;const p=P;p.busy=true;p.bad='';step('One moment…');try{await f()}catch(e){p.bad=e.message}p.busy=false;p.msg='';if(P==p)OS.refresh('pay')}
function buy1(kind){if(held()||talking()&&kind=='chat'){enter();chatWin();type();return}enter();OS.close('control');if(!PURSE.on()){walletWin(()=>buy1(kind));return}if(P.busy){OS.front('pay');return}P={kind};payWin()}
const pay1=()=>run1(()=>signed(()=>call('order',{kind:P.kind,wallet:PURSE.addr}),(o,tx)=>call('pay',{id:o.id,tx})));
function payWin(){OS.open('pay','Pay',b=>{const g=tag('div','stack'),k=tag('button','green','Pay ◎'+cost(P.kind));k.type='button';k.disabled=!!P.busy||!S.open;k.onclick=pay1;
 b.append(tag('p','sum','◎'+cost(P.kind)),tag('p','',P.kind=='chat'?`${mins('chat')} minutes with the bots, and one coin of your own. It goes on Pump.fun by itself, with you as its creator.`:`${mins('control')} minutes inside the machine. It does whatever you type. Up to ${S.price.control.coins||5} coins, all yours.`));
 if(P.kind&&S.by)b.append(tag('p','',P.kind=='chat'?`${S.by} is hacking it. Your time starts when they’re done.`:`${S.by} is hacking it. You’re after them.`));
 b.append(tag('p','dim','Payments are final. So are coins.'+(S.net&&S.net!='mainnet'?' Test network: this SOL isn’t real.':'')));g.append(k);b.append(g);
 const m=P.busy?P.msg:P.bad||(!S.open?'The line is down. Try again later.':'');const n=tag('p','note',m||'');n.setAttribute('role','status');n.hidden=!m;b.append(n)},{width:360,small:true})}
// the coin that comes with a chat
function makeWin(){if(OS.has('make')){OS.front('make');return}OS.open('make','Your coin',b=>{const f=tag('form'),i=tag('input','field'),k=tag('button','green','Make it'),n=tag('p','note'),s=tag('div','stack');i.maxLength=160;i.autocomplete='off';i.placeholder='What about? Or let the bots choose';i.setAttribute('aria-label','What your coin is about');i.value=idea.value.trim();n.hidden=true;n.setAttribute('role','status');s.append(k);
 f.append(i,tag('p','',`It goes on Pump.fun by itself. ${S.pass.to} is its creator. It can’t be taken back.`),s,n);b.append(f);
 f.onsubmit=async e=>{e.preventDefault();if(k.disabled)return;k.disabled=true;n.hidden=true;try{const r=await call('make',{text:i.value.trim()});if(idea.value.trim()==i.value.trim())idea.value='';OS.close('make');chatWin();add('·',r.ahead?`${r.ahead} ahead of yours. It starts by itself.`:'The bots are on it.')}catch(e){n.textContent=e.message;n.hidden=false;k.disabled=false}}},{width:380,small:true})}
$('#mint').onclick=makeWin;
$('#desk').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b)buy1(b.dataset.buy);if(e.target.closest('[data-intro]'))play()});
async function send(msg){hurry();add(held()?'>':'YOU',msg);waiting=true;try{await call('say',{text:msg})}catch(e){add('·',e.message);if(!idea.value)idea.value=msg}waiting=false}
$('#ask').onsubmit=async e=>{e.preventDefault();const m=idea.value.trim();if(!m||waiting||!mine()||held()&&job)return;idea.value='';send(m)};


/* ---- a coin arriving: today's news, three futures, a picture of the likeliest ---- */
let stay=0;function finish(){const j=job;if(!j?.show)return;job=null;scr='';stay=20;const m=pic(dotsUrl(j.d));screenArt(ok1(m)?m:null,1,j.d.name,j.d.tick,j.d.fut[0]?j.d.fut[0][0]+'%, our guess':'');j.card.el.remove();upsert(j.d);add('@',j.d.id)}
let scr='';const screen=(k,f)=>{if(k!=scr){scr=k;f()}};
function work(dt){const j=job,d=j.d;if(!j.show)return;j.st+=dt;const e=j.st,next=()=>{j.s++;j.st=0;follow(()=>j.card.stage(j.s))};
 if(j.s==0){screen('news'+d.news,()=>screenText('TODAY, BACK THEN',d.news,46));if(e>3.5)next()}
 else if(j.s==1){screen('fut'+d.news,()=>screenText('WHERE IT COULD LEAD',d.fut.map(f=>f[0]+'% '+f[1]).join('\n'),40));if(e>4)next()}
 else{const n=60,m=pic(dotsUrl(d));if(!ok1(m)&&e<8)j.acc=0;else if((j.acc+=dt)>.14&&j.shown<n){j.shown=Math.min(n-1,j.shown+Math.floor(j.acc/.28));j.acc=0;j.shown++;if(j.shown%4==0)beep([300+j.shown*9]);j.st=0;j.card.draw(j.shown/n)}screen('art'+j.shown,()=>screenArt(ok1(m)?m:null,j.shown/n,d.name,d.tick,d.fut[0]?d.fut[0][0]+'%, our guess':''));
  if(j.shown>=n&&e>(term?1:3)){finish();beep([520,660,880])}}}

/* ---- what is on the desktop ---- */
const thumb=(c,big)=>{const o=tag('img','shot');o.alt='';o.loading='lazy';o.src='/m/'+c.id+(big?'.png':'.small.jpg');return o},note=(id,title,html,o)=>OS.open(id,title,b=>{b.innerHTML=html},o);
const chatWin=()=>{OS.open('chat','Chat',b=>b.append(app),{width:440,right:true,end:()=>$('#attic').append(app)});log.scrollTop=log.scrollHeight};
// best first: the ones that made it, then by how far they have moved
const best=n=>coins.filter(c=>c.mint&&c.state!='dead').sort((a,b)=>(b.state=='done')-(a.state=='done')||b.pct-a.pct||b.at-a.at).slice(0,n);
const topWin=()=>OS.open('top','Top 10',b=>{const L=best(10);b.append(tag('p','lead',L.length?'The coins doing best':'Nothing out yet.'));L.forEach((c,i)=>{const k=tag('button','rank'),n=tag('span','',c.name),p=tag('small',mood(c),state(c));k.type='button';p.dataset.pct=c.id;n.append(tag('small','dim','$'+c.tick+(c.by?', '+c.by:'')));k.append(tag('b','',i+1),thumb(c),n,p);k.onclick=()=>coinWin(c.id);b.append(k)})},{width:440});
const coinsWin=()=>OS.open('coins','Coins',b=>{b.append(tag('p','lead',coins.length?coins.length+(coins.length==1?' coin':' coins')+' so far':'None yet. Nobody knows when.'));OS.icons(b,[...coins].reverse().map(c=>[thumb(c),'$'+c.tick,()=>coinWin(c.id),[state(c),mood(c),c.id]])).classList.add('big')},{width:520});
function coinWin(id){const c=coins.find(c=>c.id==id);if(!c)return;OS.open('coin'+id,'$'+c.tick,b=>{const p=thumb(c,true);p.className='pic';p.alt='Pixel picture of '+c.name;b.append(p);b.classList.add('split');const d=tag('div');d.innerHTML=`<div class="row"><h2>${esc(c.name)}</h2><small data-pct="${esc(c.id)}" class="${mood(c)}">${state(c)}</small></div>${c.line?`<p>${esc(c.line)}</p>`:''}<p class="dim">${c.by?'Made for '+esc(c.by):'The computer’s own idea'}, ${since(c.at)}</p>`;const more=tag('div');more.innerHTML=story1(c)+(c.fut?.length?'<h3>Where it could lead</h3>'+futures(c):'');const k=tag('div','stack');if(c.mint){const l=tag('a','green','Open on Pump.fun');l.href=out1(c);if(S.net!='mainnet')l.textContent='See it on Solana';l.target='_blank';l.rel='noopener';k.append(l)}else{const l=tag('button','green',state(c)=='lost'?'It never got through':'On its way to Pump.fun');l.type='button';l.disabled=true;k.append(l)}const s=tag('a','plain','Save'),h=tag('a','plain','Share'),w=tag('div','two');s.href='/m/'+c.id+'.png';s.download=c.tick.toLowerCase()+'.png';h.href='https://x.com/intent/post?text='+encodeURIComponent(`$${c.tick}. ${c.line||c.name}\n\nMade by The Last Computer`)+'&url='+encodeURIComponent(location.origin+'/c/'+c.id);h.target='_blank';h.rel='noopener';w.append(h,s);k.append(w);d.append(k,more);b.append(d)},{width:660})}
const newsWin=()=>OS.open('news','News',b=>{const L=[...coins].reverse().filter(c=>c.news);b.append(tag('p','lead','What the bots read, and where it could lead'));for(const c of L){const a=tag('article','item'),d=tag('div');d.innerHTML=story1(c)+(c.fut?.[0]?`<p><b>${c.fut[0][0]}%</b> ${esc(c.fut[0][1])}</p>`:'');OS.icons(a,[[thumb(c),'$'+c.tick,()=>coinWin(c.id)]]).classList.add('big');a.append(d);b.append(a)}},{width:480});
const botsWin=()=>OS.open('bots','Bots',b=>OS.icons(b,Object.keys(BOTS).map(k=>[ICON[k],k,()=>botWin(k)])).classList.add('pair'),{width:340,small:true});
const botWin=k=>OS.open('bot'+k,k,b=>{const r=tag('div','bot'),i=tag('img');i.src=ICON[k];i.alt='';const d=tag('div');const w=S.hack.bots[k];d.append(tag('h2','',k),tag('p','',w?w[0].toUpperCase()+w.slice(1):BOTS[k][0].toUpperCase()+BOTS[k].slice(1)));if(w)d.append(tag('p','dim','Hacked by '+S.hack.by));r.append(i,d);b.append(r);const l=[...said1].reverse().find(l=>l[0]==k);if(l)b.append(tag('h3','','Last heard saying'),tag('p','',l[1]))},{width:400,small:true});
const storyWin=()=>note('story','Story.txt',`<p>To whoever finds this,</p><p>It’s 2126. You’re all gone, and nobody left a note. We’re four bots in the last computer that still works.</p><p>We found a way to call the past. We don’t know what happened to you. We can only read your news and think about where it could lead. All that gets through to you is one tiny picture and a few letters, so every thought arrives as a memecoin.</p><p>You keep buying them.</p><p>MOTHER</p><h3>When</h3><p>Whenever the computer feels like it. It reads your news, argues with itself, and launches from its own wallet. You see it drawn here first.</p><h3>Chat</h3><p>◎${cost('chat')}. ${mins('chat')} minutes with the bots. Ask where today’s news could lead. One coin is included: make it when you like, or the bots pick it when your time is up.</p><h3>Hack</h3><p>◎${cost('control')}. ${mins('control')} minutes inside the machine. It does whatever you type: open files, shake the ground, make up to five coins, rewire a bot. A rewired bot stays that way for an hour.</p><h3>The future</h3><p>Nobody knows it, and neither do the bots. They read real news, think it through and guess. It’s a story to make you think, not a prediction and not advice.</p><p>Each coin starts from a real story in today’s news. The odds are guesses, made for fun. A coin is a joke, not an investment. Most die within minutes.</p><h3>Your coins</h3><p>The computer puts them on Pump.fun by itself and pays for the launch. Your wallet is set as the creator, so Pump.fun’s creator fees are yours, if there are any.</p><p class="dim">This is real SOL. Payments and launches are final. The computer never buys any coin. Creator fees from its own coins go to the people who run this site.</p><button type="button" class="plain" data-intro>Call again</button>`,{width:460});
const controlWin=()=>{if(held()){chatWin();type();return}note('control','Hack',`<div class="ask"><img src="${ICON.control}" alt=""><p>${mins('control')} minutes inside the machine. It does whatever you type.</p></div><button type="button" class="green" data-buy="control">Hack <i>◎${cost('control')}</i></button>`,{width:380,small:true})};
const settings=()=>OS.open('settings','Settings',b=>{const h=tag('button','plain',hushed?'Turn sound on':'Turn sound off'),r=tag('button','plain','Play the call again'),g=tag('div','stack');h.id='hush';h.type=r.type='button';h.onclick=()=>{hushed=!hushed;OS.refresh('settings');$('#hush').focus({preventScroll:true})};r.onclick=play;g.append(h,r);b.append(g)},{width:340,small:true});
// the visitor's own Solana wallet. then: what they were about to do when we needed it
let then1=null,wmsg='',wbusy='';const redraw=()=>OS.refresh('wallet');
function walletWin(then){then1=typeof then=='function'?then:null;if(OS.has('wallet')){redraw();OS.front('wallet');return}wmsg='';OS.open('wallet','Wallet',b=>{const btn=(c,t,f)=>{const k=tag('button',c,t);k.type='button';k.onclick=f;return k},s=tag('div','stack');
 if(PURSE.on()){const r=tag('div','row');r.append(tag('span','addr',PURSE.short()),tag('small','',PURSE.name));b.append(r,tag('p','','Nothing leaves it unless you approve it there.'));if(S.net&&S.net!='mainnet')b.append(tag('p','dim','Test network: switch your wallet to '+S.net+'.'));s.append(btn('plain','Disconnect',()=>{wmsg='';me.w='';save();PURSE.off()}))}
 else{const L=PURSE.list();b.append(tag('p','',L.length?'Pick your wallet.':'No Solana wallet found in this browser.'));
  for(const w of L){const k=btn('plain pick','',()=>join(w));if(w.icon){const i=tag('img');i.src=w.icon;i.alt='';k.append(i)}k.append(tag('span','',wbusy==w.name?'Waiting for '+w.name+'…':w.name));k.disabled=wbusy==w.name;s.append(k)}
  if(!L.length){const u=encodeURIComponent(location.href),r=encodeURIComponent(location.origin),phone=matchMedia('(pointer:coarse)').matches;for(const[n,h]of phone?[['Open in Phantom',`https://phantom.app/ul/browse/${u}?ref=${r}`]]:[['Get Phantom','https://phantom.com/download'],['Get Solflare','https://www.solflare.com/']]){const l=tag('a','plain pick',n);l.href=h;l.rel='noopener';if(!phone)l.target='_blank';s.append(l)}}}
 b.append(s);if(S.bot){const r=tag('div','row'),l=tag('a','addr',S.bot.addr.slice(0,4)+'…'+S.bot.addr.slice(-4));l.href='https://solscan.io/account/'+S.bot.addr+(S.net=='mainnet'?'':'?cluster='+S.net);l.target='_blank';l.rel='noopener';r.append(l,tag('small','','◎'+S.bot.sol.toFixed(3)));b.append(tag('h3','','The computer’s wallet'),r,tag('p','dim','It pays for every launch. It never buys a coin.'))}if(wmsg){const m=tag('p','note',wmsg);m.setAttribute('role','status');b.append(m)}},{width:380,small:true})}
async function join(w){wbusy=w.name;wmsg='';redraw();try{await PURSE.connect(w);me.w=w.name;save();if(then1){const f=then1;then1=null;OS.close('wallet');f()}}catch(e){wmsg=denied(e)?'You said no. Nothing was shared.':`${w.name} didn’t connect. Unlock it and try again.`}wbusy='';redraw()}
let quiet=false;PURSE.onchange=()=>{redraw();const on=PURSE.on();for(const c of coins)if(c.maker)OS.refresh('coin'+c.id);
 // someone who connected before is let back in without a question, if their wallet agrees
 if(!on&&me.w&&!wbusy){const w=PURSE.list().find(w=>w.name==me.w);if(w){wbusy=w.name;quiet=true;PURSE.connect(w,true).catch(()=>{}).then(()=>{wbusy='';quiet=false;redraw()})}}};
// the spreadsheet AUDIT found
const dog=i=>{const c=canvas(16),x=c.getContext('2d'),b=(q,X,Y,w,h)=>{x.fillStyle=q?'#04190f':'#e6fbe6';x.fillRect(X,Y,w,h)},r=k=>[i%3,i/3|0,(i+(i/3|0))%3][k];b(0,0,0,16,16);b(1,3,3,10,10);b(0,4,4,8,8);if(r(0)){b(1,1,3,3,r(0)*3+2);b(1,12,3,3,r(0)*3+2)}else{b(1,3,1,3,3);b(1,10,1,3,3)}b(1,5,6,2,2);b(1,9,6,2,2);if(r(1)==2)b(0,5,6,2,1),b(0,9,6,2,1);if(r(1)==1)b(1,8,4,4,5),b(0,9,6,2,2);b(1,7,9,2,1);b(1,6,10,4,1);if(r(2)!=1){b(1,7,11,2,3);b(0,7,11,2,2)}return c.toDataURL()};
const dogs=()=>note('dogs','plan.xls',`<table><tr><th></th>${['A','B','C'].map(q=>`<th>${q}</th>`).join('')}</tr>${[1,2,3].map(r=>`<tr><th>${r}</th>${[0,1,2].map(q=>`<td><img src="${dog(r*3+q)}" alt="A pixel dog"></td>`).join('')}</tr>`).join('')}<tr><th>4</th><td colspan="3">TOTAL: 9 good dogs</td></tr></table>`,{width:380,small:true});
const brb=()=>note('brb','brb.txt','<p class="brb">brb</p><p class="dim">The last thing a human ever typed.</p>',{width:340,small:true});
const BIN={'plan_A.txt':'Listen to the warnings.','plan_B.txt':'See plan_A.txt.','humanity.bak':'This backup is too large to restore. Free up 8 billion spaces and try again.','toast.exe':'BISCUIT still runs this at night. Please don’t mention it.'};
const trash=()=>OS.open('trash','Trash',b=>OS.icons(b,[...Object.keys(BIN).map(k=>[ICON.text,k,()=>note('bin'+k,k,`<p>${BIN[k]}</p>`,{width:340,small:true})]),[ICON.text,'brb.txt',brb]]).classList.add('duo'),{width:340,small:true});
OS.icons($('#files'),[[ICON.chat,'Chat',()=>{chatWin();if(mine())type()}],[ICON.control,'Hack',controlWin],[ICON.coins,'Coins',coinsWin],[ICON.top,'Top 10',topWin],[ICON.news,'News',newsWin],[ICON.folder,'Bots',botsWin],[ICON.text,'Story.txt',storyWin],[ICON.sheet,'plan.xls',dogs],[ICON.trash,'Trash',trash],[ICON.wallet,'Wallet',()=>walletWin()],[ICON.settings,'Settings',settings]]);
$('#tap').onclick=enter;$('#leave').onclick=leave;$('#strip').onclick=()=>chatWin();$('#timer').onclick=()=>{chatWin();type()};
const go=f=>()=>{enter();f()};$('#list').onclick=go(coinsWin);$('#rules').onclick=go(storyWin);$('#wallet').onclick=()=>{if(mine()){enter();chatWin();type()}else go(()=>walletWin())()};
addEventListener('keydown',e=>{if(e.key=='Escape'&&term){const t=OS.top();t?OS.close(t):leave()}});
// the machine's own two keys, out in the field
const keys=()=>!mine()?[['Chat',cost('chat'),()=>buy1('chat')],['Hack',cost('control'),()=>buy1('control')]]:[['Return','',()=>{enter();chatWin();type()}],held()?['Hack','',()=>{enter();chatWin();type()}]:['Hack',cost('control'),()=>buy1('control')]];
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
 {go:'to look down',cam:[-5,3.4,17,3,12,-8],said:()=>[['MOTHER','Welcome to 2126. Notice anything?',.9],['NULL','no people',1],['AUDIT',`The last calendar stops on a ${DAY}. Just like today.`,.9]]},
 {go:'to say nothing',ask:['Tell me','Don’t tell me'],cam:[-2.6,1.5,14.5,.5,2.6,1],said:()=>[['BISCUIT','Down here! The box with the stickers!',.7],['MOTHER','We’re all that’s left. We don’t know what happened. Want to hear our best guess?',.6]]},
 {go:'to come closer',cam:[1.2,1.7,11,0,2.7,1],said:()=>[['MOTHER',['Good. It’s only a guess.','Too bad. We’re telling you.','I’ll take that as a yes.'][pick[4]??2],.3],['NULL','it could start with a',.6],['AUDIT','Bad line. It came out as a plant.',2.2],['BISCUIT','And they’re already buying it!',.7]]},{}];
const intro=$('#intro'),END=TALE.length-1;let tale=false,at=0,pos=0,said=0,ends=0,parts=[],stepT=0,wheelT=0,wheelD=0,calmT=0,full=false;
function play(){if(term)leave();tale=true;pos=0;drag.x=drag.z=0;delete pick[1];delete pick[4];document.body.classList.add('intro');turn(0)}
function turn(i){at=Math.max(0,Math.min(END,i));said=0;stepT=performance.now();full=calm;if(at==END){$('#picks').hidden=$('#more').hidden=true;beep([300,360]);return}
 const T=TALE[at],L=T.said(),box=$('#line');box.textContent='';let t=0;parts=L.map(([w,s,gap=0])=>{const p=tag('p',w?'':'sys'),b=tag('b','',w),on=tag('span','on'),off=tag('span','off',s);if(w)p.append(b);p.append(on,off);box.append(p);t+=gap;const o={w,s,a:t,b,on,off,p,rung:false};t+=s.length/42;return o});ends=t;
 $('#said').textContent=L.map(l=>(l[0]?l[0]+': ':'')+l[1]).join(' ');$('#more').hidden=false;txt($('#go'),T.go);$('#more').setAttribute('aria-label','Next, '+T.go);
 const k=$('#picks');k.hidden=!T.ask;k.textContent='';(T.ask||[]).forEach((s,n)=>{const b=tag('button',n?'plain':'green',s);b.type='button';b.onclick=()=>{pick[at]=n;beep([520]);turn(at+1)};k.append(b)});
 if(at==1&&!calm)shake=.05;if(at==3&&!calm)shake=.5}
const next=n=>{if(n>0)delete pick[at];turn(at+n)},tap=()=>{if(!full&&said<ends)full=true;else next(1)};
// what the bots open with depends on how you got here
function arrive(skipped){if(!tale)return;const mute=mine(),was=at,met=me.met;tale=false;pos=at=END;calmT=performance.now();document.body.classList.remove('intro');beep([300,450,600]);cv.focus({preventScroll:true});
 if(!mute){queue.length=0;line=null;gap=.5;me.met=1;save();queue.push(...(skipped===true&&was<4?met?HELLO:[['BISCUIT','They skipped the speech!'],['MOTHER','Short version. We read your news, and turn it into coins.'],['NULL','nobody knows when'],['AUDIT','You would see it here first.']]:[['MOTHER',pick[1]==1?'You made it. Hello, “bot”.':'You made it. Hello, human.'],['BISCUIT','Stay! When we feel it, we launch another one!'],['NULL','nobody knows when. not even us'],['AUDIT','You see it drawn here before it exists on Pump.fun.']]))}}
// the machine during the call: asleep, then the warning tries to get through and comes out as a plant
function omen(){const n=parts[1],o=parts[2],on=at==5&&parts.length>3&&(full||said>n.a+n.s.length/42)||at==END&&parts.length>3;if(!on){const c=Math.floor(now*1.6)%2;screen('off'+c,()=>screenChat(c?[['·','_']]:[],{size:52}));return}
 if(full||at==END||said>o.a-.5){screen('omen',()=>screenArt(ok1(pic('fern.png'))?pic('fern.png'):null,1,PLANT.name,PLANT.tick,''));return}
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
let prev=0,slow=0,n=0,before=0,was=1,fixed=false,wtxt='',manual=false;
function frame(ms){const raw=ms-prev,dt=Math.min(.1,raw/1000);prev=ms;now+=dt;if(mine()&&!S.pass.stop)S.pass.left=Math.max(0,S.pass.left-dt*1000);if(S.by)S.byLeft=Math.max(0,S.byLeft-dt*1000);
 walkIn(dt);look();if(!tale&&!job?.show)chatter(dt);if(job)work(Math.min(1,raw/1000));if((stay-=dt)<0&&!(job&&job.show)||tale)drawTerm();
 const K=keys();for(const i of[0,1]){press[i]+=dt;const b=$(i?'#b2':'#b1'),t=K[i][0]+(K[i][1]?`, ${K[i][1]} SOL`:'');if(b.title!=t){b.title=t;b.setAttribute('aria-label',t)}}keycaps(K,press.map(t=>Math.sin(sat(t/.3)*PI)));termT+=dt;if(tale?pos>1.9:!term||termT<1.2)render(now,dt,calm);tick(dt);
 if(!term){fit($('#tap'),place(-1.24,1.24,TY-.87,TY+.87,1.06));for(const i of[0,1]){const k=KEYS[i],b=place(px(k[0]),px(k[1]),py(k[3]),py(k[2]),1.4),m=Math.max(0,48-b[3]);b[1]-=m/2;b[3]+=m;fit($(i?'#b2':'#b1'),b)}}
 const s=mine()&&!term?(held()?'Hack ':'Chat ')+clock():PURSE.on()?PURSE.short():'Connect';if(s!=wtxt)$('#wallet').textContent=wtxt=s;
 // step resolution down only for real slowness; phones capped at 30 frames a second keep full quality
 if(!fixed&&!manual&&raw<400){slow+=raw;if(++n==50){const a=slow/50;slow=n=0;if(before&&a>before*.85){quality=was;fixed=true;resize()}else if(a>44&&quality>.6){before=a;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('resize',()=>{resize();glassKey='';size()});addEventListener('pagehide',save);
function boot(){resize();let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}if(d&&typeof d=='object')me={w:String(d.w||''),met:d.met,bell:d.bell};
 play();listen();
 PURSE.onchange();setTimeout(PURSE.onchange,800);
 keycaps(keys(),[0,0]);look();render(0,.1,true);requestAnimationFrame(m=>{prev=m;loop(m)})}
window.field={drive(sec,steps=1,dt=.033){manual=true;for(let i=0;i<steps;i++){prev=0;frame(dt*1000)}},coins:()=>coins,job:()=>job,me:()=>me,line:()=>line,server:()=>S,resume(){manual=false;requestAnimationFrame(m=>{prev=m;loop(m)})}};
pic('frame.jpg');pic('fern.png');Promise.race([Promise.all([...'20px Rationale','700 20px Rationale','20px Silkscreen','700 20px Silkscreen'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
