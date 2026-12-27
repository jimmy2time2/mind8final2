import test from 'node:test'; import assert from 'node:assert/strict';
import { isAddress, readTx, story } from './scan.js';
import { best, value } from './prices.js';
const W = '6HpwthSNRiY2ecu7Si2uXko7vVvUqsaCBL4No3FPFyRa', SOL = 'So11111111111111111111111111111111111111112';
const tb = o => Object.entries(o).map(([mint, a]) => ({ owner: W, mint, uiTokenAmount: { uiAmountString: String(a) } }));
const tx = (t, a, b, pre = {}, post = {}, err = null) => readTx({ blockTime: t, transaction: { message: { accountKeys: [{ pubkey: W }] } }, meta: { err, fee: 5000, preBalances: [a * 1e9], postBalances: [b * 1e9], preTokenBalances: tb(pre), postTokenBalances: tb(post) } }, W);
test('addresses', () => { assert(isAddress(W)); assert(isAddress('11111111111111111111111111111111')); assert(!isAddress('hello')); assert(!isAddress(W.slice(0, -3))); assert(!isAddress('0' + W.slice(1))); });
test('peak, buys, sells and stuck deposits', () => {
  const reads = [tx(1, 0, 10), tx(2, 10, 6, {}, { A: 100 }), tx(3, 6, 56, { A: 100 }, {}), tx(4, 56, 36, {}, { B: 5 }), tx(5, 36, 35, {}, { C: 9 }), tx(6, 35, 37, { B: 5 }, {}), tx(7, 37, 30, {}, { D: 1 }, 'failed')];
  const acc = [{ mint: 'A', amount: '0', lamports: 2039280, closable: true }, { mint: 'B', amount: '0', lamports: 2039280, closable: false }, { mint: 'C', amount: '9', lamports: 2039280, closable: true }];
  const s = story(reads, 1, acc, true);
  assert.equal(s.peak, 56); assert.equal(s.peakIndex, 2); assert.equal(s.now, 1); assert.equal(s.empty, 1); assert.equal(s.stuck, 0.00203928); assert.equal(s.holding, 1);
  assert.equal(s.coins.bought, 3); assert.equal(s.coins.neverSold, 1); assert.equal(s.coins.won, 1); assert.equal(s.coins.lost, 1);
  assert.equal(s.coins.worst.mint, 'B'); assert(Math.abs(s.coins.worst.in - 20) < 1e-4); assert(Math.abs(s.coins.worst.out - 2) < 1e-4);
});
test('wrapped SOL counts as SOL', () => { const r = tx(1, 5, 4, {}, { [SOL]: 1 }); assert(Math.abs(r.sol) < 1e-4); assert.equal(story([r], 5, [], true).peak, 5); });
test('no coin claims when history is partial', () => assert.equal(story([tx(1, 0, 1)], 1, [], false).coins, undefined));
test('bags are valued by the deepest pool and capped by it', () => {
  const px = best([{ baseToken: { address: 'A', symbol: 'a<b>' }, priceUsd: '9', liquidity: { usd: 10 } }, { baseToken: { address: 'A', symbol: 'a<b>' }, priceUsd: '2', liquidity: { usd: 5000 } }, { baseToken: { address: 'B' }, priceUsd: '100', liquidity: { usd: 20 } }]);
  assert.equal(px.get('A').usd, 2); assert.equal(px.get('A').symbol, 'ab'); assert.equal(value([{ mint: 'A', ui: 10 }, { mint: 'B', ui: 10 }], px), 20); assert.equal(value([{ mint: 'A', ui: 1e6 }], px), 2500);
});
