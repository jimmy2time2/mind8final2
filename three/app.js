// The page. What the server says is the truth; this only draws it.
const P = Parts, $ = s => document.querySelector(s), app = $('#app'), D = $('#d'), F = window.FAKE, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { makes: new Map, you: { wallet: '', proved: false }, people: [], n: 1, day: '', open: false, ready: false }, WHAT = P.WHAT, The = ['The head is', 'The body is', 'The feet are'], a = k => k == 2 ? 'feet' : 'a ' + WHAT[k];
// some browsers refuse to remember anything. The site works without it
const keepsake = (() => { try { localStorage.getItem('w'); return localStorage; } catch { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } }; } })();
let V = { at: 'home' }, busy = false;
const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), short = w => w.slice(0, 4) + '…' + w.slice(-4), mineIs = w => !!w && w == S.you.wallet, who = p => !p.w ? 'Chance' : mineIs(p.w) ? 'You' : short(p.w), mine = m => m.parts.some(p => p && mineIs(p.w)), devs = m => [...new Set(m.parts.filter(p => p?.w).map(p => p.w))], missing = m => [0, 1, 2].filter(k => !m.parts[k]);
const rnd = n => Math.floor(Math.random() * n), pct = n => n >= 10 ? n.toFixed(0) + '%' : n >= .01 ? +n.toFixed(2) + '%' : n > 0 ? 'under 0.01%' : '0%', sol = l => +(l / 1e9).toFixed(4) + ' SOL';
const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : Math.floor(m / 1440) + ' d ago'; };

/* ---- pictures ---- */
const scratch = document.createElement('canvas'), cache = new Map, pic = (key, f) => { let u = cache.get(key); if (!u) { P.paint(scratch, f()); u = scratch.toDataURL(); cache.set(key, u); if (cache.size > 500) cache.delete(cache.keys().next().value); } return u; };
const key = ps => ps.map(p => p ? p.kind + p.seed : '-').join('|'), square = ps => pic('s' + key(ps), () => P.square(ps, 3)), face = w => pic('f' + w, () => P.square(P.faceOf(w), 3)), img = (u, alt = '') => `<img src="${u}" alt="${esc(alt)}">`;
// one still being made: a closed box where a part is in, a dashed one where it's missing. Nobody can tell what's inside, not even from the code
const MARK = ['0110', '1001', '0001', '0010', '0100', '0000', '0100'], ROOM = [[9, 31], [43, 20], [66, 19]];
function shadow(ps, t = 0, own = -1) {
 const o = new P.Grid(64, 88), c = P.INK; if (own >= 0) o.put(P.whole(ps.map((p, k) => k == own ? p : null), t), 0, 0);
 ROOM.forEach(([y, h], k) => { if (k == own) return; const z = k ? 1 : 2, up = ps[k] && (t + k * 5) % 30 < 2 ? 1 : 0; if (ps[k]) { o.r(11, y + 1 - up, 43, h - 1, c); o.r(12, y + 2 - up, 41, 1, '#4a3f58'); } else { for (let i = 0; i < 42; i++) if ((i >> 1) % 2 == 0) { o.p(11 + i, y, c); o.p(11 + i, y + h, c); } for (let j = 0; j <= h; j++) if ((j >> 1) % 2 == 0) { o.p(11, y + j, c); o.p(53, y + j, c); } } MARK.forEach((r, j) => [...r].forEach((b, i) => { if (+b) o.r(32 - 2 * z + i * z, y + (h >> 1) - 3 * z + j * z - up, z, z, ps[k] ? '#84dfb5' : c); })); }); return o;
}
const dim = m => pic('d' + m.parts.map(p => p ? 1 : 0), () => shadow(m.parts)), RARE = p => p?.kind ? P.rarity(p.kind) : 0, tag = r => r ? `<u class="r${r}">${P.RARITY[r]}</u>` : '';
let tick = 0, moving = null; setInterval(() => { tick++; if (moving && !document.hidden) moving(tick); }, 90);
const draw = f => { const c = app.querySelector('.stage canvas'); if (!c) return moving = null; f(c, still ? 3 : tick); moving = still ? null : t => c.isConnected ? f(c, t) : moving = null; };

/* ---- talking to the server ---- */
async function call(name, o = {}) { if (F) return F.post(name, o); let r; try { r = await fetch('/api/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }); } catch { throw Error('No connection. Nothing was paid.'); } const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error(j.why || 'Something broke. Try again.'), { status: r.status, code: j.code }); return j; }
function hear(m) {
 if (m.t == 'state') { Object.assign(S, { open: m.open, n: m.n, people: m.people, you: m.you, price: m.price, net: m.net, ready: true, makes: new Map([...m.makes, ...m.you.mine].map(x => [x.id, x])) }); day(m); if (V.at == 'home' ||  V.at == 'one') draw1(true); if (V.at == 'load') openOne(V.id, true); }
 if (m.t == 'here') { S.n = m.n; S.people = m.people; if (V.at == 'one' && one()?.state == 'open') draw1(true); if ($('#now')) $('#now').innerHTML = now(); }
 if (m.t == 'day') { day(m); if (V.at == 'home') draw1(true); } if (m.t == 'open') { S.open = m.open; }
 if (m.t == 'you') { S.you = { wallet: m.wallet, proved: m.proved }; for (const x of m.mine) S.makes.set(x.id, x); if (V.at != 'make') draw1(true); }
 if (m.t == 'gone') { S.makes.delete(m.id); if (V.at == 'home') draw1(true); if (V.at == 'one' && V.id == m.id) home(); }
 if (m.t == 'make') { const was = S.makes.get(m.make.id); S.makes.set(m.make.id, m.make); news(was, m.make); if (V.at == 'home') draw1(true); if (V.at == 'one' && V.id == m.make.id && !(V.show && was?.state == m.make.state && m.make.state == 'done' && was.lock == m.make.lock)) draw1(true); }
 head();
}
const day = m => { S.day = m.day; P.setDay(m.day, m.news); };
// told once, wherever you are on the site
function news(was, m) { if (!mine(m) || V.at == 'one' && V.id == m.id || !was) return; if (was.state == 'open' && m.state == 'done') toast(square(m.parts), 'Your creature is finished. Look.', m.id); else if (was.state == 'done' && m.state == 'live') toast(square(m.parts), `$${m.tick} is live.`, m.id); }
let hush; function toast(u, text, id) { const T = $('#toast'); T.innerHTML = `${u ? img(u) : ''}<span>${esc(text)}</span>`; T.classList.add('on'); T.onclick = () => { T.classList.remove('on'); if (id) openOne(id); }; T.style.cursor = id ? 'pointer' : ''; clearTimeout(hush); hush = setTimeout(() => T.classList.remove('on'), id ? 9000 : 5000); }
const trouble = e => toast('', e.message);

/* ---- where you are ---- */
const go = (v, url = '/') => { V = v; if (!F && location.pathname != url) history.pushState({}, '', url); draw1(); scrollTo(0, 0); }, home = () => go({ at: 'home' }), one = () => S.makes.get(V.id);
async function openOne(id, first) { if (!S.makes.has(id)) { const m = F ? null : await fetch('/api/make?id=' + id).then(r => r.json()).catch(() => null); if (!m?.id) return home(); S.makes.set(id, m); } const v = { at: 'one', id }; if (first) { V = v; draw1(); } else go(v, '/c/' + id); }
addEventListener('popstate', () => { const m = /^\/c\/(\w+)/.exec(location.pathname); if (V.at == 'make') call('drop', { id: V.id }).catch(() => { }); m ? openOne(m[1], true) : (V = { at: 'home' }, draw1()); });
function head() {
 const known = S.people.filter(p => p.w), n = S.n; $('#back').hidden = V.at == 'home' || V.at == 'load'; $('#crowd').className = 'chip' + (known.length && n > 1 ? '' : ' solo'); $('#crowd').innerHTML = `${known.length && n > 1 ? `<span class="faces">${known.slice(0, 3).map(p => img(face(p.w))).join('')}</span>` : ''}${n > 1 ? n + ' here' : 'Just you here'}`;
 $('#me').setAttribute('aria-label', S.you.wallet ? 'Your wallet ' + short(S.you.wallet) : 'Connect'); $('#me').className = 'chip' + (S.you.wallet ? '' : ' dark'); $('#me').innerHTML = S.you.wallet ? `<span class="faces">${img(face(S.you.wallet))}</span><span class="t">${short(S.you.wallet)}</span>` : 'Connect';
}
const needs = m => { const L = missing(m).filter(k => !m.busy.includes(k)), M = L.length ? L : missing(m); return M.length == 1 ? a(M[0]) : M.length == 2 ? `${a(M[0])} and ${a(M[1])}` : 'everything'; };
const lists = () => { const L = [...S.makes.values()], open = L.filter(m => m.state == 'open' && m.parts.some(Boolean)).sort((x, y) => missing(x).length - missing(y).length || x.at - y.at); return { open, next: open.find(m => !mine(m) && missing(m).some(k => !m.busy.includes(k))), done: L.filter(m => m.state == 'done').sort((x, y) => mine(y) - mine(x) || y.at - x.at), live: L.filter(m => m.state == 'live').sort((x, y) => y.sent - x.sent) }; };
const card = (m, sub) => `<button data-one="${m.id}"><div class="pic ${m.state == 'open' ? 'dim' : ''}">${img(m.state == 'open' ? dim(m) : square(m.parts), m.name)}</div><span>${m.state == 'open' ? 'Needs ' + needs(m) : '$' + esc(m.tick)}</span><em>${sub}</em></button>`;
const feed = () => { const E = []; for (const m of S.makes.values()) { m.parts.forEach((p, k) => p?.w && E.push({ at: p.at, w: p.w, t: `made ${a(k)}`, id: m.id })); if (m.sent && m.by) E.push({ at: m.sent, w: m.by, t: `launched $${m.tick}`, id: m.id }); } return E.sort((x, y) => y.at - x.at).slice(0, 5); };

// who is here, and what they're doing. Next to the creations on a desktop, behind the button at the top on a phone
const now = () => { const L = S.people.filter(p => p.w).slice(0, 8), rest = S.n - L.length; return `<h2>Here now</h2><div class="feed">${L.map(p => `<button data-do="crowd">${img(face(p.w))}<span><b>${mineIs(p.w) ? 'You' : short(p.w)}</b> ${p.k == null ? '' : 'making ' + a(p.k)}</span></button>`).join('')}</div>${rest > 0 ? `<p>${S.you.wallet ? rest + ' more looking around' : rest > 1 ? `You and ${rest - 1} more looking around` : L.length ? 'And you' : 'Just you. That’s enough to make one.'}</p>` : ''}`; };
const views = {
 load: () => '',
 home() {
  const L = lists(), n = L.next, mineOpen = L.open.filter(mine), others = L.open.filter(m => m != n), E = feed(), half = L.done.length && others.length ? 'part half' : 'part';
  setTimeout(() => draw(n ? (c, t) => P.paint(c, shadow(n.parts, t)) : (c, t) => { const i = Math.floor(t / 9), r = P.rng(i + 5); if (i != c.i) { c.i = i; const p = [0, 1, 2].map(k => { const q = P.rng(Math.floor((i + k) / 3) * 3 + k + 11); return P.random(k, q); }); c.p = p; } P.paint(c, P.whole(c.p, t)); }));
  return `<section class="top"><h1>Three people. One&nbsp;coin.</h1><div class="stage"><canvas></canvas></div><p class="big">${n ? `This one needs ${needs(n)}.` : 'Nothing is waiting right now.'}</p><p class="fine">You make one part, and nobody sees it until all three are in. It’s free, and launching costs 0.1&nbsp;SOL.</p><button class="go" data-do="start">${n ? 'Make a part' : 'Start one'}</button></section>
  <section class="board"><div class="people"><div class="now" id="now">${now()}</div>${E.length ? `<h2>Just now</h2><div class="feed">${E.map(e => `<button data-one="${e.id}">${img(face(e.w))}<span><b>${mineIs(e.w) ? 'You' : short(e.w)}</b> ${esc(e.t)}, ${ago(e.at)}</span></button>`).join('')}</div>` : ''}</div><div class="made">
  ${L.done.length ? `<div class="${half}"><h2>Ready to launch</h2><div class="grid">${L.done.slice(0, 6).map(m => card(m, mine(m) ? 'Yours' : devs(m).length > 1 ? devs(m).length + ' devs' : '1 dev')).join('')}</div></div>` : ''}
  ${others.length ? `<div class="${half}"><h2>Being made</h2><div class="grid">${others.slice(0, 9).map(m => card(m, mine(m) ? 'Yours' : m.busy.length ? 'Someone’s on it' : ago(m.at))).join('')}</div></div>` : ''}
  <h2>Live on Pump.fun</h2>${L.live.length ? `<div class="grid">${L.live.slice(0, 60).map(m => card(m, mine(m) ? 'Yours' : ago(m.sent))).join('')}</div>` : '<p>None yet. Yours could be the first.</p>'}
  <h2>New today</h2><div class="new">${[0, 1, 2].flatMap(k => P.group[k].Today.map(kind => `<div>${img(pic('n' + k + kind, () => P.one(k, { kind, seed: 7 }, 3)))}${esc(P.label(kind))}</div>`)).join('')}</div></div></section>`;
 },
 make() {
  const k = V.k, left = Math.max(0, V.until - Date.now());
  const now = V.cards[V.card]; setTimeout(() => draw((c, t) => P.paint(c, P.one(k, now, t))));
  return `<h1>Make the ${WHAT[k]}.</h1><div class="stage part"><span class="tag" id="left">${clock(left)}</span>${tag(RARE(now))}<canvas></canvas></div><div class="side">
  <div class="kinds hand" role="group" aria-label="Your cards">${V.cards.map((c, i) => `<button class="c${RARE(c)}" data-card="${i}" aria-pressed="${i == V.card}">${img(pic('k' + k + c.kind + c.seed, () => P.one(k, c, 3)))}<span>${esc(P.label(c.kind))}</span></button>`).join('')}</div>
  <p class="fine">15 in 100 cards are rare and only come out today. 1 in 100 is legendary.</p><div class="acts">
  <div class="row"><button data-do="deal" ${V.swaps ? '' : 'disabled'}>${V.swaps ? `Swap all four (${V.swaps} left)` : 'No more swaps'}</button></div><button class="go" data-do="keep">Keep ${k == 2 ? 'these feet' : 'this ' + WHAT[k]}</button></div></div>`;
 },
 one() { const m = one(); if (!m) return views.load(); return m.state == 'open' ? waiting(m) : m.state == 'done' ? ready(m) : alive(m); }
};
const clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')} left`;
const trio = (m, extra) => `<div class="trio">${m.parts.map((p, k) => { const N = WHAT[k][0].toUpperCase() + WHAT[k].slice(1); return p ? `<div class="c${RARE(p)}">${p.w ? img(face(p.w)) : '<i>?</i>'}<b>${who(p)}</b>${extra && extra(p) ? `<em>${extra(p)}</em>` : RARE(p) ? `<u class="r${RARE(p)}"><span>${P.RARITY[RARE(p)]} </span>${WHAT[k]}</u>` : `<em>${N}</em>`}</div>` : `<div class="none ${m.busy.includes(k) ? 'on' : ''}"><i>?</i><b>${m.busy.includes(k) ? 'Being made' : 'Nobody yet'}</b><em>${N}</em></div>`; }).join('')}</div>`;
function waiting(m) {
 const own = m.parts.findIndex(p => p && mineIs(p.w)), n = devs(m).length, free = missing(m).filter(k => !m.busy.includes(k)), alone = S.n < 2, on = m.busy.filter(k => !m.parts[k]); setTimeout(() => draw((c, t) => P.paint(c, shadow(m.parts, t, own))));
 if (own < 0) return `<h1>${free.length ? `This one needs ${needs(m)}.` : 'Almost there.'}</h1><div class="stage"><canvas></canvas></div><div class="side">${trio(m)}<div class="acts">${free.length ? `<button class="go" data-do="join">Make a part</button>` : `<p class="big">Someone is making the last part right now.</p><button class="go" data-do="start">Make a different one</button>`}</div></div>`;
 const fin = `<button class="${alone ? 'go' : ''}" data-do="finish" ${on.length ? 'disabled' : ''}>Finish it now</button>`, inv = `<button class="${alone ? '' : 'go'}" data-do="invite">Send it to a friend</button>`;
 return `<h1>${The[own]} done.</h1><div class="stage"><canvas></canvas></div><div class="side">${trio(m)}<div class="acts">
 <p class="fine">${on.length ? 'Someone is working on it. Stay and watch, or come back later.' : alone ? `You’re the only one here right now. Finish it now and chance makes the rest: ${n > 1 ? 'you two share the coin' : 'the coin is all yours'}.` : `${S.n - 1} other ${S.n == 2 ? 'person is' : 'people are'} here and can pick this up. Or let chance make the rest.`}</p>
 ${alone ? fin + `<div class="row">${inv}<button data-do="start">Make another</button></div>` : inv + `<div class="row">${fin}<button data-do="start">Make another</button></div>`}</div></div>`;
}
function ready(m) {
 if (V.show !== m.id) { V.show = m.id; V.done = still || V.seen; if (!V.done) { const r = Clips.reveal(m.parts, m.parts.map(p => p.w ? p.w.slice(0, 4) : 'chance'), m.name, devs(m).length), from = tick; setTimeout(() => { draw((c, t) => { const i = t - from; if (i >= r.frames.length - 1) { V.done = true; if (V.at == 'one' && V.id == m.id) draw1(true); return; } P.paint(c, r.frames[i]); }); }); return `<h1>Everyone look.</h1><div class="stage all"><canvas></canvas></div>`; } }
 if (!V.done) { const c = app.querySelector('.stage canvas'); if (c) return null; V.done = true; }
 const n = devs(m).length, me = mine(m), can = me || V.payer || m.parts.some(p => !p.w) && V.payer; setTimeout(() => draw((c, t) => P.paint(c, P.square(m.parts, t))));
 return `<h1>${esc(m.name)}</h1><div class="stage sq"><canvas></canvas></div><div class="side"><p class="big">${esc(m.note)}</p>${trio(m)}<div class="acts">${me || mineMade(m) ? `<p class="fine extra">${n > 1 ? `You are its ${n} devs. Any of you can launch it.` : 'You are its only dev.'}</p><button class="go" data-do="launch" ${m.lock && !busy ? 'disabled' : ''}>${m.lock && !busy ? 'Being launched right now' : 'Launch it for 0.1 SOL'}</button>` : `<p class="fine">Its devs can launch it. You can make your own.</p><button class="go" data-do="start">Make a part</button>`}<div class="row"><button data-do="clip">Show everyone</button>${me || mineMade(m) ? '<button data-do="start">Make another</button>' : ''}</div></div></div>`;
}
// a wallet pasted here earlier made it; now another one is connected to pay
const made = JSON.parse(keepsake.getItem('made') || '[]'), mineMade = m => made.includes(m.id);
function alive(m) {
 setTimeout(() => draw((c, t) => P.paint(c, P.square(m.parts, t))));
 return `<h1>$${esc(m.tick)} is live.</h1><div class="stage sq"><canvas></canvas></div><div class="side"><p class="big">${esc(m.name)}</p>${trio(m, p => p.held ? 'Holds ' + pct(p.held) : '')}<div class="acts">
 <button class="go" data-do="clip">Show everyone</button><div class="row">${m.full ? '' : `<button data-do="buy">Buy a share</button>`}<a href="https://pump.fun/coin/${m.mint}" target="_blank" rel="noopener">See it on Pump.fun</a></div></div></div>`;
}
function draw1(soft) { head(); app.className = V.at == 'home' ? 'home' : 'two'; const y = scrollY, f = soft && document.activeElement?.dataset, sel = f && Object.entries(f)[0], h = (views[V.at] || views.load)(); if (h == null) return; app.innerHTML = h; if (soft) { scrollTo(0, y); if (sel) app.querySelector(`[data-${sel[0]}="${CSS.escape(sel[1])}"]`)?.focus({ preventScroll: true }); } }
setInterval(() => { if (V.at != 'make') return; const l = V.until - Date.now(), e = $('#left'); if (e) e.textContent = clock(Math.max(0, l)); if (l < 0) { toast('', 'Your four minutes are up. Someone else can make it now.'); call('drop', { id: V.id }).catch(() => { }); home(); } }, 500);

/* ---- your wallet ---- */
const say = h => { D.innerHTML = h; if (!D.open) D.showModal(); }, close = () => D.open && D.close(), err = t => { const e = D.querySelector('.err'); if (e) { e.textContent = t; e.hidden = !t; } };
let after = null, proof = false; const phone = matchMedia('(pointer:coarse)').matches;
function connect(then, must) {
 after = then; proof = !!must; const L = F ? F.wallets : PURSE.list(), u = encodeURIComponent(location.href), r = encodeURIComponent(location.origin);
 say(`<h2>${must ? 'This needs a wallet that can sign.' : 'Which wallet is yours?'}</h2><p class="fine">You sign a few words to come in. It’s free and moves nothing.</p><div class="who">${L.map((w, i) => `<button data-w="${i}">${w.icon ? img(w.icon) : `<i>${esc(w.name[0])}</i>`}<span>${esc(w.name)}</span></button>`).join('')}${L.length ? '' : phone ? `<a href="https://phantom.app/ul/browse/${u}?ref=${r}"><i>P</i><span>Open in Phantom</span></a><a href="https://solflare.com/ul/v1/browse/${u}?ref=${r}"><i>S</i><span>Open in Solflare</span></a>` : `<a href="https://phantom.com/download" target="_blank" rel="noopener"><i>P</i><span>Get Phantom</span></a><a href="https://www.solflare.com/" target="_blank" rel="noopener"><i>S</i><span>Get Solflare</span></a>`}${must ? '' : '<button data-do="pump"><i>!</i><span>My Pump.fun wallet<em>Paste its address</em></span></button>'}</div><p class="err" hidden></p><button class="x" data-do="close">Not now</button>`);
}
const pump = () => say(`<h2>Your Pump.fun address</h2><p class="fine">Copy it from your Pump.fun profile. With it you can make parts and get your share of the creator fees. To launch, connect a wallet like Phantom.</p><input id="addr" placeholder="Your public address" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your public address"><p class="err" hidden></p><button class="go" data-do="paste">That’s me</button><p class="fine">Only the public address. Never paste a secret phrase or a private key, here or anywhere.</p><button class="x" data-do="connect">Back</button>`);
async function enter(w) { err(''); try { let addr; if (F) addr = await F.connect(w); else { await PURSE.connect(w); addr = PURSE.addr; } const n = await call('nonce', { wallet: addr }), sig = F ? '' : await PURSE.words(n.text), s = await call('enter', { wallet: addr, sig }); if (!F) keepsake.setItem('w', w.name); came(s); } catch (e) { err(e.status || /connection/.test(e.message) ? e.message : /cannot sign/.test(e.message) ? 'This wallet can’t sign words. Try another one.' : 'The wallet said no. Nothing happened.'); } }
const came = s => { S.you = { wallet: s.wallet, proved: s.proved }; close(); head(); const f = after; after = null; f ? f() : draw1(true); };
// the wallet that will sign must be the one that came in
async function same() { if (F) return; if (PURSE.addr == S.you.wallet) return; const w = PURSE.list().find(w => w.name == keepsake.getItem('w')); if (w) await PURSE.connect(w).catch(() => { }); if (PURSE.addr != S.you.wallet) throw Error('Your wallet is on another account. Switch it to ' + short(S.you.wallet) + ', or connect again.'); }
const sign = async tx => { try { return F ? 'signed' : await PURSE.sign(tx, S.net); } catch { throw Error('You didn’t sign. Nothing was paid.'); } };

/* ---- making ---- */
async function start(id) { if (!S.you.wallet) return connect(() => start(id)); const s = await call('start', id ? { id } : V.at == 'one' && one()?.state == 'open' && !one().parts.some(p => p && mineIs(p.w)) ? { id: V.id } : {}); go({ at: 'make', id: s.id, k: s.k, until: Date.now() + s.left, cards: s.cards, swaps: s.swaps, card: 0 }); }
async function keep() { const { id } = V, s = await call('part', { id, card: V.card }); made.push(id); keepsake.setItem('made', JSON.stringify(made.slice(-60))); S.makes.set(id, s.make); V = { at: 'one', id }; go(V, '/c/' + id); }
const share = async (text, m) => { const url = F ? 'https://example.com/c/' + m.id : location.origin + '/c/' + m.id; try { if (navigator.share && phone) return await navigator.share({ text, url }); } catch (e) { if (e.name == 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast('', 'Link copied. Send it to someone.'); } catch { say(`<h2>Send this link</h2><input readonly value="${esc(url)}" onfocus="this.select()" aria-label="Link"><button class="x" data-do="close">Done</button>`); } };

/* ---- money ---- */
function launch() {
 const m = one(); if (!S.you.wallet || !S.you.proved) return connect(launch, true); const L = devs(m), each = Math.floor(100 / L.length);
 say(`${img(square(m.parts), m.name).replace('<img', '<img class="sq"')}<h2>${esc(m.name)} goes live on Pump.fun.</h2><div class="pay"><div><span>You pay</span><span>0.1 SOL</span></div>${L.map(w => `<div class="s"><span>${mineIs(w) ? 'You' : short(w)}</span><span>${L.length == 1 ? 'all' : L.length == 2 ? 'half' : 'a third'} of the creator fees</span></div>`).join('')}</div><p class="fine">Network costs are included. The split can never be changed. Payments and coins are final.</p><p class="err" hidden></p><button class="go" data-do="approve">${S.open ? 'Sign in your wallet' : 'Launching is off right now'}</button><button class="x" data-do="unlock">Not now</button>`); if (!S.open) D.querySelector('.go').disabled = true;
}
async function approve() { const m = one(), b = D.querySelector('.go'); err(''); b.disabled = true; busy = true; try { await same(); b.textContent = 'Look at your wallet'; const o = await call('launch', { id: m.id }), tx = await sign(o.tx); b.textContent = 'Sending it to Solana'; const s = await call('send', { id: m.id, tx }); S.makes.set(m.id, s.make); close(); busy = false; draw1(); scrollTo(0, 0); } catch (e) { busy = false; call('cancel', { id: m.id }).catch(() => { }); err(e.message); b.disabled = false; b.textContent = 'Try again'; } }
let B = null, qn = 0;
function buy() { const m = one(); if (!S.you.wallet || !S.you.proved) return connect(buy, true); B = { id: m.id, by: 'sol', v: { sol: .1, pct: 1 } }; say(`<h2>Buy a share of $${esc(m.tick)}</h2><div class="row"><button data-by="sol">SOL</button><button data-by="pct">Percent</button></div><div class="amt"><button data-step="-1" aria-label="Less">−</button><b></b><button data-step="1" aria-label="More">+</button></div><p class="big" id="q"></p><p class="fine">You buy it on Pump.fun at today’s price. The price moves, and a memecoin can go to zero. Payments are final.</p><p class="err" hidden></p><button class="go" data-do="take">Sign in your wallet</button><button class="x" data-do="close">Not now</button>`); amount(); }
const STEPS = { sol: [.01, .02, .05, .1, .2, .3, .5, .75, 1, 1.5, 2, 3, 5], pct: [.1, .25, .5, 1, 1.5, 2, 3, 4, 5, 7, 10] }, asked = () => ({ id: B.id, [B.by]: B.v[B.by] });
async function amount(d) { if (d) { const L = STEPS[B.by], i = L.indexOf(B.v[B.by]); B.v[B.by] = L[Math.max(0, Math.min(L.length - 1, i + d))]; } D.querySelectorAll('[data-by]').forEach(b => b.setAttribute('aria-pressed', b.dataset.by == B.by)); D.querySelector('.amt b').textContent = B.by == 'sol' ? B.v.sol + ' SOL' : B.v.pct + '%'; const n = ++qn, q = $('#q'); q.textContent = '…'; try { await new Promise(r => setTimeout(r, 200)); if (n != qn) return; const r = await call('quote', asked()); if (n == qn) q.textContent = B.by == 'sol' ? `About ${pct(r.pct)} of the coin` : `About ${sol(r.lamports)}`; } catch (e) { if (n == qn) { q.textContent = ''; err(e.message); } } }
async function take() { const b = D.querySelector('.go'); err(''); b.disabled = true; try { await same(); const o = await call('buy', asked()); b.textContent = `Sign for ${sol(o.cost)}`; const tx = await sign(o.tx); b.textContent = 'Sending it to Solana'; const s = await call('bought', { n: o.n, tx }); S.makes.set(s.make.id, s.make); close(); draw1(true); toast(square(s.make.parts), `You bought about ${pct(o.pct)} of $${s.make.tick}.`); } catch (e) { err(e.message); b.disabled = false; b.textContent = 'Try again'; } }

/* ---- the clip ---- */
let gif = ''; async function clip() { const m = one(); say(`<h2>Show everyone</h2><p id="cp" class="big">Making your clip…</p>`); const b = await Clips.gif(Clips.reveal(m.parts, m.parts.map(p => p.w ? p.w.slice(0, 4) : 'chance'), m.name, devs(m).length), 4); if (!D.open || !$('#cp')) return; if (gif) URL.revokeObjectURL(gif); gif = URL.createObjectURL(b); D.innerHTML = `<h2>Show everyone</h2><img class="clip" style="margin-inline:auto" src="${gif}" alt="${esc(m.name)}"><p class="fine">${phone ? 'Press and hold to save it.' : 'Right-click to save it.'}</p><button class="go" data-do="link">Send the link</button><button class="x" data-do="close">Done</button>`; B = null; }
const crowd = () => say(`<h2>${S.n > 1 ? S.n + ' people here' : 'Just you here'}</h2><div class="who">${S.people.filter(p => p.w).slice(0, 12).map(p => `<div>${img(face(p.w))}<span>${mineIs(p.w) ? 'You' : short(p.w)}<em>${p.k == null ? 'Looking around' : 'Making ' + a(p.k)}</em></span></div>`).join('')}${(n => n > 0 ? `<div class="none"><i>?</i><span>${n} without a wallet<em>Looking around</em></span></div>` : '')(S.n - S.people.filter(p => p.w).length)}</div>${S.n > 1 ? '' : '<p class="fine">Nobody else needs to be here. Make a part, and it waits for the next person, or finish it by yourself.</p>'}<button class="go" data-do="close">OK</button>`);
const me = () => { const L = [...S.makes.values()].filter(mine).sort((x, y) => y.at - x.at); say(`${img(face(S.you.wallet)).replace('<img', '<img class="sq"')}<h2>${short(S.you.wallet)}</h2><p class="fine">${S.you.proved ? 'Connected.' : 'A Pump.fun address. To launch, connect a wallet like Phantom.'}</p>${L.length ? `<div class="grid">${L.slice(0, 9).map(m => card(m, m.state == 'live' ? 'Live' : m.state == 'done' ? 'Ready to launch' : 'Waiting')).join('')}</div>` : '<p>You haven’t made anything yet.</p>'}<button class="go" data-do="close">OK</button><button class="x" data-do="leave">Disconnect</button>`); };

const does = {
 back: () => V.at == 'make' ? does.drop() : home(), start: () => start(), join: () => start(V.id), home, drop: () => { call('drop', { id: V.id }).catch(() => { }); home(); }, keep, async deal() { const s = await call('deal'); Object.assign(V, { cards: s.cards, swaps: s.swaps, card: 0 }); draw1(true); }, close: () => { after = null; close(); }, connect: () => connect(after), pump, clip, launch, approve, buy, take,
 async finish() { const s = await call('finish', { id: V.id }); S.makes.set(V.id, s.make); draw1(); scrollTo(0, 0); }, invite: () => share(`I made ${a(one().parts.findIndex(p => p && mineIs(p.w)))}. You make the next part. No peeking.`, one()), link: () => share(devs(one()).length > 2 ? `Three people made this. $${one().tick}` : `Look what came out. $${one().tick}`, one()),
 async paste() { const i = $('#addr'), v = i.value.trim(); if (/\s/.test(v) || v.length > 46) { i.value = ''; return err('That looks like a secret. Never paste that anywhere. We didn’t keep it. The public address has 32 to 44 letters and numbers.'); } try { came(await call('address', { wallet: v })); } catch (e) { err(e.message); } },
 unlock() { call('cancel', { id: V.id }).catch(() => { }); close(); }, async leave() { if (!F) PURSE.off(); keepsake.removeItem('w'); await call('leave'); close(); home(); }
};
document.addEventListener('click', async e => {
 const b = e.target.closest('button'); if (!b || b.disabled) return; const q = b.dataset;
 try {
  if (b.id == 'crowd') return crowd(); if (b.id == 'me') return S.you.wallet ? me() : connect();
  if (q.one) { close(); return await openOne(q.one); } if (q.card) { V.card = +q.card; return draw1(true); }
  if (q.w) return await enter((F ? F.wallets : PURSE.list())[+q.w]); if (q.by) { B.by = q.by; return amount(); } if (q.step) return amount(+q.step);
  if (q.do) { const slow = ['start', 'join', 'keep', 'deal', 'finish'].includes(q.do); if (slow) { if (busy) return; busy = true; b.disabled = true; } try { await does[q.do](); } finally { if (slow) { busy = false; b.disabled = false; } } }
 } catch (x) { if (x.status == 401) return connect(() => does[q.do]?.()); trouble(x); }
});
D.addEventListener('click', e => { if (e.target == D) D.querySelector('[data-do=unlock]') ? does.unlock() : does.close(); });
PURSE.onchange = () => { if (D.open && D.querySelector('[data-do=pump]')) connect(after, proof); };
{ const m = /^\/c\/(\w+)/.exec(location.pathname); if (m && !F) V = { at: 'load', id: m[1] }; }
draw1(); if (F) F.live(hear); else { const es = new EventSource('/api/live'); es.onmessage = e => hear(JSON.parse(e.data)); }
if (F) addEventListener('fake-home', home);
