"""Director — data-driven beats laid out along one continuous spatial path.

Each beat builds its content around the current world *anchor* (the camera
sits on it at zoom 1, so offsets read as screen pixels). Moving to the next
beat never cuts: a red signal line grows out of the previous beat and the
camera rides its pulse to the next anchor, so every video is one camera move
through the same information machine.
"""
import math
import random
import numpy as np
from .composition import Composition
from .elements import (Text, Rect, Brackets, Dot, Line, Pictogram, Particles, FullFrame,
                       RED, WHITE, GREY, BLACK, DIM)
from .easing import (LINEAR, EASE_IN, EASE_OUT, EASE_IN_OUT, EXPONENTIAL_OUT, EXPONENTIAL_IN,
                     BACK_OUT, OVERSHOOT, HARD_CUT)
from .flash import RedFlashTypography
from .timeline import Track
from . import primitives as P

COL = {"red": RED, "white": WHITE, "grey": GREY}


class Director:
    def __init__(self, comp):
        self.c = comp
        self.t = 0.25
        self.ax, self.ay = 0.0, 0.0
        self.F = RedFlashTypography(comp)
        self.side = 1
        self.c.drone.key(0.2, 0, HARD_CUT).key(2.0, .7, EASE_IN)
        self.hud_end = []          # hud elements that must leave on next travel

    # -- spatial ---------------------------------------------------------------
    def at(self, dx, dy):
        return self.ax + dx, self.ay + dy

    def travel(self, dist=1500, dur=0.7):
        """Grow a red line out of the current beat and ride its pulse to the next."""
        c, t = self.c, self.t
        for e in self.hud_end:
            e.end = min(e.end, t)
        self.hud_end = []
        self.side *= -1
        a = self.at(0, 560)
        nx, ny = self.ax + self.side * 260, self.ay + dist
        b = (nx, ny - 520)
        ln = P.draw_connection(c, a, b, t, dur, color=RED, width=5, arrow=False, e=EASE_IN_OUT,
                               sound=False)
        pu = P.send_pulse(c, ln, t, dur, EASE_IN_OUT, r=13)
        c.camera.move(t, t + dur, x=nx, y=ny, e=EASE_IN_OUT)
        c.sfx(t, "whoosh", .5, dur)
        end_dot = Dot(r=10, x=b[0], y=b[1], color=RED, start=t + dur)
        c.add(end_dot)
        self.ax, self.ay = nx, ny
        self.t = t + dur

    def hold(self, s):
        self.t += s

    def hud(self, el):
        self.hud_end.append(el)
        return el

    # -- beats -------------------------------------------------------------------
    def run(self, beats):
        for i, b in enumerate(beats):
            kind = b["beat"]
            if i and b.get("travel", kind not in ("flash", "grammar", "silence")):
                self.travel(b.get("distance", 1500), b.get("travel_dur", 0.6))
            getattr(self, "beat_" + kind)(b)
            if "mark" in b:
                self.c.mark(b["mark"], self.t - 0.2)

    def beat_grammar(self, b):
        self.F.grammar(self.t, b["kind"])
        self.t += b.get("dur", 0.3)

    def beat_silence(self, b):
        self.c.drone.cut(self.t, 0)
        self.t += b.get("dur", 0.8)

    def beat_slam(self, b):
        c, t = self.c, self.t
        lines = b["lines"]
        y = -sum(l.get("size", 180) * 1.05 for l in lines) / 2
        for i, l in enumerate(lines):
            sz = l.get("size", 180)
            y += sz * .52
            P.slam_text(c, l["text"], t + i * b.get("stagger", .32), *self.at(0, y), size=sz,
                        color=COL[l.get("color", "white")], font=l.get("font", "display"))
            y += sz * .53
        self.t = t + len(lines) * b.get("stagger", .32) + b.get("hold", .7)

    def beat_flash(self, b):
        F, mode = self.F, b["mode"]
        dim = FullFrame(start=self.t, color=BLACK, z=500, opacity=0)
        dim.opacity.anim(self.t, self.t + .1, .94, EASE_OUT)
        self.c.add(self.hud(dim))
        if mode == "signal":
            w, tw = F.signal(self.t, b.get("pre", "YOU HAVE BEEN"), b.get("word", "SELECTED."))
            self.hud(w)
            self.t = tw + b.get("hold", .9)
        elif mode == "warning":
            ea, eb, sl, tt = F.warning(self.t, b.get("a", "HELP"), b.get("b", "SABOTAGE"))
            for e in (ea, eb, sl):
                self.hud(e)
            self.t = tt + b.get("hold", 1.0)
        elif mode == "failure":
            self.t = F.failure(self.t, b.get("text", "CONNECTION LOST")) + .2
        elif mode == "command":
            e, ts = F.command(self.t, *b.get("words", ["COMMAND", "SENT."]))
            self.hud(e)
            self.t = ts + b.get("hold", .8)
        elif mode == "sealed":
            e1, e2, tp = F.sealed(self.t + .3, *b.get("words", ["CONSEQUENCE", "SEALED."]))
            self.hud(e1), self.hud(e2)
            self.t = tp + b.get("hold", 1.6)
        dim.end = self.t

    def beat_counter(self, b):
        c, t = self.c, self.t
        el = P.animate_counter(c, t, b.get("dur", 1.0), 0, b["value"], fmt=b.get("fmt", "{:,}"),
                               x=self.ax, y=self.ay - 60, size=b.get("size", 150), color=WHITE)
        el.scale.cut(t, 1.6)
        el.scale.anim(t, t + .2, 1, EXPONENTIAL_OUT)
        lab = P.slam_text(c, b["label"], t + .45, *self.at(0, 110), size=150, color=RED)
        self.t = t + b.get("dur", 1.0) + .35
        if b.get("dissolve"):
            rng = np.random.default_rng(2)
            n = 5000
            ang, rad = rng.random(n) * 6.283, 200 + rng.random(n) ** .6 * 900
            dst = np.stack([self.ax + np.cos(ang) * rad * .7, self.ay + np.sin(ang) * rad], 1)
            P.dissolve_text(c, el, self.t, dst[:3500], 1.0, 3)
            P.dissolve_text(c, lab, self.t, dst[3500:], 1.0, 3, color=RED)
            self.t += 1.2
        else:
            self.t += .4

    def beat_population(self, b):
        c, t = self.c, self.t
        n, cols = b.get("count", 12), b.get("cols", 4)
        if b.get("kind", "players") == "players":
            pics = P.pictogram_grid(c, n, cols, self.ax, self.ay - 80, 200, t, h=140)
            for i, p in enumerate(pics):
                p.walk.anim(t, t + 3, 2, LINEAR)
                P.label(c, f"{i + 1:02d}", p.x(0), p.y(0) + 100, t + .2 + i * .02, size=28)
            hi = b.get("highlight")
            if hi:
                p = pics[int(hi) - 1]
                p.color.cut(t + 1.0, RED)
                c.sfx(t + 1.0, "beep", .5, .08)
                P.label(c, f"PLAYER {hi}", p.x(0), p.y(0) - 110, t + 1.0, size=30, color=RED)
        else:
            rng = np.random.default_rng(1)
            pts = np.stack([self.ax + (rng.random(4000) - .5) * 1000,
                            self.ay - 80 + (rng.random(4000) - .5) * 1100], 1)
            P.spawn_nodes(c, (self.ax, self.ay), pts, t, 1.0, size=3, color=(210, 210, 210))
        P.slam_text(c, b["label"], t + .6, *self.at(0, 700), size=130,
                    color=COL[b.get("color", "red")])
        self.t = t + b.get("hold", 2.2)

    def beat_connection(self, b):
        c, t = self.c, self.t
        a, z = self.at(0, -420), self.at(0, 380)
        op = Dot(r=16, x=a[0], y=a[1], color=RED, start=t)
        c.add(op)
        P.type_text(c, b.get("from", "OPERATOR #081492"), t, cps=40, x=a[0], y=a[1] - 70, size=40)
        ln = P.draw_connection(c, (a[0], a[1] + 30), (z[0], z[1] - 110), t + .5, .5, width=6)
        P.send_pulse(c, ln, t + 1.0, .55, r=16)
        pg = Pictogram(h=150, x=z[0], y=z[1], start=t + .3, color=WHITE)
        c.add(pg)
        pg.color.cut(t + 1.55, RED)
        pg.scale.cut(t + 1.55, 1.3)
        pg.scale.anim(t + 1.55, t + 1.75, 1, BACK_OUT)
        c.sfx(t + 1.55, "hit", .9)
        P.slam_text(c, b.get("to", "PLAYER 07"), t + 1.55, z[0], z[1] + 150, size=110)
        if b.get("caption"):
            P.type_text(c, b["caption"], t + 1.9, cps=34, x=z[0], y=z[1] + 260, size=34,
                        color=GREY)
        self.t = t + b.get("hold", 3.0)

    def beat_selection(self, b):
        c = self.c
        self.beat_flash({"mode": "signal", "pre": b.get("pre", "YOU HAVE BEEN"),
                         "word": b.get("word", "SELECTED."), "hold": .5})
        t = self.t
        sel = [e for e in self.hud_end if isinstance(e, Text)][-1]
        dim = [e for e in self.hud_end if isinstance(e, FullFrame)][-1]
        dim.end = 1e9
        btn = P.compress_to_rect(c, sel, t, .26, w=760, h=170, color=RED)
        btn.z = 700
        bt = Text(b.get("button", "ACCEPT"), size=110, font="heavy", x=540, y=960, color=BLACK,
                  start=t + .26, layer="hud", z=701)
        c.add(bt)
        P.crop_reveal(bt, t + .26, t + .45)
        need, _ = P.type_text(c, b.get("need", "PLAYER 07 NEEDS AN OPERATOR."), t + .3, cps=34,
                              x=540, y=760, size=36, layer="hud", z=701)
        T0 = b.get("timer", 30)
        tm = Text(lambda tt, t0=t + .3: f"00:{max(0, T0 - int(max(0, tt - t0))):02d}", size=64,
                  font="mono", x=540, y=640, color=RED, start=t + .3, layer="hud", z=701)
        c.add(tm)
        for k in range(3):
            c.sfx(t + .3 + k, "beep", .35, .06, 1.2)
        btn.color.cut(t + 2.2, WHITE)
        btn.scale.cut(t + 2.2, .94)
        btn.scale.anim(t + 2.2, t + 2.35, 1, BACK_OUT)
        c.sfx(t + 2.2, "click", 1, .02)
        P.edge_pulse(c, t + 2.2)
        btn.anim(t + 2.5, t + 2.75, EXPONENTIAL_IN, sx=.02)
        for e in (bt, need, tm):
            e.end = t + 2.5
        btn.end = dim.end = t + 2.8
        self.t = t + 2.8

    def beat_red_room(self, b):
        c, t = self.c, self.t
        P.label(c, b.get("player_sees", "WHAT PLAYER 07 SEES"), *self.at(0, -760), t, size=32)
        d1 = c.add(Rect(w=330, h=500, fill=False, width=6, x=self.ax, y=self.ay - 430, start=t))
        d1.sy.key(t, 0, HARD_CUT).key(t + .3, 1, EXPONENTIAL_OUT)
        c.add(Text("?", size=300, x=self.ax, y=self.ay - 430, color=GREY, start=t + .3))
        c.add(Text(b.get("room", "THE RED ROOM"), size=72, x=self.ax, y=self.ay - 110, color=RED,
                   start=t + .35))
        c.sfx(t + .3, "hit", .5, .3, .8)
        ln = P.draw_connection(c, self.at(0, -50), self.at(0, 180), t + 1.2, .4, arrow=False)
        P.label(c, b.get("operator_sees", "WHAT YOU SEE"), *self.at(0, 230), t + 1.5, size=32,
                color=RED)
        d2 = c.add(Rect(w=330, h=500, fill=False, width=6, x=self.ax, y=self.ay + 540,
                        color=RED, start=t + 1.55))
        d2.sy.key(t + 1.55, 0, HARD_CUT).key(t + 1.8, 1, EXPONENTIAL_OUT)
        P.scanline_pass(c, t + 1.75, .45, .4)
        for i, (txt, col) in enumerate(b.get("contents", [["KEY", "white"], ["TRAP // ARMED", "red"]])):
            y = self.ay + 400 + i * 120
            P.scramble_text(c, txt, t + 1.8 + i * .13, .25, x=self.ax - 110, y=y, size=28,
                            align="left", color=COL[col])
            c.add(Dot(r=10, x=self.ax - 130, y=y, color=COL[col], start=t + 1.8 + i * .13))
        c.camera.move(t, t + .5, zoom=1.0)
        c.camera.move(t + 2.3, t + 2.9, zoom=.82, y=self.ay + 60)
        P.type_text(c, b.get("caption", "SAME ROOM. DIFFERENT INFORMATION."), t + 2.6, cps=40,
                    x=self.ax, y=self.ay + 930, size=30)
        self.ay += 60
        self.t = t + b.get("hold", 4.2)
        c.camera.move(self.t - .3, self.t, zoom=1.0)

    def beat_choice(self, b):
        self.beat_flash({"mode": "warning", "a": b.get("a", "HELP"), "b": b.get("b", "SABOTAGE"),
                         "hold": 0})
        c, t = self.c, self.t
        oa, _ = P.type_text(c, b.get("option_a", "> WARN HIM"), t + .2, cps=30, x=540, y=1330,
                            size=40, color=GREY, layer="hud", z=702)
        ob, _ = P.type_text(c, b.get("option_b", "> SEND HIM IN"), t + .35, cps=30, x=540, y=1420,
                            size=44, color=RED, layer="hud", z=702)
        sel_y = 1420 if b.get("selected", "b") == "b" else 1330
        hi = Rect(w=560, h=80, x=540, y=sel_y, color=(70, 0, 6), start=t + 1.0, layer="hud", z=701)
        hi.sx.key(t + 1.0, 0, HARD_CUT).key(t + 1.15, 1, EXPONENTIAL_OUT)
        c.add(hi)
        c.sfx(t + 1.0, "click", .9, .02)
        self.F.grammar(t + 1.05, "critical")
        for e in (oa, ob, hi):
            self.hud(e)
        self.t = t + b.get("hold", 1.9)
        for e in self.hud_end:
            e.end = self.t
        self.hud_end = []

    def beat_chain(self, b):
        """Consequence propagation: pulse hops node to node, camera rides it."""
        c, t = self.c, self.t
        steps = b["steps"]
        x0, y0 = self.at(0, -500)
        pts = [(x0, y0)]
        P.type_text(c, b.get("root", "OPERATOR"), t, cps=40, x=x0, y=y0 - 60, size=34)
        c.add(Dot(r=11, x=x0, y=y0, color=RED, start=t))
        tt = t + .35
        hop = b.get("hop", .55)
        for i, (lab, eff) in enumerate(steps):
            side = 1 if i % 2 == 0 else -1
            p = (x0 + side * 230 * (i % 2 == 0) - 230 * (i % 2 == 1), y0 + (i + 1) * 620)
            ln = P.draw_connection(c, pts[-1], p, tt, hop, width=5, arrow=b.get("arrows", False),
                                   e=EASE_IN_OUT, sound=False)
            pu = P.send_pulse(c, ln, tt, hop, EASE_IN_OUT, r=13, sound=False)
            P.follow_pulse(c, pu, tt, tt + hop + .2, ramp=.1 if i == 0 else 0)
            c.sfx(tt, "whoosh", .45, hop)
            ta = tt + hop
            d = c.add(Dot(r=13, x=p[0], y=p[1], color=WHITE, start=ta))
            d.color.anim(ta, ta + .25, RED, EASE_OUT)
            lb = c.add(Text(lab, size=96, x=p[0] + 60, y=p[1] - 18, align="left", start=ta, scale=1.6))
            lb.scale.anim(ta, ta + .14, 1, EXPONENTIAL_OUT)
            if eff:
                ex = c.add(Text(eff, size=30, font="mono", x=p[0] + 62, y=p[1] + 50, align="left",
                                color=RED, start=ta + .1))
                P.crop_reveal(ex, ta + .1, ta + .3)
            c.sfx(ta, "hit", .75, .3, 1 + i * .08)
            c.camera.kick(ta, 10, .06)
            pts.append(p)
            tt = ta + .2
            hop = max(.28, hop * .88)
        mid = (x0, (y0 + pts[-1][1]) / 2)
        if b.get("pullback", True):
            c.camera.move(tt, tt + 1.2, x=mid[0], y=mid[1], zoom=min(1, 1700 / (pts[-1][1] - y0 + 900)),
                          e=EASE_IN_OUT)
            c.sfx(tt, "riser", .4, 1.2, .7)
            tt += 1.3
        if b.get("tagline"):
            for i, (txt, col) in enumerate(b["tagline"]):
                self.hud(P.slam_text(c, txt, tt + i * .35, x=540,
                                     y=300 + i * 1300 // max(1, len(b["tagline"]) - 1),
                                     size=min(150, 1500 / max(1, len(txt)) * 1.25),
                                     color=COL[col], layer="hud"))
            tt += len(b["tagline"]) * .35 + .9
        self.ax, self.ay = pts[-1][0] - 230, pts[-1][1]
        c.camera.move(tt, tt + .35, x=self.ax, y=self.ay, zoom=1.0, e=EASE_IN_OUT)
        self.t = tt + .35

    def beat_map(self, b):
        c, t = self.c, self.t
        regions = {k: (self.ax + v[0], self.ay + v[1]) for k, v in b["regions"].items()}
        names = list(regions)
        edges = [(names[i], names[i + 1]) for i in range(len(names) - 1)]
        m = P.draw_map(c, regions, edges, t, step=b.get("step", .45), follow=True, size=60)
        end = m["end"]
        c.camera.move(end, end + 1.0, x=self.ax, y=self.ay, zoom=b.get("zoom_out", .5), e=EASE_IN_OUT)
        if b.get("title"):
            P.slam_text(c, b["title"], end + .7, self.ax, self.ay - 1500, size=260)
        self.t = end + b.get("hold", 2.0)
        c.camera.move(self.t - .4, self.t, zoom=1, e=EASE_IN_OUT)

    def beat_profile(self, b):
        c, t = self.c, self.t
        fr = c.add(Brackets(w=900, h=1300, fill=False, width=6, color=GREY, x=self.ax, y=self.ay,
                            start=t))
        fr.scale.key(t, .6, HARD_CUT).key(t + .35, 1, EXPONENTIAL_OUT)
        pg = c.add(Pictogram(h=380, width=22, x=self.ax, y=self.ay - 280, start=t + .1, scale=0))
        pg.scale.anim(t + .1, t + .35, 1, BACK_OUT)
        P.slam_text(c, f"PLAYER {b['id']}", t + .3, *self.at(0, 40), size=170, color=RED)
        P.type_text(c, b.get("name", ""), t + .6, cps=30, x=self.ax, y=self.ay + 160, size=50)
        for i, (k, v, mx) in enumerate(b.get("stats", [])):
            y = self.ay + 280 + i * 90
            ti = t + .9 + i * .15
            c.add(Text(k, size=30, font="mono", x=self.ax - 380, y=y, align="left", color=GREY, start=ti))
            for j in range(mx):
                r = c.add(Rect(w=40, h=40, x=self.ax - 40 + j * 56, y=y, start=ti + j * .04,
                               fill=j < v, width=3, color=RED if j < v else DIM))
                r.scale.key(ti + j * .04, 0, HARD_CUT).key(ti + j * .04 + .12, 1, BACK_OUT)
                c.sfx(ti + j * .04, "tick", .3, .02)
        self.t = t + b.get("hold", 3.0)

    def beat_rank(self, b):
        c, t = self.c, self.t
        P.slam_text(c, b.get("title", "OPERATOR RANK"), t, *self.at(0, -620), size=120)
        for i, (name, score) in enumerate(b["rows"]):
            y = self.ay - 400 + i * 150
            ti = t + .3 + i * .12
            col = RED if name == b.get("you") else WHITE
            c.add(Text(f"{i + 1:02d}", size=44, font="mono", x=self.ax - 440, y=y, align="left",
                       color=GREY, start=ti))
            P.scramble_text(c, name, ti, .3, x=self.ax - 340, y=y, size=44, align="left", color=col)
            P.animate_counter(c, ti, 1.0, 0, score, x=self.ax + 440, y=y, size=54, align="right",
                              color=col, sound=i == 0)
            bar = c.add(Rect(w=880, h=3, x=self.ax, y=y + 55, color=DIM, start=ti))
            bar.sx.key(ti, 0, HARD_CUT).key(ti + .3, 1, EXPONENTIAL_OUT)
        self.t = t + b.get("hold", 3.0)

    def beat_elimination(self, b):
        c, t = self.c, self.t
        pg = c.add(Pictogram(h=420, width=24, x=self.ax, y=self.ay - 200, start=t))
        P.slam_text(c, f"PLAYER {b['id']}", t, *self.at(0, 200), size=150)
        lives = b.get("lives", 3)
        for j in range(lives):
            d = c.add(Dot(r=26, x=self.ax - (lives - 1) * 40 + j * 80, y=self.ay + 340, color=RED,
                          start=t + .3))
            d.color.cut(t + 1.0 + j * .35, DIM)
            c.sfx(t + 1.0 + j * .35, "hit", .7, .3, .7)
            P.signal_break(c, t + 1.0 + j * .35, .1, .5, sound=False)
        te = t + 1.0 + lives * .35
        pg.lost.anim(te, te + .25, 1, EXPONENTIAL_OUT)
        pg.color.cut(te, GREY)
        P.red_flash(c, te + .1, 2)
        P.slam_text(c, b.get("word", "ELIMINATED."), te + .2, *self.at(0, 520), size=170, color=RED,
                    kick=30)
        self.t = te + b.get("hold", 1.8)

    def beat_secret(self, b):
        c, t = self.c, self.t
        P.type_text(c, b.get("header", "// CLASSIFIED"), t, cps=30, x=self.ax, y=self.ay - 500,
                    size=36, color=RED)
        for i, line in enumerate(b["lines"]):
            y = self.ay - 320 + i * 120
            tr = t + .6 + i * .5
            c.add(Text(line, size=56, font="mono", x=self.ax, y=y, start=t + .3))
            bar = c.add(Rect(w=40 + 36 * len(line), h=64, x=self.ax, y=y, color=WHITE, start=t + .3,
                             z=5))
            if i < b.get("reveal", len(b["lines"])):
                bar.sx.anim(tr, tr + .3, 0, EXPONENTIAL_IN)
                c.sfx(tr, "data", .4, .3)
        self.t = t + .6 + len(b["lines"]) * .5 + b.get("hold", 1.4)

    def beat_network(self, b):
        """Alliance (triangle) or betrayal (line severed by ×)."""
        c, t = self.c, self.t
        kind = b.get("kind", "alliance")
        if kind == "alliance":
            pts = [self.at(-280, -250), self.at(280, -250), self.at(0, 220)]
            names = b.get("names", ["PLAYER 03", "PLAYER 09", "PLAYER 07"])
            for i, (p, n) in enumerate(zip(pts, names)):
                c.add(Pictogram(h=150, x=p[0], y=p[1], start=t + i * .15))
                P.label(c, n, p[0], p[1] + 120, t + i * .15, size=30, color=WHITE)
            for i in range(3):
                P.draw_connection(c, pts[i], pts[(i + 1) % 3], t + .5 + i * .2, .3, arrow=False)
            P.slam_text(c, b.get("word", "ALLIANCE"), t + 1.2, *self.at(0, 560), size=150)
        else:
            a, z = self.at(-330, -50), self.at(330, -50)
            for p, n in zip((a, z), b.get("names", ["PLAYER 03", "PLAYER 09"])):
                c.add(Pictogram(h=170, x=p[0], y=p[1], start=t))
                P.label(c, n, p[0], p[1] + 130, t, size=30, color=WHITE)
            ln = P.draw_connection(c, (a[0] + 60, a[1]), (z[0] - 60, z[1]), t + .4, .4, color=WHITE,
                                   arrow=False)
            ln.color.cut(t + 1.2, RED)
            x = P.slam_text(c, "×", t + 1.2, *self.at(0, -55), size=200, font="heavy", color=RED,
                            kick=24)
            P.signal_break(c, t + 1.2, .15)
            P.slam_text(c, b.get("word", "BETRAYAL"), t + 1.5, *self.at(0, 400), size=170, color=RED)
        self.t = t + b.get("hold", 3.0)

    def beat_world_event(self, b):
        c, t = self.c, self.t
        P.type_text(c, b.get("header", "// WORLD EVENT"), t, cps=30, x=self.ax, y=self.ay - 600,
                    size=36, color=RED)
        c.sfx(t, "alarm", .45, .9)
        P.edge_pulse(c, t + .1)
        P.slam_text(c, b["title"], t + .5, *self.at(0, -300), size=200)
        P.explode_network(c, self.at(0, 250), 2500, 500, t + .9, 1.0)
        if b.get("effect"):
            P.type_text(c, b["effect"], t + 1.6, cps=30, x=self.ax, y=self.ay + 850, size=36)
        self.t = t + b.get("hold", 3.2)

    def beat_quest(self, b):
        steps = [[s, None] for s in b.get("steps", ["PLAYER", "ROOM", "KEY", "EXIT"])]
        self.beat_chain({"steps": steps, "root": b.get("title", "QUEST"), "arrows": True,
                         "hop": .5, "pullback": True})

    def beat_cta(self, b):
        c, t = self.c, self.t
        for e in c.elements:              # ENTER inherits a clean frame: prior HUD copy exits
            if e.layer == "hud" and e.end > t + .5:
                e.end = t + .5
        enter = P.slam_text(c, b.get("enter", "ENTER"), t, x=540, y=1000, size=240, layer="hud",
                            end=t + .95)
        door = c.add(Rect(w=520, h=140, fill=False, width=7, x=540, y=1000, start=t + .5,
                          layer="hud", z=10))
        door.anim(t + .5, t + .8, BACK_OUT, w=440, h=760)
        enter.tracking.anim(t + .5, t + .85, .5, EXPONENTIAL_OUT)
        enter.opacity.anim(t + .5, t + .85, 0, EASE_OUT)
        dim = c.add(FullFrame(start=t + .5, color=BLACK, z=-1, opacity=0))
        dim.opacity.anim(t + .5, t + .8, 1, EASE_OUT)
        c.sfx(t + .5, "door", .7, .8)
        door.scale.anim(t + .95, t + 1.65, 16, EXPONENTIAL_IN)
        door.end = t + 1.65
        c.sfx(t + .95, "whoosh", 1, .7)
        ti = t + 1.65
        for el in (Text(b.get("line1", "THE GAME NEEDS"), size=118, x=540, y=820, layer="hud"),
                   Text(b.get("line2", "OPERATORS."), size=250, x=540, y=1010, color=RED, layer="hud")):
            y0 = el.y(0)
            el.start = t + .95
            el.y.key(t + .95, 960 + (y0 - 960) / 16, HARD_CUT).key(ti, y0, EXPONENTIAL_IN)
            el.scale.key(t + .95, 1 / 16, HARD_CUT).key(ti, 1, EXPONENTIAL_IN)
            c.add(el)
        P.type_text(c, b.get("access", "OPERATOR ACCESS GRANTED"), ti, cps=36, x=540, y=600,
                    size=34, color=RED, layer="hud")
        reg = c.add(Rect(w=640, h=140, x=540, y=1420, color=RED, start=ti + .6, layer="hud"))
        reg.sx.key(ti + .6, 0, HARD_CUT).key(ti + .85, 1, EXPONENTIAL_OUT)
        rt = c.add(Text(b.get("button", "REGISTER NOW"), size=78, font="heavy", x=540, y=1420,
                        color=BLACK, start=ti + .75, layer="hud", z=2))
        P.crop_reveal(rt, ti + .75, ti + 1.0)
        c.sfx(ti + .6, "hit", .8, .3, 1.3)
        P.type_text(c, b.get("footer", "LINK IN BIO"), ti + 1.2, cps=24, x=540, y=1580, size=30,
                    layer="hud")
        self.F.grammar(ti, "important")
        c.drone.anim(ti + 2.2, ti + 3.0, 0, EASE_IN)
        c.mark("cta", ti + 1.6)
        self.t = ti + b.get("hold", 3.2)


def build_beats(cfg, reduced=False):
    from .templates import expand
    beats = expand(cfg)
    c = Composition(cfg["name"] + ("_reduced_flash" if reduced else ""), 1, cfg.get("fps", 60),
                    reduced_flash=reduced)
    d = Director(c)
    d.run(beats)
    c.duration = round(d.t + 0.3, 2)
    P.black_flash(c, d.t, 30)
    return c
