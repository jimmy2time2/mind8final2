// A visitor's own Solana wallet. The page sees the public address, and asks the wallet to sign some words once, to come in, and later one transaction at a time.
// The wallet shows what each one does before it signs. Keys and secret words never leave it. Wallets announce themselves through the Wallet Standard.
const PURSE=(()=>{const found=new Map,good=a=>typeof a=='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a),framed=(()=>{try{return self.top!==self}catch{return true}})();let cur=null,leaveOff=null,acct=null;
 const P={addr:'',name:'',framed,onchange(){},short:()=>P.addr?P.addr.slice(0,4)+'…'+P.addr.slice(-4):P.name,on:()=>!!P.name};
 const set=(n,a)=>{if(P.name==n&&P.addr==a)return;P.name=n;P.addr=a;P.onchange()};
 function add(w){try{if(!w||!w.name||found.has(w.name)||!w.features?.['standard:connect']||!w.features['solana:signTransaction']||!(w.chains||[]).some(c=>String(c).startsWith('solana:')))return;
   found.set(w.name,{name:String(w.name).slice(0,30),icon:/^data:image\//.test(w.icon)?w.icon:'',async connect(silent){const r=await w.features['standard:connect'].connect(silent?{silent:true}:undefined);const pick=l=>(l||[]).find(x=>good(x.address)&&(!x.chains||x.chains.some(c=>String(c).startsWith('solana:'))));const a=pick(r?.accounts)||pick(w.accounts);
     acct=a;leaveOff?.();leaveOff=w.features['standard:events']?.on('change',()=>{const b=pick(w.accounts);if(cur?.name==w.name)b?(acct=b,set(w.name,b.address)):P.off()})||null;return a?.address},async sign(b,net){const f=w.features['solana:signTransaction'],[o]=await f.signTransaction({account:acct,transaction:b,...(/^(mainnet|devnet)$/.test(net)?{chain:'solana:'+net}:{})});return o.signedTransaction},async words(t){const f=w.features['solana:signMessage'];if(!f)throw Error('cannot sign words');const[o]=await f.signMessage({account:acct,message:new TextEncoder().encode(t)});return o.signature},off:()=>w.features['standard:disconnect']?.disconnect()});P.onchange()}catch{}}
 const register=(...l)=>{l.forEach(add);return()=>{}};addEventListener('wallet-standard:register-wallet',e=>{try{e.detail({register})}catch{}});
 try{dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:{register}}))}catch{}
 P.list=()=>[...found.values()];
 P.connect=async(w,silent)=>{const a=await w.connect(silent);if(!good(a))throw Error('no address');cur=w;set(w.name,a)};
 P.sign=async(b64,net)=>{if(!cur)throw Error('no wallet');const o=await cur.sign(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),net);let s='';for(const c of o)s+=String.fromCharCode(c);return btoa(s)};
 P.words=async t=>{if(!cur)throw Error('no wallet');let s='';for(const c of await cur.words(t))s+=String.fromCharCode(c);return btoa(s)};
 P.off=()=>{const c=cur;cur=acct=null;leaveOff?.();leaveOff=null;try{Promise.resolve(c?.off?.()).catch(()=>{})}catch{}set('','')};return P})();
