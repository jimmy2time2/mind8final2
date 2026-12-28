# API
JSON in, JSON out. Errors are `{ "error": "plain words" }`. Signed-in calls use the `cp` cookie. POST needs `content-type: application/json` and the same origin.

## Read: `GET /api/x/…`
| Call | Gives |
|---|---|
| `world` | all creatures (slim), news, battles, rules, fees |
| `creature?id=` | one creature in full: life story, trades, holders. Adds the coin if it's new |
| `bars?id=&iv=` | price history. `iv`: 1m 5m 15m 1h 4h 1d All. Rows: time, open, high, low, close, volume, holders, pool |
| `wallet?id=` | coins a wallet holds and what selling them would roughly bring |
| `quote?id=&side=1/-1&amt=&slip=` | a real price from Jupiter, good for 45 seconds |
| `events?since=&ids=` | what happened while you were away, up to 7 days |
| `posts?id=` | chat of a creature, or of `fight-…` |
| `user?name=`, `me`, `order?id=`, `admin` | a person, yourself, a sheet order, the owner dashboard |

## Do: `POST /api/x/…`
| Call | Body |
|---|---|
| `auth/start`, `auth/finish`, `auth/out` | `{wallet}`, then `{nonce, signature}` (base64). One-time code, 5 minutes |
| `swap` | `{key}` from a quote. Gives an unsigned transaction for the wallet |
| `trade` | `{sig, id, key}`. Answers `waiting`, `failed` or `done`, read from the chain |
| `hatch`, `pay/hatch`, `claim` | `{look, name, genome, about, links}`, `{code, wallet}`, `{code, mint}` |
| `launch`, `send` | `{code, wallet, mint}`, then `{code, mint, tx}` signed by the wallet and the coin's one-time key |
| `sheet` | `{ids, to?}`. Gives a transaction, or `paid` |
| `me`, `follow`, `flower`, `battle`, `cheer`, `imagine` | profile, `{kind,id,on}`, `{id}`, `{kind,id}`, `{id,c}`, `{text}` |
| `post`, `like`, `vote`, `pin`, `unpost`, `report` | chat |
| `admin` | `{do}`: report, ban, role, rule, sheet, fee. Every change is logged. Nothing here can touch prices or trades |

## Live stream: `GET /api/live?c=<coin>`
Server-sent events. Each message has one of: `c` (creatures that changed), `e` (something happened), `f` (battles), `p` (a chat got a message). Single trades are only sent to people watching that coin.

## Pages
`/p/<coin>` a creature, `/card/<coin>.png` its picture, `/embed/<coin>` for other websites, `/practice` the practice world, `/healthz`.

Quotes, `swap`, `trade`, `launch` and `send` answer 403 unless the owner sets `TRADING=on` or `LAUNCHING=on`.
