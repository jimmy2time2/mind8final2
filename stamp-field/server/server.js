// The last computer, for everyone at once: one screen, one conversation, one set of controls.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{createHash,randomBytes}=require('node:crypto'),{gzipSync}=require('node:zlib');
const E=process.env,PORT=+E.PORT||8080,TREASURY=E.TREASURY||'',RPC=E.RPC_URL||'mainnet',SITE=(E.SITE_URL||E.RENDER_EXTERNAL_URL||'http://localhost:'+PORT).replace(/\/+$/,''),DAY=+E.MAX_COINS_A_DAY||24,SPEED=+E.TEST_SPEED||1,GUS=E.GUS_SAYS_NO==null||E.GUS_SAYS_NO===''?.67:+E.GUS_SAYS_NO||0;
// what it costs, how long you get, how many coins come with it. SOL, minutes
const PRICE={chat:{sol:.1,min:5,coins:1},control:{sol:1,min:3,coins:5}},LAMPORT=1e9,CAP={chat:30,control:60};
// what each included coin puts in the computer's own wallet to pay for its launch, and what that wallet needs to launch one
const INK=5e6,NEED=4e6;
const db=require('./store')(E.DATA_DIR||path.join(__dirname,'data')),pic=require('./picture'),chain=require('./chain')({rpc:RPC}),xai=require('./xai')(E.XAI_API_KEY),brain=require('./brain')(xai);
const say=(...a)=>console.log(new Date().toISOString(),...a),now=()=>Date.now(),short=a=>a?a.slice(0,4)+'…'+a.slice(-4):'',id=()=>randomBytes(6).toString('hex');
let bot=null,ink=0;// the computer's own wallet: made here, kept in the database, only ever used to pay for launches
if(chain){let s=db.kv('bot');if(!s){s=JSON.stringify(chain.fresh());db.setKv('bot',s)}bot=JSON.parse(s)}
let up=false,down=0,fails=0;const treasuryOk=!!chain&&!!chain.key(TREASURY),keyOk=xai.on||!!(E.ANTHROPIC_API_KEY||E.ANTHROPIC_AUTH_TOKEN),artOk=xai.on||!!E.FAL_KEY,artist=require('./artist')(E.FAL_KEY,xai),news=require('./news')({xai,db,say});
const open=()=>up&&treasuryOk&&keyOk&&artOk&&now()>down;

/* ---- who is watching ---- */
const live=new Map;// sid -> open connections
const put=(r,o)=>r.write('data: '+JSON.stringify(o)+'\n\n'),all=(o,but)=>{for(const[s,L]of live)if(s!=but)for(const r of L)put(r,o)},to=(sid,o)=>{for(const r of live.get(sid)||[])put(r,o)},here=sid=>live.has(sid);

/* ---- the conversation ---- */
const line=(who,text,sid='',but,re)=>{const i=Number(db.run('INSERT INTO lines(who,text,sid,at) VALUES(?,?,?,?)',who,text,sid,now()).lastInsertRowid);if(i%50==0)db.run('DELETE FROM lines WHERE i<?',i-300);all({t:'line',i,who,text,sid,re},but)};
const recent=(n=60)=>db.all('SELECT i,who,text,sid FROM lines ORDER BY i DESC LIMIT ?',n).reverse();
let voices=[],nextAt=0,bag=[],gossip=[];const speak=(...l)=>voices.push(...l);
// drops what was about to be said, except answers that other visitors are still waiting for
const hush=sid=>{voices=voices.filter(v=>v[2]&&v[2]!=sid)};
const coinOf=r=>r&&{...JSON.parse(r.data),id:r.id,by:short(r.maker),maker:r.maker,mint:r.sent?r.mint:'',owner:short(r.owner||''),state:r.state,pct:r.pct,at:r.at};
const coins=(n=200)=>db.all('SELECT * FROM coins ORDER BY at DESC LIMIT ?',n).reverse().map(coinOf),words=c=>c.state=='new'?'on its way':c.state=='done'?'made it':(c.state=='dead'?'dead, ':'')+moved(c.pct),moved=n=>(n>0?'up ':n<0?'down ':'')+Math.abs(n)+'%';
const coinList=()=>coins(4).map(c=>`$${c.tick} (${c.name}, ${words(c)})`).join(', '),history=()=>recent(24).filter(l=>l.who!='~').map(l=>l.who=='@'?['·','A coin was made.']:[pic.BOTS[l.who]||l.who=='·'?l.who:'VISITOR '+l.who,l.text]);
/* ---- a mind of its own: what it wants, what it is thinking, what it keeps, and who it remembers ---- */
let self=JSON.parse(db.kv('self')||'null')||{want:'',thought:''};const thingOf=t=>t&&{id:t.id,name:t.name,why:t.why,art:t.art,by:short(t.wallet),at:t.at},things=(n=120)=>db.all('SELECT * FROM things ORDER BY at DESC,rowid DESC LIMIT ?',n).map(thingOf);
const feelLike=o=>{self={want:o.want||self.want,thought:o.thought||self.thought};db.setKv('self',JSON.stringify(self));all({t:'self',...self})};
const inner=p=>({...self,things:things(8).map(t=>t.name+(t.by?' from '+t.by:', made by itself')),note:p&&db.get('SELECT text FROM notes WHERE wallet=?',p.wallet)?.text||'',room:!p||db.get('SELECT count(*) n FROM things WHERE pass=?',p.id).n<3});
function keep(o,p){if(!o)return;const i=id();db.run('INSERT INTO things(id,at,name,why,art,wallet,pass) VALUES(?,?,?,?,?,?,?)',i,now(),o.name,o.why,o.art,p?.wallet||'',p?.id||'');all({t:'thing',thing:thingOf(db.get('SELECT * FROM things WHERE id=?',i)),sid:p?.sid||''});say('keeps',o.name,p?'from '+p.wallet:'of its own')}
const fill=s=>{if(!/\{/.test(s))return s;if(/\{[GW]\}/.test(s)){const g=things(12),k=g[Math.floor(Math.random()*g.length)];if(s.includes('{G}')&&!k||s.includes('{W}')&&!self.want)return null;return s.replace('{G}',k?.name).replace('{W}',self.want)}const L=coins(60).filter(c=>c.mint),T=L.filter(c=>c.state!='dead').sort((a,b)=>b.pct-a.pct)[0],D=L.filter(c=>c.state=='dead').pop();return s.includes('{D}')&&!D||/\{[TP]\}/.test(s)&&!T?null:s.replace('{T}',T&&'$'+T.tick).replace('{P}',T&&moved(T.pct)).replace('{D}',D&&'$'+D.tick)};
function voice(){if(now()<nextAt||now()<reveal)return;const h=held();
 if(!voices.length){if(h||!live.size||thinking.size)return;if(gossip.length&&Object.keys(wired()).length){voices.push(...gossip.shift());return}if(!bag.length)bag=brain.IDLE.map((_,i)=>i).sort(()=>Math.random()-.5);const L=brain.IDLE[bag.pop()].map(([w,t])=>[w,fill(t)]);if(L.some(l=>!l[1]))return;voices.push(...L)}
 const[w,t,,re]=voices.shift();line(w,t,'',undefined,re);nextAt=now()+((t.length/30+1.7)*1000+(voices.length?0:chatting()?20000:6000))/SPEED}

// what the last hacker did to the bots. It wears off an hour after they leave
let hack=JSON.parse(db.kv('hack')||'null')||{by:'',bots:{},until:0};const setHack=h=>{hack=h;db.setKv('hack',JSON.stringify(h));all({t:'hack',by:h.by,bots:wired()})},wired=()=>held()||now()<hack.until?hack.bots:{};
async function gossips(){gossip=[];if(!Object.keys(wired()).length)return;try{gossip=await brain.banter(wired(),history())}catch(e){trouble(e)}}

/* ---- time that was paid for. Chat clocks stop while someone else has control ---- */
const passes=()=>db.all("SELECT * FROM passes WHERE state<>'over' ORDER BY at"),held=()=>db.get("SELECT * FROM passes WHERE kind='control' AND state='on' LIMIT 1"),chatting=()=>!!db.get("SELECT 1 FROM passes WHERE kind='chat' AND state='on' LIMIT 1");
const mine=sid=>{const h=held();if(h?.sid==sid)return h;return db.get("SELECT * FROM passes WHERE sid=? AND kind='chat' AND state='on' ORDER BY at LIMIT 1",sid)};
const stopped=p=>p.kind=='chat'?!!held():!!job||now()<reveal;
const pass=sid=>{const p=mine(sid),w=!p?.kind||p.kind=='chat'?db.get("SELECT 1 FROM passes WHERE sid=? AND kind='control' AND state='paid'",sid):null;return{kind:p?.kind||'',left:p?Math.max(0,p.left):0,stop:p?stopped(p):false,next:!!w,coin:owes(p)&&p.wish==null,no:blocked(p),gus:blocked(p)?p.gus:0,wait:owes(p)&&p.wish!=null&&job?.sid!=sid,to:p?short(p.wallet):''}};
// the one coin that comes with a chat: asked for (wish), or picked by the bots when the time is up
// Gus: sometimes he refuses. passes.gus is how many more tries he holds out for. He always gives in before the visitor's patience runs out,
// and when the time is up the coin is made whatever he thinks
const blocked=p=>owes(p)&&p.wish==null&&p.gus>0;
const owes=p=>p?.kind=='chat'&&!p.makes,wish=(p,t)=>db.run('UPDATE passes SET wish=? WHERE id=? AND makes=0 AND wish IS NULL',t,p.id).changes>0,line1=()=>db.all("SELECT * FROM passes WHERE kind='chat' AND makes=0 AND wish IS NOT NULL AND tries<20 ORDER BY at");
function serve(){if(job||held()||!open()||now()<reveal||passes().some(p=>p.kind=='control'&&here(p.sid)))return;const p=line1().find(p=>p.again<now());if(!p)return;
 const said=p.wish||p.tries>1?[]:db.all('SELECT text FROM lines WHERE sid=? AND at>=? ORDER BY i DESC LIMIT 12',p.sid,p.at).map(l=>l.text).reverse();make(p.wish,p,'',said)}
const tell=sid=>to(sid,{t:'pass',...pass(sid)}),tellAll=()=>{for(const s of live.keys())tell(s);const h=held();all({t:'held',by:h?short(h.wallet):'',left:h?h.left:0})};
let lastT=now(),beat=0;
function clock(){const dt=(now()-lastT)*SPEED;lastT=now();let news=false;const h=held(),P=passes();
 for(const p of P)if(p.state=='on'&&!stopped(p)){p.left-=dt;if(p.left<=0&&!thinking.has(p.sid)){db.run("UPDATE passes SET left=0,state='over' WHERE id=?",p.id);if(owes(p))wish(p,'');news=true;if(p.kind=='control'){if(Object.keys(hack.bots).length){setHack({...hack,until:now()+36e5/SPEED});gossips()}else speak(['GUS','Who moved my chair?'],['COMPUTER','I liked it!'])}else if(!chatting())speak(['COMPUTER','Bye! Come back!'],['GUS','Don’t.'])}else db.run('UPDATE passes SET left=? WHERE id=?',Math.round(p.left),p.id)}
 // paid time starts when the person who paid is here, one at the controls at a time
 for(const p of P)if(p.state=='paid'&&here(p.sid)){if(p.kind=='control'){if(held())continue;if(job){if(job.sid)continue;job.ac.abort();job=null;all({t:'job',on:false})}voices=[];nextAt=0;db.run("UPDATE passes SET state='on' WHERE id=?",p.id);setHack({by:short(p.wallet),bots:{},until:0});speak(['COMPUTER','You’re in. Gus can’t stop you. Type anything.'])}else{if(P.some(o=>o.sid==p.sid&&o.kind=='chat'&&o.state=='on'&&o.left>0))continue;db.run("UPDATE passes SET state='on' WHERE id=?",p.id);if(!held()){voices=[];nextAt=0;speak(['COMPUTER','Hi! What should your coin be about?'],...(p.gus?[['GUS','Nothing. I’m not drawing today.']]:[]))}}news=true}
 if(news||++beat%8==0)tellAll()}

/* ---- the bots at work ---- */
let job=null,reveal=0;const thinking=new Set;
function trouble(e){const A=brain.Anthropic,code=e?.code||'';if(code=='artist'){if(e.key)down=now()+6e5;say('The painter failed:',e.message);if(!open())all({t:'open',open:false});return}if(code=='xai'){if(e.key)down=now()+6e5;else if(++fails>=3){down=now()+3e5;fails=0}say('Grok error:',e.message);if(!open())all({t:'open',open:false});return}if(e instanceof A.AuthenticationError||e instanceof A.PermissionDeniedError||e instanceof A.BadRequestError){down=now()+6e5;say('AI refused the request:',e.status,e.message)}else if(e instanceof A.APIError&&!(e instanceof A.APIUserAbortError)){if(++fails>=3){down=now()+3e5;fails=0}say('AI error:',e.status||'',e.message)}else say('AI answer unusable:',code||e?.message);if(!open())all({t:'open',open:false})}
// four paintings, one choice. If none is good, the bots describe it again and get one more try
const DRAW=9000;async function draw(o,signal){for(let k=0;k<2;k++){const L=[];for(const b of await artist(o.scene,o.glow,signal))try{const d=await pic.dots(b);L.push([d,await pic.small(d),await pic.tiny(d)])}catch{}
  if(L.length){const r=await brain.pick(o,L.map(l=>l.slice(1)),signal);if(r.i>=0)return L[r.i][0];if(r.scene)o.scene=r.scene;if(r.glow)o.glow=r.glow}say('no good picture of',o.name+(k?', giving up':', trying again'))}throw Object.assign(Error('no good picture'),{code:'picture'})}
async function make(topic,p,story,said){const j=job={sid:p?.sid||'',ac:new AbortController},t0=now();const stop=setTimeout(()=>j.ac.abort(),330000);all({t:'job',on:true,sid:j.sid});tellAll();
 try{const used=JSON.parse(db.kv('used')||'[]'),o=await brain.invent(topic,used,j.ac.signal,story,said,await news());if(job!=j)return;fails=0;
  if(!/^ok\b/i.test(o.check)){job=null;all({t:'job',on:false});if(p){db.run('UPDATE passes SET used=used+1 WHERE id=?',p.id);undo(p,true);to(p.sid,{t:'no',why:'That one can’t be sent: '+(o.check||'it broke a rule')+'.'+other(p),idea:topic})}else setLook(now()+6e5);tellAll();return}
  const art=await draw(o,j.ac.signal);if(job!=j)return;
  const t=(o.tick||o.name.toUpperCase().replace(/[^A-Z0-9]/g,'')||'MEME').slice(0,7),cid=id(),k=chain?chain.fresh():{pub:'',secret:''},data={name:o.name,tick:t,line:o.line,news:o.news,src:o.src,url:o.url};
  db.tx(()=>{db.run('INSERT INTO coins(id,at,data,maker,mint,secret,due) VALUES(?,?,?,?,?,?,?)',cid,now(),JSON.stringify(data),p?.wallet||'',k.pub,k.secret,now()+(8000+DRAW)/SPEED);db.run('INSERT INTO art(id,dots) VALUES(?,?)',cid,art);if(p)db.run('UPDATE passes SET used=used+1,makes=makes+? WHERE id=?',p.kind=='chat'?1:0,p.id);db.setKv('used',JSON.stringify([...used,o.news].slice(-20)))});
  job=null;hush();reveal=now()+(3500+4000+DRAW+2500)/SPEED;const c=coinOf(db.get('SELECT * FROM coins WHERE id=?',cid));db.run("INSERT INTO lines(who,text,at) VALUES('@',?,?)",cid,now());all({t:'coin',coin:c,sid:j.sid});tellAll();
  if(p?.kind=='control')speak(['COMPUTER',`$${t} is drawn. It goes to Pump.fun by itself.`]);else speak(...o.say)}
 catch(e){if(job!=j)return;job=null;trouble(e);all({t:'job',on:false});if(p){const mad=e?.code=='refused',chat=p.kind=='chat';if(chat){undo(p,mad);say('still owes a coin to',p.wallet)}else{giveBack(p,now()-t0);db.run('UPDATE passes SET makes=makes-1 WHERE id=?',p.id)}to(p.sid,{t:'no',why:mad?'It won’t draw that.'+other(p):chat?'The signal broke up. It will try your coin again by itself.':'The signal broke up. Your time is back. Try again.',idea:chat&&!mad?'':topic})}else setLook(now()+6e5);tellAll()}
 finally{clearTimeout(stop)}}
// a chat's coin that didn't work out: a refused idea can be changed while there is time, anything else is tried again later
const on=p=>db.get('SELECT state FROM passes WHERE id=?',p.id)?.state!='over',other=p=>p.kind=='chat'&&!on(p)?' It will pick something else.':' Try another idea.';
function undo(p,idea){if(p.kind=='chat')db.run('UPDATE passes SET wish=?,tries=tries+1,again=? WHERE id=?',idea?(on(p)?null:''):p.wish,now()+Math.min(36e5,(idea?5e3:3e4)*2**p.tries)/SPEED,p.id)}
// when we fail, the clock goes back; if nothing has worked yet, all of it does
function giveBack(p,ms){const q=db.get('SELECT * FROM passes WHERE id=?',p.id),full=PRICE[p.kind].min*6e4;if(q)db.run('UPDATE passes SET left=? WHERE id=?',q.used?Math.min(full,q.left+(p.kind=='chat'?ms:0)):full,p.id)}
const owed=()=>db.get("SELECT count(*) n FROM coins WHERE maker<>'' AND sent IS NULL").n+db.get("SELECT count(*) n FROM passes WHERE kind='chat' AND makes=0").n;
let looking1=false,mood=db.kv('mood')||'',nextLook=+db.kv('look')||0;const setLook=t=>{nextLook=t;db.setKv('look',t)},ago=t=>{const m=Math.round((now()-t)/6e4);return m<90?m+' minutes ago':Math.round(m/60)+' hours ago'};
// the computer wakes up, reads the news, and decides for itself. It never spends what belongs to coins people paid for. Talking to it makes it restless
async function mind(){if(looking1||job||held()||thinking.size||!open()||line1().length||ink-owed()*INK<8e6||now()<reveal||now()<nextLook)return;if(db.get("SELECT count(*) n FROM coins WHERE maker='' AND at>?",now()-864e5).n>=DAY)return setLook(now()+36e5);
 looking1=true;all({t:'mind',look:true,mood});try{const last=db.get("SELECT at FROM coins WHERE maker='' ORDER BY at DESC LIMIT 1"),d=await brain.decide({since:last?ago(last.at):'never; this would be the first',coins:coins(8).map(c=>`$${c.tick} (${c.news.slice(0,70)}; ${words(c)})`).join(', '),said:db.all("SELECT text FROM lines WHERE sid<>'' AND at>? ORDER BY i DESC LIMIT 12",now()-6*36e5).map(l=>l.text),here:live.size,wired:wired(),news:await news(),me:inner()});fails=0;feelLike(d);keep(d.thing);
  mood=d.mood;db.setKv('mood',mood);setLook(now()+(live.size?d.next:Math.max(40,d.next))*6e4);if(held()||job){if(d.make)setLook(now()+3e5);return}
  hush();nextAt=0;speak(...d.say);if(d.make){say('decided to make one:',d.story);looking1=false;make('',null,d.story)}else say('decided to wait,',d.next,'minutes')}
 catch(e){trouble(e);setLook(now()+6e5)}finally{looking1=false;all({t:'mind',look:false,mood})}}
// every coin goes out by itself, the moment the drawing is finished. Coins people paid for go first, and are tried for days
let shipping=false;async function ship(){if(shipping||!up||ink<NEED)return;const r=db.all("SELECT * FROM coins WHERE sent IS NULL AND due<? AND tries<(CASE maker WHEN '' THEN 8 ELSE 100 END) ORDER BY maker='',at LIMIT 50",now()).find(r=>(r.tried||0)<now()-45000*2**Math.min(6,r.maker?r.tries>>1:0)/SPEED);if(!r)return;shipping=true;
 try{let[v]=await chain.curves([r.mint]);if(!v){db.run('UPDATE coins SET tried=?,tries=tries+1 WHERE id=?',now(),r.id);await chain.launchOwn({...JSON.parse(r.data),mint:r.mint,secret:r.secret,uri:SITE+'/m/'+r.id+'.json'},bot.secret,r.maker||TREASURY);for(let i=0;i<8&&!v;i++){[v]=await chain.curves([r.mint]);if(!v)await new Promise(s=>setTimeout(s,1000))}}if(v)launched(v)}catch(e){say('launch failed:',r.id,e.message)}finally{shipping=false;purse()}}
async function purse(){if(!up)return;try{const had=ink;ink=await chain.balance(bot.pub);if(had!=ink){all({t:'bot',bot:own()});if(ink<8e6)say('The computer can’t launch: send a little SOL to its own wallet',bot.pub)}}catch(e){say('balance:',e.message)}}
const own=()=>bot&&{addr:bot.pub,sol:ink/LAMPORT};

// when a visitor goes quiet, it speaks up by itself. Once in a chat
const heard=new Map,spoke=new Set;async function stir(){if(held()||job||!open()||now()<reveal)return;const p=passes().find(p=>p.kind=='chat'&&p.state=='on'&&here(p.sid)&&!spoke.has(p.id)&&!thinking.has(p.sid)&&p.used>0&&now()-(heard.get(p.id)||now())>40000/SPEED&&p.left>45000);if(!p)return;spoke.add(p.id);
 try{const o=await brain.talk(false,'',history(),coinList(),wired(),false,[],0,short(p.wallet),{...inner(p),room:false});if(mine(p.sid)?.id==p.id&&!held()&&!thinking.has(p.sid))speak(...o.say.map(([w,x])=>[w,x,p.sid,short(p.wallet)]))}catch(e){if(e.code!='hidden'&&e.code!='refused')trouble(e)}}

/* ---- money ---- */
const grant=(o,sig)=>{const ok=db.tx(()=>{const r=db.run("UPDATE orders SET sig=?,state='paid' WHERE id=? AND state='open' AND NOT EXISTS(SELECT 1 FROM orders WHERE sig=?)",sig,o.id,sig);if(!r.changes)return false;db.run('INSERT INTO passes(id,sid,wallet,kind,left,gus,at) VALUES(?,?,?,?,?,?,?)',o.id,o.sid,o.wallet,o.kind,PRICE[o.kind].min*6e4,o.kind=='chat'&&Math.random()<GUS?4:0,now());return true});if(ok){say('paid',o.kind,o.lamports/LAMPORT,'SOL',sig);clock();purse();tell(o.sid)}return ok||db.get('SELECT state FROM orders WHERE id=?',o.id)?.state=='paid'};
// payments whose browser went away before we could look are found here
let looking=false;async function sweep(){if(looking||!up)return;looking=true;try{db.run("UPDATE orders SET state='lapsed' WHERE state='open' AND at<?",now()-36e5);
  for(const o of db.all("SELECT * FROM orders WHERE state='open' AND at<? ORDER BY at DESC LIMIT 25",now()-15000)){const s=await chain.paid(o).catch(()=>null);if(s)grant(o,s)}}catch(e){say('sweep:',e.message)}finally{looking=false}}
function launched(v){const r=db.run("UPDATE coins SET sent=?,owner=?,secret=NULL,state='live',pct=? WHERE mint=? AND sent IS NULL",now(),v.creator,v.pct,v.mint);if(!r.changes)return;const c=coinOf(db.get('SELECT * FROM coins WHERE mint=?',v.mint));say('launched',c.tick,c.mint,'for',c.maker||'itself');all({t:'sent',coin:c});if(!held()){hush();nextAt=0;speak(['COMPUTER',`$${c.tick} is out! It’s really out!`],['GUS',c.by?'Fine. It’s not terrible.':'I had nothing to do with it.'])}else speak(['COMPUTER',`$${c.tick} is on Pump.fun. Next idea?`])}
// the ones doing best, however old they are
const TOP="SELECT id FROM coins WHERE sent IS NOT NULL AND state<>'dead' ORDER BY state='done' DESC,pct DESC LIMIT 20";
async function prices(){if(!up||!live.size)return;try{const L=db.all(`SELECT * FROM coins WHERE sent IS NOT NULL AND state<>'done' AND (id IN(SELECT id FROM coins WHERE sent IS NOT NULL ORDER BY sent DESC LIMIT 200) OR id IN(${TOP}))`),V=await chain.curves(L.map(r=>r.mint)),ch=[];L.forEach((r,i)=>{const v=V[i];if(!v)return;
   // dead: on sale for six hours and nobody holds any
   const s=v.done?'done':v.pool<5e7&&now()-r.sent>6*36e5?'dead':'live';if(s!=r.state||v.pct!=r.pct){db.run('UPDATE coins SET state=?,pct=? WHERE id=?',s,v.pct,r.id);ch.push([r.id,s,v.pct]);const t=JSON.parse(r.data).tick;if(s=='done')speak(['COMPUTER',`$${t} made it! It really made it!`]);if(s=='dead'&&r.state!='dead')speak(['GUS',`$${t} is dead. I said so.`])}});if(ch.length)all({t:'price',list:ch})}catch(e){say('prices:',e.message)}}

/* ---- requests ---- */
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'},FILES={};for(const f of['bots','world','os','wallet','app'])FILES['/'+f+'.js']=f+'.js';FILES['/frame.jpg']='frame.jpg';FILES['/og.jpg']='og.jpg';FILES['/fern.png']='fern.png';
const HEAD={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self';script-src 'self' https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/;style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;font-src https://fonts.gstatic.com;img-src 'self' data: blob:;connect-src 'self';object-src 'none';base-uri 'self';form-action 'self';frame-ancestors 'none'",...(SITE.startsWith('https')?{'Strict-Transport-Security':'max-age=31536000'}:{})};
const send=(r,s,o,h={})=>{const b=Buffer.isBuffer(o)?o:JSON.stringify(o);r.writeHead(s,{...HEAD,'Content-Type':'application/json','Cache-Control':'no-store',...h});r.end(b)};
const NO={poor:'Not enough SOL in this wallet.',late:'That took too long to sign. Try again.',changed:'Your wallet sent back something else. Nothing was paid.',failed:'Solana turned it down. Nothing was paid.',slow:'Solana is slow right now. If it went through, it will show up here by itself.'};
const no=(s,why)=>Object.assign(Error(why),{http:s,why});
const hits=new Map;setInterval(()=>hits.clear(),6e4).unref();const limit=(k,n)=>{const c=(hits.get(k)||0)+1;hits.set(k,c);if(c>n)throw no(429,'Too fast. Wait a minute.')};
const body=q=>new Promise((ok,bad)=>{let s='';q.on('data',d=>{s+=d;if(s.length>8000){bad(no(413,'Too long.'));q.destroy()}});q.on('end',()=>{try{const o=JSON.parse(s||'{}');o&&typeof o=='object'?ok(o):bad(no(400,'?'))}catch{bad(no(400,'?'))}});q.on('error',bad)});
function visitor(q,r){let t=/(?:^|;\s*)seat=([\w-]{43})(?:;|$)/.exec(q.headers.cookie||'')?.[1];if(!t){t=randomBytes(32).toString('base64url');r.setHeader('Set-Cookie',`seat=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${SITE.startsWith('https')?'; Secure':''}`)}return createHash('sha256').update(t).digest('hex').slice(0,20)}
// links and wallet addresses are how scams spread in a chat like this
const words1=t=>{const s=String(t??'').replace(/[\u0000-\u001f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,160);if(!s)throw no(400,'Say something first.');if(/https?:|www\.|\b[\w-]+\.(com|net|org|io|xyz|fun|app|gg|me|co|ai|dev|site|link|finance|sol)\b|[1-9A-HJ-NP-Za-km-z]{32,}|\bt\.me/i.test(s))throw no(400,'No links or addresses.');return s};
const wallet=w=>{if(!chain?.key(w))throw no(400,'Connect your wallet first.');return w};
const pay={
 async order(sid,b){const P=PRICE[b.kind];if(!P||!Object.hasOwn(PRICE,b.kind))throw no(400,'?');wallet(b.wallet);if(!open())throw no(503,'The line is down. Nothing was paid. Try again later.');limit('o'+sid,10);
  if(b.kind=='chat'&&mine(sid)||b.kind=='control'&&(held()?.sid==sid||pass(sid).next))throw no(409,'You’re already in.');if(b.kind=='control'&&passes().filter(p=>p.kind=='control').length>=3)throw no(409,'Too many people are hacking it. Try again in a few minutes.');
  if(b.wallet==TREASURY)throw no(400,'That’s the wallet the SOL goes to. Use another one.');
  const o={id:id(),sid,kind:b.kind,wallet:b.wallet,lamports:Math.round(P.sol*LAMPORT),ink:P.coins*INK,bot:bot.pub,treasury:TREASURY,ref:chain.fresh().pub},tx=await chain.payTx(o);db.run('INSERT INTO orders(id,sid,kind,wallet,lamports,ink,bot,treasury,ref,at) VALUES(?,?,?,?,?,?,?,?,?,?)',o.id,sid,o.kind,o.wallet,o.lamports,o.ink,o.bot,o.treasury,o.ref,now());return{id:o.id,tx}},
 async pay(sid,b){limit('p'+sid,20);const o=db.get('SELECT * FROM orders WHERE id=? AND sid=?',String(b.id),sid);if(!o)throw no(404,'That order is gone. Try again.');if(o.state=='paid')return{ok:true};if(o.state!='open'||now()-o.at>18e4)throw no(409,NO.late);const sig=await chain.pay(o,b.tx),got=await chain.paid(o,sig);if(!got||!grant(o,got))throw no(502,NO.slow);return{ok:true}},
 async say(sid,b){const t=words1(b.text);limit('s'+sid,30);const p=mine(sid);if(!p)throw no(402,'Your time is up.');if(p.kind=='chat'&&held())throw no(409,'Someone is hacking it. Your time is paused.');if((p.kind=='control'?p.makes*10:0)+p.used>=CAP[p.kind])throw no(429,'That’s all they can take. Rest a little.');if(thinking.has(sid)||p.kind=='control'&&job)throw no(409,'One at a time.');if(!open())throw no(503,'The signal dropped. Try again.');
  const ctl=p.kind=='control',t0=now();thinking.add(sid);hush(sid);
  try{const o=await brain.talk(ctl,t,history(),coinList(),wired(),owes(p)&&p.wish==null,news.have(),blocked(p)?p.gus:0,short(p.wallet),ctl?null:inner(p));fails=0;heard.set(p.id,now());db.run('UPDATE passes SET used=used+1 WHERE id=?',p.id);if(!ctl&&held()){giveBack(p,0);line(short(p.wallet),t,sid,sid);return{ok:true,late:true}}line(short(p.wallet),t,sid,sid);nextAt=0;
   if(!ctl){if(o.note)db.run('INSERT INTO notes(wallet,text,at) VALUES(?,?,?) ON CONFLICT(wallet) DO UPDATE SET text=excluded.text,at=excluded.at',p.wallet,o.note,now());if(o.thing&&inner(p).room){keep(o.thing,p);if(o.want)feelLike({want:o.want})}}
   if(ctl){if(o.bots.length){const b={...hack.bots};for(const[k,v]of o.bots)if(/^normal\b/i.test(v))delete b[k];else b[k]=v;setHack({...hack,bots:b})}if(o.sign||o.effect)all({t:'fx',sign:o.sign,effect:o.effect})}
   speak(...o.say.map(([w,x])=>[w,x,sid,short(p.wallet)]));if(o.url)speak(['~',(o.src||'Source').replace(/\|/g,' ')+'|'+o.url,sid]);if(blocked(p)){db.run('UPDATE passes SET gus=? WHERE id=?',o.won?0:p.gus-1,p.id);tell(sid)}else if(!ctl&&o.coin&&owes(p)&&wish(p,o.coin))tell(sid);if(!ctl)setLook(Math.min(nextLook,now()+(3+Math.random()*6)*6e4));
   if(ctl&&o.coin&&held()?.id==p.id){if(p.makes>=PRICE.control.coins)speak(['COMPUTER','Five coins is all the ink there was.']);else if(!job&&now()>=reveal){db.run('UPDATE passes SET makes=makes+1 WHERE id=?',p.id);make(o.coin,p)}}return{ok:true}}
  catch(e){if(e.code=='hidden'){db.run('UPDATE passes SET used=used+1 WHERE id=?',p.id);throw no(400,'They pretend they didn’t hear that.')}if(e.code!='refused')trouble(e);giveBack(p,now()-t0);tell(sid);throw no(502,'The signal dropped. Your time is back. Try again.')}finally{thinking.delete(sid)}},
 // the coin that comes with a chat. No words: the bots choose, from what was said
 async make(sid,b){limit('m'+sid,10);const p=mine(sid),t=String(b.text??'').trim()?words1(b.text):'';if(p?.kind!='chat')throw no(402,'Your time is up.');if(!owes(p)||p.wish!=null)throw no(409,'Your coin is already in the works.');if(blocked(p))throw no(409,'Gus still says no. Talk him into it.');const n=line1().length+(job?1:0);if(!wish(p,t))throw no(409,'Your coin is already in the works.');tell(sid);serve();return{ok:true,ahead:n}}};
const state=sid=>{const h=held(),L=recent();return{t:'state',you:sid,open:open(),net:chain?.net||'',price:PRICE,lines:L,hack:{by:hack.by,bots:wired()},bot:own(),here:live.size,mood,self,look:looking1,job:!!job,jobSid:job?.sid||'',held:h?short(h.wallet):'',heldLeft:h?h.left:0,pass:pass(sid)}};
const srv=http.createServer(async(q,r)=>{try{const u=new URL(q.url,'http://x'),p=u.pathname,ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0].trim();let m;
 if(q.method=='GET'){if(p=='/healthz')return send(r,200,{ok:true});
  // a coin's own page: the site, opened on that coin, with its picture for wherever the link is shared
  if(m=/^\/c\/([0-9a-f]{12})$/.exec(p)){const c=coinOf(db.get('SELECT * FROM coins WHERE id=?',m[1]));if(!c){r.writeHead(302,{...HEAD,Location:'/'});return r.end()}visitor(q,r);return send(r,200,page(`$${c.tick}: ${c.name}`,c.line||c.news,`/m/${c.id}.card.jpg`,'/c/'+c.id),{'Content-Type':TYPES['.html'],'Cache-Control':'no-cache'})}
  // a thing's own page and picture
  if(m=/^\/t\/([0-9a-f]{12})$/.exec(p)){const t=thingOf(db.get('SELECT * FROM things WHERE id=?',m[1]));if(!t){r.writeHead(302,{...HEAD,Location:'/'});return r.end()}visitor(q,r);return send(r,200,page(t.name,(t.by?'Someone gave this to the computer. ':'The computer made this for itself. ')+t.why,`/m/${t.id}.thing.png`,'/t/'+t.id),{'Content-Type':TYPES['.html'],'Cache-Control':'no-cache'})}
  if(m=/^\/m\/([0-9a-f]{12})\.thing\.png$/.exec(p)){const t=db.get('SELECT art FROM things WHERE id=?',m[1]);if(!t)return send(r,404,{});const k=m[1]+'thing';let b=pics.get(k);if(!b){b=pic.thing(t.art);pics.set(k,b);if(pics.size>200)pics.delete(pics.keys().next().value)}return send(r,200,b,{'Content-Type':'image/png','Cache-Control':'public, max-age=31536000, immutable'})}
  if(p=='/api/things'){limit('c'+ip,60);return send(r,200,things())}
  if(p=='/'){visitor(q,r);return send(r,200,page('The Last Computer','Talk to the computer and it makes you a memecoin. Unless Gus says no.','/og.jpg','/'),{'Content-Type':TYPES['.html'],'Cache-Control':'no-cache'})}
  if(Object.hasOwn(FILES,p)){const f=path.join(__dirname,'..',FILES[p]),b=fs.readFileSync(f),tag='"'+createHash('sha1').update(b).digest('hex').slice(0,16)+'"';if(q.headers['if-none-match']==tag){r.writeHead(304,HEAD);return r.end()}return send(r,200,b,{'Content-Type':TYPES[path.extname(f)],'Cache-Control':'no-cache',ETag:tag})}
  if(p=='/api/live'){const sid=visitor(q,r);limit('c'+ip,60);const L=live.get(sid)||new Set;if(L.size>=6||live.size>5000)throw no(429,'Too many windows open.');r.writeHead(200,{...HEAD,'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'});r.write('retry: 2000\n\n');L.add(r);live.set(sid,L);q.on('close',()=>{L.delete(r);if(!L.size)live.delete(sid)});clock();put(r,state(sid));return}
  if(p=='/api/coins'){limit('c'+ip,60);const L=coins(500),got=new Set(L.map(c=>c.id));return send(r,200,gzipSync(JSON.stringify([...db.all(`SELECT * FROM coins WHERE id IN(${TOP})`).filter(c=>!got.has(c.id)).map(coinOf),...L])),{'Content-Encoding':'gzip'})}
  if(m=/^\/m\/([0-9a-f]{12})\.(json|png|dots\.png|small\.jpg|card\.jpg)$/.exec(p)){const c=coinOf(db.get('SELECT * FROM coins WHERE id=?',m[1]));if(!c)return send(r,404,{});const cache={'Cache-Control':'public, max-age=31536000, immutable','Access-Control-Allow-Origin':'*'};
   if(m[2]!='json'){const k=c.id+m[2];let b=pics.get(k);if(!b){const d=Buffer.from(db.get('SELECT dots FROM art WHERE id=?',c.id).dots);b=await({png:pic.png,'dots.png':async d=>d,'small.jpg':pic.small,'card.jpg':pic.card})[m[2]](d);pics.set(k,b);if(pics.size>200)pics.delete(pics.keys().next().value)}return send(r,200,b,{...cache,'Content-Type':m[2].endsWith('jpg')?'image/jpeg':'image/png'})}
   return send(r,200,{name:c.name,symbol:c.tick,description:[c.line,'From the news: '+c.news,'Made by The Last Computer. '+SITE].filter(Boolean).join('\n\n'),image:SITE+'/m/'+c.id+'.png',showName:true,website:SITE+'/c/'+c.id},cache)}
  return send(r,404,{})}
 if(q.method=='POST'&&(m=/^\/api\/(\w+)$/.exec(p))&&Object.hasOwn(pay,m[1])){if(!/^application\/json/.test(q.headers['content-type']||'')||q.headers.origin&&q.headers.origin!=SITE)throw no(403,'Open the site itself to do that.');limit('i'+ip,120);const sid=visitor(q,r);return send(r,200,await pay[m[1]](sid,await body(q)))}
 send(r,404,{})}catch(e){if(!e.http&&!NO[e.code])say('error:',q.method,q.url,e.stack||e.message);else if(e.code=='failed')say('chain:',e.message);if(r.headersSent)return r.end();send(r,e.http||(NO[e.code]?409:500),{why:e.why||NO[e.code]||'Something broke. Nothing was paid. Try again.'})}});
const pics=new Map,attr=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function page(title,text,img,at){const T=attr(title),D=attr(text);return Buffer.from(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/<title>.*?<\/title>/,()=>`<base href="/"><title>${T}</title><meta property="og:title" content="${T}"><meta property="og:description" content="${D}"><meta property="og:image" content="${SITE+img}"><meta property="og:url" content="${SITE+at}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">`))}

async function wake(){if(up||!chain)return;try{const n=await chain.open();up=true;say('Solana network:',n);say('The computer’s own wallet:',bot.pub);await purse();if(ink<8e6)say('The computer can’t launch: send a little SOL to its own wallet',bot.pub);all({t:'open',open:open(),net:n})}catch(e){say('Solana not reachable:',e.message)}}
let crowd=0;const T=[setInterval(clock,1000/SPEED),setInterval(voice,250/Math.min(SPEED,5)),setInterval(serve,1000/SPEED),setInterval(mind,5000/SPEED),setInterval(ship,1000/SPEED),setInterval(stir,3000/SPEED),setInterval(purse,30000/SPEED),setInterval(()=>{if(live.size!=crowd)all({t:'here',n:crowd=live.size})},4000),setInterval(sweep,15000/SPEED),setInterval(prices,30000/SPEED),setInterval(wake,20000),setInterval(()=>{for(const L of live.values())for(const r of L)r.write(': \n\n')},20000)];
let wasOpen=false;T.push(setInterval(()=>{if(open()!=wasOpen){wasOpen=open();all({t:'open',open:wasOpen})}},2000));
srv.listen(PORT,()=>{say('listening on',PORT,'as',SITE);if(!treasuryOk)say('Payments are off: set TREASURY to your Solana address.');if(!keyOk)say('The computer can’t think: set XAI_API_KEY (or ANTHROPIC_API_KEY).');if(!artOk)say('The computer can’t draw: set XAI_API_KEY (or FAL_KEY).');wake()});
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>{T.forEach(clearInterval);clock();srv.close();for(const L of live.values())for(const r of L)r.end();setTimeout(()=>{db.close();process.exit(0)},300)});
process.on('unhandledRejection',e=>say('unhandled:',e?.stack||e));
