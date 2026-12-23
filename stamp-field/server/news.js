// Today's news, read once and shared by everything the computer does, so it isn't paid for again with every thought.
const HOURS=2,bare=u=>u.replace(/[#?].*$/,'').replace(/\/$/,'');
const ASK=(day,used)=>`Today is ${day}. Search the web and X for what people are talking about right now. List the 12 real news stories from the last day that people would most enjoy, wonder at or argue about: technology, science, space, animals, food, sport, culture, business, politics, crypto, something strange. Mix big stories with odd ones.
Leave out deaths, disasters, war, crime, illness, tragedies and private people.${used.length?`\nLeave these out, they were used already: ${used.join(' / ')}`:''}
Use only what a news article reports, never a rumour from a post. One story per line, nothing else, in exactly this format:
STORY | what happened, in one plain factual sentence | the publication | the full address of the article you found`;
const read=(text,urls)=>{const ok=new Set(urls.map(bare));return text.split('\n').map(l=>/^\W*STORY\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*<?(https:\/\/[^\s|<>"']+?)>?\s*$/.exec(l.trim())).filter(m=>m&&ok.has(bare(m[3]))).map(m=>({what:m[1].slice(0,240),src:m[2].slice(0,50),url:m[3].slice(0,400)}))};
module.exports=({xai,db,say,hours=HOURS})=>{let busy=null,L=JSON.parse(db.kv('news')||'null')||{at:0,list:[]};
 async function look(){const day=new Date().toUTCString(),from=new Date(Date.now()-864e5).toISOString().slice(0,10),r=await xai.ask(ASK(day,JSON.parse(db.kv('used')||'[]')),{effort:'low',max:6000,search:[{type:'web_search'},{type:'x_search',from_date:from}]}),list=read(r.text,r.urls);
  if(list.length<3)throw Object.assign(Error('only '+list.length+' stories with a real source'),{code:'unreadable'});L={at:Date.now(),list};db.setKv('news',JSON.stringify(L));say('read the news:',list.length,'stories')}
 // what there is. Old news is better than none, and none means the bots search for themselves
 const get=async()=>{if(!xai.on)return[];if(Date.now()-L.at>hours*36e5)try{await(busy=busy||look().finally(()=>busy=null))}catch(e){say('could not read the news:',e.message);L.at=Math.max(L.at,Date.now()-hours*36e5+6e5)}return L.list};
 // for a chat, which can't wait: what we have, while a fresh one is fetched for the next question
 get.have=()=>{if(xai.on&&Date.now()-L.at>hours*36e5)get();return L.list};return get};
module.exports.read=read;
