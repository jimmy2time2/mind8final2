// The same drawing code the page uses, run here: the coin's picture, the picture for shared links, names, and today's parts.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { createCanvas } = require('@napi-rs/canvas');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { Parts: P, Words } = vm.runInNewContext(['parts', 'packs', 'daily', 'words'].map(f => read(f + '.js')).join('\n') + '\n;({Parts,Words})', { Uint8Array, Math, Object, Set, Array, Date });
const put = (x, g, X, Y, z) => g.g.forEach((c, i) => { if (c) { x.fillStyle = c; x.fillRect(X + i % g.w * z, Y + (i / g.w | 0) * z, z, z); } });
module.exports = { P, Words,
 coin(ps) { const g = P.square(ps, 3), z = 12, c = createCanvas(g.w * z, g.h * z); put(c.getContext('2d'), g, 0, 0, z); return c.toBuffer('image/png'); },
 card(ps) { const g = P.square(ps, 3), c = createCanvas(1200, 630), x = c.getContext('2d'); x.fillStyle = P.backdrop(ps).c; x.fillRect(0, 0, 1200, 630); put(x, g, 296, 11, 8); return c.toBuffer('image/png'); },
 // one still being made: what is done is a shadow, the rest is missing
 shadow(ps) { const c = createCanvas(1200, 630), x = c.getContext('2d'), z = 7; x.fillStyle = '#84dfb5'; x.fillRect(0, 0, 1200, 630); const g = P.whole(ps.map(p => p || null), 3); g.g = g.g.map(v => v && P.INK); const H = [38, 21, 18], T = [2, 41, 62]; [0, 1, 2].forEach(k => { if (!ps[k]) { x.fillStyle = '#ffffff'; x.fillRect(600 - 21 * z, 14 + T[k] * z, 42 * z, (H[k] - 1) * z); } }); put(x, g, 600 - g.w * z / 2, 14, z); return c.toBuffer('image/png'); } };
