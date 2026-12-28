# Coin Pets
Every coin is alive. Every trade tells a story. Each Solana coin is an 8-bit creature whose real market decides how it feels, grows, mutates, dies and comes back.

## Run it
- Just look: open `index.html`. That's the practice world, all pretend money, with a test lab.
- Live: `npm start`, then http://localhost:8080. Real coins at `/`, the practice world at `/practice`. Needs Node 22.2 or newer. No packages to install.
- Test: `npm test`. It uses a pretend outside world, so it needs no keys or network.

Settings are in `.env.example`. Put them in your host's dashboard. **Never put a private key or secret phrase anywhere.** The server only needs public addresses.

## Put it online
1. On Render, make a Blueprint from this repository. `render.yaml` sets up the server and a disk.
2. Fill in `RPC_URL` (your own Solana connection) and `PAY_TO` (your wallet's public address).
3. Add your wallet to `ADMIN_WALLETS`, open the site, connect, sign in, then Profile, Settings, Owner dashboard.
4. Trading and launching coins inside the site are **off**. Every coin links to pump.fun or DEX Screener instead. Money comes from hatching custom pets and from special looks (`PAY_TO`, `HATCH_SOL`).
   To open them later, set `TRADING=on` or `LAUNCHING=on`. Ask a lawyer first. For the trading fee, also make a wrapped-SOL token account for your wallet and put its address in `FEE_ACCOUNT`.
5. Back up the disk. It holds `pets.json` (paid eggs) and `world.db` (everything else).

One server handles this well. SQLite and the live stream live in one process, so don't run two copies against the same disk.

## What's where
| File | Job |
|---|---|
| `index.html` | the page and the toy |
| `app.js`, `more.js`, `share.js`, `app.css` | every screen, sharing pictures, GIFs and videos |
| `net.js` | live connection: wallets, trades, chat, stream |
| `rules.js` | personalities, genes, health, evolution, arena scoring, moderation. All numbers in `CFG` |
| `life.js` | the life engine, and the pretend world around it |
| `stage.js`, `art2.js`, `pets.js`, `lit.js` | animation, homes, pixel art, toy light |
| `server.js`, `api.js` | web server and everything people can do |
| `keeper.js` | keeps real coins alive from market numbers |
| `live.js` | reads DexScreener, GeckoTerminal and Solana; eggs and payments |
| `db.js`, `migrations/` | SQLite. Add `002_name.sql` for the next change |
| `ai.js` | optional AI with cache, daily limit and safety checks |

See `API.md` for the server's API and `CHECKLIST.md` for what's done and what isn't.
