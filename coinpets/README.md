# Coin Pets
Every Solana coin is an 8-bit pet. Its market decides its mood.

- `index.html` the page. Opened as a file it is a pretend preview. Served by `server.js` it is live. `style.css` the look, `app.js` what the page does, `gsap.min.js` the swinging motion (GSAP 3.15.1, unmodified, free under its [standard license](https://gsap.com/standard-license)).
- `engine.js` market numbers in, mood out. `pets.js` pixel art. `card.js` PNG pictures. `live.js` outside data, hatching, payments.
- Run: `node server.js`, then open http://localhost:8080. Test: `node --test`. No packages to install.

| Setting | What it does |
|---|---|
| `RPC_URL` | Your own Solana endpoint. Needed for real traffic, the public one is slow. |
| `PAY_TO` | Your public wallet address. Turns on the hatch fee, paid straight to you. Leave empty for free hatching. |
| `HATCH_SOL` | The hatch fee, 0.05 by default. |
| `DATA_FILE` | Where hatched pets are saved. Must be on a disk that survives restarts. Required with `PAY_TO`. |
| `PUBLIC_URL` | Your site's address, if you use your own domain. |

The server never holds a key, signs anything or trades. Never put a secret phrase or private key in any setting.

## Design credits

The screens were reworked following [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0), [impeccable](https://github.com/pbakaus/impeccable) and [pixelcore](https://github.com/xikhar/pixelcore). Page tints were mixed with [spectral.js](https://github.com/rvanwijnen/spectral.js).
