"""MASTER TRAILER — one continuous information machine.

Spatial plan (world units):
    hook + "12" .............. around (0, 0)
    world map ................ centred on (0, 1700), radius ~2000
    operator field ........... annulus r 2600..14000 around the world
    PLAYER 07's HUD .......... nested *inside* Player 07's head at 1/100 scale
    consequence chain ........ inside the same HUD space, flowing downward
The camera never resets: every act is reached by moving through the last one.
"""
import math
import numpy as np
from ..composition import Composition
from ..camera import View
from ..elements import (Text, Rect, Brackets, Dot, Line, Pictogram, Particles, FullFrame,
                        Custom, RED, DEEP_RED, WHITE, GREY, DIM, BLACK, tint)
from ..easing import (LINEAR, EASE_IN, EASE_OUT, EASE_IN_OUT, EXPONENTIAL_OUT, EXPONENTIAL_IN,
                      BACK_OUT, OVERSHOOT, ELASTIC_MICRO, HARD_CUT)
from ..flash import RedFlashTypography
from ..timeline import Track
from .. import primitives as P

HUD_SCALE = 1 / 100          # the HUD lives inside Player 07's head


def build(cfg, reduced=False):
    c = Composition(cfg.get("name", "master_trailer"), 44.0, cfg.get("fps", 60),
                    reduced_flash=reduced)
    if reduced:
        c.name += "_reduced_flash"
    cam = c.camera
    F = RedFlashTypography(c)
    c.drone.key(0.3, 0.0, HARD_CUT).key(3.0, 0.6, EASE_IN).key(12.3, 1.0, LINEAR)

    # ======================================================================
    # ACT 0 — HOOK (0 - 3.6)   black / tiny sound / red type / flash / $1M
    # ======================================================================
    seed = Dot(r=5, color=RED, start=0.12, end=0.34)
    c.add(seed)
    c.sfx(0.12, "tick", .6, .04, .5)
    h1 = P.slam_text(c, cfg["hook"][0], 0.34, size=168, color=RED, end=1.15, kick=10)
    P.track_text(h1, 0.34, 1.15, 0.03, LINEAR)
    P.red_flash(c, 1.15, 2)
    P.black_flash(c, 1.15 + c.fr(2), 1)
    h2 = P.slam_text(c, cfg["hook"][1], 1.2, size=168, color=WHITE, end=2.05, kick=10)
    P.track_text(h2, 1.2, 2.05, 0.06, EASE_OUT)
    P.red_flash(c, 2.05, 2)
    P.black_flash(c, 2.05 + c.fr(2), 1)
    prize = P.animate_counter(c, 2.1, 0.55, 0, cfg["prize"], fmt="${:,}", size=172,
                              color=WHITE, end=3.32, sound=True)
    prize.scale.cut(2.1, 2.4)
    prize.scale.anim(2.1, 2.3, 1.0, EXPONENTIAL_OUT)
    prize.color.cut(2.65, RED)
    c.sfx(2.65, "sub", .9, 1.0)
    c.camera.kick(2.65, 22, .1)
    P.edge_pulse(c, 2.65)
    cam.move(2.1, 3.3, zoom=1.07, e=LINEAR)
    # $1,000,000 -> collapses into a bar -> into a dot (the first Player)
    bar = P.compress_to_rect(c, prize, 3.3, 0.22, w=930, h=16, color=RED, end=3.85)
    bar.w.anim(3.55, 3.75, 16, EXPONENTIAL_IN)
    dot = Dot(r=8, color=RED, start=3.74, end=3.95)
    dot.scale.key(3.74, 1, HARD_CUT).key(3.88, 2.4, EASE_OUT)
    c.add(dot)
    c.sfx(3.75, "heartbeat", .7, .4)
    cam.move(3.3, 3.9, zoom=1.0, e=EASE_OUT)

    # ======================================================================
    # ACT 1 — PLAYERS (3.9 - 7.6)   12 -> PLAYERS -> 12 pictograms -> map
    # ======================================================================
    n = cfg["players"]["count"]
    twelve = P.slam_text(c, str(n), 3.92, size=900, color=WHITE, from_scale=0.05, dur=0.2,
                         end=5.0, kick=34)
    twelve.y.anim(4.35, 4.65, -330, EXPONENTIAL_OUT)
    twelve.scale.anim(4.35, 4.65, 0.62, EXPONENTIAL_OUT)
    players_w = Text("PLAYERS", size=220, y=520, color=RED, start=4.42, end=5.55, opacity=0)
    players_w.opacity.cut(4.42, 1)
    players_w.y.anim(4.42, 4.62, 170, EXPONENTIAL_OUT)
    players_w.tracking.anim(4.42, 5.4, 0.08, EASE_OUT)
    c.add(players_w)
    c.sfx(4.5, "hit", .9, .3, 1.2)
    P.crop_hide(players_w, 4.98, 5.2)
    # "12" breaks apart into twelve pictograms (they spawn from inside the glyphs)
    t_break = 5.0
    pts = twelve.glyph_points(t_break, n, seed=4)
    twelve.end = t_break
    c.add(Particles(twelve.glyph_points(t_break, 2500, 9),
                    np.array(twelve.glyph_points(t_break, 2500, 9)) + np.random.default_rng(1).normal(0, 160, (2500, 2)),
                    size=4, color=WHITE, start=t_break, end=t_break + .45, p=0))
    c.elements[-1].p.key(t_break, 0, HARD_CUT).key(t_break + .45, 1, EXPONENTIAL_OUT)
    c.elements[-1].opacity.anim(t_break, t_break + .45, 0, EASE_IN)
    c.sfx(t_break, "glitch", .5, .2)
    regions = {k: tuple(v) for k, v in cfg["world"]["regions"].items()}
    names = list(regions)
    # landing spots: 4 Players per first three regions
    rng = np.random.default_rng(12)
    land = []
    for i in range(n):
        rx, ry = regions[names[i % 3]]
        a = rng.random() * 6.283
        land.append((rx + math.cos(a) * (70 + 50 * (i // 3)), ry + 40 + math.sin(a) * 60))
    featured = int(cfg["players"]["featured"]) - 1
    land[featured] = (regions[names[2]][0] + 140, regions[names[2]][1] + 120)
    grid = []
    for i in range(n):
        r_, col = divmod(i, 4)
        gx, gy = (col - 1.5) * 190, -120 + r_ * 230
        pg = Pictogram(h=130, x=float(pts[i][0]), y=float(pts[i][1]), color=WHITE, scale=0.2,
                       start=t_break, width=10)
        pg.anim(t_break, t_break + .4, EXPONENTIAL_OUT, x=gx, y=gy, scale=1.0)
        pg.walk.anim(t_break + .4, 5.6, 1.0, LINEAR)
        # 5.6 -> fall into the world map (staggered, with gravity)
        tf = 5.65 + (i % 4) * 0.05 + (i // 4) * 0.04
        pg.anim(tf, tf + .62, EASE_IN, y=land[i][1])
        pg.anim(tf, tf + .62, EASE_IN_OUT, x=land[i][0], scale=0.42)
        pg.color.cut(tf + .62, RED if i == featured else WHITE)
        c.add(pg)
        c.sfx(tf + .62, "tick", .45, .03, .6 + .05 * i)
        grid.append(pg)
        idl = P.label(c, f"{i + 1:02d}", gx, gy + 95, t_break + .25 + i * .02, size=30,
                      color=GREY, end=tf)
        idl.parent = None
    c.sfx(5.65, "whoosh", .6, .7)
    # camera falls with them, map builds underneath
    cam.move(5.6, 6.35, x=regions[names[0]][0], y=regions[names[0]][1] + 60, zoom=1.0, e=EASE_IN_OUT)
    order = [(names[0], names[1]), (names[1], names[2])]
    map1 = P.draw_map(c, regions, order, 6.3, step=0.42, color=WHITE, line_color=GREY, size=48)
    cam.move(6.35, 6.75, x=regions[names[1]][0], y=regions[names[1]][1], e=EASE_IN_OUT)
    cam.move(6.75, 7.15, x=regions[names[2]][0] + 60, y=regions[names[2]][1], e=EASE_IN_OUT)
    p07 = grid[featured]
    lab07 = P.label(c, f"PLAYER {cfg['players']['featured']}", land[featured][0],
                    land[featured][1] - 70, 6.9, size=26, color=RED)

    # ======================================================================
    # ACT 2 — THE WORLD (7.2 - 8.9)   pull back, map keeps growing
    # ======================================================================
    wc = (0.0, 1700.0)
    cam.move(7.2, 8.6, x=wc[0], y=wc[1], zoom=0.27, e=EASE_IN_OUT)
    c.sfx(7.2, "whoosh", .6, 1.3)
    more = [(names[0], names[3]), (names[1], names[4]), (names[2], names[5]),
            (names[3], names[2])]
    map2 = P.draw_map(c, regions, more, 7.45, step=0.24, color=WHITE, line_color=GREY, size=150)
    for m in (map1, map2):                       # labels stay legible as we pull out
        for nd in m["nodes"].values():
            nd["label"].scale.anim(7.2, 8.6, 3.0 if m is map1 else 1.0, EASE_IN_OUT)
            nd["label"].y.anim(7.2, 8.6, nd["label"].y(0) - (90 if m is map1 else 60), EASE_IN_OUT)
            nd["dot"].scale.anim(7.2, 8.6, 3.0, EASE_IN_OUT)
            # once we are back at street level the map must not shout
            nd["label"].scale.anim(11.3, 12.0, 0.6 if m is map1 else 0.25, EASE_IN)
            nd["dot"].scale.anim(11.3, 12.0, 1.0, EASE_IN)
    ring = Dot(r=2050, ring=True, width=10, x=wc[0], y=wc[1], color=GREY, start=8.1, opacity=0.8)
    ring.scale.key(8.1, 0.92, HARD_CUT).key(8.5, 1.0, EXPONENTIAL_OUT)
    c.add(ring)
    world_t = P.slam_text(c, cfg["world"]["title"], 8.2, x=wc[0], y=wc[1] - 2350, size=520,
                          color=WHITE, end=10.0, kick=12)
    world_t.opacity.anim(8.85, 9.0, 0, EASE_OUT)
    P.edge_pulse(c, 8.2)

    # ======================================================================
    # ACT 3 — OPERATORS (8.9 - 12.0)   counter dissolves into the operator field
    # ======================================================================
    cam.move(8.75, 9.6, zoom=0.068, e=EASE_IN_OUT)
    c.sfx(8.75, "riser", .4, 1.2)
    N = 9000
    rr = np.random.default_rng(3)
    ang = rr.random(N) * 6.283
    rad = 2700 + (rr.random(N) ** 0.75) * 12500
    field_w = np.stack([wc[0] + np.cos(ang) * rad, wc[1] + np.sin(ang) * rad * 1.15], 1)
    op_idx = 0
    op = (3300.0, -1350.0)
    field_w[op_idx] = op
    cnt = P.animate_counter(c, 8.95, 0.95, 0, cfg["operators"]["count"], size=150, color=WHITE,
                            layer="hud", x=540, y=820, end=10.0)
    cnt.scale.cut(8.95, 1.6)
    cnt.scale.anim(8.95, 9.15, 1.0, EXPONENTIAL_OUT)
    ops_w = P.slam_text(c, "OPERATORS", 9.35, x=540, y=990, size=190, color=RED, layer="hud",
                        end=10.0)
    c.sfx(9.9, "sub", .7, .8)
    t_dis = 9.95
    v_end = View(cam, 10.9)
    dst = np.array([v_end.pt(x, y) for x, y in field_w], np.float32)
    P.dissolve_text(c, cnt, t_dis, dst[:6000], dur=0.95, size=3, color=WHITE, end=10.9)
    P.dissolve_text(c, ops_w, t_dis + .05, dst[6000:], dur=0.9, size=3, color=RED, end=10.9)
    field = Particles(field_w, size=3, color=(225, 225, 225), start=10.9, twinkle=0.45,
                      screen_size=True)
    c.add(field)
    lab_f = P.label(c, "OPERATORS ONLINE", 540, 1720, 10.9, size=30, color=GREY, end=11.25)
    lab_f.layer = "hud"
    # one flashes
    field.highlight[op_idx] = hl = Track(0.0)
    hl.key(11.0, 1.0, HARD_CUT).key(11.12, 0.3, EASE_OUT).key(11.2, 1.0, HARD_CUT)
    c.sfx(11.0, "beep", .6, .08, 1.0)
    c.sfx(11.2, "beep", .6, .08, 1.0)
    P.edge_pulse(c, 11.05)
    # camera rapidly pushes into that operator
    cam.move(11.3, 12.0, x=op[0], y=op[1], e=EXPONENTIAL_OUT)
    cam.move(11.3, 12.0, zoom=2.4, e=EXPONENTIAL_IN)
    c.sfx(11.3, "whoosh", .9, .75)
    node = Dot(r=14, color=RED, x=op[0], y=op[1], start=11.6)
    node_ring = Dot(r=34, ring=True, width=3, color=RED, x=op[0], y=op[1], start=11.95)
    node_ring.scale.key(11.95, .3, HARD_CUT).key(12.3, 1, OVERSHOOT)
    c.add(node, node_ring)
    opl, _ = P.type_text(c, f"OPERATOR #{cfg['operators']['selected']}", 11.98, cps=40,
                         x=op[0], y=op[1] + 70, size=34, color=WHITE, end=12.4)
    c.mark("operator", 12.25)

    # ======================================================================
    # ACT 4 — SELECTION (12.35 - 15.9)  STOP. signal flash. SELECTED -> ACCEPT
    # ======================================================================
    dim = FullFrame(start=12.35, end=16.1, color=BLACK, z=500, opacity=0)
    dim.opacity.anim(12.35, 12.45, 0.9, EASE_OUT)
    dim.opacity.anim(15.85, 16.05, 0.0, EASE_IN)
    c.add(dim)
    c.drone.cut(12.35, 0.35)
    sel, t_sel = F.signal(12.4, cfg["selection"]["pre"], cfg["selection"]["word"])
    c.mark("selected", t_sel + .3)
    # SELECTED compresses into a red rectangle -> the ACCEPT button
    t_c = 14.25
    btn = P.compress_to_rect(c, sel, t_c, 0.26, w=760, h=170, color=RED, end=15.95)
    btn.z = 700
    btn.layer = "hud"
    btn_t = Text(cfg["selection"]["button"], size=110, font="heavy", x=540, y=960, color=BLACK,
                 start=t_c + .26, end=15.95, layer="hud", z=701)
    P.crop_reveal(btn_t, t_c + .26, t_c + .45)
    c.add(btn_t)
    need, _ = P.type_text(c, cfg["selection"]["need"], t_c + .3, cps=34, x=540, y=760, size=36,
                          color=WHITE, layer="hud", z=701, end=15.95)
    T0 = cfg["selection"]["timer"]

    def timer_s(tt, t0=t_c + .3):
        return f"00:{max(0, T0 - int(tt - t0)):02d}"
    timer = Text(timer_s, size=64, font="mono", x=540, y=640, color=RED, start=t_c + .3,
                 end=15.95, layer="hud", z=701)
    c.add(timer)
    for k in range(2):
        c.sfx(t_c + .3 + k, "beep", .35, .06, 1.2)
    # cursor travels to ACCEPT and clicks
    cur = Custom(lambda ctx, tt, e: _cursor(ctx, e.pos(tt)), x=880, y=1400, start=t_c + .5,
                 end=15.7, layer="hud", z=720)
    cur.anim(t_c + .6, 15.25, EXPONENTIAL_OUT, x=600, y=990)
    c.add(cur)
    btn.color.cut(15.35, WHITE)
    btn.scale.cut(15.35, 0.94)
    btn.scale.anim(15.35, 15.5, 1.0, BACK_OUT)
    c.sfx(15.35, "click", 1.0, .02)
    c.sfx(15.37, "hit", .7, .3, 1.4)
    P.edge_pulse(c, 15.37)
    # button collapses into the operator's node at screen centre
    btn.anim(15.6, 15.9, EXPONENTIAL_IN, sx=0.02)
    btn.anim(15.75, 15.95, EXPONENTIAL_IN, sy=0.1)
    btn_t.end = 15.62
    timer.end = need.end = 15.62

    # ======================================================================
    # ACT 5 — CONNECTION (15.9 - 17.8)   red line shoots to PLAYER 07
    # ======================================================================
    c.drone.key(16.0, 0.9, EASE_IN)
    target = (land[featured][0], land[featured][1] - 30)
    link = P.draw_connection(c, op, target, 15.95, 1.35, color=RED, width=6, arrow=False,
                             e=EASE_IN_OUT, end=19.0)
    pulse = P.send_pulse(c, link, 15.95, 1.35, e=EASE_IN_OUT, r=18, end=17.35)
    P.follow_pulse(c, pulse, 15.95, 17.3, ramp=0.12)
    cam.move(15.95, 16.55, zoom=0.32, e=EASE_OUT)
    cam.move(16.7, 17.3, zoom=2.0, e=EASE_IN_OUT)
    cam.cut(17.3, x=target[0], y=target[1])
    cam.move(17.3, 17.8, x=land[featured][0], y=land[featured][1] - 20, e=EASE_OUT)
    # Player 07 receives the signal
    p07.color.cut(17.3, WHITE)
    p07.color.anim(17.3, 17.6, RED, EASE_OUT)
    p07.scale.cut(17.3, 0.6)
    p07.scale.anim(17.3, 17.5, 0.42, BACK_OUT)
    c.sfx(17.3, "hit", 1.0)
    c.camera.kick(17.3, 18, .08)
    lab07.end = 17.3
    pl = P.slam_text(c, f"PLAYER {cfg['players']['featured']}", 17.32, x=land[featured][0],
                     y=land[featured][1] - 95, size=56, color=WHITE, end=18.3, kick=0)
    marker = Dot(r=34, ring=True, width=3, x=land[featured][0], y=land[featured][1],
                 color=RED, start=17.32, end=18.3)
    marker.scale.key(17.32, .4, HARD_CUT).key(17.8, 1.6, EXPONENTIAL_OUT)
    marker.opacity.anim(17.32, 17.8, 0, EASE_OUT)
    c.add(marker)

    # ======================================================================
    # ACT 6 — INSIDE PLAYER 07's HUD: THE RED ROOM (17.8 - 21.4)
    # ======================================================================
    head = (land[featured][0], land[featured][1] - 130 * .42 / 2 + 130 * .42 * .13)
    root = Dot(r=0, x=head[0], y=head[1], scale=HUD_SCALE, opacity=1)   # HUD parent
    c.add(root)

    def H(el):
        el.parent = root
        return c.add(el)

    def hud_cam(t0, t1, x, y, k=1.0, e=EASE_IN_OUT):
        cam.move(t0, t1, x=head[0] + x * HUD_SCALE, y=head[1] + y * HUD_SCALE,
                 zoom=k / HUD_SCALE, e=e)

    cam.move(17.85, 18.55, x=head[0], y=head[1], e=EASE_OUT)
    cam.move(17.85, 18.55, zoom=1 / HUD_SCALE, e=EXPONENTIAL_IN)
    c.sfx(17.85, "riser", .5, .7, 2)
    p07.opacity.anim(18.25, 18.42, 0, EASE_IN)
    act1_end = 18.45
    for e in c.elements:
        if e is not root and e.layer == "world" and e.end > act1_end and e.start < 17.85:
            e.end = act1_end
    P.scanline_pass(c, 18.45, .5)
    frame = H(Brackets(w=1000, h=1800, fill=False, width=6, color=GREY, start=18.2))
    frame.scale.key(18.2, 0.5, HARD_CUT).key(18.6, 1.0, EXPONENTIAL_OUT)
    H(Text(f"PLAYER {cfg['players']['featured']} // {cfg['players']['featured_name']}",
           size=34, font="mono", x=-440, y=-850, align="left", color=WHITE, start=18.45))
    lives = H(Text("LIVES 3   KEYS 0", size=28, font="mono_light", x=440, y=-850,
                   align="right", color=GREY, start=18.5))
    rr_cfg = cfg["red_room"]
    H(Text(rr_cfg["player_sees"], size=32, font="mono", x=0, y=-760, color=GREY, start=18.65))
    door1 = H(Rect(w=330, h=500, fill=False, width=6, x=0, y=-420, color=WHITE, start=18.7))
    door1.sy.key(18.7, 0.0, HARD_CUT).key(19.0, 1.0, EXPONENTIAL_OUT)
    q = H(Text("?", size=300, x=0, y=-420, color=GREY, start=19.0))
    q.opacity.key(19.0, 0, HARD_CUT).key(19.15, 1, EASE_OUT)
    H(Text("THE RED ROOM", size=72, x=0, y=-100, color=RED, start=19.05, tracking=.05))
    c.sfx(19.0, "hit", .5, .3, .8)
    hud_cam(18.55, 19.0, 0, -400, 1.25, EASE_OUT)
    # the red line continues downward: camera follows it into the operator's view
    dl = H(Line([(0, -40), (0, 200)], width=5, color=RED, head=0, start=19.4))
    dl.head.anim(19.4, 19.75, 1, EASE_IN_OUT)
    hud_cam(19.4, 19.95, 0, 470, 1.25, EASE_IN_OUT)
    c.sfx(19.4, "whoosh", .4, .5)
    H(Text(rr_cfg["operator_sees"], size=32, font="mono", x=0, y=240, color=RED, start=19.7))
    door2 = H(Rect(w=330, h=500, fill=False, width=6, x=0, y=560, color=RED, start=19.75))
    door2.sy.key(19.75, 0.0, HARD_CUT).key(20.0, 1.0, EXPONENTIAL_OUT)
    P.scanline_pass(c, 19.95, .45, .4)
    items = rr_cfg["contents"]
    for i, (txt, col) in enumerate(items):
        y = 410 + i * 120
        ti = 20.0 + i * .13
        d = H(Dot(r=10, x=-120, y=y, color=RED if col == "red" else WHITE, start=ti, scale=0))
        d.scale.anim(ti, ti + .12, 1, BACK_OUT)
        lb = P.scramble_text(c, txt, ti, .25, x=-100, y=y, size=28, align="left",
                             color=RED if col == "red" else WHITE)
        lb.parent = root
    wire = H(Line([(-150, 730), (150, 730)], width=3, color=RED, head=0, start=20.3, dashed=True))
    wire.head.anim(20.3, 20.6, 1, EASE_OUT)
    hud_cam(20.55, 21.15, 0, 60, 0.82, EASE_IN_OUT)
    cap, _ = P.type_text(c, rr_cfg["caption"], 20.7, cps=40, x=0, y=930, size=30, color=WHITE)
    cap.parent = root
    c.mark("red_room", 21.2)

    # ======================================================================
    # ACT 7 — DECISION (21.3 - 24.6)  warning flash -> options -> COMMAND / SENT.
    # ======================================================================
    F.grammar(21.3, "critical")
    dim2 = FullFrame(start=21.62, end=24.9, color=BLACK, z=500, opacity=0)
    dim2.opacity.anim(21.62, 21.7, 0.93, EASE_OUT)
    c.add(dim2)
    dc = cfg["decision"]
    ea, eb, sl, t_both = F.warning(21.7, dc["a"], dc["b"], size=230)
    oa, _ = P.type_text(c, dc["option_a"], t_both + .25, cps=30, x=540, y=1330,
                        size=40, color=GREY, layer="hud", z=702, end=23.45)
    ob, _ = P.type_text(c, dc["option_b"], t_both + .4, cps=30, x=540, y=1420,
                        size=44, color=RED, layer="hud", z=702, end=23.45)
    hi = Rect(w=560, h=80, x=540, y=1420, color=(70, 0, 6), start=t_both + .95,
              end=23.45, layer="hud", z=701)
    hi.sx.key(t_both + .95, 0, HARD_CUT).key(t_both + 1.1, 1, EXPONENTIAL_OUT)
    c.add(hi)
    c.sfx(t_both + .95, "click", .9, .02)
    P.edge_pulse(c, t_both + 1.0)
    c.sfx(t_both + .3, "heartbeat", .6, .4)
    c.sfx(t_both + .9, "heartbeat", .7, .4)
    for e in (ea, eb, sl):
        e.end = 23.45
    c.mark("help_sabotage", t_both + 1.2)
    sent, t_sent = F.command(23.5, *dc["command"])
    c.mark("command", t_sent + .25)
    # SENT. -> bar -> dot (the dot *is* the signal that starts the chain)
    sbar = P.compress_to_rect(c, sent, 24.5, 0.2, w=700, h=22, color=RED, end=24.92)
    sbar.layer, sbar.z = "hud", 702
    sbar.w.anim(24.68, 24.88, 22, EXPONENTIAL_IN)

    # ======================================================================
    # ACT 8 — CONSEQUENCE PROPAGATION (24.9 - 29.2)
    # ======================================================================
    C0 = (0.0, 1500.0)
    hud_cam(24.6, 24.61, C0[0], C0[1], 1.0, HARD_CUT)          # hidden under the dimmer
    cam.cut(24.62, x=head[0] + C0[0] * HUD_SCALE, y=head[1] + C0[1] * HUD_SCALE,
            zoom=1 / HUD_SCALE)
    offs = [(0, 0), (250, 640), (-230, 1280), (220, 1920), (-210, 2560), (230, 3200), (0, 3840)]
    nodes = [(C0[0] + x, C0[1] + y) for x, y in offs]
    chain_labels = [f"OPERATOR #{cfg['operators']['selected']}"] + [a for a, _ in cfg["consequences"]]
    effects = [None] + [b for _, b in cfg["consequences"]]
    rootdot = H(Dot(r=11, x=nodes[0][0], y=nodes[0][1], color=RED, start=24.88))
    H(Text(chain_labels[0], size=34, font="mono", x=nodes[0][0], y=nodes[0][1] - 60,
           color=WHITE, start=24.9))
    hops = [0.6, 0.52, 0.46, 0.4, 0.34, 0.3]
    react = [0.26, 0.24, 0.22, 0.2, 0.18, 0.16]
    t = 25.0
    chain_lines = []
    for i in range(1, len(nodes)):
        a, b = nodes[i - 1], nodes[i]
        ln = H(Line([a, b], width=5, color=RED, head=0, start=t))
        ln.head.anim(t, t + hops[i - 1], 1, EASE_IN_OUT)
        chain_lines.append(ln)
        pu = P.send_pulse(c, ln, t, hops[i - 1], EASE_IN_OUT, r=14, sound=False)
        pu.layer = "world"
        P.follow_pulse(c, pu, t, t + hops[i - 1] + react[i - 1], ramp=0)
        c.sfx(t, "whoosh", .5, hops[i - 1])
        ta = t + hops[i - 1]
        _node_effect(c, H, i, b, chain_labels[i], effects[i], ta, react[i - 1], cfg)
        t = ta + react[i - 1]
    t_chain_end = t     # ~29.0
    c.mark("consequence", t_chain_end - .1)

    # ---- pull outward: one decision connected to dozens of consequences -----
    mid = (0.0, C0[1] + 1920)
    hud_cam(t_chain_end, t_chain_end + 1.4, mid[0], mid[1], 0.135, EASE_IN_OUT)
    c.sfx(t_chain_end, "riser", .5, 1.4, .7)
    br = np.random.default_rng(21)
    words = ["PLAYER 03", "ALLIANCE", "BETRAYAL", "QUEST", "PRICE", "ROUTE", "PLAYER 09",
             "KEY", "VOTE", "RUMOUR", "PLAYER 02", "LIFE -1", "EXIT", "DEBT", "PLAYER 12",
             "FACTION", "SECRET", "OPERATOR #33190", "MARKET", "PLAYER 05"]
    branch_lines = []
    tb = t_chain_end + .1
    for i, nd in enumerate(nodes):
        k = 7 + (i % 3)
        for j in range(k):
            ang = br.random() * 6.283
            L = 380 + br.random() * 900
            q2 = (nd[0] + math.cos(ang) * L * 1.2, nd[1] + math.sin(ang) * L * .7)
            ts = tb + br.random() * 1.1
            col = RED if br.random() < .35 else (150, 150, 150)
            ln = H(Line([nd, q2], width=4, color=col, head=0, start=ts))
            ln.head.anim(ts, ts + .3, 1, EXPONENTIAL_OUT)
            branch_lines.append(ln)
            H(Dot(r=12, x=q2[0], y=q2[1], color=col, start=ts + .3))
            if br.random() < .55:
                H(Text(words[(i * 7 + j) % len(words)], size=44, font="mono", x=q2[0],
                       y=q2[1] - 40, color=col, start=ts + .3))
                c.sfx(ts + .3, "tick", .2, .02, 1 + br.random())
    # ONE DECISION / CAN CHANGE / EVERYTHING.
    tl = cfg["tagline"]
    vt = View(cam, t_chain_end + 1.45)
    rx, ry = vt.pt(head[0] + nodes[0][0] * HUD_SCALE, head[1] + nodes[0][1] * HUD_SCALE)
    t1 = t_chain_end + 1.45
    one = P.slam_text(c, tl[0], t1, x=540, y=330, size=150, color=WHITE, layer="hud", end=32.95)
    tag_ln = Line([(540, 420), (rx, ry)], width=4, color=WHITE, head=0, start=t1 + .1,
                  end=32.95, layer="hud")
    tag_ln.head.anim(t1 + .1, t1 + .35, 1, EXPONENTIAL_OUT)
    c.add(tag_ln)
    rootdot.scale.cut(t1 + .35, 3.5)
    rootdot.scale.anim(t1 + .35, t1 + .6, 2.2, EASE_OUT)
    l2 = P.slam_text(c, tl[1], t1 + .75, x=540, y=1540, size=125, color=WHITE, layer="hud",
                     end=32.95)
    l3 = P.slam_text(c, tl[2], t1 + 1.05, x=540, y=1715, size=200, color=RED, layer="hud",
                     end=32.95, kick=26)
    F.grammar(t1 + 1.05, "important")
    c.mark("one_decision", t1 + 1.5)
    # everything retracts into the root as the signal fails
    for ln in branch_lines + chain_lines:
        ln.tail.anim(32.6, 33.05, 1, EXPONENTIAL_IN)
    for e in (one, l2, l3):
        P.crop_hide(e, 32.6, 32.9)
    hud_cam(32.55, 33.1, nodes[0][0], nodes[0][1], 1.6, EXPONENTIAL_IN)
    c.sfx(32.55, "whoosh", .7, .5)
    for e in c.elements:
        if e.parent is root and e.end > 33.1:
            e.end = 33.1

    # ======================================================================
    # ACT 9 — FAILURE -> SEALED (33.1 - 38.0)
    # ======================================================================
    F.failure(33.15, cfg["failure"])
    s1, s2, t_seal = F.sealed(34.55, *cfg["sealed"])
    c.mark("sealed", t_seal + .6)

    # ======================================================================
    # ACT 10 — CTA (38.0 - 44.0)  SEALED. -> ENTER -> doorway -> inside
    # ======================================================================
    cc = cfg["cta"]
    tE = 38.05
    s1.end = tE
    s2.end = tE
    enter = Text(_scramble_to(cfg["sealed"][1], cc["enter"], tE, .3), size=72, font="mono",
                 x=540, y=1000, color=RED, start=tE, layer="hud", end=39.0)
    enter.scale.anim(tE + .25, tE + .45, 3.4, EXPONENTIAL_OUT)
    enter.color.cut(tE + .3, WHITE)
    c.add(enter)
    c.sfx(tE, "data", .4, .3)
    c.sfx(tE + .3, "hit", .9)
    c.drone.key(tE + .3, 0.5, EASE_IN)
    door = Rect(w=520, h=140, fill=False, width=7, x=540, y=1000, color=WHITE, start=38.6,
                layer="hud", z=10)
    door.anim(38.6, 38.9, BACK_OUT, w=440, h=760)
    door.y.anim(38.6, 38.9, 960, BACK_OUT)
    enter.tracking.anim(38.6, 38.95, .5, EXPONENTIAL_OUT)
    enter.opacity.anim(38.6, 38.95, 0, EASE_OUT)
    c.add(door)
    c.sfx(38.6, "door", .7, .8)
    # camera passes through the doorway (HUD zoom about the door centre)
    door.scale.anim(39.05, 39.75, 16, EXPONENTIAL_IN)
    door.end = 39.75
    c.sfx(39.05, "whoosh", 1.0, .7)
    inside = []
    s0 = 1 / 16

    def inner(el, t_on):
        el.start = t_on
        y0 = el.y(0)
        el.y.key(39.05, 960 + (y0 - 960) * s0, HARD_CUT).key(39.75, y0, EXPONENTIAL_IN)
        el.scale.key(39.05, s0, HARD_CUT).key(39.75, 1.0, EXPONENTIAL_IN)
        inside.append(c.add(el))
        return el
    bgp = np.random.default_rng(8).random((1400, 2)) * [1080, 1920]
    stars = Particles(bgp, size=2, color=(90, 90, 90), layer="hud", twinkle=.8, start=39.75,
                      screen_size=True)
    c.add(stars)
    inner(Text(cc["line1"], size=118, x=540, y=820, color=WHITE, layer="hud"), 39.05)
    big = inner(Text(cc["line2"], size=250, x=540, y=1010, color=RED, layer="hud"), 39.05)
    acc, _ = P.type_text(c, cc["access"], 39.8, cps=36, x=540, y=600, size=34, color=RED,
                         layer="hud")
    sub = P.scramble_text(c, cc["line3"], 40.25, .4, x=540, y=1190, size=34, color=GREY,
                          layer="hud")
    F.grammar(39.8, "important")
    reg = Rect(w=640, h=140, x=540, y=1420, color=RED, start=40.7, layer="hud")
    reg.sx.key(40.7, 0, HARD_CUT).key(40.95, 1, EXPONENTIAL_OUT)
    reg_t = Text(cc["button"], size=78, font="heavy", x=540, y=1420, color=BLACK, start=40.85,
                 layer="hud", z=2)
    P.crop_reveal(reg_t, 40.85, 41.1)
    c.add(reg, reg_t)
    c.sfx(40.7, "hit", .8, .3, 1.3)
    foot, _ = P.type_text(c, cc["footer"], 41.3, cps=24, x=540, y=1580, size=30, color=WHITE,
                          layer="hud")
    big.scale.anim(41.5, 43.6, 1.04, LINEAR)
    reg.color.cut(42.4, WHITE)
    reg.color.anim(42.4, 42.7, RED, EASE_OUT)
    c.sfx(42.4, "beep", .4, .08)
    c.mark("cta", 42.0)
    c.drone.anim(42.8, 43.9, 0.0, EASE_IN)
    P.black_flash(c, 43.88, 8)
    return c


# ---------------------------------------------------------------------------
def t_y(el):
    return el.y(1e6)


def _scramble_to(a, b, t0, dur):
    import random
    L = max(len(a), len(b))

    def s(tt):
        p = (tt - t0) / dur
        if p <= 0:
            return a
        if p >= 1:
            return b
        r = random.Random(int(tt * 60))
        k = int(p * len(b))
        return b[:k] + "".join(r.choice(P.GLYPHS) for _ in range(len(b) - k))
    return s


def _cursor(ctx, pos):
    x, y = pos
    pts = [(x, y), (x, y + 46), (x + 12, y + 35), (x + 22, y + 56), (x + 30, y + 52),
           (x + 20, y + 32), (x + 36, y + 32)]
    ctx.draw.polygon(pts, fill=WHITE, outline=BLACK)


def _node_effect(c, H, i, pos, label, effect, t, dur, cfg):
    """What each node in the consequence chain physically does when the pulse lands."""
    x, y = pos
    side = 1 if x <= 0 else -1
    lx = x + side * 60
    d = H(Dot(r=13, x=x, y=y, color=WHITE, start=t))
    d.color.anim(t, t + .25, RED, EASE_OUT)
    ring = H(Dot(r=30, ring=True, width=4, x=x, y=y, color=RED, start=t, end=t + .5))
    ring.scale.key(t, .4, HARD_CUT).key(t + .45, 2.2, EXPONENTIAL_OUT)
    ring.opacity.anim(t, t + .45, 0, EASE_OUT)
    c.sfx(t, "hit", .75, .3, 1 + i * .08)
    c.camera.kick(t, 10, .06)
    lb = H(Text(label, size=92, x=lx, y=y - 18, color=WHITE, align="left" if side > 0 else "right",
                start=t, scale=1.6))
    lb.scale.anim(t, t + .14, 1.0, EXPONENTIAL_OUT)
    ex = H(Text(effect, size=30, font="mono", x=lx, y=y + 50, color=RED,
                align="left" if side > 0 else "right", start=t + dur * .4))
    P.crop_reveal(ex, t + dur * .4, t + dur * .9)
    if label.startswith("PLAYER"):
        pg = H(Pictogram(h=110, x=x - side * 90, y=y, color=WHITE, start=t, scale=0))
        pg.scale.anim(t, t + .15, 1, BACK_OUT)
        pg.color.cut(t + .1, RED)
        if "ALERT" in effect:
            c.sfx(t + .05, "alarm", .5, .45)
    elif label == "RED ROOM":
        dr = H(Rect(w=120, h=180, fill=False, width=5, x=x - side * 110, y=y, color=WHITE, start=t))
        shut = H(Rect(w=120, h=180, x=x - side * 110, y=y, color=RED, start=t + .08))
        shut.sy.key(t + .08, 0, HARD_CUT).key(t + .2, 1, EXPONENTIAL_IN)
        c.sfx(t + .2, "door", .8, .6)
    elif label == "MARKET":
        bars = [140, 120, 132, 62]
        for k, v in enumerate(bars):
            b = H(Rect(w=26, h=v, x=x - side * (190 - k * 36), y=y + 40 - v / 2,
                       color=RED if k == 3 else GREY, start=t + k * .03))
            b.sy.key(t + k * .03, 0, HARD_CUT).key(t + k * .03 + .12, 1, EXPONENTIAL_OUT)
    elif label == "FACTION":
        for k in range(5):
            a = k / 5 * 6.283
            fd = H(Dot(r=9, x=x - side * 130 + math.cos(a) * 46, y=y + math.sin(a) * 46,
                       color=RED, start=t + k * .03, scale=0))
            fd.scale.anim(t + k * .03, t + k * .03 + .1, 1, BACK_OUT)
    elif label == "WORLD MAP":
        rt = H(Line([(x - 260, y + 120), (x - 60, y + 150), (x + 150, y + 110), (x + 300, y + 160)],
                    width=5, color=GREY, dashed=True, start=t))
        rt.color.cut(t + .1, RED)
        xx = H(Text("×", size=120, font="heavy", x=x + 45, y=y + 128, color=RED, start=t + .12,
                    scale=2))
        xx.scale.anim(t + .12, t + .24, 1, EXPONENTIAL_OUT)
