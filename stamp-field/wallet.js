// A visitor's own Solana wallet. The page only ever asks for the public address: no signature, no payment, no secret words.
// Wallets announce themselves through the Wallet Standard; older ones are looked for by name.
const PURSE=(()=>{const found=new Map,good=a=>typeof a=='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a),framed=(()=>{try{return self.top!==self}catch{return true}})();let cur=null,leaveOff=null;
 const P={addr:'',name:'',framed,onchange(){},short:()=>P.addr?P.addr.slice(0,4)+'…'+P.addr.slice(-4):P.name,on:()=>!!P.name};
 const set=(n,a)=>{if(P.name==n&&P.addr==a)return;P.name=n;P.addr=a;P.onchange()};
 function add(w){try{if(!w||!w.name||found.has(w.name)||!w.features?.['standard:connect']||!(w.chains||[]).some(c=>String(c).startsWith('solana:')))return;
   found.set(w.name,{name:String(w.name).slice(0,30),icon:/^data:image\//.test(w.icon)?w.icon:'',async connect(silent){const r=await w.features['standard:connect'].connect(silent?{silent:true}:undefined);const pick=l=>(l||[]).find(x=>good(x.address)&&(!x.chains||x.chains.some(c=>String(c).startsWith('solana:'))));const a=pick(r?.accounts)||pick(w.accounts);
     leaveOff?.();leaveOff=w.features['standard:events']?.on('change',()=>{const b=pick(w.accounts);if(cur?.name==w.name)b?set(w.name,b.address):P.off()})||null;return a?.address},off:()=>w.features['standard:disconnect']?.disconnect()});P.onchange()}catch{}}
 const register=(...l)=>{l.forEach(add);return()=>{}};addEventListener('wallet-standard:register-wallet',e=>{try{e.detail({register})}catch{}});
 try{dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:{register}}))}catch{}
 const old=()=>{for(const[n,p]of[['Phantom',self.phantom?.solana],['Solflare',self.solflare],['Backpack',self.backpack]])if(p?.connect&&!found.has(n))found.set(n,{name:n,icon:'',async connect(silent){const r=await p.connect(silent?{onlyIfTrusted:true}:undefined);p.on?.('accountChanged',k=>{if(cur?.name==n)k?set(n,String(k)):P.off()});return String(r?.publicKey||p.publicKey||'')},off:()=>p.disconnect?.()})};
 P.list=()=>{old();return[...found.values()]};
 P.connect=async(w,silent)=>{const a=await w.connect(silent);if(!good(a))throw Error('no address');cur=w;set(w.name,a)};
 P.practice=()=>{cur=null;set('Practice wallet','')};
 P.off=()=>{const c=cur;cur=null;leaveOff?.();leaveOff=null;try{Promise.resolve(c?.off?.()).catch(()=>{})}catch{}set('','')};return P})();
