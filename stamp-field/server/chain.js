// Solana. The server never holds a key that can spend SOL: visitors sign with their own wallet, and what happened is read back from the chain.
const {Connection,Keypair,PublicKey,SystemProgram,ComputeBudgetProgram,TransactionMessage,VersionedTransaction}=require('@solana/web3.js');
const {PUMP_SDK,OnlinePumpSdk,bondingCurvePda}=require('@pump-fun/pump-sdk');
const GENESIS={'5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d':'mainnet','EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG':'devnet'};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),oops=(code,why)=>Object.assign(Error(why||code),{code});
const key=s=>{try{const k=new PublicKey(s);return typeof s=='string'&&k.toBase58()==s?k:null}catch{return null}};
const same=(a,b)=>a.length==b.length&&a.every((x,i)=>x==b[i]);

// free public addresses, so nobody needs an account to start. A busy one is left for the next
const FREE={mainnet:'https://solana-rpc.publicnode.com,https://api.mainnet-beta.solana.com',devnet:'https://api.devnet.solana.com'};
module.exports=({rpc})=>{const L=(FREE[rpc||'mainnet']||rpc).split(',').map(s=>s.trim()).filter(Boolean);let at=0;
 const hop=async(_,o)=>{let last;for(let i=0;i<L.length*2;i++){try{const r=await fetch(L[at],{...o,signal:AbortSignal.timeout(20000)});if(r.status!=429&&r.status!=403&&r.status<500)return r;last=r}catch(e){last=e}at=(at+1)%L.length;if(i>=L.length-1)await wait(700)}if(last instanceof Error)throw last;return last};
 const conn=new Connection(L[0],{commitment:'confirmed',confirmTransactionInitialTimeout:60000,disableRetryOnRateLimit:true,fetch:hop});let net='',start=0,hash=null;
 // which network this is comes from the network itself, never from a setting that could be wrong
 async function open(){const g=await conn.getGenesisHash();net=GENESIS[g]||'local';const G=await new OnlinePumpSdk(conn).fetchGlobal();start=Number(G.initialVirtualSolReserves)/Number(G.initialVirtualTokenReserves);if(!(start>0))throw Error('Could not read the Pump.fun settings');return net}
 const recent=async()=>{if(!hash||Date.now()-hash.at>8000)hash={...await conn.getLatestBlockhash('confirmed'),at:Date.now()};return hash};
 const pack=async(payer,units,ixs)=>{const h=await recent();return Buffer.from(new VersionedTransaction(new TransactionMessage({payerKey:payer,recentBlockhash:h.blockhash,instructions:[ComputeBudgetProgram.setComputeUnitLimit({units}),ComputeBudgetProgram.setComputeUnitPrice({microLamports:100000}),...ixs]}).compileToV0Message()).serialize()).toString('base64')};
 // the price is split in the payment itself: a little ink for the launches it includes, the rest to the treasury
 const payIx=o=>{const to=(a,lamports)=>SystemProgram.transfer({fromPubkey:key(o.wallet),toPubkey:key(a),lamports}),ix=to(o.treasury,o.lamports-o.ink);ix.keys.push({pubkey:key(o.ref),isSigner:false,isWritable:false});return o.ink?[ix,to(o.bot,o.ink)]:[ix]};
 const createIx=(c,wallet,creator=wallet)=>PUMP_SDK.createV2Instruction({mint:key(c.mint),name:c.name,symbol:c.tick,uri:c.uri,creator:key(creator),user:key(wallet),mayhemMode:false});
 // the signed transaction must still contain exactly the instructions we asked for, paid by the wallet we asked
 function check(raw,wallet,ixs){let tx;try{if(typeof raw!='string'||raw.length>2400)throw 0;tx=VersionedTransaction.deserialize(Buffer.from(raw,'base64'))}catch{throw oops('changed')}
  const m=tx.message,k=m.staticAccountKeys.map(x=>x.toBase58());if(m.addressTableLookups?.length||k[0]!=wallet||!tx.signatures[0].some(b=>b))throw oops('changed');
  for(const ix of ixs)if(m.compiledInstructions.filter(c=>k[c.programIdIndex]==ix.programId.toBase58()&&same([...c.data],[...ix.data])&&same(c.accountKeyIndexes.map(i=>k[i]),ix.keys.map(a=>a.pubkey.toBase58()))).length!=1)throw oops('changed');return tx}
 // send it, and keep sending until it lands or can no longer land
 async function push(tx){const raw=tx.serialize();let sig;try{sig=await conn.sendRawTransaction(raw,{maxRetries:0,preflightCommitment:'confirmed'})}catch(e){const s=String(e.message)+(e.logs||e.transactionLogs||[]).join(' ');throw oops(/insufficient|0x1\b|debit an account|rent/i.test(s)?'poor':/blockhash/i.test(s)?'late':/already in use/i.test(s)?'taken':/signature verif/i.test(s)?'changed':'failed',s.slice(0,300))}
  for(let i=0;i<40;i++){await wait(1500);const s=(await conn.getSignatureStatuses([sig]).catch(()=>null))?.value?.[0];if(s?.err)throw oops('failed',JSON.stringify(s.err));if(s&&s.confirmationStatus!='processed')return sig;if(i%2)conn.sendRawTransaction(raw,{skipPreflight:true,maxRetries:0}).catch(()=>{})}throw oops('slow')}
 // did this order's SOL really arrive? Only what the treasury and the computer's wallet really gained counts
 async function paid(o,sig){const L=sig?[sig]:(await conn.getSignaturesForAddress(key(o.ref),{limit:10},'confirmed')).filter(s=>!s.err).map(s=>s.signature);
  for(const s of L){let t=null;for(let i=0;i<(sig?8:1)&&!t;i++){if(i)await wait(1000);t=await conn.getTransaction(s,{commitment:'confirmed',maxSupportedTransactionVersion:0})}if(!t?.meta||t.meta.err)continue;
   const k=t.transaction.message.staticAccountKeys.map(x=>x.toBase58()),got=a=>{const i=k.indexOf(a);return i<0?0:t.meta.postBalances[i]-t.meta.preBalances[i]};if(!k.includes(o.ref))continue;const T=got(o.treasury);if(T>=o.lamports-o.ink&&T+(o.ink?Math.max(0,got(o.bot)):0)>=o.lamports)return s}return null}
 async function curves(L){const out=[];for(let i=0;i<L.length;i+=100){const P=L.slice(i,i+100),A=await conn.getMultipleAccountsInfo(P.map(m=>bondingCurvePda(m)));A.forEach((a,j)=>{if(!a)return out.push(null);try{const b=PUMP_SDK.decodeBondingCurve(a),p=Number(b.virtualQuoteReserves)/Number(b.virtualTokenReserves);out.push({mint:P[j],creator:b.creator.toBase58(),done:b.complete,pct:Math.round((p/start-1)*100),pool:Number(b.realQuoteReserves)})}catch{out.push(null)}})}return out}
 return{open,key,oops,curves,paid,get net(){return net},fresh:()=>{const k=Keypair.generate();return{pub:k.publicKey.toBase58(),secret:Buffer.from(k.secretKey).toString('base64')}},
  payTx:o=>pack(key(o.wallet),60000,payIx(o)),pay:async(o,raw)=>push(check(raw,o.wallet,payIx(o))),
  balance:a=>conn.getBalance(key(a)),
  // every coin goes out this way: the computer pays the network fee from its own small wallet and buys nothing. creator gets Pump.fun's creator fees
  async launchOwn(c,secret,creator){const me=Keypair.fromSecretKey(Buffer.from(secret,'base64')),w=me.publicKey.toBase58(),tx=VersionedTransaction.deserialize(Buffer.from(await pack(me.publicKey,300000,[await createIx(c,w,creator)]),'base64'));tx.sign([me,Keypair.fromSecretKey(Buffer.from(c.secret,'base64'))]);return push(tx)}}};
