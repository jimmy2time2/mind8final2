// What is going viral, turned into a set for the shop. The AI only drafts: nothing is sold until the owner has looked at it and said yes.
// It borrows an idea anybody may use (wizards, a toy monkey), never a name, a logo or somebody's character. Checked here too, because these are sold.
const { clean, fits, BAD } = require('./news');
const ASK = (day, had) => `Today is ${day}. Search X and the web (also pages that track TikTok trends) for what is going viral right now, or what is about to: a new film or show, a dance, a joke, an animal, an object. Pick ONE that is harmless, that millions of people recognise, and that has a general idea behind it which nobody owns.
Then design ONE original character for that general idea. Reference the theme, never the work: a new show about a wizard boy becomes "a creature who goes to a school of magic", with our own face, colours and clothes.
Never use or hint at: a real person; a name, title, slogan, logo, place, spell or team colours from the work; a character's face, hair, scar, outfit or combination of features that people would recognise as that character; brands. Never pick deaths, disasters, war, crime, illness, religion or private people.${had.length ? `\nAlready done: ${had.join(', ')}.` : ''}
Reply with JSON only:
{"trend":"what is viral, in one plain sentence for the shop's owner","url":"a page you found about it","avoid":["every name, title, brand and character linked to it"],"name":"name of the set, two plain words","scene":{"name":"two plain words","sky":["#rrggbb","#rrggbb"],"air":{"what":"star","colours":["#rrggbb"],"many":20,"speed":1},"land":{"what":"hill","colours":["#rrggbb","#rrggbb"]}},"parts":[{"slot":"head","name":"Goat Mayor","eyes":14,"shapes":[["e",30,20,17,12,"#c9b7a6"],["m",14,4,5,9,"#e8e0d0"]]},{"slot":"body",...},{"slot":"feet",...}]}
air.what: flake, dot, star, drop, heart, petal, leaf, bubble or sun. land.what: hill, waves, city, trees, check, castle or dots. many: 6 to 40. speed: 0 still, 1 or 2 falling, -1 rising.
Names: one or two plain words, 16 letters at most. The three parts belong together and share colours.
shapes: 12 to 45 per part, painted in order on a grid 60 wide. ["r",x,y,w,h,colour] rectangle. ["m",x,y,w,h,colour] the same rectangle mirrored left and right. ["e",cx,cy,rx,ry,colour] ellipse. ["em",cx,cy,rx,ry,colour] mirrored ellipse. The middle is x=30.
head: grid 32 tall, fill x 13 to 47, reach the bottom edge (y=31). eyes is the y where two 7-tall eyes will be drawn at x 17 to 24 and 36 to 43; paint the mouth and nose yourself under them.
body: grid 24 tall, chest x 15 to 45 from y=0 to y=23, arms mirrored around x 6 to 14 with small hands. No eyes. feet: grid 20 tall, hips x 17 to 43 at y=0 to 4, then legs or whatever carries it, down to y=19. No eyes.
Use 4 to 7 bright flat colours as #rrggbb, a darker one for details, #1a1420 for black lines. No outline: it is added later.`;
const OWNED = /\b(harry|potter|hogwarts|wizarding|gryffindor|slytherin|quidditch|muggle|dumbledore|voldemort|hermione|marvel|avengers?|disney|pixar|mickey|elsa|barbie|pokemon|pikachu|nintendo|mario|sonic|zelda|minecraft|creeper|fortnite|roblox|star wars|jedi|yoda|vader|batman|superman|joker|spider ?man|hulk|shrek|minions?|naruto|goku|labubu|hello kitty|snoopy|garfield|lego|netflix|hbo|tiktok|coca|pepsi|nike|adidas|gucci|supreme|tesla|apple|google|taylor|swift|beyonce|drake|ronaldo|messi|jackson|jordan|moonwalk|lebron|kobe|spacex|maga|kanye|kardashian|elvis|madonna)\b/i;
const AIR = ['flake', 'dot', 'star', 'drop', 'heart', 'petal', 'leaf', 'bubble', 'sun'], LAND = ['hill', 'waves', 'city', 'trees', 'check', 'castle', 'dots'], hex = c => { if (!/^#[0-9a-f]{6}$/i.test(c)) throw Error('odd colour'); return c.toLowerCase(); }, int = (v, lo, hi, d) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : d;
// one draft, made safe. Throws when it can't be used
function check(j, day, P) {
 const word = t => String(t || '').replace(/[^A-Za-z ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16), name = word(j.name), s = j.scene || {}, scene = { name: word(s.name), sky: (s.sky || []).slice(0, 5).map(hex), air: AIR.includes(s.air?.what) ? [s.air.what, (s.air.colours || []).slice(0, 5).map(hex), int(s.air.many, 1, 40, 16), int(s.air.speed, -1, 2, 1)] : null, land: LAND.includes(s.land?.what) ? [s.land.what, hex(s.land.colours?.[0]), hex(s.land.colours?.[1] || s.land.colours?.[0])] : null };
 if (name.length < 3 || scene.name.length < 3 || !scene.sky.length || scene.air && !scene.air[1].length) throw Error('something is missing'); if (Object.hasOwn(P.scenes, scene.name)) throw Error('that background exists');
 const parts = [null, null, null]; for (const o of j.parts || []) { const p = clean({ ...o, story: '' }, day, 0); if (!fits(p, P)) throw Error('does not look like anything: ' + p.kind); parts[p.k] ||= { name: p.kind.split(' ').slice(1).join(' '), shapes: p.shapes, eyes: p.eyes }; } if (parts.some(p => !p)) throw Error('a part is missing');
 const names = [name, scene.name, ...parts.map(p => p.name)], avoid = (j.avoid || []).flatMap(a => String(a).toLowerCase().split(/[^a-z]+/)).filter(a => a.length > 3 && !/^(school|magic|wizard|movie|film|show|series|dance|challenge|trend|with|from|this|that)$/.test(a));
 for (const n of names) if (OWNED.test(n) || BAD.test(n) || n.toLowerCase().split(' ').some(x => avoid.includes(x))) throw Error('too close to the real thing: ' + n);
 return { name, scene, parts, trend: String(j.trend || '').slice(0, 240) };
}
module.exports = ({ xai, db, say, P, on }) => {
 const rows = state => db.all('SELECT * FROM drops WHERE state=? ORDER BY id DESC', state), read = r => ({ ...JSON.parse(r.data), id: r.key }); let busy = false, next = 0;
 // at most two waiting for the owner, and a new one every other day
 async function look(day) {
  if (!on || !xai.on || busy || Date.now() < next || rows('new').length > 1 || db.get('SELECT 1 FROM drops WHERE at>? AND data<>?', Date.now() - 1728e5, '')) return false; busy = true;
  try {
   const r = await xai.ask(ASK(day, db.all("SELECT data FROM drops WHERE data<>'' ORDER BY id DESC LIMIT 20").map(r => JSON.parse(r.data).name)), { effort: 'medium', max: 20000, search: [{ type: 'web_search' }, { type: 'x_search', from_date: new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10) }] });
   const j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1)), bare = u => u.replace(/[#?].*$/, '').replace(/\/$/, ''), d = check(j, day, P); if (!/^https:\/\//.test(j.url || '') || !r.urls.map(bare).includes(bare(j.url))) throw Error('no real source'); d.url = j.url.slice(0, 400);
   const n = (db.get('SELECT max(id) n FROM drops').n || 0) + 1; db.run("INSERT INTO drops(id,key,state,data,at) VALUES(?,?,'new',?,?)", n, 't' + n, JSON.stringify(d), Date.now()); say('a trend is waiting for the owner:', d.name); return true;
  } catch (e) { next = Date.now() + (e.key ? 36e5 : 6 * 36e5); say('no trend yet:', e.message); return false; } finally { busy = false; }
 }
 return { look, waiting: () => rows('new').map(read), sold: () => [...rows('in').map(read), ...rows('out').filter(r => r.data).map(r => ({ ...read(r), off: true })), ...rows('out').filter(r => !r.data).map(r => ({ id: r.key, off: true }))],
  yes(key, from, to) { const r = db.get("SELECT * FROM drops WHERE key=? AND state='new'", key); if (!r) return false; db.run("UPDATE drops SET state='in',data=? WHERE id=?", JSON.stringify({ ...JSON.parse(r.data), from, to }), r.id); return true; },
  no(key) { const r = db.get('SELECT * FROM drops WHERE key=?', key); if (!r) db.run("INSERT INTO drops(key,state,data,at) VALUES(?,'out','',?)", key, Date.now()); else db.run('UPDATE drops SET state=? WHERE id=?', r.state == 'new' ? 'no' : 'out', r.id); } };
};
Object.assign(module.exports, { check });
