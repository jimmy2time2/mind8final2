/* Coin Pets engine: turns what a coin's market is doing into how its pet feels.
   Every coin is judged against its own normal day, so a tiny coin and a giant one play by the same rules.
   market = {vol:{h1,h6,h24}, buys:{h1,h6,h24}, sells:{h1,h6,h24}, change:{h1,h6,h24}, liq, cap, age, fake}  (US dollars, percent, hours, 0 to 1)
   liq can be missing: new pump.fun coins have no separate pool yet, so it is estimated from their size. */
(function(root){
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x)),n=x=>Number.isFinite(+x)?+x:0;
const SIZES=[[0,'Baby'],[50e3,'Kid'],[1e6,'Grown up'],[25e6,'Giant']];
function read(m,care=0){
  const fake=clamp(n(m.fake),0,1),keep=1-fake; // share of money that only went back and forth
  const w=k=>({v:n(m.vol?.[k])*keep,b:n(m.buys?.[k])*keep,s:n(m.sells?.[k])*keep,c:n(m.change?.[k])}),a=w('h1'),q=w('h6'),d=w('h24');
  const share=x=>x.b+x.s?x.b/(x.b+x.s):0,cap=n(m.cap),known=m.liq!=null&&Number.isFinite(+m.liq),liq=known?+m.liq:cap*.3,age=m.age==null?24:Math.max(0,n(m.age)),hrs=k=>Math.max(1,Math.min(k,age));
  // Money spent buying, per hour: now, over 6 hours, and on this coin's normal day.
  const meals={now:a.v*share(a),six:q.v*share(q)/hrs(6),day:d.v*share(d)/hrs(24)};
  // Food: is it eating as much as usual? A pool barely traded all day is underfed however steady it is.
  const steady=meals.day?.6*Math.min(1,meals.now/meals.day)+.4*Math.min(1,meals.six/meals.day):0;
  const turnover=liq?Math.min(1,d.v/(liq*.12)):0,busy=Math.min(1,(d.b+d.s)/40);
  const food=clamp(100*Math.min(1,steady*1.12)*Math.sqrt(turnover*busy));
  // Clean: selling makes a mess. Few trades count for little, so one sale can't ruin it.
  const S=(x,k)=>(x.s+k*.5)/(x.b+x.s+k),sell=.6*S(a,8)+.4*S(q,20),clean=clamp(100-(sell-.42)*330);
  // Joy: price moves, measured against how much a coin this size normally moves.
  const wild=cap>25e6?4:cap>1e6?8:cap>50e3?16:30,joy=clamp(50+50*Math.tanh((a.c+.45*q.c+.15*d.c)/wild));
  // Strength: how much money is in the pool behind the coin.
  const depth=cap?liq/cap:0,health=clamp(22*Math.log10(Math.max(1,liq)/300)+Math.min(30,depth*160));
  // Washing and playing help a little. They can never hide what the market is doing.
  const c=clamp(care,0,12),stats={food:clamp(food+c*.3),clean:clamp(clean+c),joy:clamp(joy+c),health};
  const rate=d.b+d.s?(a.b+a.s)/((d.b+d.s)/hrs(24)):0;
  const size=SIZES.reduce((r,x,i)=>cap>=x[0]?i:r,0);
  let mood='calm',why='Trading is close to its normal day.';
  const pc=x=>`${Math.abs(x)<10?Math.abs(x).toFixed(1):Math.round(Math.abs(x))}%`;
  if(age<1&&d.b+d.s<5){stats.food=Math.max(stats.food,60);why='It just hatched.'}
  else if(d.b+d.s===0||liq<300){mood='ghost';why=liq<300?'Almost no money is left in its pool.':'Nobody traded it for a day.'}
  else if(d.c<=-55||a.c<=-35){mood='sick';why=a.c<=-35?`The price fell ${pc(a.c)} in an hour.`:`The price fell ${pc(d.c)} in a day.`}
  else if(stats.food<28){mood='hungry';why=turnover*busy<.25?'Its main pool is very quiet.':'Its main pool has far fewer buys than usual.'}
  else if(a.c<=-wild*1.2){mood='scared';why=`The price dropped ${pc(a.c)} in an hour.`}
  else if(stats.clean<32){mood='dirty';why=`${Math.round(100*(a.s+q.s?a.b+a.s>8?a.s/(a.b+a.s):q.s/(q.b+q.s):0))}% of recent trades were sales.`}
  else if(rate>2.2&&a.c>0&&fake<.5){mood='hyper';why=`${rate.toFixed(1)} times more trades than usual.`}
  else if(stats.joy>63){mood='happy';why=a.c>=q.c/3?`The price is up ${pc(a.c>0?a.c:q.c>0?q.c:d.c)} ${a.c>0?'this hour':q.c>0?'in 6 hours':'today'}.`:`The price is up ${pc(q.c)} in 6 hours.`}
  else if(rate<.45){mood='sleepy';why='It’s a quiet hour for this coin.'}
  else if(stats.joy<30){mood='sad';why=`The price is down ${pc(Math.min(a.c,q.c,d.c))} ${a.c<=q.c&&a.c<=d.c?'this hour':q.c<=d.c?'in 6 hours':'today'}.`}
  return{stats,mood,why,size,sizeName:SIZES[size][1],meals,rate}}
/* Wallets that buy and sell about the same amount again and again aren't feeding anyone.
   trades = [{who, side: 1|-1, usd}] -> share of the money those wallets moved */
function loops(trades){const by={};let all=0,back=0;for(const t of trades){const w=by[t.who]??={b:0,s:0,nb:0,ns:0};all+=t.usd;if(t.side>0){w.b+=t.usd;w.nb++}else{w.s+=t.usd;w.ns++}}
  for(const w of Object.values(by))if(w.nb>1&&w.ns>1&&Math.min(w.b,w.s)/Math.max(w.b,w.s)>.7)back+=w.b+w.s;return all?back/all:0}
/* A single trade: a feast, a snack or a mess, compared with the pool it hits. */
const bite=(usd,liq)=>{const r=usd/Math.max(1,liq);return r>.05?2:r>.004?1:0};
/* DexScreener pair -> market */
const fromPair=p=>({vol:p.volume||{},buys:Object.fromEntries(['h1','h6','h24'].map(k=>[k,p.txns?.[k]?.buys])),sells:Object.fromEntries(['h1','h6','h24'].map(k=>[k,p.txns?.[k]?.sells])),change:p.priceChange||{},liq:p.liquidity?.usd,cap:p.marketCap||p.fdv,age:p.pairCreatedAt?(Date.now()-p.pairCreatedAt)/36e5:undefined});
root.PetEngine={read,bite,loops,fromPair,SIZES};if(typeof module!=='undefined')module.exports=root.PetEngine;
})(typeof globalThis!=='undefined'?globalThis:this);
