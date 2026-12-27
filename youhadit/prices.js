// Today's prices from DexScreener. Everything here is optional: if it fails, the page still works in SOL.
const WSOL = 'So11111111111111111111111111111111111111112', USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const MIN_POOL = 1000; // dollars in the pool; below this a price means nothing
/** pairs → Map(mint → { usd, symbol, pool }), using each coin's deepest pool. */
export function best(pairs) {
  const out = new Map();
  for (const p of pairs) {
    const mint = p.baseToken?.address, pool = Number(p.liquidity?.usd) || 0, usd = Number(p.priceUsd) || 0;
    if (mint && (!out.has(mint) || pool > out.get(mint).pool)) out.set(mint, { usd, pool, symbol: String(p.baseToken.symbol || '').replace(/[^\w.$-]/g, '').slice(0, 12) });
  }
  return out;
}
/** What the bags could plausibly sell for: never more than half the pool, and nothing if the pool is dead. */
export const value = (bags, px) => bags.reduce((s, b) => { const p = px.get(b.mint); return s + (b.mint === USDC ? b.ui : !p || p.pool < MIN_POOL ? 0 : Math.min(b.ui * p.usd, p.pool / 2)); }, 0);
export async function prices(mints) {
  const all = [...new Set([WSOL, ...mints])].slice(0, 300), groups = [];
  for (let i = 0; i < all.length; i += 30) groups.push(all.slice(i, i + 30));
  const got = await Promise.all(groups.map(async g => {
    const r = await fetch('https://api.dexscreener.com/tokens/v1/solana/' + g.join(','), { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('prices ' + r.status);
    return r.json();
  }));
  const px = best(got.flat()), sol = px.get(WSOL)?.usd;
  if (!sol) throw new Error('no SOL price');
  return { px, sol };
}
