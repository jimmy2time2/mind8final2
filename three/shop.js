// The shop. Sets with their own material and background, sold nowhere else. Looks only: no points, no faster cards, no part of any coin.
// Three sets are on show each week and four single things each day, the same for everyone. Everything comes back, every price is in SOL, and nothing is hidden or left to chance.
(P => {
const { hash } = P.tone, SETS = {
 racer: ['Night Racer', { Carbon: (x, y, l, t) => (x + y * 2 + (t >> 1)) % 34 < 3 ? '#3ff2ff' : ((x >> 1) + (y >> 1)) % 2 ? '#2b3040' : '#3d4458' }, { 'Night Track': [['#120a38', '#2a1266', '#6a1f96'], ['dot', ['#3ff2ff', '#ff4fd0'], 22, 2], ['city', '#0c0626', '#ffe04a']] }, ['Raccoon', 'LongCoat', 'Hoverboard']],
 royal: ['House of Velvet', { Velvet: (x, y, l) => { const a = Math.abs(x % 12 - 6) + Math.abs(y % 12 - 6); return a == 6 ? '#ffd257' : a < 2 ? '#ffe9a8' : l > .5 ? '#a3174a' : '#7f0f3a'; } }, { 'Throne Room': [['#4d0d33', '#701445', '#8f1d55'], ['star', ['#ffd257'], 16, 0], ['check', '#ffd257', '#5a0f3a']] }, ['Cat', 'Robe', 'Boots']],
 storm: ['Storm Chaser', { Thunder: (x, y, l, t) => { const b = (x + [0, 2, 4, 6, 5, 4, 3, 2][y % 8] + 40) % 17; return b < 2 ? (t >> 2) % 7 == 0 ? '#ffffff' : '#ffe23d' : l > .5 ? '#48528c' : '#363e70'; } }, { 'Thunderstorm': [['#232a52', '#333c70', '#4b5690'], ['drop', ['#a9c4ff'], 38, 4], ['hill', '#1c2142', '#141833']] }, ['Owl', 'Puffer', 'Rocket']],
 sugar: ['Sugar Rush', { Sprinkled: (x, y) => { const h = hash(x >> 1, y); return h < .16 ? ['#ffffff', '#ffe04a', '#4fd0ff', '#8a4fff', '#ff4f6e'][h * 31 | 0] : '#ff9ccb'; } }, { 'Candy Hills': [['#8fe3ff', '#bff0ff', '#ffe3f2'], ['dot', ['#ffffff', '#ffe04a'], 14, 1], ['hill', '#ff8fc4', '#e85fa3']] }, ['Bear', 'Dress', 'Skates']],
 temple: ['Lost Temple', { Jade: (x, y, l) => { const a = x % 12, b = y % 12; return !a || !b ? '#0f6b4a' : (a == 3 || a == 9) && b > 2 && b < 10 || (b == 3 || b == 9) && a > 2 && a < 10 ? '#d9ffe6' : l > .5 ? '#3ccf8e' : '#27ad74'; } }, { 'Jungle Ruins': [['#ffe59a', '#c6e88a', '#7fc97a'], ['leaf', ['#2f8a45', '#4fae4a'], 16, 1], ['trees', '#1f6b3f', '#8a7a52']] }, ['Frog', 'Knight', 'Claws']],
 signal: ['Ghost Signal', { Hologram: (x, y, l, t) => (y + (t >> 1)) % 14 < 2 ? '#ffffff' : ['#8ff5ff', '#a8c8ff', '#d3a8ff', '#ffb0e6', '#d3a8ff', '#a8c8ff'][((x >> 2) + (y >> 2) + (t >> 3)) % 6] }, { 'Dead Channel': [['#1b1f3a'], ['dot', ['#8ff5ff', '#ffb0e6', '#ffffff'], 44, 3], ['waves', '#6f5fd6', '#8ff5ff']] }, ['Ghost', 'Astronaut', 'Moonwalk']],
 loot: ['Sunken Loot', { Treasure: (x, y) => { const o = (y >> 2) % 2 * 3, a = (x + o) % 6, b = y % 4, h = hash((x + o) / 6 | 0, y >> 2); return !b || !a ? '#b5700f' : h < .12 ? ['#ff4f6e', '#4fd0ff', '#5fe07a'][h * 25 | 0] : a == 2 && b == 1 ? '#fff6c0' : '#ffc83a'; } }, { 'Treasure Cave': [['#0a2f4a', '#0e4a63', '#14687a'], ['bubble', ['#bff5ff'], 14, -1], ['hill', '#ffc83a', '#d9901a']] }, ['Skull', 'Sailor', 'Tentacles']],
 comic: ['Page One', { Comic: (x, y, l) => { const a = x % 4 - 1, b = (y + (x >> 2) % 2 * 2) % 4 - 1; return a * a + b * b < 2 ? '#ff4a3d' : l > .5 ? '#ffe44a' : '#ffd21f'; } }, { 'Splash Page': [['#3fb8ff', '#6fd0ff'], ['star', ['#ffffff', '#ffe44a'], 20, 0], ['dots', '#ffffff', '#3fb8ff']] }, ['Shiba', 'Muscles', 'Boots']]
};
const IDS = Object.keys(SETS), PART = 5e7, BACK = 7e7, SET = 15e7, DAY = 864e5, items = {}, of = {};
for (const id of IDS) { const [, m, sc, picks] = SETS[id], M = Object.keys(m)[0]; P.dress(m); P.addScenes(sc); P.shopMaterials.push(M); items[id] = [...picks.map((n, k) => k + ':' + M + ' ' + n), 'bg:' + Object.keys(sc)[0]]; for (const i of items[id]) of[i] = id; }
const num = day => Math.floor(Date.parse(day + 'T00:00:00Z') / DAY), week = day => Math.floor((num(day) + 3) / 7), wrap = n => (n % IDS.length + IDS.length) % IDS.length;
const one = i => i[0] == 'b' ? BACK : PART, sum = L => L.reduce((n, i) => n + one(i), 0);
// three sets a week, the first one in front. A set is in front once every eight weeks
const sets = day => [0, 3, 5].map(n => IDS[wrap(week(day) + n)]);
// one thing from each of four sets that aren't on show
const daily = day => { const r = P.rng(num(day) * 7 + 3), on = sets(day), rest = IDS.filter(i => !on.includes(i)), out = Math.floor(r() * rest.length); return rest.filter((_, i) => i != out).map(id => items[id][Math.floor(r() * 4)]); };
// what "set:racer" or "0:Carbon Raccoon" costs somebody today, or nothing if it isn't there or is already theirs. What they own comes off the price of a set
const quote = (day, what, own) => { const on = sets(day), set = what.startsWith('set:') ? what.slice(4) : on.includes(of[what]) ? of[what] : '', left = on.includes(set) ? items[set].filter(i => !own.includes(i)) : [];
 if (what.startsWith('set:') || left.length == 1 && left[0] == what) return left.length ? { items: left, price: Math.round(SET * sum(left) / sum(items[set]) / 1e6) * 1e6, alone: sum(left) } : null;
 return Object.hasOwn(of, what) && (set || daily(day).includes(what)) && !own.includes(what) ? { items: [what], price: one(what), alone: one(what) } : null; };
P.shop = { IDS, items, of: i => Object.hasOwn(of, i) ? of[i] : '', name: id => SETS[id][0], has: id => Object.hasOwn(SETS, id), sets, daily, quote, one, days: day => 7 - (num(day) + 3) % 7 };
})(Parts);
