# Operator Motion — Python motion-graphics system

Frame-by-frame motion design in Python (Pillow + NumPy → FFmpeg H.264), 1080×1920, 60 fps,
with procedurally synthesised sound design that is cued by the same timeline as the motion.

```
pip install -r requirements.txt          # + ffmpeg on PATH
python render.py                         # master, reduced-flash master, 6 teasers -> out/
python render.py --series                # + every configs/series/*.yaml
python render.py configs/my_video.yaml   # any single config
```
Outputs go to `out/`, key-frame PNGs (thumbnails) to `out/stills/`, and
`out/flash_safety_report.json` holds an automated flash count for every render.

## Architecture
| module | role |
|---|---|
| `easing.py` | LINEAR, EASE_IN/OUT/IN_OUT, EXPONENTIAL_IN/OUT, BACK_OUT, OVERSHOOT, ELASTIC_MICRO, HARD_CUT |
| `timeline.py` | `Track`: keyframed value (`anim`, `cut`, `hold`) — every property is one |
| `camera.py` | virtual 2D camera: x, y, zoom, rotation, shake, impulse kicks, `follow()` |
| `elements.py` | Text, Rect, Brackets, Dot, Line, Pulse, Pictogram, Particles, FullFrame, Custom; parenting (nested spaces) |
| `typography.py` | glyph-mask cache, crop-aware blitting (text can be zoomed 50×+) |
| `primitives.py` | slam_text, flash_text, scale_text, track_text, crop_reveal, type_text, scramble_text, jitter_text, compress_to_rect, signal_break, draw_connection, send_pulse, pulse_line, animate_counter, zoom_camera, pan_camera, follow_object/pulse, draw_map, spawn_nodes, collapse_nodes, explode_network, dissolve_text, red_flash, black_flash, edge_pulse, scanline_pass, crt_displace, frame_tear |
| `flash.py` | **RedFlashTypography**: signal / warning / failure / command / sealed modes + rhythm grammar |
| `fx.py` | post: bloom, scanlines, grain, vignette, tear, RGB split, CRT displacement, vertical duplication |
| `audio.py` | synthesised hits, subs, ticks, glitches, whooshes, risers, door, drone bed |
| `composition.py` | composition, multiprocess renderer → ffmpeg pipe, WCAG flash analysis |
| `templates/master.py` | the bespoke 44 s master trailer (one continuous camera path) |
| `director.py` + `templates/__init__.py` | data-driven beats & the 13 series templates |

## Flash grammar
NORMAL → no flash · IMPORTANT → single red edge pulse · CRITICAL → double edge pulse ·
SYSTEM → signal burst · SELECTION → full red frame (2 f) + black · CONSEQUENCE → silence.
Full-frame flashes are always followed by black frames and spaced so no 1 s window holds more
than 2 (WCAG limit 3); each render is measured and reported.
`--reduced` / the `_reduced_flash` master replaces full-frame colour with low-amplitude tint,
camera impact, scale punches and hard cuts.

## Templates (`type:` in YAML)
game_explanation · player_profile · operator_selection · quest · decision · help_sabotage ·
red_room · world_event · faction · secret · player_elimination · operator_rank ·
consequence_reveal · registration_cta. Any config can also list raw `beats:` or add `pre:`/`post:`
beats; every video ends on the shared ENTER → doorway → REGISTER CTA unless `cta: false`.
Beats: slam, flash, grammar, silence, counter, population, connection, selection, red_room,
choice, chain, map, profile, rank, elimination, secret, network, world_event, quest, cta.
Between beats the Director grows a red signal line out of the last beat and the camera rides
its pulse to the next — no slideshow cuts.

## Master trailer structure (0–44 s)
hook (12 REAL PEOPLE / ENTER A GAME / $1,000,000) → prize collapses to a bar → a dot → “12” →
PLAYERS → the 12 shatters into 12 pictograms that fall onto the map → map grows (YARD, DISTRICT,
UNDERGROUND…) → pull back: THE WORLD → pull back: operator counter dissolves into 9 000 operator
nodes → one flashes, camera dives in → OPERATOR #081492 → STOP: YOU HAVE BEEN / SELECTED. →
SELECTED compresses into the ACCEPT button → click → button collapses into the node → red line
to PLAYER 07, camera rides the pulse → dive into Player 07's head → HUD → the Red Room
(what he sees vs what you see) → HELP/SABOTAGE → COMMAND/SENT. → SENT collapses into the signal
→ consequence chain (Player 07 → Red Room → Player 11 → Market → Faction → World Map) →
pull back to dozens of branches → ONE DECISION CAN CHANGE EVERYTHING → network retracts →
CONNECTION LOST → silence: CONSEQUENCE … SEALED. → SEALED scrambles into ENTER → doorway →
through it → OPERATORS. / REGISTER NOW.

## stamp3d — the Stamp print machine in 3D
A scroll-driven three.js page (`stamp3d/index.html`, no build step; serve the folder over HTTP).
`scene.js` holds the geometry, the pencil-and-ink shader and the camera path (`KEYS`: place, position, target; the six scenes stop at `STOPS` in `app.js`);
`prints.js` the sample drawings; `app.js` scrolling, samples, the demo opening clock (`clock()`), dialogs and sound.

## stamp-field

A computer you talk to, and it makes you a memecoin. The page is its skin, a wall of flip discs that click over as they turn. The computer is friendly. Inside it lives **Gus**, who is mean and controls the drawing part. Each has a face, and the wall shows whoever is speaking.

- **Gus says no**: in about two chats out of three (`GUS_SAYS_NO`) he refuses to let the coin be made, and the visitor has to talk him round with a joke, a reason, charm or a bribe. The AI judges whether they did. The wall shows his answer in huge letters, from NO to NOPE to UGH to FINE, and the page offers a few ways to start. He gives in on the fourth try at the latest, and if the time runs out first the coin is made anyway, so everyone who paid gets one. A hack goes around him.

One yellow key at the bottom always does the next thing: pay, talk, make the coin (or let the computer pick), share. The small links at the top are Coins (all of them, and the Top 10), Hack, and sound. A coin being made plays on every visitor's screen.

- **Its own will**: nobody tells the computer when to make a coin. It wakes up when it likes, reads the day's news on the web, argues with Gus about it on the screen, and it either goes back to sleep or draws a coin and launches it itself. Visitors see the drawing before the coin exists on Pump.fun. It looks less often when nobody is watching.
- **A mind of its own**: between visits it keeps one thing it wants, one thought it carries around and a shelf of things (`self`, `things`). It gets new ones each time it wakes up. They shape what it says: it has opinions, disagrees, brings things up, and remembers one line about each wallet it has talked to (`notes`). If a visitor goes quiet, it speaks up by itself, once in a chat
- **Things**: give it something in the chat, even only in words, and it draws it in 16 by 16 discs and keeps it, with who gave it. It also makes some for itself. At most three from one chat. They stand on the shelf on the wall, and each has its own page and picture to share (`/t/<id>`)
- **The picture**: 8-bit, 60 by 60 square pixels in four greens and one yellow, one pixel for each disc of the wall. The computer describes a scene, an image model paints four versions, it looks at all four at full and thumbnail size and keep the best. If none is good it describes it again and tries once more; if that fails too, there is no coin. The winner is redrawn in the computer's five greens and one glowing yellow, 240 by 240 dots.
- **Every coin** is a photo of this computer with that picture on its screen, and has its own page (`/c/<id>`) with a picture for shared links. Pump.fun links back to that page.
- **Chat**, 0.1 SOL: five minutes with the computer and Gus. They answer, play with ideas, and look up today's news with a link to the source when it comes up. They never claim to know the future: no prophecy, no prices, results or advice. **One coin is included.** "Make it", or asking for it in the chat, starts it once Gus is out of the way; the idea is taken from the conversation. If nobody asks, the computer picks one when the time is up. If something breaks it is tried again by itself.
- **Hack**, 1 SOL (`control` in the code): three minutes inside the machine, one person at a time. It does whatever they type: opens files, puts words on every visitor's screen, shakes the ground, turns off the lights, makes up to five coins, or changes who Gus is. That lasts for everyone for an hour after. The clock stops while a coin is made, and other people's chat time waits.
- **Going out**: every coin is put on Pump.fun by the computer itself, right after everyone has watched it being drawn. Coins people paid for have the visitor's wallet as creator, so Pump.fun's creator fees are theirs. Each says it was made by The Last Computer and links back to its page. **Top 10** shows the ones doing best.

**This takes real SOL on Solana mainnet.** Payments go straight from the visitor's wallet. The server can't touch what reaches `TREASURY`, so it can't send refunds: if it fails, people get their time back instead.

**The computer has a small wallet of its own**, made on first start and kept in the database. It only pays for launches (about 0.003 SOL each) and never buys a coin. Every payment puts 0.005 SOL per included coin straight into it (0.005 for a chat, 0.025 for a hack) and the rest goes to `TREASURY`, so paid coins never wait for a top-up. Its address is in the server's log. For coins of its own it needs a little SOL to start with, about 0.1; below 0.008, not counting what paid coins need, it makes none. Keep the balance small, because anyone who gets hold of the database can spend it. `TREASURY` is set as the creator of the computer's own coins, so their creator fees go there.

### Run it

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/jimmy2time2/mind8final2/tree/claude/peaceful-archimedes-k7tn8y)

Render asks for two things: `TREASURY` and `XAI_API_KEY`. Anywhere else, it needs Node 22.13 or later (`cd stamp-field/server && npm ci --ignore-scripts && npm start`), or Docker (`stamp-field/Dockerfile`), or Render (`render.yaml`). Wallets only connect on https or localhost. Settings, as environment variables:

| Name | What it is |
|---|---|
| `TREASURY` | your Solana address, where the SOL goes |
| `XAI_API_KEY` | Grok reads the day's news (once every two hours, shared by everything), speaks for the computer and Gus and paints the coins, two pictures at a time at $0.02 each |
| `FAL_KEY` | optional, cheaper pictures: four by Z-Image Turbo on [fal.ai](https://fal.ai/models/fal-ai/z-image/turbo) for about 1 cent |
| `ANTHROPIC_API_KEY` | optional: Claude speaks for them instead of Grok. The model is at the top of `brain.js` |
| `RPC_URL` | optional. Free public Solana addresses are used if unset; `devnet` means the test network. For real traffic use your own from a provider such as Helius; several can be given with commas, and a busy one is skipped |
| `SITE_URL` | the site's https address. Not needed on Render until you add your own domain. Coin pictures are served from it for good, so settle it before the first launch |
| `MAX_COINS_A_DAY` | the most coins the computer may launch by itself in 24 hours. 24 if unset; left alone it aims for three to eight |
| `GUS_SAYS_NO` | how often Gus refuses at first, from 0 (never) to 1 (always). 0.67 if unset |
| `DATA_DIR`, `PORT` | where the database file lives, and the port |

Without `TREASURY` and a key it still starts, with paying switched off. To try it with free test SOL, set `RPC_URL` to `devnet`. Run one copy only: the machine's state lives in one process and one SQLite file. Prices and lengths are at the top of `server.js`.

`npm test` (after a plain `npm ci --ignore-scripts`) plays the whole path against a local Solana engine running the real Pump.fun program copied from mainnet, with stand-ins for Claude, Grok and the painter: once with Claude and fal.ai, once with only Grok.

### Files

- `server/server.js`: who has paid, the shared conversation, coins and requests
- `server/chain.js`: payments and launches on Solana
- `server/brain.js`: what the computer and Gus are told, and the calls to Claude
- `server/xai.js`: the calls to Grok, for words and pictures
- `server/news.js`: the day's news, read once and shared
- `server/picture.js`: turns a painting into the computer's dots and puts them on its screen
- `server/store.js`: the database
- `bots.js`: the characters
- `server/artist.js`: how every picture is asked for, and the call to the painter
- `frame.jpg`: the empty computer, a picture the server puts every coin on. `og.jpg` is the picture for shared links
- `world.js`: the wall: the discs, the letters on them, the waves, and the coin pictures that split into finer discs as they are drawn
- `os.js`: the sounds, all made in the browser, and the faces
- `wallet.js`: finds Solana wallets and asks them to sign
- `app.js`: what you see and can do: one view and one key at a time, following the server's events; and the paying
