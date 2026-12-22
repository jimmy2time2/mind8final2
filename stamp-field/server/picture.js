// The coin's picture, drawn on the server by the same code the page uses.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),{createCanvas,Path2D}=require('@napi-rs/canvas');
const here=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const P=vm.runInNewContext(here('prints.js')+';({drawPrint,canvas,SUBJECTS})',{Path2D,console,Uint8Array,document:{createElement:()=>createCanvas(1,1)}});
const {BOTS}=vm.runInNewContext(here('bots.js')+';({BOTS})',{});
module.exports={BOTS:{...BOTS},SAMPLE:P.SUBJECTS[0].ops.map(o=>[...o]),png(c,size=1000){const o=P.canvas(size);P.drawPrint(o,{ops:c.ops,name:c.name,note:'$'+c.tick});return o.toBuffer('image/png')}};
