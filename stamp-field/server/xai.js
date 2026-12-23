// xAI: Grok reads the day's news, paints the pictures, and speaks for the bots when there is no Claude key.
const U=(process.env.XAI_URL||'https://api.x.ai/v1').replace(/\/+$/,''),MODEL='grok-4.3',PAINTER='grok-imagine-image';
const oops=(code,why,key)=>Object.assign(Error(why||code),{code,key:!!key});
module.exports=key=>{const post=async(path,body,code,ms,signal)=>{const r=await fetch(U+path,{method:'POST',signal:AbortSignal.any([AbortSignal.timeout(ms),...(signal?[signal]:[])]),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)}),t=await r.text();
  // a wrong key comes back as an ordinary 400
  if(!r.ok)throw oops(code,`${r.status} ${t.slice(0,200)}`,[401,402,403].includes(r.status)||/api key|credits|spending limit/i.test(t));try{return JSON.parse(t)}catch{throw oops(code,'unreadable answer')}};
 return{on:!!key,
  // the same question Claude would get. urls: what a search really returned
  async ask(content,{effort='low',max=8000,search,signal}={}){const input=[{role:'user',content:typeof content=='string'?content:content.map(c=>c.type=='image'?{type:'input_image',image_url:`data:${c.source.media_type};base64,${c.source.data}`}:{type:'input_text',text:c.text})}];
   const r=await post('/responses',{model:MODEL,input,store:false,max_output_tokens:max,reasoning:{effort},...(search?{tools:search,max_turns:3,include:['no_inline_citations']}:{})},'xai',240000,signal);
   const C=(r.output||[]).filter(o=>o.type=='message').flatMap(o=>o.content||[]);if(C.some(c=>c.type=='refusal'))throw oops('refused');if(r.status=='incomplete')throw oops('unreadable');
   return{text:C.filter(c=>c.type=='output_text').map(c=>c.text).join(''),urls:[...C.flatMap(c=>c.annotations||[]).map(a=>a.url),...(r.citations||[])].filter(u=>/^https:\/\//.test(u||'')),usage:r.usage}},
  // two pictures at a time: they cost more here than from fal.ai. One that is turned down simply doesn't come back
  async paint(prompt,signal){let o;try{o=await post('/images/generations',{model:PAINTER,prompt,n:2,aspect_ratio:'1:1',response_format:'b64_json'},'artist',120000,signal)}catch(e){if(/moderat|safety|policy/i.test(e.message)&&!e.key)return[];throw e}
   return(o.data||[]).filter(d=>d.b64_json).map(d=>Buffer.from(d.b64_json,'base64'))}}};
