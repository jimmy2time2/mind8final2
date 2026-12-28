/* films the real page's pets, one frame at a time, with its own clock */
const{chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');const S=__dirname+'/',FPS=30,name=process.argv[2],still=process.argv[3]?process.argv[3].split(',').map(Number):null;
fs.mkdirSync(S+'vid',{recursive:true});(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:1000}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{let t=0,q=[];performance.now=()=>t;requestAnimationFrame=f=>{q.push(f);return q.length};let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};window.stepTo=ms=>{while(t<ms){t=Math.min(ms,t+33.333);const L=q;q=[];for(const f of L)f(t)}}});
await p.goto('file://'+require('path').join(__dirname,'../index.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.evaluate(fs.readFileSync(S+'scenes.js','utf8').replace('__REAL__',()=>fs.readFileSync(S+'real.json','utf8')));
const len=await p.evaluate(n=>film.start(n),name);
if(still){for(const t of still){const u=await p.evaluate(t=>film.at(t),t);fs.writeFileSync(`${S}vid/${name}-${t}.jpg`,Buffer.from(u.split(',')[1],'base64'))}await b.close();return}
fs.writeFileSync(`${S}vid/${name}.json`,JSON.stringify({len,cues:await p.evaluate(()=>film.cues)}));
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','fast','-movflags','+faststart',`${S}vid/${name}-raw.mp4`]);ff.stderr.on('data',d=>console.log(''+d));
for(let i=0;i<len*FPS;i++){const u=await p.evaluate(t=>film.at(t),i/FPS);if(!ff.stdin.write(Buffer.from(u.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(name,len+'s done');await b.close()})();
