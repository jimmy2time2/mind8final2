# Coin Pets
Every Solana coin is an 8-bit pet. Its market decides its mood.

- `index.html` the page. Opened as a file it is a pretend preview. Served by `server.js` it is live.
- `engine.js` market numbers in, mood out. `pets.js` pixel art. `lit.js` real light on the toy and pets. `card.js` PNG pictures. `live.js` outside data, hatching, payments.
- Run: `node server.js`, then open http://localhost:8080. Test: `node --test`. No packages to install.

| Setting | What it does |
|---|---|
| `RPC_URL` | Your own Solana endpoint. Needed for real traffic, the public one is slow. |
| `PAY_TO` | Your public wallet address. Turns on the hatch fee, paid straight to you. Leave empty for free hatching. |
| `HATCH_SOL` | The hatch fee, 0.05 by default. |
| `DATA_FILE` | Where hatched pets are saved. Must be on a disk that survives restarts. Required with `PAY_TO`. |
| `PUBLIC_URL` | Your site's address, if you use your own domain. |

The server never holds a key, signs anything or trades. Never put a secret phrase or private key in any setting.
