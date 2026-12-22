// Sample drawings: original subjects drawn as blueprints, in separable layers. Units are 0..100.
const INK='#12301f',PAPER='#d6fb45';
const SUBJECTS=[
{id:'duck',name:'Rubber duck',note:'Bath type, elevation',s:['M30 62Q24 50 33 47Q47 52 55 44Q46 40 46 31Q46 19 58 19Q70 19 70 32Q70 40 66 45Q77 52 74 64Q70 77 52 77Q35 77 30 62Z','M69 28L80 31Q79 36 70 36Z'],h:['M30 62Q35 77 52 77Q70 77 74 64Q60 72 30 62Z'],d:['M58 27a2.2 2.2 0 1 0 .1 0','M42 56Q54 52 62 58Q54 68 42 63Z','M24 80Q34 76 44 80T64 80T82 80']},
{id:'cat',name:'Cat in a box',note:'It fits, it sits',s:['M34 50Q30 36 34 22L43 29Q50 27 57 29L66 22Q70 36 66 50Z','M22 50H78L74 80H26Z','M22 50L14 60L20 64L25 56M78 50L86 60L80 64L75 56'],h:['M50 50H78L74 80H50Z'],d:['M43 38v4M57 38v4','M48 44L50 46L52 44M50 46Q47 50 44 47M50 46Q53 50 56 47','M38 43L26 41M38 46L27 47M62 43L74 41M62 46L73 47','M38 60h24v8H38z']},
{id:'toast',name:'Toast, mid-jump',note:'Trajectory study',s:['M36 44V26Q31 25 32 18Q34 13 50 13Q66 13 68 18Q69 25 64 26V44Z','M22 56Q22 50 28 50H72Q78 50 78 56V80H22Z'],h:['M60 50H72Q78 50 78 56V80H60Z','M40 20Q50 17 60 20V40H56V24Q48 22 40 24Z'],d:['M34 50v-3h32v3','M44 28v3M56 28v3M46 34Q50 38 54 34','M78 60h6v5h-6','M28 80v4M72 80v4','M28 45V34M26 37l2-3l2 3M72 45V34M70 37l2-3l2 3']},
{id:'frog',name:'Frog on wheels',note:'Rolling chassis',s:['M28 62Q24 40 36 34Q34 22 43 22Q50 23 50 31Q50 23 57 22Q66 22 64 34Q76 40 72 62Z','M14 64Q18 68 24 68H76Q82 68 86 64L83 72Q80 74 74 74H26Q20 74 17 72Z','M30 74a5 5 0 1 0 .1 0M70 74a5 5 0 1 0 .1 0'],h:['M28 62Q30 50 50 52Q70 50 72 62Z'],d:['M43 27a2 2 0 1 0 .1 0M57 27a2 2 0 1 0 .1 0','M36 42Q50 52 64 42','M36 68Q30 58 38 56M64 68Q70 58 62 56','M8 60h10M5 65h8M8 70h6']},
{id:'computer',name:'Happy computer',note:'Front view, switched on',s:['M27 16H73Q77 16 77 20V72H23V20Q23 16 27 16Z','M30 23H70V51H30Z','M20 72H80V82H20Z'],h:['M66 23H70V51H30V47H66Z','M20 77H80V82H20Z'],d:['M43 31v5M57 31v5M42 40Q50 47 58 40','M52 60h18v2H52z','M30 58h6v4h-6z','M28 76h34M68 76h6']},
{id:'lily',name:'Field lily',note:'Specimen, half open',s:['M34 60Q34 34 52 32Q70 34 70 60L76 72Q66 72 61 62Q58 76 52 80Q46 76 43 62Q38 72 28 72Z','M49 32Q49 27 52 27Q55 27 55 32Z'],h:['M58 34Q70 38 70 60L76 72Q66 72 61 62Z'],d:['M52 34V78M42 38Q38 50 38 64M62 38Q66 50 66 64','M52 27Q50 14 36 14Q18 16 18 84M55 27Q53 11 36 11Q15 13 15 84','M18 84Q26 60 24 46Q14 62 15 84']}];
function drawPrint(c,k,L){ // L: which layers to draw; missing L draws all
  const s=SUBJECTS[k],x=c.getContext('2d'),z=c.width/100,A=!L;L=L||{};
  x.setTransform(z,0,0,z,0,0);x.clearRect(0,0,100,100);x.lineJoin=x.lineCap='round';x.strokeStyle=x.fillStyle=INK;
  const fit=()=>{x.setTransform(z*.8,0,0,z*.8,10*z,9*z)},base=()=>x.setTransform(z,0,0,z,0,0);
  if(A||L.paper){x.fillStyle=PAPER;x.fillRect(0,0,100,100);x.fillStyle=INK;x.globalAlpha=.13;x.lineWidth=.15;x.beginPath();for(let i=10;i<=90;i+=5){x.moveTo(i,10);x.lineTo(i,90);x.moveTo(10,i);x.lineTo(90,i)}x.stroke();x.globalAlpha=1}
  if(A||L.hatch){fit();for(const p of s.h){x.save();x.clip(new Path2D(p));x.lineWidth=.55;x.beginPath();for(let i=-100;i<200;i+=2){x.moveTo(i,0);x.lineTo(i-100,100)}x.stroke();x.restore()}base()}
  if(A||L.line){fit();x.lineWidth=1.25;for(const p of s.s)x.stroke(new Path2D(p));x.lineWidth=.7;for(const p of s.d)x.stroke(new Path2D(p));
    x.lineWidth=.35;x.setLineDash([3,1.2,.6,1.2]);x.beginPath();x.moveTo(50,4);x.lineTo(50,92);x.moveTo(6,50);x.lineTo(94,50);x.stroke();x.setLineDash([]);base()}
  if(A||L.border){x.lineWidth=.9;x.strokeRect(8,8,84,84);x.lineWidth=.35;x.strokeRect(9.8,9.8,80.4,80.4);x.fillRect(9.8,84.4,80.4,.35);x.font='4.4px Rationale,sans-serif';x.fillText(s.name,12,88.6);x.textAlign='right';x.fillText(s.note,88,88.6);x.textAlign='left'}
  if(A||L.marks){x.lineWidth=.4;for(const[a,b]of[[4.5,4.5],[95.5,4.5],[4.5,95.5],[95.5,95.5]]){x.beginPath();x.arc(a,b,1.7,0,7);x.moveTo(a-3,b);x.lineTo(a+3,b);x.moveTo(a,b-3);x.lineTo(a,b+3);x.stroke()}for(let i=0;i<4;i++)x.fillRect(42+i*4.3,94,3,2.4-i*.5)}
  return c}
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
