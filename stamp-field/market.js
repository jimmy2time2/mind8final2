// Play market. A bonding curve like the real launchpads use, with simulated visitors. No wallet, no chain, no real money.
const K0={vs:30,vt:1.073e9},FULL=85,FEE=.01,MAKE=.01,ANSWER=.02,TOPIC=.1,CONTROL=1,STAMP=.25,MAXOWN=3,P={a:.11,sd:2.2,fb:.021,sell:.5},ODDS=65;
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
function newCoin(o){return{id:Math.random().toString(36).slice(2,9),vs:K0.vs,vt:K0.vt,sol:0,age:0,quiet:0,att:P.a*Math.exp(gauss()*P.sd),state:'live',held:0,cost:0,back:0,maker$:0,hist:[27.96],ht:0,mine:false,...o}}
const worth=c=>c.vs/c.vt*1e9,sold=c=>K0.vt-c.vt;
function buy(c,s){const n=s*(1-FEE),k=c.vs*c.vt,t=c.vt-k/(c.vs+n);c.vs+=n;c.vt-=t;c.sol+=n;c.maker$+=s*FEE/2;c.att+=P.fb*s;return t}
const quote=(c,t)=>t<=0?0:(c.vs-c.vs*c.vt/(c.vt+t))*(1-FEE);
function sell(c,t){const k=c.vs*c.vt,g=c.vs-k/(c.vt+t);c.vs-=g;c.vt+=t;c.sol=Math.max(0,c.sol-g);c.maker$+=g*FEE/2;return g*(1-FEE)}
// one step of simulated visitors. Every coin follows the same rules, including yours.
function step(c,dt,ev){if(c.state=='dead')return;c.age+=dt;c.ht+=dt;if(c.ht>1){c.ht=0;c.hist.push(worth(c));if(c.hist.length>90)c.hist.shift()}
 if(c.state=='bloom')return;c.att*=Math.exp(-dt/34);
 if(Math.random()<1-Math.exp(-dt*c.att*1.5)){const s=Math.min(9,.5*Math.exp(gauss()*1.1));buy(c,s);c.quiet=0;ev&&ev(c,s)}else c.quiet+=dt;
 const crowd=sold(c)-c.held;if(crowd>1e5&&Math.random()<1-Math.exp(-dt*(.05+P.sell/(1+c.att*c.att*2)))){const f=Math.min(1,.08+Math.random()**2*.6),t=crowd*f,g=sell(c,t);ev&&ev(c,-g)}
 if(c.sol>=FULL){c.state='bloom';c.hist.push(worth(c))}else if(c.age>28&&c.quiet>14&&c.sol<2.2+c.age*.004&&c.att<.35){c.state='dead';c.hist.push(worth(c))}}
if(typeof module!='undefined')module.exports={P,newCoin,step,worth,FULL,buy,sell,quote};
