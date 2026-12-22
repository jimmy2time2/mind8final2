// The whole path, end to end: pay, chat, take control, make a coin, launch it. Needs the network once, to copy the Pump.fun programs.
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite'),os=require('node:os'),{Keypair,VersionedTransaction,TransactionMessage,SystemProgram,PublicKey}=require('@solana/web3.js'),{bondingCurvePda,PUMP_SDK}=require('@pump-fun/pump-sdk'),{solana,claude,wait}=require('./fakes');
const B=20000+Math.floor(Math.random()*20000),SITE='http://localhost:'+B;let bad=0,good=0;const ok=(n,v,x='')=>{v?good++:bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
class Visitor{constructor(){this.k=Keypair.generate();this.w=this.k.publicKey.toBase58();this.ev=[];this.cookie=''}
 async open(){this.ac=new AbortController;const r=await fetch(SITE+'/api/live',{headers:{cookie:this.cookie},signal:this.ac.signal});const c=r.headers.get('set-cookie');if(c)this.cookie=c.split(';')[0];(async()=>{let s='';try{for await(const d of r.body){s+=Buffer.from(d);let i;while((i=s.indexOf('\n\n'))>=0){const m=s.slice(0,i);s=s.slice(i+2);if(m.startsWith('data: '))this.ev.push(JSON.parse(m.slice(6)))}}}catch{}})();return this.see('state')}
 close(){this.ac.abort()}
 async see(t,f=()=>true,ms=12000){for(const e=Date.now()+ms;Date.now()<e;await wait(20)){const m=this.ev.find(m=>m.t==t&&f(m));if(m)return m}return null}
 async post(p,o,h={}){const r=await fetch(SITE+'/api/'+p,{method:'POST',headers:{'content-type':'application/json',cookie:this.cookie,origin:SITE,...h},body:JSON.stringify(o)});return{s:r.status,...await r.json()}}
 sign(b,key=this.k){const t=VersionedTransaction.deserialize(Buffer.from(b,'base64'));t.sign([key]);return Buffer.from(t.serialize()).toString('base64')}
 async buy(kind){const o=await this.post('order',{kind,wallet:this.w});if(!o.tx)return o;return this.post('pay',{id:o.id,tx:this.sign(o.tx)})}}
(async()=>{const dir=path.join(os.tmpdir(),'last-computer-test'),data=fs.mkdtempSync(path.join(os.tmpdir(),'lc-')),T=Keypair.generate().publicKey.toBase58(),sol=await solana({dir,port:B+1}),ai=claude({port:B+2});sol.fund(T,1);
 let p,out='';const boot=()=>{p=spawn(process.execPath,['--no-warnings',path.join(__dirname,'../server.js')],{env:{PATH:process.env.PATH,PORT:B,SITE_URL:SITE,TREASURY:T,RPC_URL:`http://localhost:${B+1}`,ANTHROPIC_API_KEY:'test',ANTHROPIC_BASE_URL:`http://localhost:${B+2}`,DATA_DIR:data,TEST_SPEED:'10'}});for(const s of[p.stdout,p.stderr])s.on('data',d=>out+=d)};boot();
 const die=async()=>{const e=new Promise(r=>p.on('exit',r));p.kill('SIGTERM');await e};
 try{for(let i=0;i<100&&!/Solana network/.test(out);i++)await wait(100);
 const a=new Visitor,b=new Visitor,c=new Visitor;for(const v of[a,b,c]){await v.open();sol.fund(v.w,3)}
 ok('the line is open',(await a.see('state')).open);ok('the bots talk by themselves',await a.see('line',l=>l.sid==''));
 ok('no chat without paying',(await a.post('say',{text:'hi'})).s==402);ok('no coin without paying',(await a.post('make',{text:'hi'})).s==402);
 ok('other sites can’t act for you',(await a.post('order',{kind:'chat',wallet:a.w},{origin:'https://evil.example'})).s==403);
 ok('unknown kinds are refused',(await a.post('order',{kind:'constructor',wallet:a.w})).s==400);ok('bad wallets are refused',(await a.post('order',{kind:'chat',wallet:'nope'})).s==400);
 // it has a wallet and a will of its own
 const own1=/own wallet: (\w+)/.exec(out)[1];ok('without SOL of its own it sleeps',!ai.looks&&!/decided/.test(out));sol.fund(own1,.1);
 ok('it wakes up and reads the news',await b.see('mind',m=>m.look,20000));ok('it argues about it',await b.see('line',l=>/A PARADE/.test(l.text)));ok('it can decide to wait',/decided to wait/.test(out)&&!a.ev.some(e=>e.t=='coin'));ai.will=true;
 {const q=new DatabaseSync(path.join(data,'computer.db'));q.exec("UPDATE kv SET v='0' WHERE k='look'");q.close()}await die();for(const v of[a,b,c])v.close();boot();for(let i=0;i<100&&(out.match(/Solana network/g)||[]).length<2;i++)await wait(100);for(const v of[a,b,c]){v.ev=[];await v.open()}
 const tb=sol.balance(T),mk=(await b.see('coin',()=>true,20000));ok('it decides to make one, alone',mk&&!mk.sid&&mk.coin.tick=='VAC'&&!mk.coin.mint);const told=ai.seen.filter(s=>s.b.tools&&/Your job: be the machine/.test(s.b.messages[0].content)).at(-1);ok('about the story it chose',/<story>A town held a parade/.test(told.b.messages[0].content));
 const gone=await b.see('sent',()=>true,20000);ok('it launches by itself, after everyone saw it drawn',gone?.coin.mint&&!!sol.account(gone.coin.mint)&&b.ev.indexOf(gone)>b.ev.indexOf(mk),out.slice(-700));
 ok('its fees go to the treasury, not the hot wallet',gone&&PUMP_SDK.decodeBondingCurve({data:Buffer.from(sol.account(bondingCurvePda(new PublicKey(gone.coin.mint)).toBase58()).data)}).creator.toBase58()==T);ok('it only spent the network fee',sol.balance(own1)>.095e9&&sol.balance(T)==tb,sol.balance(own1));
 ok('visitors can’t launch its coins',(await a.post('launch',{id:mk.coin.id,wallet:a.w})).s!=200);const pg=await(await fetch(SITE+'/c/'+mk.coin.id)).text();ok('a coin has its own page to share',/og:image" content="[^"]*card.png"/.test(pg)&&/\$VAC: Vote Vacuum/.test(pg));ok('with a wide picture',(await fetch(SITE+'/m/'+mk.coin.id+'.card.png')).headers.get('content-type')=='image/png');for(const v of[a,b,c])v.ev=v.ev.filter(e=>e.t=='state'||e.t=='line'&&e.sid=='');
 // paying
 let o=await a.post('order',{kind:'chat',wallet:a.w});const ref=sol.balance(T);
 ok('someone else can’t use your order',(await b.post('pay',{id:o.id,tx:a.sign(o.tx)})).s==404);
 const own=(ixs,payer=a.k)=>{const t=new VersionedTransaction(new TransactionMessage({payerKey:payer.publicKey,recentBlockhash:sol.svm.latestBlockhash(),instructions:ixs}).compileToV0Message());t.sign([payer]);return t};
 ok('a cheaper payment is refused',(await a.post('pay',{id:o.id,tx:Buffer.from(own([SystemProgram.transfer({fromPubkey:a.k.publicKey,toPubkey:new PublicKey(T),lamports:1000})]).serialize()).toString('base64')})).s==409&&sol.balance(T)==ref);
 ok('an unsigned payment is refused',(await a.post('pay',{id:o.id,tx:o.tx})).s==409);
 let r=await a.post('pay',{id:o.id,tx:a.sign(o.tx)});ok('chat is paid for real',r.ok&&sol.balance(T)-ref==1e8,JSON.stringify(r));ok('time starts',await a.see('pass',m=>m.kind=='chat'));
 ok('paying twice for the same order does nothing',(await a.post('pay',{id:o.id,tx:a.sign(o.tx)})).ok&&sol.balance(T)-ref==1e8);ok('can’t buy chat twice at once',(await a.post('order',{kind:'chat',wallet:a.w})).s==409);
 const poor=new Visitor;await poor.open();sol.fund(poor.w,.05);r=await poor.buy('chat');ok('a poor wallet is told so',r.s==409&&/Not enough/.test(r.why),JSON.stringify(r));poor.close();
 // one payment can't open two doors
 const o1=await b.post('order',{kind:'chat',wallet:b.w}),o2=await b.post('order',{kind:'chat',wallet:b.w}),refs=[o1,o2].map(x=>VersionedTransaction.deserialize(Buffer.from(x.tx,'base64')).message.staticAccountKeys.map(k=>k.toBase58()).filter(k=>k!=b.w&&k!=T&&!/^(1{32}|Compute)/.test(k))[0]);
 const ix=SystemProgram.transfer({fromPubkey:b.k.publicKey,toPubkey:new PublicKey(T),lamports:1e8});for(const k of refs)ix.keys.push({pubkey:new PublicKey(k),isSigner:false,isWritable:false});sol.run(Buffer.from(own([ix],b.k).serialize()));
 ok('a payment we never heard about is found on Solana',await b.see('pass',m=>m.kind=='chat',25000));await wait(3500);const db=new DatabaseSync(path.join(data,'computer.db'),{readOnly:true});ok('one payment opens one door',db.prepare('SELECT count(*) n FROM passes WHERE sid=?').get(b.ev[0].you).n==1);db.close();
 // talking
 r=await a.post('say',{text:'Hello from 2026'});ok('the bots answer',r.ok&&await a.see('line',l=>/Do you like toast/.test(l.text)),JSON.stringify(r));ok('others see what was said',await c.see('line',l=>l.text=='Hello from 2026'&&l.who==a.w.slice(0,4)+'…'+a.w.slice(-4)));ok('no echo to the sender',!a.ev.some(l=>l.t=='line'&&l.text=='Hello from 2026'));
 ok('links are refused',(await a.post('say',{text:'buy at scam.fun now'})).s==400);r=await a.post('say',{text:'zzhate'});ok('hateful words stay hidden',r.s==400&&!c.ev.some(l=>/zzhate/.test(l.text||'')));
 r=await a.post('say',{text:'zzfail'});const full=a.ev.filter(m=>m.t=='pass').at(-1);ok('a dropped answer says so',r.s==502&&!!full);
 // control
 r=await c.buy('control');ok('control is paid for real',r.ok,JSON.stringify(r));ok('control starts',await c.see('pass',m=>m.kind=='control'));ok('everyone sees who holds it',await a.see('held',m=>m.by==c.w.slice(0,4)+'…'+c.w.slice(-4)));ok('the chatter’s clock stops',await a.see('pass',m=>m.stop));ok('chat is closed meanwhile',(await a.post('say',{text:'hello?'})).s==409);
 const before=c.ev.length;r=await c.post('make',{text:'zzfail'});const no=await c.see('no',m=>/signal broke/.test(m.why));ok('a failed coin gives the time back',!!no);
 await c.post('make',{text:'zzbrand'});ok('a real brand is refused',await c.see('no',m=>/real brand/.test(m.why)));
 r=await c.post('make',{text:'a toaster on the moon'});const coin=(await c.see('coin'))?.coin;ok('a coin is made from the idea',coin?.tick=='TOAST'&&coin.ops.length==9,JSON.stringify(r));ok('everyone gets it',await b.see('coin',m=>m.coin.id==coin.id));ok('a made-up address is replaced by a real source',coin.url=='https://news.example/robots');ok('nothing secret goes out',!JSON.stringify(coin).includes('secret')&&!coin.mint);
 const j=ai.seen.filter(s=>s.b.tools).at(-1);ok('a paused search is carried on',j.b.messages.length==2&&j.b.container=='container_1'&&j.b.fallbacks=='default',JSON.stringify(j.b).slice(0,300));
 ok('no bot spoke during control',!c.ev.slice(before).some(l=>l.t=='line'&&['MOTHER','BISCUIT','AUDIT','NULL'].includes(l.who)));
 const m=await(await fetch(`${SITE}/m/${coin.id}.json`)).json(),png=Buffer.from(await(await fetch(m.image)).arrayBuffer());ok('its page and picture are public',m.symbol=='TOAST'&&png.subarray(1,4)=='PNG'&&png.length>2000);fs.writeFileSync(path.join(dir,'coin.png'),png);
 // launching
 ok('only its maker can launch it',(await b.post('launch',{id:coin.id,wallet:b.w})).s==403);o=await c.post('launch',{id:coin.id,wallet:c.w});
 const t=VersionedTransaction.deserialize(Buffer.from(o.tx,'base64')),mint=t.message.staticAccountKeys[1],evil=await PUMP_SDK.createV2Instruction({mint,name:'Fake',symbol:'FAKE',uri:'https://evil',creator:c.k.publicKey,user:c.k.publicKey,mayhemMode:false});
 const ev2=new VersionedTransaction(new TransactionMessage({payerKey:c.k.publicKey,recentBlockhash:sol.svm.latestBlockhash(),instructions:[evil]}).compileToV0Message());ev2.sign([c.k]);ok('a swapped coin is never signed',(await c.post('launch',{id:coin.id,wallet:c.w,tx:Buffer.from(ev2.serialize()).toString('base64')})).s==409&&!sol.account(mint.toBase58()));
 const had=sol.balance(c.w);r=await c.post('launch',{id:coin.id,wallet:c.w,tx:c.sign(o.tx)});ok('it launches through the real Pump.fun program',r.ok&&!!sol.account(mint.toBase58()),JSON.stringify(r)+out.slice(-600));const cv=PUMP_SDK.decodeBondingCurve({data:Buffer.from(sol.account(bondingCurvePda(mint).toBase58())?.data||[])});ok('its maker is the creator',cv.creator.toBase58()==c.w);console.log('     launch cost the maker ◎'+(had-sol.balance(c.w))/1e9);
 const s=await b.see('sent');ok('everyone sees it launch',s?.coin.mint==mint.toBase58());ok('it can’t be launched twice',(await c.post('launch',{id:coin.id,wallet:c.w})).s==409);
 // waiting for the controls, and a restart in the middle
 r=await b.buy('control');ok('the next in line pays and waits',r.ok&&await b.see('pass',m=>m.next),JSON.stringify(r));c.close();b.close();a.close();await die();boot();for(let i=0;i<100&&(out.match(/Solana network/g)||[]).length<3;i++)await wait(100);
 b.ev=[];await b.open();const st=await b.see('state');ok('the conversation survives a restart',st.lines.some(l=>l.text=='Hello from 2026'));const cs=await(await fetch(SITE+'/api/coins')).json();const kept=cs.find(x=>x.mint==mint.toBase58());ok('the coins survive a restart',!!kept);ok('a new coin has not moved',kept?.pct==0&&kept?.state=='live',JSON.stringify([kept?.pct,kept?.state]));
 ok('the next one gets control',await b.see('pass',m=>m.kind=='control',30000));ok('then it ends',await b.see('pass',m=>m.kind!='control'&&b.ev.indexOf(m)>b.ev.findIndex(x=>x.kind=='control'),30000));
 for(const f of['/server/server.js','/server/data/computer.db','/../server/store.js','/%2e%2e/server/store.js','/app.js?x'])ok('files: '+f,(await fetch(SITE+f)).status==(f=='/app.js?x'?200:404));b.close();
 ok('nothing broke along the way',!/unhandled:| error: |not reachable|prices:|sweep:/.test(out.replace(/AI error: /g,'')),out.slice(-900))}
 catch(e){bad++;console.log('FAIL crashed',e.stack,out.slice(-1500))}
 p.kill('SIGKILL');sol.server.close();ai.server.close();sol.server.closeAllConnections();ai.server.closeAllConnections();fs.rmSync(data,{recursive:true,force:true});console.log(bad?`${bad} failed, ${good} passed`:`all ${good} passed`);process.exit(bad?1:0)})();
