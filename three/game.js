// What makes it a game: cards that go up a level when you use them, combos to find, three small jobs a day.
// Everything is worked out from the parts people really made. Nothing here can be bought, and nothing changes the odds.
(P => {
const { Grid } = P, STEPS = [1, 3, 6, 10, 15], WORTH = [1, 2, 5, 2], base = P.base, plain = kind => kind[0] != '#';
// parts that belong together. Two of a kind in one creature is a combo, three is a perfect one
const SETS = {
 sea: ['Deep End', '#4fc3ff', 'Shark Seal Penguin Swimmer Sailor Ship Flippers Tentacles Duck Snail'],
 food: ['Snack Time', '#ff9a3a', 'Toast Egg Burger Pizza Onion Bowl Banana Pumpkin Lettuce Mug Chef Slice Barrel Table'],
 space: ['Lost in Space', '#9a7bff', 'Moon Alien Astronaut Rocket Kaiju Hoverboard Drone Moonwalk'],
 night: ['Night Crew', '#b6ff6a', 'Skull Ghost Pumpkin Vampire Owl Mummy LongCoat Robe Claws Doll Knight'],
 zoo: ['Zoo Day', '#ffc94a', 'Cat Frog Pigeon Dog Pig Bear Rabbit Capybara Shiba Raccoon Leopard Hooves Chicken Duck'],
 plug: ['Plugged In', '#5fe0c8', 'TV Chatbot Android Loading Drone Vacuum Wheels Scooter Hoverboard Rocket'],
 sport: ['Game Day', '#ff6f6f', 'Bear Swimmer Football Tracksuit Muscles Skates Boots Spring Scooter Wheels'],
 party: ['Dance Floor', '#ff7ad1', 'Clown Swoop Sequins Dress Jumpsuit Disco Moonwalk Heels Doll Cactus'],
 speech: ['Big Speech', '#ff5a5a', 'Swoop Aviator Mophead Bob BigTie Mittens Pantsuit Podium Fence Soapbox Ballot Golfcart Suit'],
 web: ['Too Online', '#7fd6ff', 'Shiba Brain Clown Capybara Banana Fire SixSeven Loading Toilet Clogs BigBoots Vacuum'],
 cosy: ['Staying In', '#ffb3a0', 'Mug Toast Owl Cat Puffer Hoodie Robe Slippers Sandals Table'],
 work: ['Night Shift', '#ffe04a', 'Mug HiVis Reporter Suitcase Box Overalls Ladder Suit Chef Hoodie Jeans']
};
const IN = {}; for (const [id, [, , list]] of Object.entries(SETS)) for (const n of list.split(' ')) (IN[n] ||= []).push(id);
const setsOf = kind => plain(kind) ? IN[base(kind)] || [] : [], matter = kind => plain(kind) && kind.includes(' ') ? kind.split(' ')[0] : '';
// the combos in one creature, best first: [{id, name, color, parts:[0,2], perfect}]
function combos(ps) {
 const out = [], add = (id, name, color, parts) => parts.length > 1 && out.push({ id: id + (parts.length > 2 ? '3' : '2'), name, color, parts, perfect: parts.length > 2 });
 for (const id in SETS) add(id, SETS[id][0], SETS[id][1], [0, 1, 2].filter(k => ps[k] && setsOf(ps[k].kind).includes(id)));
 const mats = ps.map(p => p ? matter(p.kind) : ''); for (const m of new Set(mats.filter(Boolean))) add('same', 'Same Cloth', '#ffffff', [0, 1, 2].filter(k => mats[k] == m)); return out.sort((a, b) => b.parts.length - a.parts.length);
}
const ALL = [...Object.entries(SETS).map(([id, s]) => [id, s[0], s[1]]), ['same', 'Same Cloth', '#ffffff']].flatMap(([id, name, color]) => [{ id: id + '2', name, color, perfect: false }, { id: id + '3', name, color, perfect: true }]);
const level = n => STEPS.filter(s => n >= s).length, next = n => STEPS.find(s => s > n) || 0, card = (k, kind) => k + ':' + base(kind), worth = kind => WORTH[P.rarity(kind)];
// how many copies of each card these parts add up to
const count = rows => { const C = {}; for (const r of rows) if (plain(r.kind)) { const c = card(r.k, r.kind); C[c] = (C[c] || 0) + worth(r.kind); } return C; };
// three jobs a day, the same for everyone
const JOBS = { make2: ['Make 2 parts', 2], make3: ['Make 3 parts', 3], fresh: ['Use a card you never used', 1], again: ['Use a card you already have', 1], trio: ['Finish one as three people', 1], combo: ['Be in a creature with a combo', 1] };
const jobs = day => { const r = P.rng([...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)); return [['make2', 'make3'], ['fresh', 'again'], ['trio', 'combo']].map(L => L[r() < .5 ? 0 : 1]); };
// rows: every part of one person, oldest first. done: the creatures finished today with a part of theirs, as {makers, parts}
function quests(day, rows, done) {
 const from = Date.parse(day), seen = new Set, n = { make2: 0, make3: 0, fresh: 0, again: 0, trio: done.filter(d => d.makers > 2).length, combo: done.filter(d => combos(d.parts).length).length };
 for (const r of rows) { const c = card(r.k, r.kind), old = seen.has(c); seen.add(c); if (r.at < from) continue; n.make2++; n.make3++; n[old ? 'again' : 'fresh']++; }
 return jobs(day).map(id => ({ id, n: Math.min(n[id], JOBS[id][1]), of: JOBS[id][1] }));
}
// light around a part that was made with a high card: a few sparks at level 3, more at 4, golden ones at 5
const BAND = [[5, 32], [36, 54], [57, 71]];
function sparks(g, ps, t) { ps.forEach((p, k) => { const lv = p?.lv || 0; if (lv < 3) return; const r = P.rng(p.seed * 7 + k + 1), c = lv > 4 ? '#ffe04a' : '#ffffff'; for (let i = 0; i < (lv - 1) * 2; i++) { const x = (i % 2 ? 62 : 5) + Math.floor(r() * 9), y = BAND[k][0] + Math.floor(r() * (BAND[k][1] - BAND[k][0])), f = (t + i * 5) % 16; if (f > 11) continue; const s = f > 2 && f < 9 ? 2 : 1; g.r(x, y - s, 1, s * 2 + 1, c); g.r(x - s, y, s * 2 + 1, 1, c); } }); }
// the little pictures of the menu
const art = f => { const g = new Grid(20, 20); f(g); return P.finish(g); };
const icons = {
 play: () => art(g => { g.r(4, 4, 12, 12, '#7be08a'); g.r(4, 13, 12, 3, '#4db866'); g.r(5, 2, 2, 3, '#7be08a'); g.r(13, 2, 2, 3, '#7be08a'); g.r(6, 7, 3, 4, '#ffffff'); g.r(11, 7, 3, 4, '#ffffff'); g.r(7, 8, 2, 2, '#1a1420'); g.r(12, 8, 2, 2, '#1a1420'); g.r(8, 13, 4, 1, '#1a1420'); }),
 cards: () => art(g => { g.r(9, 2, 8, 12, '#4fa8ff'); g.r(10, 3, 6, 10, '#8fd0ff'); g.r(3, 5, 9, 13, '#1a1420'); g.r(3, 6, 8, 12, '#ff9a2a'); g.r(4, 7, 6, 7, '#ffe2a8'); g.r(5, 9, 1, 2, '#1a1420'); g.r(8, 9, 1, 2, '#1a1420'); g.r(5, 15, 4, 1, '#ffffff'); }),
 season: () => art(g => { [[9, 2, 2, 3], [8, 5, 4, 2], [2, 7, 16, 3], [4, 10, 12, 2], [5, 12, 10, 2], [4, 14, 5, 2], [11, 14, 5, 2], [3, 16, 3, 1], [14, 16, 3, 1]].forEach(r => g.r(...r, '#ffd23a')); g.r(9, 4, 2, 6, '#fff0a0'); g.r(4, 7, 6, 1, '#fff0a0'); }),
 coins: () => art(g => { g.r(6, 2, 8, 16, '#ffc02e'); g.r(3, 5, 14, 10, '#ffc02e'); g.r(4, 3, 12, 14, '#ffc02e'); g.r(6, 5, 8, 10, '#ffe27a'); g.r(7, 8, 2, 2, '#1a1420'); g.r(11, 8, 2, 2, '#1a1420'); g.r(7, 12, 6, 1, '#1a1420'); }),
 top: () => art(g => { g.r(5, 2, 10, 8, '#ffd23a'); g.r(2, 3, 3, 5, '#e09a12'); g.r(15, 3, 3, 5, '#e09a12'); g.r(6, 10, 8, 2, '#ffd23a'); g.r(9, 12, 2, 3, '#e09a12'); g.r(5, 15, 10, 3, '#b8671a'); g.r(7, 3, 2, 6, '#fff0a0'); })
};
icons.quest = () => art(g => { g.r(4, 2, 12, 16, '#fff3cf'); g.r(4, 15, 12, 3, '#e8c98a'); g.r(6, 5, 8, 1, '#b98a4a'); g.r(6, 12, 8, 1, '#b98a4a'); [[6, 9], [7, 10], [8, 9], [9, 8], [10, 7]].forEach(([x, y]) => g.r(x, y, 2, 2, '#43b52f')); });
// the workshop behind whoever stands on the stage. Its middle is always in view, the sides only on wide screens
const room = () => {
 const g = new Grid(200, 176), F = 140; g.r(0, 0, 200, F, '#2546a3'); for (let y = 6, k = 0; y < F; y += 10, k++) for (let x = k % 2 * 12 - 4; x < 200; x += 24) { g.r(x, y, 22, 1, '#1e3a8c'); g.r(x + 22, y - 9, 1, 9, '#1e3a8c'); }
 [[62, 70, '#2f57c0'], [50, 58, '#3b6ad8'], [38, 46, '#4d80ea'], [26, 34, '#6699f6']].forEach(([a, b, c]) => g.e(100, 112, a, b, c)); g.r(0, F, 200, 36, '#9c5530');
 for (let y = F + 1, h = 5; y < 176; y += h, h += 2) { g.r(0, y, 200, 1, '#7a3d20'); for (let x = (y * 7) % 40; x < 200; x += 44) g.r(x, y, 1, h, '#7a3d20'); } g.r(0, F - 3, 200, 3, '#13255f'); g.r(0, F, 200, 1, '#c97a48'); [[58, 10, '#b56a3e'], [44, 7, '#cf8450']].forEach(([a, b, c]) => g.e(100, 164, a, b, c));
 [0, 1].forEach(s => { const q = (x, y, w, h, c) => g.r(s ? 200 - x - w : x, y, w, h, c); for (let x = 0; x < 64; x++) { const c = ['#6a2bc4', '#7d3bdc', '#9455f2', '#7d3bdc', '#571fa6', '#571fa6'][(x >> 1) % 6], b = 126 - Math.max(0, x - 34) * 1.4 + (x % 12 < 6 ? 2 : 0); q(x, 0, 1, b, c); q(x, b, 1, 2, '#ffd83a'); }
  // crates and a lamp
  q(50, 126, 18, 18, '#0b1430'); q(51, 127, 16, 16, '#c98546'); q(51, 127, 16, 2, '#eab070'); q(51, 141, 16, 2, '#96592a'); q(53, 131, 12, 9, '#a8682f'); ['0110', '1001', '0010', '0100', '0000', '0100'].forEach((m, j) => [...m].forEach((b, i) => +b && g.r((s ? 200 - 61 : 57) + i, 132 + j, 1, 1, '#ffe27a'))); });
 // a lamp on the wall, left and right
 [0, 1].forEach(s => { const q = (x, y, w, h, c) => g.r(s ? 200 - x - w : x, y, w, h, c); g.e(s ? 135 : 65, 104, 9, 10, '#7fb0ff'); q(64, 92, 2, 4, '#0b1430'); q(61, 96, 8, 2, '#0b1430'); q(61, 98, 8, 11, '#0b1430'); q(62, 98, 6, 10, '#ffb03d'); q(63, 100, 4, 7, '#ffe98a'); });
 return g;
};
P.game = { room, STEPS, WORTH, SETS, ALL, JOBS, MORE: { quest: 5, combo: 5 }, combos, setsOf, level, next, card, worth, count, jobs, quests, sparks, icons, inSet: id => Object.keys(IN).filter(n => IN[n].includes(id)) };
})(Parts);
