// New parts every day. The day picks a dozen part-and-material pairs, the same for everyone; they can only be made that day,
// but anything made keeps drawing the same forever. "Lava Cat" is the Cat, in Lava. News parts come from the server as plain shapes.
(P => {
const { INK, dark, lite } = P.kit, hash = (x, y, n = 0) => { let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// each gives a colour for one dot. l: how light the part was there, from 0 to 1
const by = (...c) => l => c[Math.min(c.length - 1, Math.floor(l * c.length))];
const M = {
 Gold: (x, y, l, t) => (x + y + t) % 34 < 2 ? '#ffffff' : by('#b9770e', '#e8a51c', '#ffc93a', '#ffe48a')(l),
 Lava: (x, y, l, t) => hash(x >> 1, y >> 1) < .3 + .06 * ((t >> 2) % 3) ? (hash(x, y) < .4 ? '#ffe04a' : '#ff6a1a') : l > .5 ? '#5a2433' : '#3b1826',
 Waffle: (x, y) => x % 5 == 0 || y % 5 == 0 ? '#f2b45a' : x % 5 == 1 || y % 5 == 1 ? '#a8641f' : '#cf8a34',
 Zebra: (x, y) => (x + Math.round(Math.sin(y * .5) * 2)) % 7 < 3 ? '#2b2838' : '#f6f2ea',
 Galaxy: (x, y, l, t) => hash(x, y) < .05 ? ((x + t) % 5 ? '#ffffff' : '#ffe48a') : hash(x >> 2, y >> 2) < .35 ? '#7a3fd0' : l > .5 ? '#3f2a9a' : '#2a1c70',
 Slime: (x, y, l, t) => (y + (hash(x >> 1, 3) * 9 | 0) + (t >> 3)) % 11 < 2 ? '#d6ff6a' : l > .5 ? '#7fe03a' : '#58b82a',
 Candy: (x, y) => ((x + y) >> 2) % 2 ? '#ffffff' : '#ff4f6e',
 Cheese: (x, y, l) => hash(x >> 2, y >> 2) < .16 ? '#e09a12' : l > .5 ? '#ffd84a' : '#f7c22e',
 Ice: (x, y, l) => (x - y + 80) % 13 < 2 ? '#ffffff' : l > .5 ? '#b5ecff' : '#7fd0f5',
 Camo: (x, y) => { const h = hash(x >> 2, y >> 1); return h < .3 ? '#4d6b36' : h < .55 ? '#86975a' : h < .75 ? '#c2b280' : '#3a4a2a'; },
 Tartan: (x, y) => x % 9 == 4 || y % 9 == 4 ? '#ffd84a' : (x % 9 < 4) == (y % 9 < 4) ? '#c4252f' : '#7a1626',
 Circuit: (x, y, l, t) => y % 6 == 2 && hash(x >> 3, y) < .7 ? ((x - t + 960) % 12 < 2 ? '#ffffff' : '#5fe08a') : x % 8 == 3 && hash(x, y >> 3) < .4 ? '#5fe08a' : '#14573f',
 Brick: (x, y) => y % 4 == 3 || (x + (y >> 2) % 2 * 4) % 8 == 7 ? '#e8cdb8' : hash(x >> 3, y >> 2) < .4 ? '#c4532f' : '#d9663d',
 Rainbow: (x, y, l, t) => ['#ff4f5e', '#ff9a2a', '#ffe04a', '#4fd06a', '#3f9bff', '#9a5fff'][(y + 600 - (t >> 2)) / 4 % 6 | 0],
 Denim: (x, y, l) => x % 14 == 3 && y % 2 ? '#ffb84a' : (x + y) % 2 ? (l > .5 ? '#4f7fc9' : '#3a63a8') : (l > .5 ? '#5a8ad6' : '#4470b8'),
 Chocolate: (x, y) => x % 7 == 0 || y % 6 == 0 ? '#3a1c10' : x % 7 == 1 || y % 6 == 1 ? '#8a5030' : '#663620',
 Bubblegum: (x, y, l) => hash(x >> 1, y >> 1) < .06 ? '#ffffff' : l > .5 ? '#ff9ed2' : '#ff7abf',
 Knitted: (x, y) => { const b = y >> 2 & 1; return (x + (y % 4 < 2 ? y : -y) + 80) % 4 < 2 ? (b ? '#e8483f' : '#f6ecd8') : (b ? '#b8322c' : '#d8c8a8'); },
 Chrome: (x, y, l, t) => (x * 2 - y + t * 2 + 200) % 46 < 4 ? '#ffffff' : ['#5f6b86', '#8d9ab6', '#c3cde0', '#e9eef8', '#9fabc6'][y >> 2 & 3],
 Newspaper: (x, y) => y % 7 == 1 ? (x % 19 < 13 ? '#2b2838' : '#efe9da') : y % 7 > 2 && y % 2 && hash(x >> 1, y) < .7 ? '#9a948a' : '#efe9da',
 Watermelon: (x, y) => y % 26 > 21 ? '#3fa04a' : y % 26 > 20 ? '#e9f7c8' : x % 7 == 3 && y % 6 == 2 ? '#2b2838' : '#ff5f70',
 Marble: (x, y) => Math.abs((x + Math.sin(y * .35) * 5 + 40) % 15 - 7) < 1 ? '#a9a3b8' : '#f4f1f7',
 Disco: (x, y, l, t) => x % 3 == 2 || y % 3 == 2 ? '#6a7290' : ['#ffffff', '#c9d4ee', '#ff9ed2', '#8fd3ff', '#a9b4d0'][hash(x / 3 | 0, y / 3 | 0, t >> 2) * 5 | 0],
 Pixelated: (x, y) => ['#ff6a3d', '#ffc03a', '#5fe0b0', '#3f7bff', '#ff5fa8'][hash(x >> 2, y >> 2) * 5 | 0],
 Mossy: (x, y, l) => hash(x >> 1, y >> 1) < .5 ? '#6fa03a' : hash(x, y) < .2 ? '#ffb8d8' : l > .5 ? '#9a938a' : '#7f786f',
 Honey: (x, y, l, t) => (y - (hash(x >> 1, 9) * 8 | 0) - (t >> 3) + 260) % 13 < 3 ? '#fff0a0' : l > .5 ? '#ffb82a' : '#ee9612',
 Wooden: (x, y) => (y + Math.round(Math.sin(x * .16) * 2)) % 5 == 0 ? '#7a4520' : hash(x >> 3, y >> 1) < .5 ? '#c08048' : '#b07038',
 Leopard: (x, y) => { const h = hash(x >> 2, y >> 2); return h < .3 ? ((x + y) % 3 ? '#5a3018' : '#e0a040') : '#f0bc62'; },
 Neon: (x, y, l, t) => (y + (t >> 1)) % 8 < 1 ? '#ffffff' : l > .5 ? '#ff3fd0' : '#7a2fff',
 Sushi: (x, y) => y % 12 < 2 ? '#ff8a5a' : y % 12 < 4 ? '#ffb48f' : hash(x, y) < .2 ? '#e4ded0' : '#fdfaf2' };
// the five that only turn up as legendary cards
P.legends = ['Gold', 'Galaxy', 'Rainbow', 'Chrome', 'Disco']; P.materials = Object.keys(M).filter(m => !P.legends.includes(m));
const light = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
const base = P.kinds.map(k => [...k]), whites = new Set([INK, '#ffffff']);
P.baseKinds = base; P.base = n => n.split(' ').pop();
// eyes, teeth, ink and other small details stay as they were: only the colours that cover the part change
P.tone = { hash, by }; P.dress = M => base.forEach((names, k) => names.forEach(n => Object.keys(M).forEach(m => { const draw = P.KITS[k][n]; P.KITS[k][m + ' ' + n] = (g, r, t) => { draw(g, r, t); const N = {}; let all = 0; for (const c of g.g) if (c && !whites.has(c)) { N[c] = (N[c] || 0) + 1; all++; } for (let i = 0; i < g.g.length; i++) { const c = g.g[i]; if (c && c != INK && (N[c] > all * .09 || c == '#ffffff' && k && !g.eye)) g.g[i] = M[m](i % g.w, i / g.w | 0, light(c), (t | 0) % 840); } }; }))); P.dress(M);
const START = 20450, num = day => Math.max(0, Math.floor(Date.parse(day + 'T00:00:00Z') / 864e5) - START), memo = {};
const shuffled = (n, seed) => { const r = P.rng(seed), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// four of each a day, no material twice in a day, and no part comes back until its material has been on everything (about six months)
P.daily = day => { if (memo[day]) return memo[day]; const d = num(day), n = P.materials.length, order = shuffled(n, 5), at = (e, k, i) => (12 * e + Math.floor(e / 5) + 4 * k + i) % n;
 return memo[day] = base.map((names, k) => { const used = Array(n).fill(0); for (let e = 0; e < d; e++) for (let i = 0; i < 4; i++) used[at(e, k, i)]++; return [0, 1, 2, 3].map(i => { const m = at(d, k, i); return P.materials[order[m]] + ' ' + names[shuffled(names.length, 100 * k + m + 1)[used[m] % names.length]]; }); }); };
// a news part: a name and a list of shapes, already checked by the server. Kinds look like "#26a Goat"
const SHAPE = { r: 'r', e: 'e', m: 'm', em: 'em' };
P.addNews = L => { for (const n of L || []) { if (P.KITS[n.k][n.kind]) continue; P.KITS[n.k][n.kind] = (g, r, t) => { for (const [f, a, b, c, d, col] of n.shapes) g[SHAPE[f]](a, b, c, d, col); if (n.eyes != null) P.kit.eyes(g, n.eyes, r, t); }; } };
P.has = (k, kind) => Object.hasOwn(P.KITS[k], kind) && kind != 'Bag';
P.group.forEach(g => { g.Today = []; }); P.packs = ['Today', ...P.packs];
P.setDay = (day, news) => { P.day = day; P.addNews(news); const D = P.daily(day); P.group.forEach((g, k) => { g.Today = [...(news || []).filter(n => n.k == k && n.day == day).map(n => n.kind), ...D[k]]; }); };
P.label = (old => n => n[0] == '#' ? n.split(' ').slice(1).join(' ') : n.split(' ').map(old).join(' '))(P.label);
// everyone gets a face: the same wallet always gets the same creature
P.faceOf = a => { let h = 7; for (const c of a) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; const r = P.rng(h); return [0, 1, 2].map(k => ({ kind: P.pick(r, base[k]), seed: 1 + Math.floor(r() * 9999) })); };
// cards. In a hundred: 84 common, 15 rare (only made today), 1 legendary. The same odds for everybody, and nothing to buy
P.ODDS = [84, 15, 1]; P.RARITY = ['Common', 'Rare', 'Legendary', 'Season', 'Shop']; P.shopMaterials = []; P.rarity = kind => kind[0] == '#' ? kind[1] == '$' ? 4 : 1 : !kind.includes(' ') ? 0 : P.legends.includes(kind.split(' ')[0]) ? 2 : P.materials.includes(kind.split(' ')[0]) ? 1 : P.shopMaterials.includes(kind.split(' ')[0]) ? 4 : 3;
P.random = (k, r = Math.random, not = []) => { const x = r() * 100, day = P.group[k].Today, tier = x < P.ODDS[2] ? 2 : x < P.ODDS[2] + P.ODDS[1] && day.length ? 1 : 0, all = tier == 2 ? base[k].map(n => P.pick(r, P.legends) + ' ' + n) : tier ? day : base[k], left = all.filter(n => !not.includes(n)); return { kind: P.pick(r, left.length ? left : all), seed: 1 + Math.floor(r() * 99999) }; };
// four different ones, skipping what was made or seen lately
P.deal = (k, r = Math.random, not = []) => { const L = []; while (L.length < 4) { const c = P.random(k, r, [...not, ...L.map(x => x.kind)]); if (!L.some(x => x.kind == c.kind)) L.push(c); } return L; };
})(Parts);
