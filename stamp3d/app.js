{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],secs=$$('section'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY='stamp3d-prints';let store=[];try{store=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
let tops=[],goal=0,t=0,mx=0,my=0,tx=0,ty=0,now=0,held=false;
const measure=()=>{resize();tops=secs.map(s=>[s.offsetTop,s.offsetHeight]);read()};
function read(){const y=scrollY,i=Math.max(0,tops.findLastIndex(a=>y>=a[0]-1));goal=Math.min(secs.length-1,i+(y-tops[i][0])/tops[i][1])}
const go=(i,f=.2)=>scrollTo({top:i==secs.length-1?1e7:tops[i][0]+tops[i][1]*f,behavior:calm?'auto':'smooth'});
if(calm)U.sway.value=0;

// menu
$('#chapters').innerHTML=secs.map((s,i)=>`<button data-i="${i}">${s.dataset.n}</button>`).join('');
$('#chapters').onclick=e=>{if(e.target.dataset.i){go(+e.target.dataset.i,e.target.dataset.i=='0'?0:.2);$('#menu').open=false}};
addEventListener('pointerdown',e=>{if(!e.target.closest('#menu'))$('#menu').open=false});
$('#home').onclick=$('#again').onclick=()=>go(0,0);

// dialogs
const dlg=$('#dlg');const show=(h,node)=>{$('#dt').textContent=h;$('#db').replaceChildren(...node);if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
$('#dx').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
dlg.addEventListener('close',()=>{if(sample&&sample.shown)sample=null});
const html=s=>{const d=document.createElement('div');d.innerHTML=s;return[...d.children]};
function showPrint(k){const s=SUBJECTS[k],c=drawPrint(canvas(1024),k),has=store.includes(s.id);
 const n=html(`<p style="margin-top:12px">${s.note}. This is a sample, drawn for this page. On a live print, the source of the meme appears here.</p><div class="row"><button class="cta" id="keep">${has?'Remove from My prints':'Keep in My prints'}</button><button class="alt" id="other">Print another</button></div>`);
 show(s.name,[c,...n]);$('#keep').onclick=()=>{store=store.includes(s.id)?store.filter(i=>i!=s.id):[...store,s.id];save();click(620);$('#keep').textContent=store.includes(s.id)?'Remove from My prints':'Keep in My prints'};
 $('#other').onclick=()=>{dlg.close();sample=null;run()}}
$('#mine').onclick=()=>{if(!store.length){const n=html('<p>Nothing here yet. Run a sample and keep the ones you like. They stay in this browser.</p><button class="cta" id="first">Try a sample</button>');show('My prints',n);$('#first').onclick=()=>{dlg.close();run()};return}
 const g=document.createElement('div');g.id='grid';for(const id of store){const k=SUBJECTS.findIndex(s=>s.id==id);if(k<0)continue;const b=document.createElement('button');b.append(drawPrint(canvas(400),k),SUBJECTS[k].name);b.onclick=()=>showPrint(k);g.append(b)}show('My prints',[g])};
$('#help').onclick=()=>show('Help',html('<ul><li>Scroll to move. The page flies through the field, into the machine and out the other side.</li><li>Use Menu to jump to any part.</li><li>Tap the screen or Generate photo on the machine to run a sample.</li><li>Tap a print to see it up close, then keep it in My prints.</li></ul><p>The opening clock on this page is a demo. It counts down eight minutes from when you arrive.</p>'));

// samples
let last=-1;function run(){if(sample)return;const n=secs.length-1;if(!(t>.7&&t<1.7||t>n-.15))go(t>5?n:1,.2);let k;do k=Math.floor(Math.random()*6);while(k==last);last=k;sample={k,s:now+(t>.7&&t<1.7||t>n-.15?0:1.2),shown:false};click(320)}
$$('.try').forEach(b=>b.onclick=run);
let dn=null;const gl2=$('#gl');gl2.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
gl2.addEventListener('click',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8)return;const h=pick(e.clientX,e.clientY);if(!h)return;if(h[1]=='print')showPrint(h[2]);else if(h[1]=='fresh'){sample.shown=true;showPrint(sample.k)}else if(h[1]=='mint'){click(240);$('#mine').click()}else run()});
gl2.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;gl2.style.cursor=pick(e.clientX,e.clientY)?'pointer':''}});

// clock: demo hours, eight minutes closed then one minute open
const t0=Date.now();function clock(){const e=(manual?now:(Date.now()-t0)/1000)%540,open=e>=480,l=Math.max(0,Math.ceil(480-e)),s=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`,at=new Date(Date.now()+l*1000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZoneName:'short'});return{open,s,at}}
let manual=false,type=0,shownTxt='',leftTxt='';
function screenNow(dt){const c=clock(),l=c.open?'Machine open':'Opens in '+c.s;if(l!=leftTxt){$('#left').textContent=leftTxt=l;$('#left').classList.toggle('open',c.open)}
 let a='',b='';const e=sample?now-sample.s:0;
 if(sample&&e>0){a=e<1.6?'DRAWING':e<4?'PRINTING':'DONE';b=`${SUBJECTS[sample.k].name}\n`+(e<1.6?'#'.repeat(Math.floor(e*9)):e<4?'Mind the slot.':'Tap the paper.');type=99}
 else if(t>.72&&t<5.4||t>10.6){type+=dt*26;a=c.open?'MACHINE OPEN':'MACHINE CLOSED';b=(c.open?'Press\nGenerate photo.':`Opens ${c.at}\n(in ${c.s}).`)}else type=0;
 if(calm&&a)type=99;const cut=Math.floor(type);const cur=a&&(calm||now%1<.5)?' \u2588':'',ti=cut<a.length,x=a.slice(0,cut)+(ti?cur:''),y=ti?'':b.slice(0,cut-a.length)+cur;if(x+y!=shownTxt){shownTxt=x+y;screenText(x,y)}}

// sound: wind in the field, a low hum inside
let ac,wind,hum;function click(f){if(!ac||ac.state!='running')return;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}
$('#sound').onclick=async()=>{try{if(!ac){ac=new AudioContext;const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*4}const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.frequency.value=520;wind=ac.createGain();wind.gain.value=0;s.connect(f).connect(wind).connect(ac.destination);s.start();const o=ac.createOscillator();o.type='triangle';o.frequency.value=55;hum=ac.createGain();hum.gain.value=0;o.connect(hum).connect(ac.destination);o.start();held=true}else{held=!held;held?await ac.resume():await ac.suspend()}}catch{held=false}$('#sound').textContent=held?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',held)};

let prev=0,slow=0,n=0,before=0,was=1,fixed=false,deep=false,cur=-1;
function frame(ms,force){const dt=Math.min(.12,(ms-prev)/1000);const raw=ms-prev;prev=ms;now+=dt;
 t=force!=null?force:calm?goal:Math.abs(goal-t)>2.5?mix(t,goal,1-Math.exp(-dt*2.4)):mix(t,goal,1-Math.exp(-dt*6));mx=mix(mx,calm?0:tx,.06);my=mix(my,calm?0:ty,.06);
 screenNow(dt);const d=render(t,now,mx,my);if(d!=deep){deep=d;document.body.classList.toggle('deep',d)}
 const hero=secs[0].firstElementChild.firstElementChild;hero.style.opacity=1-ss(.12,.42,t);
 $('#rail').style.transform=`scaleY(${t/(secs.length-1)})`;const i=Math.min(secs.length-1,Math.round(t-.25));if(i!=cur){cur=i;[...$('#chapters').children].forEach((b,k)=>k==i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));click(180)}
 if(wind){wind.gain.value=mix(wind.gain.value,d?.02:.16,.05);hum.gain.value=mix(hum.gain.value,d?.07:0,.05)}
 if(sample&&!sample.shown&&now-sample.s>6&&!dlg.open){sample.shown=true;showPrint(sample.k)}
 $$('.try').forEach(b=>{if(b.disabled!=!!sample)b.disabled=!!sample});
 // Only step down for real slowness: phones in low power mode are capped at 30 frames a second (33ms) and must keep full quality.
 // If a step down does not help, undo it for good.
 if(!manual&&!fixed&&raw<400){slow+=raw;if(++n==50){const avg=slow/50;slow=n=0;if(before&&avg>before*.85){quality=was;fixed=true;resize()}else if(avg>44&&quality>.7){before=avg;was=quality;quality*=.84;resize()}else before=0}}}
function loop(ms){if(!manual){frame(ms);requestAnimationFrame(loop)}}
addEventListener('scroll',read,{passive:true});addEventListener('resize',measure);
window.stamp3d={drive(p,sec){manual=true;prev=sec*1000-33;now=sec-.033;frame(sec*1000,p)},sample(k,s){sample={k,s,shown:false}},run,at:()=>t}; // frame-by-frame control, used to record the film
const boot=()=>{paint();measure();t=goal;requestAnimationFrame(m=>{prev=m;loop(m)})};
Promise.race([Promise.all(['20px Rationale','700 20px "Courier Prime"','20px "Courier Prime"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).then(boot,boot)}
