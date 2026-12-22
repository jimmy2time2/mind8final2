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

"The Last Computer": in 2126 four AI bots in the last computer on Earth contact the past. They talk to each other on its screen all the time, in a field of lilies. It opens with a call from 2126. The bots talk to you live, each scroll (or swipe, tap, arrow key) is something you do (answer, hold on, look down), and twice you can answer them; what you say changes their replies. "Skip" jumps to the end; the 2126 logo and Story.txt play it again.

Tap the screen, or either key, and you go into the machine: a full-page desktop with files, folders and windows (Chat, Control, Coins, News, Bots, Story and a few jokes). In play SOL, "Chat" (0.1, 5 minutes) talks with the bots; "Control" (1) locks them out for 3 minutes and forces them to turn your ideas into coins. The clock stops while they make one. Every coin becomes a file in the Coins folder: a real news story, three futures with odds, and an 8-bit picture. Two labelled examples are there from the start. The bots also make their own, the first about 2 minutes after someone first pays to enter, then one every 10 minutes while the page is open. Prices and lengths are at the top of `market.js`.

The AI and the news are real when the page is open in Claude; SOL, trading and the Pump.fun launch are simulated. Open `stamp-field/index.html` through any web server; there is no build step.

- `bots.js`: the characters, the world and their idle conversations
- `ai.js`: the prompts for news and chat, the answer reader, and the rehearsal signals
- `prints.js`: turns drawings into 56 by 56 bitmaps
- `market.js`: prices, bonding curve and simulated traders. `ODDS` is the measured share of coins that bloom, so measure it again if you change `P`
- `world.js`: the 3D scene, the computer's screen and the ink shaders
- `wallet.js`: connecting a visitor's own Solana wallet. It reads the public address only. Wallets don't load inside an embedded page (such as a Claude artifact), so this needs the site on its own https address
- `os.js`: the desktop itself: icons, windows and the bar of open windows (press a window's own name to put it away)
- `app.js`: what is on the desktop, chat, control, coin making, camera and saving
