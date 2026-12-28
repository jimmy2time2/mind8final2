// The same drawing code the page uses, run here: the coin's picture, the picture for shared links, names, and today's parts.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { createCanvas } = require('@napi-rs/canvas');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { Parts: P, Words } = vm.runInNewContext(['parts', 'packs', 'daily', 'season', 'shop', 'game', 'words'].map(f => read(f + '.js')).join('\n') + '\n;({Parts,Words})', { Uint8Array, Math, Object, Set, Array, Date });
const put = (x, g, X, Y, z) => g.g.forEach((c, i) => { if (c) { x.fillStyle = c; x.fillRect(X + i % g.w * z, Y + (i / g.w | 0) * z, z, z); } });
module.exports = { P, Words,
 coin(ps) { const g = P.square(ps, 3), z = 12, c = createCanvas(g.w * z, g.h * z); put(c.getContext('2d'), g, 0, 0, z); return c.toBuffer('image/png'); },
 card(ps) { const g = P.square(ps, 3), c = createCanvas(1200, 630), x = c.getContext('2d'); x.fillStyle = P.scenes[ps[0].bg]?.c || P.backdrop(ps).c; x.fillRect(0, 0, 1200, 630); put(x, g, 296, 11, 8); return c.toBuffer('image/png'); },
 // one still being made: which parts are in, never what they are
 shadow(ps) { const c = createCanvas(1200, 630), x = c.getContext('2d'); x.fillStyle = '#6a2be6'; x.fillRect(0, 0, 1200, 630); const H = [230, 160, 160], Y = [25, 265, 435]; [0, 1, 2].forEach(k => { const g = new P.Grid(5, 7); ['01110', '10001', '00001', '00110', '00100', '00000', '00100'].forEach((r, j) => [...r].forEach((b, i) => { if (+b) g.p(i, j, ps[k] ? '#ffd23a' : P.INK); })); x.fillStyle = ps[k] ? P.INK : '#ff8cc6'; x.fillRect(430, Y[k], 340, H[k]); const z = k ? 14 : 20; put(x, g, 600 - 2.5 * z, Y[k] + H[k] / 2 - 3.5 * z, z); }); return c.toBuffer('image/png'); } };
