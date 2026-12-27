// Reads one wallet's public history from Solana. Read-only: it never needs a key, a signature or a connection.
// Free endpoints by default. PublicNode is quick but keeps only recent history and answers "nothing" for older data,
// so lists and signatures never go there, and a transaction it lacks is fetched from the archive instead.
// RPC_URL replaces both with your own endpoint (RPS sets its pace).
const lane = (url, tx, other) => ({ url, tx: { gap: 1000 / tx, at: 0 }, other: other ? { gap: 1000 / other, at: 0 } : null });
const RPCS = process.env.RPC_URL ? process.env.RPC_URL.split(',').map(u => lane(u.trim(), Number(process.env.RPS || 10), Number(process.env.RPS || 10)))
  : [lane('https://solana-rpc.publicnode.com', 12, 0), lane('https://api.mainnet-beta.solana.com', 1, 3)];
const MAX_TX = Number(process.env.MAX_TX || 240);      // transactions opened per wallet
const MAX_PAGES = Number(process.env.MAX_PAGES || 5);  // 1,000 signatures per page
const WORKERS = 16;
const WSOL = 'So11111111111111111111111111111111111111112';
const PROGRAMS = ['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'];
import { prices, value } from './prices.js';
const LAMPORTS = 1e9, DUST = 0.0001, RENT = 0.0025;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const ABC = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function isAddress(s) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false;
  let n = 0n;
  for (const c of s) n = n * 58n + BigInt(ABC.indexOf(c));
  const zeros = s.match(/^1*/)[0].length;
  return zeros + (n ? Math.ceil(n.toString(16).length / 2) : 0) === 32;
}

const TX = { commitment: 'confirmed', encoding: 'jsonParsed', maxSupportedTransactionVersion: 1 };
/** One call, sent to whichever endpoint is free soonest. An endpoint that says "slow down" rests; one that lacks the data is skipped. */
export async function rpc(method, params, tries = 6) {
  let last, lacks = new Set(); const kind = method === 'getTransaction' ? 'tx' : 'other';
  for (let i = 0; i < tries; i++) {
    const open = RPCS.filter(r => r[kind] && !lacks.has(r)); if (!open.length) break;
    // The first endpoint is the quick one: ask it first, and use the others only for what it lacks.
    const ep = open[0], r = ep[kind], wait = Math.max(0, r.at - Date.now());
    r.at = Math.max(r.at, Date.now()) + r.gap;
    if (wait) await sleep(wait);
    try {
      const res = await fetch(ep.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(12000) });
      if (res.status === 429) { r.at = Math.max(r.at, Date.now() + 1000 * Math.min(12, Number(res.headers.get('retry-after')) || 2)); last = new Error('Too many requests'); continue; }
      const j = await res.json();
      if (j.error) { last = new Error(j.error.message || 'RPC error'); lacks.add(ep); continue; }
      if (j.result === null) { last = null; lacks.add(ep); continue; }
      return j.result;
    } catch (e) { last = e; }
  }
  if (last) throw last;
  return null;
}

/** What one transaction did to this wallet: SOL balance after it, and which coins moved. */
export function readTx(tx, wallet) {
  const keys = tx.transaction.message.accountKeys.map(k => k.pubkey), me = keys.indexOf(wallet), m = tx.meta;
  if (!m) return null;
  const tok = list => { const o = {}; for (const b of list || []) if (b.owner === wallet) o[b.mint] = (o[b.mint] || 0) + Number(b.uiTokenAmount.uiAmountString || 0); return o; };
  const pre = tok(m.preTokenBalances), post = tok(m.postTokenBalances);
  const wrapped = WSOL in pre || WSOL in post ? post[WSOL] || 0 : null;
  const native = me < 0 ? null : m.postBalances[me] / LAMPORTS;
  let sol = me < 0 ? 0 : (m.postBalances[me] - m.preBalances[me] + (me === 0 ? m.fee : 0)) / LAMPORTS;
  sol += (post[WSOL] || 0) - (pre[WSOL] || 0);
  const moved = [];
  for (const mint of new Set([...Object.keys(pre), ...Object.keys(post)])) {
    const d = (post[mint] || 0) - (pre[mint] || 0);
    if (mint !== WSOL && d) moved.push([mint, d]);
  }
  return { t: tx.blockTime, native, wrapped, sol, moved, failed: !!m.err };
}

/** Turns the readings, oldest first, into the story. `complete` means every transaction was opened. */
export function story(reads, now, accounts, complete) {
  const pts = []; let native = 0, wrapped = 0;
  const coins = new Map();
  for (const r of reads) {
    if (r.native !== null) native = r.native;
    if (r.wrapped !== null) wrapped = r.wrapped;
    pts.push([r.t, native + wrapped]);
    // One coin moved one way and SOL the other: a plain buy or sell. Anything else is left out, not guessed at.
    if (r.failed || r.moved.length !== 1) continue;
    const [mint, d] = r.moved[0], c = coins.get(mint) || { mint, in: 0, out: 0, buys: 0, sells: 0 };
    if (d > 0 && r.sol < -RENT) { c.in -= r.sol; c.buys++; } else if (d < 0 && r.sol > DUST) { c.out += r.sol; c.sells++; } else continue;
    coins.set(mint, c);
  }
  pts.push([Math.floor(Date.now() / 1000), now]);
  let pi = 0; pts.forEach((p, i) => { if (p[1] > pts[pi][1]) pi = i; });
  const empty = accounts.filter(a => a.amount === '0' && a.closable);
  const out = {
    points: pts, peak: pts[pi][1], peakIndex: pi, now, complete,
    empty: empty.length, stuck: empty.reduce((s, a) => s + a.lamports, 0) / LAMPORTS,
    holding: accounts.filter(a => a.amount !== '0' && a.mint !== WSOL).length,
  };
  if (complete) {
    const bought = [...coins.values()].filter(c => c.buys), held = new Set(accounts.filter(a => a.amount !== '0').map(a => a.mint));
    const closed = bought.filter(c => c.sells && !held.has(c.mint)).map(c => ({ ...c, net: c.out - c.in })).sort((a, b) => a.net - b.net);
    out.coins = { bought: bought.length, neverSold: bought.filter(c => !c.sells).length, spentNeverSold: bought.filter(c => !c.sells).reduce((s, c) => s + c.in, 0),
      won: closed.filter(c => c.net > 0).length, lost: closed.filter(c => c.net < 0).length,
      worst: closed[0]?.net < 0 ? { mint: closed[0].mint, in: closed[0].in, out: closed[0].out } : null };
  }
  return out;
}

export async function scan(wallet, progress = () => {}) {
  const conf = { commitment: 'confirmed' };
  const [bal, ...lists] = await Promise.all([rpc('getBalance', [wallet, conf]),
    ...PROGRAMS.map(programId => rpc('getTokenAccountsByOwner', [wallet, { programId }, { ...conf, encoding: 'jsonParsed' }]))]);
  const accounts = lists.flatMap(l => l.value).map(({ account }) => {
    const i = account.data.parsed.info, fees = (i.extensions || []).find(e => e.extension === 'transferFeeAmount')?.state?.withheldAmount;
    return { mint: i.mint, amount: i.tokenAmount.amount, ui: Number(i.tokenAmount.uiAmountString || 0), lamports: account.lamports,
      closable: (!i.closeAuthority || i.closeAuthority === wallet) && !Number(fees || 0) };
  });
  const now = bal.value / LAMPORTS + accounts.filter(a => a.mint === WSOL).reduce((s, a) => s + a.ui, 0);

  let sigs = [], before, more = true;
  for (let p = 0; p < MAX_PAGES && more; p++) {
    const page = await rpc('getSignaturesForAddress', [wallet, { limit: 1000, ...conf, ...(before && { before }) }]);
    sigs.push(...page); more = page.length === 1000; before = page.at(-1)?.signature;
    progress({ found: sigs.length });
  }
  if (!sigs.length) { if (now > 0 || accounts.length) throw new Error('history missing for a wallet that is in use'); return { empty_wallet: true }; }
  sigs.reverse();
  let pick = sigs;
  if (sigs.length > MAX_TX) pick = Array.from({ length: MAX_TX }, (_, i) => sigs[Math.round(i * (sigs.length - 1) / (MAX_TX - 1))]);

  const got = new Array(pick.length); let next = 0, done = 0, missed = 0;
  const worker = async () => {
    while (next < pick.length) {
      const i = next++;
      try {
        const tx = await rpc('getTransaction', [pick[i].signature, TX]);
        if (tx) got[i] = readTx(tx, wallet); else missed++;
      } catch { missed++; }
      progress({ done: ++done, total: pick.length });
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  if (missed > pick.length * 0.2) throw new Error('Solana is busy');
  const s = story(got.filter(Boolean), now, accounts, !more && pick === sigs && !missed);
  const bags = accounts.filter(a => a.amount !== '0' && a.mint !== WSOL);
  try {
    const { px, sol } = await prices([s.coins?.worst?.mint, ...bags.map(b => b.mint)].filter(Boolean));
    s.solUsd = sol; s.bags = value(bags, px) / sol;
    if (s.coins?.worst) s.coins.worst.symbol = px.get(s.coins.worst.mint)?.symbol || '';
  } catch (e) { console.error('no prices:', e.message); }
  return { ...s, read: pick.length - missed, total: sigs.length, more };
}
