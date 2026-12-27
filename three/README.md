# Three people. One coin.

Each person makes a head, a body or the feet without seeing the rest. When the third part is in, everyone sees it, and any of its makers can launch it on Pump.fun for 0.1 SOL.

- `server/server.js` who is here, what is being made, handing out parts, launching. State lives in one SQLite file in `DATA_DIR`.
- `server/chain.js` Solana. A launch is one transaction (price + coin + equal, permanent split of the creator fees), signed by the person paying. The coin's own signature is added last, by the server, so a creature can't be paid for twice. The server never holds anyone's SOL.
- `daily.js` twelve new parts a day, worked out from the date. `server/news.js` up to three more from the day's news, only with a working `XAI_API_KEY`.
- Cards: the server deals four per person, 84 in 100 common, 15 rare (only made that day), 1 legendary, with two swaps. What others made is never sent to anyone until all three parts are in.
- `season.js` a season a month, by itself: a theme, two materials nobody can be dealt, three moving backgrounds, twenty levels. 40 points a level, only from playing (10 a part, three a day; 15 more for one made with two other people, two a day). Five levels are free, fifteen come with the pass (0.1 SOL, not sold in the last three days). A pass also has one launch in it, where the player pays only Solana's own cost. It never expires and comes back if the launch fails. Everything is visible beforehand and kept for good. An unlocked part can be used once a day.
- Gifts on a live creature go from the sender's wallet straight to its makers' wallets, 10% to `TREASURY`, in one transaction. A payment is written down before it is sent, so it counts exactly once even if the server restarts.
- `fake.js` the clickable preview with pretend money. The server never serves it.

Settings: `TREASURY` (the address that receives the SOL), `SITE_URL`, `DATA_DIR`; optional `RPC_URL` (a paid one is better with many visitors), `XAI_API_KEY`, `NEWS_PARTS=off`.

Once, at the first start, the log shows an address and asks for 0.01 SOL. It pays for a small, frozen address table that lets a launch by several people fit in one transaction. Until then only coins made by one person can launch.

Tests: `npm test` in `server/` (real Pump.fun programs, copied once from mainnet, on a local Solana) and `node test/ui.js solo|trio|wide` (real browser windows) and `node test/sizes.js` (every screen at 22 window sizes).
