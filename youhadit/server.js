// Serves the page and GET /api/wallet/:address, which streams progress and then the result, one JSON object per line.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { scan, isAddress } from './scan.js';
const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8').replace('<html lang="en">', '<html lang="en" data-live>');
const KEEP = 10 * 60e3, MAX_AT_ONCE = Number(process.env.MAX_SCANS || 2), PER_MIN = 6;
const cache = new Map(), running = new Map(), hits = new Map(); let active = 0;
setInterval(() => { hits.clear(); for (const [k, v] of cache) if (Date.now() - v.at > KEEP) cache.delete(k); }, 60e3).unref();

export const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'no-referrer');
  if (req.method !== 'GET') { res.writeHead(405).end(); return; }
  if (path === '/healthz') { res.end('ok'); return; }
  if (path === '/') { res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('x-frame-options', 'DENY'); res.end(page); return; }
  if (!path.startsWith('/api/wallet/')) { res.writeHead(404).end('Not found'); return; }
  const w = path.slice(12); res.setHeader('content-type', 'application/x-ndjson'); res.setHeader('cache-control', 'no-store'); res.setHeader('x-accel-buffering', 'no');
  const send = o => res.write(JSON.stringify(o) + '\n'), fail = (code, error) => { res.writeHead(code); send({ error }); res.end(); };
  if (!isAddress(w)) return fail(400, 'That isn’t a Solana wallet address.');
  const hit = cache.get(w); if (hit && Date.now() - hit.at < KEEP) { send({ result: hit.r }); return res.end(); }
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), n = (hits.get(ip) || 0) + 1; hits.set(ip, n);
  if (n > PER_MIN) return fail(429, 'That’s a lot of wallets. Wait a minute and try again.');
  let job = running.get(w);
  if (!job) {
    if (active >= MAX_AT_ONCE) return fail(503, 'Lots of people are looking right now. Try again in a minute.');
    active++; job = { to: new Set() }; running.set(w, job);
    job.p = scan(w, x => job.to.forEach(f => f(x))).then(r => { cache.set(w, { r, at: Date.now() }); return r; }).finally(() => { active--; running.delete(w); });
  }
  job.to.add(send); req.on('close', () => job.to.delete(send));
  try { send({ result: await job.p }); } catch (e) { console.error('scan failed:', e.message); send({ error: 'Solana didn’t answer in time. Try again in a minute.' }); }
  res.end();
});
if (process.argv[1] === new URL(import.meta.url).pathname) server.listen(process.env.PORT || 8080, () => console.log('You Had It on port ' + (process.env.PORT || 8080)));
