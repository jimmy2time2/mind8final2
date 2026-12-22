// Sample drawings: original subjects drawn as blueprints, in separable layers. Units are 0..100.
const INK='#12301f',PAPER='#d6fb45';
// Six well-known memes, each redrawn from scratch as a blueprint. ops run back to front:
// s = solid shape (hides what is behind it), d = fine line, h = hatching, k = filled ink, t = lettering [x, y, size, text, tilt]
const C=(x,y,r,q=r)=>`M${x-r} ${y}a${r} ${q} 0 1 0 ${2*r} 0a${r} ${q} 0 1 0 ${-2*r} 0Z`;
const SUBJECTS=[
{id:'doge',name:'Doge',note:'Kabosu, 2010',src:'A photo of Kabosu, a Shiba Inu in Japan, posted by her owner Atsuko Sato in 2010.',ops:[
 ['s','M30 70Q15 80 12 98H88Q86 80 70 70Z'],['h','M12 98Q15 82 28 72Q30 88 42 98Z'],['d','M36 84Q46 92 58 84M40 90Q48 97 56 91'],
 ['s','M25 45Q21 28 26 10Q37 14 43 24Q51 21 59 24Q66 13 76 9Q79 27 75 45Q81 58 73 70Q63 82 49 82Q34 82 26 69Q19 57 25 45Z'],
 ['h','M29 17Q36 20 39 27Q32 31 29 38Q27 27 29 17Z'],['h','M73 16Q66 20 63 27Q70 31 72 38Q75 27 73 16Z'],['h','M43 24Q51 21 59 24Q56 38 51 44Q46 38 43 24Z'],
 ['d','M26 58Q30 57 32 61M74 58Q70 57 68 61'],['d','M37 57Q41 50 50 50Q59 50 63 57Q65 70 50 73Q35 70 37 57Z'],
 ['s','M31 45Q36 38 45 44Q41 50 34 49Z'],['s','M56 44Q64 37 70 44Q66 50 59 49Z'],['k',C(35.5,45,3)],['k',C(60.5,44.6,3)],['d','M32 36Q37 32 42 36M59 35Q65 31 69 36'],
 ['k','M45 54Q50 51 55 54Q54 60 50 60Q46 60 45 54Z'],['d','M50 60V63.5Q46 68 41 65M50 63.5Q54 68 59 65'],
 ['t',4,28,8,'wow',-8],['t',79,34,5.8,'such ink',10],['t',0,62,5,'very print',-8],['t',78,64,5,'much line',-8]]},
{id:'smudge',name:'Cat at the table',note:'Smudge, 2018',src:'Smudge, a white cat from Canada, photographed at dinner in 2018. Paired with a yelling woman in 2019.',ops:[
 ['s','M22 66V20Q22 14 28 14H72Q78 14 78 20V66Z'],['d','M27 66V19H73V66M36 19V66M50 19V66M64 19V66'],
 ['s','M30 76Q28 58 36 50H64Q72 58 70 76Z'],
 ['s','M29 40Q26 28 27 14Q36 17 41 23Q50 20 59 23Q64 17 73 14Q74 28 71 40Q72 57 50 59Q28 57 29 40Z'],
 ['h','M31 20Q36 22 38 26Q33 29 32 33Z'],['h','M69 20Q64 22 62 26Q67 29 68 33Z'],
 ['s','M34 36Q40 31 46 38Q40 42 35 40Z'],['s','M54 38Q60 31 66 36Q65 40 60 42Z'],['k',C(41,37.4,1.9,2.6)],['k',C(59,37.4,1.9,2.6)],['d','M33 32L45 34M67 32L55 34'],
 ['k','M47 43H53L50 46.5Z'],['s','M43 53.5Q44 48.5 50 48.8Q57 48 59 52Q57 56.5 50 56Q45 56.8 43 53.5Z'],['k','M45.5 53.6Q50 51.6 56.5 52.4Q55 55 50 54.8Q47 55.2 45.5 53.6Z'],['d','M46.5 49.4L47.4 51.8L48.6 49M53 48.8L54.2 51.4L55.4 49.2'],['d','M50 46V48M39 45L22 42M39 48L22 50M61 45L78 42M61 48L78 50'],
 ['s','M4 72H96V92H4Z'],['h','M4 82H96V92H4Z'],['s',C(50,75,27,8)],['d',C(50,74.4,20,5.4)],
 ['s','M34 74Q32 66 39 67Q41 60 47 65Q52 59 56 65Q63 61 63 68Q69 69 66 74Q50 80 34 74Z'],['d','M39 67Q42 70 41 74M47 65Q49 70 47 75M56 65Q55 70 57 74'],['h','M34 74Q32 66 39 67Q42 70 47 75Q40 77 34 74Z'],
 ['s','M12 66L20 66L18.5 80H13.5Z'],['d','M84 66V84M82 66V72Q84 75 86 72V66']]},
{id:'nyan',name:'Nyan Cat',note:'Chris Torres, 2011',src:'A pixel animation by Chris Torres, posted in April 2011 and set to a looping song on YouTube.',ops:[
 ...[0,1,2,3,4,5].map(i=>{const y=32+i*5.4,p=(o)=>`M0 ${y+o}H9V${y+o+2.4}H18V${y+o}H27V${y+o+2.4}H36V${y+o}H46`;return['d',p(0)]}),['d','M0 64.4H9V66.8H18V64.4H27V66.8H36V64.4H46'],
 ...[0,2,4].map(i=>{const y=32+i*5.4;return['h',`M0 ${y}H9V${y+2.4}H18V${y}H27V${y+2.4}H36V${y}H46V${y+5.4}H36V${y+7.8}H27V${y+5.4}H18V${y+7.8}H9V${y+5.4}H0Z`]}),
 ['s','M28 52Q20 50 20 43Q21 38 26 41Q28 46 36 47V54Z'],['s','M40 70H49V76Q44 79 38 76Z'],['s','M50 70H58V76Q54 79 49 76Z'],['s','M72 70H80V76Q76 79 71 76Z'],['s','M82 70H90V76Q86 79 81 76Z'],
 ['s','M40 24H78Q84 24 84 30V66Q84 72 78 72H40Q34 72 34 66V30Q34 24 40 24Z'],['s','M43 29H75Q79 29 79 33V63Q79 67 75 67H43Q39 67 39 63V33Q39 29 43 29Z'],
 ['k',[[45,34],[54,38],[63,33],[72,36],[47,46],[57,49],[44,57],[53,61],[50,41.5]].map(([x,y])=>`M${x} ${y}h2.4v2.4h-2.4z`).join('')],['h','M39 58H60V67H43Q39 67 39 63Z'],
 ['s','M60 60V44Q60 40 64 42L70 48H84L90 42Q94 40 94 44V60Q94 71 84 71H70Q60 71 60 60Z'],['k',C(69,57,2.3)+C(85,57,2.3)+'M76.4 59h2.4v1.8h-2.4z'],['d','M70 63.5V66H77.5V63.5M77.5 66H85V63.5'],['d',C(65,62,2)+C(89.5,62,2)],
 ['d','M12 14V22M8 18H16M88 12V20M84 16H92M56 10V16M53 13H59M10 82V88M7 85H13M62 84V92M58 88H66M92 84V88M90 86H94']]},
{id:'fine',name:'This is fine',note:'KC Green, 2013',src:'The opening panels of “On Fire”, a January 2013 strip from KC Green’s webcomic Gunshow.',ops:[
 ['d','M4 14H96M4 14V90M96 14V90'],['s','M70 20H88V38H70Z'],['d','M79 20V38M70 29H88'],
 ['s','M0 92Q2 74 6 66Q4 54 11 44Q12 54 17 58Q16 46 22 36Q24 50 28 58Q32 66 28 78L30 92Z'],['h','M5 92Q6 78 11 70Q13 76 17 76Q17 66 21 60Q25 70 23 80L24 92Z'],
 ['s','M72 92Q70 80 75 70Q74 60 80 50Q82 60 86 62Q86 52 92 44Q98 56 100 72V92Z'],['h','M77 92Q77 80 81 72Q84 78 88 76Q89 68 93 62Q97 76 96 92Z'],
 ['s','M34 92V60Q34 54 40 54H46V92Z'],
 ['s','M40 84Q36 62 46 54H56Q64 62 62 84Z'],['s','M57 60Q68 62 70 70L66 74Q60 70 55 70Z'],
 ['s','M40 42Q40 28 53 28Q63 28 65 37Q78 38 78 45Q78 52 66 53Q58 58 49 56Q40 53 40 42Z'],['k',C(77,42,3,2.4)],
 ['s',C(54,38,4.6)],['s',C(63,37.6,4)],['k',C(55,38.4,1.4)+C(63.8,38,1.3)],['d','M56 50Q66 52 73 48'],['h','M41 38Q34 42 36 54Q40 58 44 52Q45 44 41 38Z'],['d','M41 38Q34 42 36 54Q40 58 44 52Q45 44 41 38'],
 ['s','M44 29Q44 18 53 18Q61 18 61 28Z'],['s','M39 29.5Q52 24 66 28.5Q66 31.5 63 31Q52 28 42 32Q39 32 39 29.5Z'],['h','M46 27Q46 20 53 19V26Z'],
 ['s','M30 78H94V83H30Z'],['d','M36 83V94M88 83V94'],['s','M70 66H80V78H70Z'],['d','M80 69Q85 69 85 72Q85 75 80 75M73 62Q71 59 73 56M77 62Q75 59 77 56'],
 ['s','M2 0.8H54V12.5H50L51 17.5L44 12.5H2Z'],['t',6,9.8,9,'This is fine.',0]]},
{id:'stonks',name:'Stonks',note:'Meme Man, 2017',src:'Meme Man in a suit, posted by the Facebook page Special Meme Fresh in June 2017.',ops:[
 ['d','M2 14H98M2 28H98M2 42H98M2 56H98M2 70H98M14 6V94M30 6V94M46 6V94M62 6V94M78 6V94'],
 ['s','M44 74L58 60L66 66L82 42L77 39L96 26L95 49L89.5 46L68 78L58 71L50 80Z'],['h','M50 80L58 71L68 78L89.5 46L92 47.3L68 84L58 77L52 83Z'],
 ['s','M4 96Q4 74 22 70L32 66H46L54 70Q70 75 70 96Z'],['s','M31 66L38 80L47 66L42 60H34Z'],['s','M31 66L24 72L34 90L38 80Z'],['s','M47 66L53 71L43 90L38 80Z'],['k','M36 78L38 75.5L41 78L42 92L38.5 96L35 92Z'],['h','M4 96Q4 74 22 70L24 72L34 90V96Z'],
 ['s','M22 36Q20 14 39 13Q57 13 57 32Q59 36 57 40Q58 44 55 47Q56 53 52 57Q46 64 38 63Q29 61 27 50Q22 47 22 36Z'],['s','M25 38Q20 35 19 40Q19 47 26 49Z'],
 ['h','M22 36Q20 18 33 14Q27 24 29 38Q28 52 36 62Q29 60 27 50Q22 47 22 36Z'],
 ['s','M35 34Q39 31 43 34Q39 37 35 34Z'],['s','M48 34Q51 31 55 34Q51 37 48 34Z'],['k',C(39.6,34,1.3)+C(51.6,34,1.3)],['d','M34 29Q39 26 43 29M48 29Q52 27 55 29'],['d','M46 34Q50 42 49 44Q46 46 44 44M39 52Q46 54 52 51M42 56Q46 57.5 50 56'],
 ['t',61,23,11.5,'STONKS',0]]},
{id:'chipmunk',name:'Dramatic Chipmunk',note:'Hello! Morning, 2007',src:'Really a prairie dog. A five-second clip from the Japanese TV show Hello! Morning, on YouTube since 2007.',ops:[
 ['d',Array.from({length:28},(_,i)=>{const a=i/28*6.283,f=i%2?43:48;return`M${50+f*Math.cos(a)} ${46+f*Math.sin(a)}L${50+58*Math.cos(a)} ${46+58*Math.sin(a)}`}).join('')],
 ['s','M26 96Q24 72 34 62H66Q76 72 74 96Z'],['h','M26 96Q24 72 34 62Q32 80 38 96Z'],['d','M42 78L45 84L48 79L51 85L54 79L57 84L59 78'],
 ['s','M34 88Q28 80 36 77Q43 80 42 88Q38 92 34 88Z'],['s','M66 88Q72 80 64 77Q57 80 58 88Q62 92 66 88Z'],['d','M36 88V84M39 89V84M61 89V84M64 88V84'],
 ['s',C(27,28,6)],['s',C(73,28,6)],['h',C(27,28,3.6)],['h',C(73,28,3.6)],
 ['s','M24 42Q24 18 50 18Q76 18 76 42Q80 58 66 66Q50 72 34 66Q20 58 24 42Z'],['h','M38 20Q50 16 62 20Q56 30 50 36Q44 30 38 20Z'],
 ['d','M31 56Q38 46 50 47Q62 46 69 56'],
 ['s',C(36,40,6.6)],['s',C(64,40,6.6)],['k',C(36.6,40,4.6)],['k',C(63.4,40,4.6)],['w',C(38.4,38,1.5)+C(65.2,38,1.5)],['d','M27 33L42 31M73 33L58 31'],
 ['k','M45 50Q50 47.5 55 50Q54 55 50 56Q46 55 45 50Z'],['d','M50 56V59Q45 63 41 60M50 59Q55 63 59 60M47.6 61V65H52.4V61M50 61V65'],['d','M36 57L18 54M36 60L19 62M64 57L82 54M64 60L81 62']]}];
// drawings from the first version, kept so prints saved earlier still open
const EARLIER=[
{id:'duck',name:'Rubber duck',note:'Bath type, elevation',s:['M30 62Q24 50 33 47Q47 52 55 44Q46 40 46 31Q46 19 58 19Q70 19 70 32Q70 40 66 45Q77 52 74 64Q70 77 52 77Q35 77 30 62Z','M69 28L80 31Q79 36 70 36Z'],h:['M30 62Q35 77 52 77Q70 77 74 64Q60 72 30 62Z'],d:['M58 27a2.2 2.2 0 1 0 .1 0','M42 56Q54 52 62 58Q54 68 42 63Z','M24 80Q34 76 44 80T64 80T82 80']},
{id:'cat',name:'Cat in a box',note:'It fits, it sits',s:['M34 50Q30 36 34 22L43 29Q50 27 57 29L66 22Q70 36 66 50Z','M22 50H78L74 80H26Z','M22 50L14 60L20 64L25 56M78 50L86 60L80 64L75 56'],h:['M50 50H78L74 80H50Z'],d:['M43 38v4M57 38v4','M48 44L50 46L52 44M50 46Q47 50 44 47M50 46Q53 50 56 47','M38 43L26 41M38 46L27 47M62 43L74 41M62 46L73 47','M38 60h24v8H38z']},
{id:'toast',name:'Toast, mid-jump',note:'Trajectory study',s:['M36 44V26Q31 25 32 18Q34 13 50 13Q66 13 68 18Q69 25 64 26V44Z','M22 56Q22 50 28 50H72Q78 50 78 56V80H22Z'],h:['M60 50H72Q78 50 78 56V80H60Z','M40 20Q50 17 60 20V40H56V24Q48 22 40 24Z'],d:['M34 50v-3h32v3','M44 28v3M56 28v3M46 34Q50 38 54 34','M78 60h6v5h-6','M28 80v4M72 80v4','M28 45V34M26 37l2-3l2 3M72 45V34M70 37l2-3l2 3']},
{id:'frog',name:'Frog on wheels',note:'Rolling chassis',s:['M28 62Q24 40 36 34Q34 22 43 22Q50 23 50 31Q50 23 57 22Q66 22 64 34Q76 40 72 62Z','M14 64Q18 68 24 68H76Q82 68 86 64L83 72Q80 74 74 74H26Q20 74 17 72Z','M30 74a5 5 0 1 0 .1 0M70 74a5 5 0 1 0 .1 0'],h:['M28 62Q30 50 50 52Q70 50 72 62Z'],d:['M43 27a2 2 0 1 0 .1 0M57 27a2 2 0 1 0 .1 0','M36 42Q50 52 64 42','M36 68Q30 58 38 56M64 68Q70 58 62 56','M8 60h10M5 65h8M8 70h6']},
{id:'computer',name:'Happy computer',note:'Front view, switched on',s:['M27 16H73Q77 16 77 20V72H23V20Q23 16 27 16Z','M30 23H70V51H30Z','M20 72H80V82H20Z'],h:['M66 23H70V51H30V47H66Z','M20 77H80V82H20Z'],d:['M43 31v5M57 31v5M42 40Q50 47 58 40','M52 60h18v2H52z','M30 58h6v4h-6z','M28 76h34M68 76h6']},
{id:'lily',name:'Field lily',note:'Specimen, half open',s:['M34 60Q34 34 52 32Q70 34 70 60L76 72Q66 72 61 62Q58 76 52 80Q46 76 43 62Q38 72 28 72Z','M49 32Q49 27 52 27Q55 27 55 32Z'],h:['M58 34Q70 38 70 60L76 72Q66 72 61 62Z'],d:['M52 34V78M42 38Q38 50 38 64M62 38Q66 50 66 64','M52 27Q50 14 36 14Q18 16 18 84M55 27Q53 11 36 11Q15 13 15 84','M18 84Q26 60 24 46Q14 62 15 84']}];
EARLIER.forEach(e=>SUBJECTS.push({...e,ops:[...e.s.map(p=>['s',p]),...e.h.map(p=>['h',p]),...e.d.map(p=>['d',p])]}));
const MEMES=6;
// the signal only carries 56 by 56 dots, each one on or off, so every drawing is squeezed into that
// A drawing becomes 56 by 56 dots in the four colours the computer's screen can make: 1 ink, 2 light, 3 shade, 4 glow. 0 is bare glass.
const PX=56,maskC=[document.createElement('canvas')];function pixels(ops){const m=maskC[0];if(m.width!=PX)m.width=m.height=PX;const y=maskC[1]=maskC[1]||m.getContext('2d',{willReadFrequently:true}),g=new Uint8Array(PX*PX),z=PX/100;y.lineJoin=y.lineCap='round';
  const hit=(f,t)=>{y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,PX,PX);y.setTransform(z,0,0,z,0,0);f();const d=y.getImageData(0,0,PX,PX).data,o=[];for(let i=0;i<g.length;i++)if(d[i*4+3]>t)o.push(i);return o};
  for(const[k,q]of ops){if(k=='t')continue;const P=new Path2D(q);if(k!='d')for(const i of hit(()=>y.fill(P),k=='k'?90:127))g[i]={k:1,h:3,g:4}[k]||2;
   if(k=='s'||k=='d')for(const i of hit(()=>{y.lineWidth=k=='s'?2.4:1.9;y.stroke(P)},112))g[i]=1}return g}
// just the dots, for the glass of the 3D machine: it only knows ink, so shade is every other dot and glow is one in four
function drawDots(c,ops,x0,y0,w){const x=c.getContext('2d'),G=pixels(ops),z=w/PX,X=i=>Math.round(x0+i*z),Y=i=>Math.round(y0+i*z);x.fillStyle='#000';for(let v=0;v<PX;v++)for(let u=0;u<PX;u++){const q=G[v*PX+u];if(q==1||q==3&&(u+v)%2||q==4&&u%2&&v%2){x.fillRect(X(u),Y(v),X(u+1)-X(u),Y(v+1)-Y(v))}}}
// The coin: a photo of the last computer with the drawing on its screen. FRAME is the real machine, rendered once by world.js
let FRAME=null;const setFrame=i=>FRAME=i,GLASS=[.5,.494,.352],TONE=['','#04190f','#f1fff0','#5cae86','#dbff45'];
function drawPrint(c,s){const x=c.getContext('2d'),W=c.width,G=pixels(s.ops),[cx,cy,R]=GLASS;x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#a9dcb8';x.fillRect(0,0,W,W);if(FRAME)x.drawImage(FRAME,0,0,W,W);
 // the glass bulges, so straight rows bend a little towards the edges
 const at=(u,v)=>{const a=u/PX*2-1,b=v/PX*2-1;return[(cx+R*a*(1-.045*b*b))*W,(cy+R*b*(1-.045*a*a))*W]};
 for(let q=1;q<5;q++){x.fillStyle=TONE[q];if(q==4){x.shadowColor='#dbff45';x.shadowBlur=W*.03}x.beginPath();for(let v=0;v<PX;v++)for(let u=0;u<PX;u++)if(G[v*PX+u]==q){let e=u+1;while(e<PX&&G[v*PX+e]==q)e++;const n=[];for(let i=u;i<=e;i++)n.push(at(i,v));for(let i=e;i>=u;i--)n.push(at(i,v+1.06));n.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();u=e-1}x.fill();x.shadowBlur=0;x.shadowColor='#0000'}
 // scan lines, and the light on the glass in front of it all
 const L=(cx-R)*W-W*.016,T=(cy-R)*W-W*.012,Q=(R*2+.032)*W;x.save();x.beginPath();x.roundRect(L,T,Q,Q,W*.075);x.clip();if(W>=300){x.fillStyle='rgba(4,25,15,.09)';const h=Q/112;for(let i=0;i<112;i+=2)x.fillRect(L,T+i*h,Q,h)}
 const g=x.createLinearGradient(L+Q,T,L+Q*.45,T+Q*.55);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.32,'rgba(255,255,255,.1)');g.addColorStop(.34,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(L,T,Q,Q);x.restore();return c}
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
