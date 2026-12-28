// Once a day, three parts made from the day's news: a head, a body and feet. The AI only ever returns a list of shapes, never code,
// and each one is checked before anyone sees it. Without a working key there are simply no news parts; the day's other parts don't need it.
const bare = u => u.replace(/[#?].*$/, '').replace(/\/$/, '');
const ASK = (day, had) => `Today is ${day}. Search the web and X for what people are talking about today. Pick three real, harmless, funny or strange stories (animals, food, sport, technology, space, culture, elections as an event, an object everyone is talking about).
Never pick deaths, disasters, war, crime, illness, tragedies, religion or private people. Never name or draw a real person, a brand, a logo or somebody's character: turn the story into an animal or an object.${had.length ? `\nAlready used: ${had.join(', ')}.` : ''}
Turn each into one body part of a cute, chunky 8-bit creature seen from the front. Reply with JSON only:
{"parts":[{"slot":"head","name":"Goat Mayor","eyes":14,"shapes":[["e",30,20,17,12,"#c9b7a6"],["m",14,4,5,9,"#e8e0d0"]],"story":"one plain sentence","source":"publication","url":"the article you found"},{"slot":"body",...},{"slot":"feet",...}]}
name: one or two plain words, 16 letters at most, that say what it is.
shapes: 8 to 40 of them, painted in order on a grid 60 wide. Numbers are whole or end in .5.
["r",x,y,w,h,colour] rectangle. ["m",x,y,w,h,colour] the same rectangle mirrored left and right. ["e",cx,cy,rx,ry,colour] ellipse. ["em",cx,cy,rx,ry,colour] mirrored ellipse. The middle is x=30.
head: grid 32 tall, fill x 13 to 47, reach the bottom edge (y=31), leave y 0 to 5 mostly empty. eyes is the y where two 7-tall eyes will be drawn at x 17 to 24 and 36 to 43; paint the mouth and nose yourself under them.
body: grid 24 tall, chest x 15 to 45 from y=0 to y=23, arms mirrored around x 6 to 14 with small hands at the ends. No eyes.
feet: grid 20 tall, hips x 17 to 43 at y=0 to 4, then legs or whatever carries it, down to y=19. No eyes.
Use 3 to 6 bright flat colours as #rrggbb, a darker one for details, #1a1420 for black lines. No outline: it is added later. The shape must be recognisable at 40 pixels wide.`;
const SIZE = [32, 24, 20], SLOT = { head: 0, body: 1, feet: 2 };
const BAD = /\b(trump|biden|harris|obama|musk|putin|zelensky|zelenskyy|netanyahu|xi|macron|starmer|modi|vance|newsom|god|jesus|allah|prophet|pope|nazi|hitler|kill|dead|death|war|bomb|gun|rape|sex|porn|nude|killed|bombs|guns)\b/i;
// one part from the AI, made safe. Throws when it can't be used
function clean(o, day, n) {
 const k = SLOT[o?.slot], name = String(o?.name || '').replace(/[^A-Za-z ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); if (k == null || name.length < 3) throw Error('no name'); if (BAD.test(name) || BAD.test(o.story || '')) throw Error('not for here: ' + name);
 if (!Array.isArray(o.shapes) || o.shapes.length < 4) throw Error('no shapes');
 const num = (v, lo, hi) => { if (typeof v != 'number' || !Number.isFinite(v)) throw Error('odd number'); return Math.max(lo, Math.min(hi, Math.round(v * 2) / 2)); };
 const shapes = o.shapes.slice(0, 60).map(s => { if (!Array.isArray(s) || !['r', 'm', 'e', 'em'].includes(s[0]) || !/^#[0-9a-f]{6}$/i.test(s[5])) throw Error('odd shape'); return [s[0], num(s[1], -10, 70), num(s[2], -10, 40), num(s[3], .5, 60), num(s[4], .5, 40), s[5].toLowerCase()]; });
 return { k, day, kind: `#${n} ${name}`, shapes, eyes: k ? null : Math.max(8, Math.min(20, Math.round(+o.eyes || 14))) };
}
// a part that is nearly empty, or a plain block, isn't worth showing
function fits(p, P) { const g = new P.Grid(60, SIZE[p.k]); for (const [f, a, b, c, d, col] of p.shapes) g[f](a, b, c, d, col); const on = g.g.filter(Boolean).length / g.g.length, cols = new Set(g.g.filter(Boolean)).size, foot = p.k ? g.g.slice(0, 180) : g.g.slice(-180); return on > .18 && on < .92 && cols >= 3 && foot.filter(Boolean).length > 20; }
module.exports = ({ xai, db, say, P, on }) => {
 const all = () => db.all('SELECT data FROM news ORDER BY id').map(r => JSON.parse(r.data)); let busy = false, next = 0;
 async function look(day) {
  if (!on || !xai.on || busy || Date.now() < next || db.get('SELECT 1 FROM news WHERE day=?', day)) return false; busy = true;
  try {
   const r = await xai.ask(ASK(day, all().slice(-30).map(p => P.label(p.kind))), { effort: 'medium', max: 16000, search: [{ type: 'web_search' }, { type: 'x_search', from_date: new Date(Date.now() - 864e5).toISOString().slice(0, 10) }] });
   const j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1)), ok = new Set(r.urls.map(bare)), seen = new Set; let n = (db.get('SELECT max(id) n FROM news').n || 0) + 1, made = 0;
   for (const o of j.parts || []) try { const p = clean(o, day, n); if (seen.has(p.k)) continue; if (!fits(p, P)) throw Error('does not look like anything: ' + p.kind); const url = /^https:\/\//.test(o.url || '') && ok.has(bare(o.url)) ? o.url : ''; if (!url) throw Error('no real source: ' + p.kind); db.run('INSERT INTO news(day,k,kind,data,src,url) VALUES(?,?,?,?,?,?)', day, p.k, p.kind, JSON.stringify({ ...p, src: String(o.source || '').slice(0, 50), url: url.slice(0, 400) }), String(o.source || '').slice(0, 50), url.slice(0, 400)); seen.add(p.k); n++; made++; } catch (e) { say('news part left out:', e.message); }
   if (!made) throw Error('nothing usable'); say('news parts today:', made); return true;
  } catch (e) { next = Date.now() + (e.key ? 36e5 : 9e5); say('no news parts yet:', e.message); return false; } finally { busy = false; }
 }
 return { all, look };
};
Object.assign(module.exports, { clean, fits, ASK, BAD });
