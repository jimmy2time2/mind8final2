# Checklist
Done means it runs and was tested. "Needs" means the code is there but waits for a key or setting. Not built means exactly that.

## Done
- [x] Living coins: health from 7 weighted parts, smoothing, grace periods, 9 states, death, return, all adjustable
- [x] Buys, sells, streaks, holders, volume and pool changes turn into animations, queued by importance
- [x] 22 personalities, 19 species, 11 stages, 10 families, 11 mutations, 19 homes, day, night, weather, seasons
- [x] 104 moves, over a million distinct creatures
- [x] Create: surprise, parts, describe, code, locks, undo, drafts, stage and mutation preview, birth, certificate
- [x] One-tap launch on pump.fun, create only, with a filter, a test run and a cost limit first. The steps by hand are still there
- [x] 20 spirit sheets: search, wishlist, bundles, gifts, history. Looks only
- [x] Explore: 4 layouts, categories, filters, search by name, address or creator
- [x] Creature page: candles, line, holders, pool, life moments on the chart, risks, trades, genes, family tree
- [x] Trading through Jupiter: quote, fees, slippage, price impact, wallet approval, chain check, Solscan link
- [x] Wallets: Phantom, Solflare, Backpack and any other that supports Wallet Standard. Look-only mode
- [x] Sign-in with one-time codes, sessions, roles, bans, audit log
- [x] Nursery, arena (8 kinds, brackets, replay, no betting), graveyard, memorials, flowers
- [x] Chat, replies, likes, stickers, polls, pins, reports, mute, block, scam and link checks
- [x] Profile, pets' shared room, money page with file export, watching, badges, rankings, news
- [x] Alerts: in the page, by type, quiet hours, price alerts, catch-up when you return, browser pop-ups while open
- [x] Sharing: pictures in 4 shapes, GIF, video, X, Telegram, WhatsApp, embed
- [x] Light, dark, less movement, 4 sound volumes
- [x] Practice world with a test lab, apart from real data
- [x] Owner dashboard: numbers, rules, prices, reports, people, log. It can't change market data
- [x] Database with migrations, live stream, tests

## Needs a setting from you
- [ ] `PAY_TO`: hatch fees and paid sheets. Until then both are free
- [ ] `TRADING` and `LAUNCHING`: both start off, and the server refuses those requests. Turn them on only after a lawyer says yes
- [ ] `FEE_ACCOUNT`: the trading fee, only needed once `TRADING=on`
- [ ] `RPC_URL`: your own Solana connection, before real visitors
- [ ] `GEMINI_API_KEY`: smarter "describe your pet" and pets answering in chat. Built-in rules work without it
- [ ] Hosting. Nothing is online yet

## Tested only with a pretend wallet and chain
- [ ] A real purchase, sale, launch, hatch payment and sheet payment. Real Solana accepted dry runs of a purchase, a launch and a plain payment, with nothing sent. Do each once with a tiny amount before opening

## Not built
- [ ] Email alerts, and alerts when the page is closed
- [ ] Buying your own coin in the same step as launching it. The launch service uses an outside program for that which we couldn't check, so buy right after instead
- [ ] GIF search, photo and fan-art uploads, voice, sheets made by other creators
- [ ] Badges, drafts and price alerts stay on one device
- [ ] Weekly recap is a share picture, not something sent to you
- [ ] Age and country checks. Ask a lawyer which ones you need before you charge fees
- [ ] More than one server at once
