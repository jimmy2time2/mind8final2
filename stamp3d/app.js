{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// six scenes, one swipe each; STOPS are their places on the camera path
const NAMES=['The machine','Controls','Drawing','Layers','Prints','Your turn'],STOPS=[0,3,7.3,8.3,10,11],N=5;
$('#track').innerHTML=NAMES.map(n=>`<section aria-label="${n}"></section>`).join('');
const KEY='stamp3d-prints';let store=[];try{store=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
let page=0,goal=0,t=0,mx=0,my=0,tx=0,ty=0,now=0,held=false,unit=1;
const place=p=>{const i=Math.min(N-1,Math.floor(p));return mix(STOPS[i],STOPS[i+1],p-i)};
const read=()=>{page=sat(scrollY/(unit*N))*N;goal=place(page)};
const measure=()=>{resize();unit=$('section').offsetHeight;read()};
const go=i=>scrollTo({top:i*unit,behavior:calm?'auto':'smooth'});
if(calm)U.sway.value=0;
$('#steps').innerHTML=NAMES.map((n,i)=>`<button data-i="${i}" aria-label="${n}" title="${n}"></button>`).join('');
$('#steps').onclick=e=>{if(e.target.dataset.i)go(+e.target.dataset.i)};
$('#home').onclick=()=>go(0);

// dialogs
const dlg=$('#dlg');const show=(h,node)=>{$('#dt').textContent=h;$('#db').replaceChildren(...node);if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
$('#dx').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
const html=s=>{const d=document.createElement('div');d.innerHTML=s;return[...d.children]};
const kept=k=>store.includes(SUBJECTS[k].id),flip=k=>{const id=SUBJECTS[k].id;store=kept(k)?store.filter(i=>i!=id):[...store,id];save();click(620)};
function showPrint(k){const s=SUBJECTS[k],lab=()=>kept(k)?'Remove from My prints':'Keep in My prints';
 show(s.name,[drawPrint(canvas(1024),k),...html(`<p>${s.src||s.note+'.'}</p><div class="row" style="margin-top:14px"><button class="main" id="keep">${lab()}</button></div>`)]);$('#keep').onclick=()=>{flip(k);$('#keep').textContent=lab()}}
$('#mine').onclick=()=>{if(!store.length)return show('My prints',html('<p>Nothing here yet. Try a sample, then keep the ones you like.</p>'));
 const g=document.createElement('div');g.id='grid';for(const id of store){const k=SUBJECTS.findIndex(s=>s.id==id);if(k<0)continue;const b=document.createElement('button');b.append(drawPrint(canvas(400),k),SUBJECTS[k].name);b.onclick=()=>showPrint(k);g.append(b)}show('My prints',[g])};
$('#help').onclick=()=>show('How it works',html('<dl>'+[['Coin','A live print takes SOL. For samples the coin is just for show.'],['Subject','xAI looks for a meme online and keeps its source.'],['Drawing','Blueprint style, with fine technical lines and hatching. One image request per drawing.'],['Paper','Square, fluorescent chartreuse, dark ink, with a border and registration marks.'],['Mint','For a finished print you want to keep.'],['Hours','The screen shows when the machine opens. On this page the clock is a demo.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+'</dl>'));

// samples: the panel stays put, its words and buttons follow the print
let last=-1;const done=()=>sample&&now-sample.s>COIN+4.2;
function run(){if(sample&&!done())return;const at=Math.round(page),to=at<2?0:N;if(at!=to)go(to);let k;do k=Math.floor(Math.random()*MEMES);while(k==last);last=k;sample={k,s:now+(at==to?0:1.6),to};click(320);ui()}
$('#go').onclick=()=>done()?(flip(sample.k),ui()):run();
$('#next').onclick=()=>done()?run():go(cur==N?0:cur+1);
let dn=null;const cv=$('#gl');cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
cv.addEventListener('click',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8)return;const h=pick(e.clientX,e.clientY);if(!h)return;if(h[1]=='print')showPrint(h[2]);else if(h[1]=='fresh')showPrint(sample.k);else if(h[1]=='mint')$('#mine').click();else run()});
cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;cv.style.cursor=pick(e.clientX,e.clientY)?'pointer':''}});
let cur=-1,uiKey='';
function ui(){const r=done(),busy=!!sample&&!r,key=[cur,busy,r,r&&sample.k,r&&kept(sample.k)].join();if(key==uiKey)return;uiKey=key;
 if(r){const s=SUBJECTS[sample.k];$('#result h2').textContent=s.name;$('#result p').textContent=s.note+'. Tap the paper for its source.'}
 [...$('#caps').children].forEach((c,i)=>c.classList.toggle('on',r?i==N+1:i==cur));
 [...$('#steps').children].forEach((b,i)=>{b.classList.toggle('done',i<cur);i==cur?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 $('#go').disabled=busy;$('#go').textContent=busy?'Printing':r?(kept(sample.k)?'Kept':'Keep it'):'Try a sample';$('#next').textContent=r?'Another':cur==N?'Restart':'Next'}

// clock: demo hours, eight minutes closed then one minute open
const t0=Date.now();function clock(){const e=(manual?now:(Date.now()-t0)/1000)%540,open=e>=480,l=Math.max(0,Math.ceil(480-e)),s=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`,at=new Date(Date.now()+l*1000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZoneName:'short'});return{open,s,at}}
let manual=false,type=0,shownTxt='';
function screenNow(dt){let a='',b='';const e=sample?now-sample.s:0,c=clock();
 if(sample&&e>0){const f=e-COIN;a=f<-.25?'ONE COIN':f<0?'COIN IN':f<1.6?'DRAWING':f<4?'PRINTING':'DONE';b=f<-.25?'':f<0?'Thank you.':`${SUBJECTS[sample.k].name}\n`+(f<1.6?'#'.repeat(Math.floor(f*9)):f<4?'Mind the slot.':'Tap the paper.');type=99}
 else if(t<5.4||t>10.6){type+=dt*26;a=c.open?'MACHINE OPEN':'MACHINE CLOSED';b=c.open?'Press\nGenerate photo.':`Opens ${c.at}\n(in ${c.s}).`}else type=0;
 if(calm&&a)type=99;const cut=Math.floor(type),cr=a&&(calm||now%1<.5)?' \u2588':'',ti=cut<a.length,x=a.slice(0,cut)+(ti?cr:''),y=ti?'':b.slice(0,cut-a.length)+cr;if(x+y!=shownTxt){shownTxt=x+y;screenText(x,y)}}

// sound: wind in the field, a low hum inside
let ac,wind,hum;function click(f){if(!ac||ac.state!='running')return;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}
$('#sound').onclick=async()=>{try{if(!ac){ac=new AudioContext;const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*4}const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.frequency.value=520;wind=ac.createGain();wind.gain.value=0;s.connect(f).connect(wind).connect(ac.destination);s.start();const o=ac.createOscillator();o.type='triangle';o.frequency.value=55;hum=ac.createGain();hum.gain.value=0;o.connect(hum).connect(ac.destination);o.start();held=true}else{held=!held;held?await ac.resume():await ac.suspend()}}catch{held=false}$('#sound').textContent=held?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',held)};

let prev=0,slow=0,n=0,before=0,was=1,fixed=false,deep=false;
function frame(ms,force){const raw=ms-prev,dt=Math.min(.12,raw/1000);prev=ms;now+=dt;
 // ease towards the scroll position, with a speed limit so one swipe becomes a flight rather than a jump
 const d0=goal-t,cap=Math.max(2,Math.abs(d0)>5?Math.abs(d0)*.9:0);t=force!=null?force:calm?goal:Math.abs(d0)<.0005?goal:t+Math.max(-cap,Math.min(cap,d0*5))*Math.min(dt,.05*4);
 mx=mix(mx,calm?0:tx,.06);my=mix(my,calm?0:ty,.06);screenNow(dt);deep=render(t,now,mx,my);if(sample&&!sample.clink&&now-sample.s>1.1){sample.clink=1;click(1900);setTimeout(()=>click(2600),90)}
 const i=Math.round(page);if(i!=cur){cur=i;click(180);if(sample&&i!=sample.to&&now>sample.s+.5)sample=null}ui();
 if(wind){wind.gain.value=mix(wind.gain.value,deep?.02:.16,.05);hum.gain.value=mix(hum.gain.value,deep?.07:0,.05)}
 // Only step down for real slowness: phones in low power mode are capped at 30 frames a second (33ms) and must keep full quality.
 // If a step down does not help, undo it for good.
 if(!manual&&!fixed&&raw<400){slow+=raw;if(++n==50){const avg=slow/50;slow=n=0;if(before&&avg>before*.85){quality=was;fixed=true;resize()}else if(avg>44&&quality>.7){before=avg;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('scroll',read,{passive:true});addEventListener('resize',measure);
window.stamp3d={drive(p,sec){manual=true;prev=sec*1000-33;now=sec-.033;frame(sec*1000,p)},sample(k,s){sample={k,s,shown:false}},run,at:()=>t}; // frame-by-frame control, used to record the film
const boot=()=>{paint();measure();t=goal;requestAnimationFrame(m=>{prev=m;loop(m)})};
Promise.race([Promise.all(['20px Rationale','700 20px "Courier Prime"','20px "Courier Prime"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
