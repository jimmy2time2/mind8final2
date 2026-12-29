# Three people. One coin.

Each person makes a head, a body or the feet without seeing the rest. When the third part is in, everyone sees it, and any of its makers can launch it on Pump.fun for 0.1 SOL.

- `server/server.js` who is here, what is being made, handing out parts, launching. State lives in one SQLite file in `DATA_DIR`.
- `server/chain.js` Solana. A launch is one transaction (price + coin + a permanent split of the creator fees: 90% in equal parts for the makers, 10% for `TREASURY`, set by `P.FEE_CUT` in `season.js`), signed by the person paying. The coin's own signature is added last, by the server, so a creature can't be paid for twice. The server never holds anyone's SOL.
- `daily.js` twelve new parts a day, worked out from the date. `server/news.js` up to three more from the day's news, only with a working `XAI_API_KEY`.
- Cards: the server deals four per person, 84 in 100 common, 15 rare (only made that day), 1 legendary, with two swaps. What others made is never sent to anyone until all three parts are in.
- `season.js` a season a month, by itself: a theme, two materials nobody can be dealt, three moving backgrounds, twenty levels. 40 points a level, only from playing (10 a part, three a day; 15 more for one made with two other people, two a day). Five levels are free, fifteen come with the pass (0.1 SOL, not sold in the last three days). A pass also has one launch in it, where the player pays only Solana's own cost. It never expires and comes back if the launch fails. Everything is visible beforehand and kept for good. An unlocked part can be used once a day.
- Gifts on a live creature go from the sender's wallet straight to its makers' wallets, 10% to `TREASURY`, in one transaction. A payment is written down before it is sent, so it counts exactly once even if the server restarts.
- `shop.js` the shop: twelve sets (three parts and a background), eight in materials sold nowhere else and four drawn legends (`LEGENDS`: a type everybody knows, never a real person). Three sets a week, the same three for everyone, and four single things a day; it changes at midnight UTC and everything comes back within eight weeks. A part 0.05 SOL, a background 0.07, a set 0.15 minus what you already own, all to `TREASURY`. Only looks: they count as common cards, give no points, and can't be sold. To add a set, add a line to `SETS`; and its name to `IDS`, which changes which ones are on show.
- `RESERVE` holds twelve more sets, one behind each of the first twelve (same order as `IDS`). When a set sells out or is taken out, its reserve is in the shop at once; nothing else moves (`cast` in `shop.js`). When both are gone, that place shows any other set that's still to be had. Keep adding new ones: 24 sets are 2,400 places.
- At most 100 people ever get parts of one character (`P.shop.MOST`; `full` in `server.js`). The number left is always the real one, a payment on its way holds its place, and buyers can always complete their set. Don't raise it later: people were told it's final.
- Nobody can launch a shop character whole. Its parts go into creatures as often as its owner likes, but `copy` in `server.js` refuses a creature whose three parts come from one set, or that already exists.
- Trends: `TREND` in `shop.js` holds sets drawn by hand for something viral, with their own dates. `server/trends.js` drafts more with Grok (X and web search), one every two days at most, never more than two waiting. A draft is only a list of shapes, checked, and refused if a name comes near the real thing. Nothing is sold until the owner, signed in with the `TREASURY` wallet, says yes on the shop page; then it stays seven days. The owner can take any trending set out at once, and buyers keep what they have. `TRENDS=off` stops the drafts.
- Real celebrities exist only in `fake.js`, as parody for the school demo with pretend money. The real site never loads that file. Don't move them into `shop.js`: people's names and looks can't be sold without their permission.
- `game.js` the game around it, worked out from the parts people really made: 106 cards that go up five levels when used (1, 3, 6, 10, 15 copies; rare counts 2, legendary 5; from level 3 a part brings sparks to the creature), 26 combos of parts that fit together, three quests a day (5 points each, 5 for each new combo in a season). None of it can be bought and none of it changes the odds. `/top` lists the most points of the season.
- `coin.js` the live coin in 3D, built from `tools/coin.src.js` with three.js (MIT, credit kept in the file); the command is on its first lines. It is only loaded once a coin is live, and the flat picture stays where 3D doesn't work or motion is switched off.
- Look: a mobile game in our own world. White letters with a dark edge, glossy buttons (orange is the main one), framed boxes, and a giant coin going down behind the creature (`room` in `game.js`). Every place has its own colour (`data-at`); boxes, tiles and bars mix themselves from it. All space and type comes from one set of steps at the top of the style sheet (`--s`, `--t`, `--p`, `--f0`…); screen sizes only change those steps. Orange is the one main action and the page you are on, the second colour is a choice, dark is information. Red means something to do, and art pixels always have a whole-number size.
- Your character: three looks per wallet, made of cards that wallet has used (`look` in `server.js`, table `looks`). It needs a signed-in wallet, and it's the face everyone sees.
- Stars: after level 5 (15 uses) a card gets a star at 25 uses and every 10 after that, five at most (`star` in `game.js`).
- `sound.js` short sounds made in the browser; can be switched off behind your own picture at the top.
- Creator fees collect on Solana. When enough is waiting, a coin's makers (and the `TREASURY` wallet, on any coin) see a button on its page that has Pump.fun send everyone their part at once.
- `fake.js` the clickable preview with pretend money. The server never serves it.

Settings: `TREASURY` (the address that receives the SOL), `SITE_URL`, `DATA_DIR`; optional `RPC_URL` (a paid one is better with many visitors), `XAI_API_KEY`, `NEWS_PARTS=off`, `DOOR` (a word: while it is set, only people who know it get in; coin pictures and details stay readable for Pump.fun).

Once, at the first start, the log shows an address and asks for 0.01 SOL. It pays for a small, frozen address table that lets a launch fit in one transaction. Until then everything that costs money is switched off.

## A private test with real SOL

1. On Render: New, Blueprint, this repository, this branch, blueprint path `three/render.yaml`. It asks for `TREASURY` (your public address) and `DOOR` (a word you make up).
2. Open Logs. Send 0.01 SOL, once, to the address it prints. A minute later it says the launch table is ready.
3. On a phone, open the site inside the wallet app's own browser, type the word, and use a different wallet from `TREASURY` with about 0.12 SOL.
4. Make a part, finish it, launch it. Check: the coin on Pump.fun, its picture, the 90/10 split, and the SOL in `TREASURY`.

The site is private, the coin is not: a launch is real, public and can't be undone. Its picture and page keep pointing to the address used for the test, so keep that address running.

Tests: `npm test` in `server/` (real Pump.fun programs, copied once from mainnet, on a local Solana) and `node test/ui.js solo|trio|wide` (real browser windows) and `node test/sizes.js` (every screen at 22 window sizes).
