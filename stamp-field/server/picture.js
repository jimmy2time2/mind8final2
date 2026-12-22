// The coin's picture, drawn on the server by the same code the page uses.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),{createCanvas,Path2D,Image}=require('@napi-rs/canvas');
const here=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const P=vm.runInNewContext(here('prints.js')+';({drawPrint,canvas,setFrame})',{Path2D,console,Uint8Array,document:{createElement:()=>createCanvas(1,1)}});
const frame=new Image;frame.src=fs.readFileSync(path.join(__dirname,'..','frame.jpg'));P.setFrame(frame);
const {BOTS,PLANT}=vm.runInNewContext(here('bots.js')+';({BOTS,PLANT})',{});
module.exports={BOTS:{...BOTS},PLANT,png(c,size=1000){const o=P.canvas(size);P.drawPrint(o,c);return o.toBuffer('image/png')},
 // the wide version for links people share: the machine's own green carries on to both sides
 card(c){const o=P.canvas(1200,630),x=o.getContext('2d'),k=P.canvas(1000);P.drawPrint(k,c);x.drawImage(k,0,0,12,1000,0,0,600,630);x.drawImage(k,988,0,12,1000,600,0,600,630);x.drawImage(k,285,0,630,630);return o.toBuffer('image/png')}};
