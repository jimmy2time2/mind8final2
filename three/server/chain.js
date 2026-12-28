// Solana. Nothing here can spend anyone's SOL: people sign with their own wallet.
// A launch is one transaction: the price, the coin and the split of Pump.fun's creator fees: 90% for its makers in equal parts, 10% for the site. All of it happens or none of it.
const { Connection, Keypair, PublicKey, SystemProgram, ComputeBudgetProgram, TransactionMessage, VersionedTransaction, AddressLookupTableProgram } = require('@solana/web3.js');
const { PUMP_SDK, OnlinePumpSdk, bondingCurvePda, getBuyTokenAmountFromSolAmount, newBondingCurve } = require('@pump-fun/pump-sdk'), BN = require('bn.js'), { createHash, createPublicKey, verify } = require('node:crypto');
const GENESIS = { '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d': 'mainnet', 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG': 'devnet' };
const TOKEN22 = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'), ATA = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL');
// some wallets add these to protect their owner. Nothing else may be added to what we asked for
const EXTRA = new Set([ComputeBudgetProgram.programId.toBase58(), 'L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95']);
const wait = ms => new Promise(r => setTimeout(r, ms)), oops = (code, why) => Object.assign(Error(why || code), { code });
const key = s => { try { const k = new PublicKey(s); return typeof s == 'string' && k.toBase58() == s ? k : null; } catch { return null; } };
const kp = s => Keypair.fromSecretKey(Buffer.from(s, 'base64')), b64 = tx => Buffer.from(tx.serialize()).toString('base64');
const ata = (owner, mint) => PublicKey.findProgramAddressSync([owner.toBuffer(), TOKEN22.toBuffer(), mint.toBuffer()], ATA)[0];
// a signature, the way Solana writes it
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', b58 = u => { let n = BigInt('0x' + Buffer.from(u).toString('hex')), s = ''; while (n) { s = B58[Number(n % 58n)] + s; n /= 58n; } for (const b of u) { if (b) break; s = '1' + s; } return s; };
const FREE = { mainnet: 'https://solana-rpc.publicnode.com,https://api.mainnet-beta.solana.com', devnet: 'https://api.devnet.solana.com' };
const SUPPLY = 1e15;// a billion coins with six decimals

module.exports = ({ rpc, kv, setKv, say, treasury, price, cut = .1 }) => {
 const L = (FREE[rpc || 'mainnet'] || rpc).split(',').map(s => s.trim()).filter(Boolean); let at = 0;
 const hop = async (_, o) => { let last; for (let i = 0; i < L.length * 2; i++) { try { const r = await fetch(L[at], { ...o, signal: AbortSignal.timeout(20000) }); if (r.status != 429 && r.status != 403 && r.status < 500) return r; last = r; } catch (e) { last = e; } at = (at + 1) % L.length; if (i >= L.length - 1) await wait(700); } if (last instanceof Error) throw last; return last; };
 const conn = new Connection(L[0], { commitment: 'confirmed', confirmTransactionInitialTimeout: 60000, disableRetryOnRateLimit: true, fetch: hop }), sdk = new OnlinePumpSdk(conn);
 let net = '', global = null, feeConfig = null, globalAt = 0, start = 0, table = null, own = null;
 const fresh = () => { const k = Keypair.generate(); return { pub: k.publicKey.toBase58(), secret: Buffer.from(k.secretKey).toString('base64') }; };
 async function settings() { if (global && Date.now() - globalAt < 6e5) return; global = await sdk.fetchGlobal(); feeConfig = await sdk.fetchFeeConfig().catch(() => null); globalAt = Date.now(); start = Number(global.initialVirtualSolReserves) / Number(global.initialVirtualTokenReserves); if (!(start > 0)) throw Error('Could not read the Pump.fun settings'); }

 /* ---- what a launch is made of ---- */
 // equal parts for the makers, the rest for the site. Whoever pays gets no more than the others
 const split = makers => { const us = Math.round(cut * 1e4), each = Math.floor((1e4 - us) / makers.length), S = new Map(makers.map(m => [m, each])); S.set(treasury, (S.get(treasury) || 0) + 1e4 - each * makers.length); return [...S].filter(([, n]) => n > 0).map(([a, n]) => ({ address: key(a), shareBps: n })); };
 async function launchIxs(c, makers, payer, toUs) {
  const me = key(payer), mint = key(c.mint), out = [];
  if (toUs > 0) out.push(SystemProgram.transfer({ fromPubkey: me, toPubkey: key(treasury), lamports: toUs }));
  out.push(await PUMP_SDK.createV2Instruction({ mint, name: c.name, symbol: c.tick, uri: c.uri, creator: me, user: me, mayhemMode: false }));
  // fixed for good: nobody can change the split afterwards, not even this server
  out.push(await PUMP_SDK.createFeeSharingConfig({ creator: me, mint, pool: null }), await PUMP_SDK.updateFeeShares({ authority: me, mint, currentShareholders: [me], newShareholders: split(makers), bondingCurveComplete: false }));
  return out;
 }
 // the accounts that are the same for every coin live in a small table on Solana, or the transaction would be too long to send
 async function shared() { const once = async () => { const c = { mint: fresh().pub, name: 'a', tick: 'A', uri: 'https://a' }, a = fresh().pub, b = fresh().pub, I = await launchIxs(c, [a, b], a, 1); return new Set(I.flatMap(i => i.keys.map(k => k.pubkey.toBase58()))); }; const [x, y] = [await once(), await once()]; return [...x].filter(k => y.has(k)).sort(); }
 const pack = async (payer, units, ixs, T) => { const h = await conn.getLatestBlockhash('confirmed'); return new VersionedTransaction(new TransactionMessage({ payerKey: key(payer), recentBlockhash: h.blockhash, instructions: [ComputeBudgetProgram.setComputeUnitLimit({ units }), ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 100000 }), ...ixs] }).compileToV0Message(T ? [T] : [])); };
 // made once, paid by the site's own little wallet (about 0.005 SOL). After that the wallet is never needed again
 async function setup() {
  const need = await shared(), id = createHash('sha1').update(need.join()).digest('hex').slice(0, 12), had = kv('table:' + net + ':' + id);
  if (had) { const t = (await conn.getAddressLookupTable(new PublicKey(had))).value; if (t && need.every(k => t.state.addresses.some(a => a.toBase58() == k))) { table = t; return; } }
  own = JSON.parse(kv('own') || 'null'); if (!own) { own = fresh(); setKv('own', JSON.stringify(own)); }
  const me = kp(own.secret); if (await conn.getBalance(me.publicKey) < 8e6) { say('One step left. To switch launching on, send 0.01 SOL, once, to', own.pub); return; }
  const slot = await conn.getSlot('finalized'), [make, addr] = AddressLookupTableProgram.createLookupTable({ authority: me.publicKey, payer: me.publicKey, recentSlot: slot }), add = AddressLookupTableProgram.extendLookupTable({ lookupTable: addr, authority: me.publicKey, payer: me.publicKey, addresses: need.map(k => new PublicKey(k)) });
  // frozen: nobody can change it afterwards, not even this server
  const tx = await pack(own.pub, 60000, [make, add, AddressLookupTableProgram.freezeLookupTable({ lookupTable: addr, authority: me.publicKey })]); tx.sign([me]); await push(tx); setKv('table:' + net + ':' + id, addr.toBase58());
  for (let i = 0; i < 20 && !table; i++) { await wait(1000); const t = (await conn.getAddressLookupTable(addr)).value; if (t?.state.addresses.length == need.length && await conn.getSlot('confirmed') > Number(t.state.lastExtendedSlot) + 1) table = t; } say('Launch table ready:', addr.toBase58());
 }
 async function open() { const g = await conn.getGenesisHash(); net = GENESIS[g] || 'local'; await settings(); await setup().catch(e => say('table:', e.message)); return net; }

 /* ---- sending ---- */
 const names = (m, T) => { const k = m.staticAccountKeys.map(x => x.toBase58()); for (const l of m.addressTableLookups || []) { if (!T || l.accountKey.toBase58() != T.key.toBase58()) throw oops('changed'); } for (const l of m.addressTableLookups || []) for (const i of l.writableIndexes) k.push(T.state.addresses[i].toBase58()); for (const l of m.addressTableLookups || []) for (const i of l.readonlyIndexes) k.push(T.state.addresses[i].toBase58()); return k; };
 // what came back from the wallet must be what we asked for, paid by who we asked, with nothing slipped in
 function check(raw, wallet, ixs, T) {
  let tx; try { if (typeof raw != 'string' || raw.length > 2400) throw 0; tx = VersionedTransaction.deserialize(Buffer.from(raw, 'base64')); } catch { throw oops('changed'); }
  const m = tx.message, k = names(m, T); if (k[0] != wallet || !tx.signatures[0].some(b => b)) throw oops('changed');
  const left = m.compiledInstructions.map(c => [k[c.programIdIndex], Buffer.from(c.data).toString('hex'), c.accountKeyIndexes.map(i => k[i]).join()].join('|'));
  for (const ix of ixs) { const i = left.indexOf([ix.programId.toBase58(), Buffer.from(ix.data).toString('hex'), ix.keys.map(a => a.pubkey.toBase58()).join()].join('|')); if (i < 0) throw oops('changed'); left.splice(i, 1); }
  if (left.some(l => !EXTRA.has(l.split('|')[0]))) throw oops('changed'); return tx;
 }
 const why = (s, d) => oops(/insufficient|"?Custom"?:\s?1\b|0x1\b|debit an account|rent/i.test(s) ? 'poor' : /blockhash/i.test(s) ? 'late' : /signature verif/i.test(s) ? 'changed' : /TooMuchSol|0x1772|6002|slippage/i.test(s) ? 'moved' : d || 'failed', s.slice(0, 400));
 async function push(tx) {
  const raw = tx.serialize(); let sig; try { sig = await conn.sendRawTransaction(raw, { maxRetries: 0, preflightCommitment: 'confirmed' }); } catch (e) { const s = String(e.message) + (e.logs || e.transactionLogs || []).join(' '); if (/Transaction simulation failed|[Bb]lockhash|signature verif/.test(s)) throw why(s); /* no clear answer: it may well have been sent, so look for it */ sig = b58(tx.signatures[0]); }
  for (let i = 0; i < 50; i++) { await wait(1200); const s = (await conn.getSignatureStatuses([sig]).catch(() => null))?.value?.[0]; if (s?.err) throw oops('failed', JSON.stringify(s.err)); if (s && s.confirmationStatus != 'processed') return sig; if (i % 2) conn.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 }).catch(() => { }); } throw oops('slow');
 }
 // tried on Solana without sending it: what would really leave this wallet?
 async function cost(tx, wallet) { const before = await conn.getBalance(key(wallet)), r = (await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: 'base64', addresses: [wallet] } })).value; if (r.err) throw why(JSON.stringify(r.err) + (r.logs || []).join(' ')); return before - r.accounts[0].lamports; }
 const tableFor = () => { if (!table) throw oops('table'); return table; };
 // free addresses only answer for ten accounts at a time
 const many = async K => { const out = []; for (let i = 0; i < K.length; i += 10) out.push(...await conn.getMultipleAccountsInfo(K.slice(i, i + 10))); return out; };
 return {
  open, key, fresh, get net() { return net; }, get table() { return !!table; }, setup: () => table ? null : setup(),
  // with a pass our part is nothing, and only Solana's own cost is left.
  // Otherwise the whole price is `price`. What Solana itself charges comes out of it, and the rest is ours
  async launchTx(c, makers, payer, free) { if (free) { const T = tableFor(), tx = await pack(payer, 700000, await launchIxs(c, makers, payer, 0), T), rent = await cost(tx, payer); return { tx: b64(tx), ours: 0, rent }; } if (await conn.getBalance(key(payer)) < price + 2e6) throw oops('poor'); const T = tableFor(), rent = await cost(await pack(payer, 700000, await launchIxs(c, makers, payer, 1), T), payer) - 1, ours = price - rent; if (ours < 0) throw oops('failed', 'Solana costs more than the price: ' + rent); return { tx: b64(await pack(payer, 700000, await launchIxs(c, makers, payer, ours), T)), ours, rent }; },
  // the coin's own signature goes on last, here. Until then nothing can be sent, so nobody can pay twice
  async launch(c, makers, payer, ours, raw) { const tx = check(raw, payer, await launchIxs(c, makers, payer, ours), tableFor()); tx.sign([kp(c.secret)]); return push(tx); },
  exists: async mint => !!(await conn.getAccountInfo(bondingCurvePda(key(mint)))),
  // how much SOL buys this share of a coin right now, or how big a share this SOL buys
  async quote(mint, { sol, pct }) { await settings(); const a = await conn.getAccountInfo(bondingCurvePda(key(mint))); if (!a) throw oops('failed', 'no curve'); const curve = PUMP_SDK.decodeBondingCurve(a); if (curve.complete) throw oops('done'); const get = l => getBuyTokenAmountFromSolAmount({ global, feeConfig, mintSupply: curve.tokenTotalSupply, bondingCurve: curve, amount: new BN(l), quoteMint: curve.quoteMint });
   let lamports = Math.round((sol || 0) * 1e9); if (pct) { let lo = 0, hi = 2e11; const want = pct / 100 * SUPPLY; for (let i = 0; i < 60; i++) { const m = Math.floor((lo + hi) / 2); Number(get(m)) < want ? lo = m : hi = m; } lamports = hi; } const amount = get(lamports); return { lamports, amount: amount.toString(), pct: Number(amount) / SUPPLY * 100 }; },
  async buyIxs(mint, wallet, q) { const m = key(mint), me = key(wallet), [A, B] = await conn.getMultipleAccountsInfo([bondingCurvePda(m), ata(me, m)]); return PUMP_SDK.buyV2Instructions({ global, bondingCurveAccountInfo: A, bondingCurve: PUMP_SDK.decodeBondingCurve(A), associatedUserAccountInfo: B, mint: m, user: me, amount: new BN(q.amount), quoteAmount: new BN(q.lamports), slippage: 3, tokenProgram: TOKEN22 }); },
  // `ixs` are kept between asking and sending, because the price moves and what was agreed must not
  async buyTx(wallet, ixs) { const tx = await pack(wallet, 300000, ixs), c = await cost(tx, wallet); return { tx: b64(tx), cost: c }; },
  // a payment from one wallet straight to others. The first of them, us, also pays the network's cost, so the price is the whole price
  FEE: 11000, giveIxs: (from, list) => list.map(([to, lamports], i) => SystemProgram.transfer({ fromPubkey: key(from), toPubkey: key(to), lamports: lamports - (i ? 0 : 11000) })),
  async giveTx(wallet, ixs) { const tx = await pack(wallet, 60000, ixs), c = await cost(tx, wallet); return { tx: b64(tx), cost: c }; },
  // `before` hears the signature before anything is sent, so a payment is never lost
  async give(wallet, ixs, raw, before) { const tx = check(raw, wallet, ixs); before(b58(tx.signatures[0])); return push(tx); },
  async status(sig) { const s = (await conn.getSignatureStatuses([sig], { searchTransactionHistory: true })).value[0]; return !s ? '' : s.err ? 'failed' : s.confirmationStatus == 'processed' ? '' : 'paid'; },
  buy: async (wallet, ixs, raw) => push(check(raw, wallet, ixs)),
  // creator fees wait on Solana until somebody asks Pump.fun to hand them out. Anyone may ask, and everyone gets their own part at once
  async fees(mint) { const f = await sdk.getMinimumDistributableFee(key(mint)); return f.canDistribute ? Number(f.distributableFees) : 0; },
  async payoutTx(mint, wallet) { const { instructions: ixs } = await sdk.buildDistributeCreatorFeesInstructions(key(mint), { payer: key(wallet) }), tx = await pack(wallet, 400000, ixs, table); await cost(tx, wallet); return { ixs, tx: b64(tx) }; },
  payout: async (wallet, ixs, raw) => push(check(raw, wallet, ixs, table)),
  curves: async M => (await many(M.map(m => bondingCurvePda(key(m))))).map((a, j) => { try { const b = a && PUMP_SDK.decodeBondingCurve(a), p = b && Number(b.virtualQuoteReserves) / Number(b.virtualTokenReserves); return b ? { mint: M[j], done: b.complete, up: Math.round((p / start - 1) * 100) } : null; } catch { return null; } }),
  // how much of a coin each maker holds, read from Solana. null when it couldn't be read
  held: async pairs => (await many(pairs.map(([w, m]) => ata(key(w), key(m))))).map(a => a && a.data.length >= 72 ? Number(a.data.readBigUInt64LE(64)) / SUPPLY * 100 : 0),
  // did this wallet sign these words? Free, and moves nothing
  signed(wallet, text, sig) { try { const pub = createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), key(wallet).toBuffer()]), format: 'der', type: 'spki' }); return verify(null, Buffer.from(text), pub, Buffer.from(sig, 'base64')); } catch { return false; } },
  check, launchIxs
 };
};
