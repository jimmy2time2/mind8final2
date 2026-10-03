"""RedFlashTypography — the identity's flash grammar.

Rhythm language (the audience learns it subconsciously):
    NORMAL INFORMATION   -> normal pacing, no flash
    IMPORTANT            -> single red edge pulse
    CRITICAL DECISION    -> double edge pulse
    SYSTEM EVENT         -> short signal burst (tear / rgb split)
    SELECTION            -> strong flash (full red frame, 2 frames)
    CONSEQUENCE          -> sudden silence

Safety: every full-frame flash is followed by >= 1 black frame and the modes
never place more than 2 full-frame flashes inside any 1 s window (the WCAG
limit is 3).  reduced=True swaps full-frame colour for scale / cut / shake.
"""
from .elements import Text, Rect, Line, FullFrame, RED, WHITE, GREY, BLACK
from .easing import (EXPONENTIAL_OUT, EXPONENTIAL_IN, EASE_OUT, HARD_CUT, LINEAR, OVERSHOOT,
                     EASE_IN_OUT)
from . import primitives as P


class RedFlashTypography:
    def __init__(self, comp, layer="hud", cx=None, cy=None, z=700):
        self.c = comp
        self.z = z
        self.layer = layer
        self.cx = comp.w / 2 if cx is None else cx
        self.cy = comp.h / 2 if cy is None else cy

    @property
    def reduced(self):
        return self.c.reduced

    # --- grammar ---------------------------------------------------------------
    def grammar(self, t, kind):
        c = self.c
        if kind == "important":
            P.edge_pulse(c, t)
        elif kind == "critical":
            P.edge_pulse(c, t, .14)
            P.edge_pulse(c, t + .26, .14)
        elif kind == "system":
            P.signal_break(c, t, .14, .8)
        elif kind == "selection":
            P.red_flash(c, t, 2)
            P.black_flash(c, t + c.fr(2), 1)
        elif kind == "consequence":
            c.drone.cut(t, 0.0)

    # --- modes -----------------------------------------------------------------
    def signal(self, t, pre="YOU HAVE BEEN", word="SELECTED.", size=250, pre_size=92,
               word_color=RED):
        """pre-line -> black -> RED(2f) -> black(1f) -> WORD slams forward."""
        c, x, y = self.c, self.cx, self.cy
        pre_el, done = P.type_text(c, pre, t, cps=24, cursor=False, x=x, y=y - 40,
                                   size=pre_size, font="display", color=WHITE,
                                   layer=self.layer, z=self.z, end=t + 1.0, tracking=0.04)
        tb = t + 1.0
        P.black_flash(c, tb, 4)
        tr = tb + c.fr(4)
        P.red_flash(c, tr, 2)
        P.black_flash(c, tr + c.fr(2), 1)
        tw = tr + c.fr(3)
        w = P.slam_text(c, word, tw, x=x, y=y, size=size, color=word_color, layer=self.layer, z=self.z,
                        from_scale=1.9 if self.reduced else 3.2, kick=30)
        if self.reduced:
            w.sy.cut(tw, 1.35)
            w.sy.anim(tw, tw + .2, 1.0, EXPONENTIAL_OUT)
        c.sfx(tw, "sub", .8, 1.2, .8)
        return w, tw

    def warning(self, t, a="HELP", b="SABOTAGE", size=230, beat=0.24):
        """A / black / B / black / A / RED / B  -> both together. Returns (elA, elB, t_end)."""
        c, x, y = self.c, self.cx, self.cy
        gap = c.fr(5)
        seq = [a, None, b, None, a, "RED", b]
        tt = t
        for s in seq:
            if s is None:
                tt += gap
                continue
            if s == "RED":
                P.red_flash(c, tt, 2)
                tt += c.fr(2)
                P.black_flash(c, tt, 2)
                tt += c.fr(2)
                continue
            col = RED if s == b else WHITE
            el = P.flash_text(c, s, tt, beat * (0.8 if tt > t + .5 else 1), x=x, y=y, size=size,
                              color=col, layer=self.layer, z=self.z, font="display")
            if self.reduced:     # intensity through scale instead of luminance
                el.scale.cut(tt, 1.25)
                el.scale.anim(tt, tt + beat * .8, 1.0, EXPONENTIAL_OUT)
            c.sfx(tt, "hit", .7, .3, 1.3 if s == a else .9)
            tt += beat * (0.8 if tt > t + .5 else 1)
        ea = P.slam_text(c, a, tt, x=x, y=y - 170, size=size * .8, color=WHITE, layer=self.layer, z=self.z)
        eb = P.slam_text(c, b, tt + .08, x=x, y=y + 120, size=size * .8, color=RED,
                         layer=self.layer, z=self.z)
        sl = Text("/", size=size * .5, x=x, y=y - 25, color=GREY, start=tt + .1, layer=self.layer, z=self.z)
        c.add(sl)
        return ea, eb, sl, tt + .1

    def failure(self, t, text="CONNECTION LOST", size=150):
        c, x, y = self.c, self.cx, self.cy
        el = Text(text, size=size, x=x, y=y, color=WHITE, start=t, end=t + .9, layer=self.layer, z=self.z,
                  font="display")
        c.add(el)
        P.crop_reveal(el, t, t + .12)
        c.sfx(t, "beep", .6, .5, .6)
        c.fx(t + .25, .45, "dup", amount=.9 if not self.reduced else .4)
        P.signal_break(c, t + .3, .3, 1.0)
        line = Line([(-50, y + 8), (c.w + 50, y + 8)], width=10, color=RED, head=0, layer=self.layer, z=self.z,
                    start=t + .45, end=t + 1.0)
        line.head.anim(t + .45, t + .6, 1, EXPONENTIAL_OUT)
        line.tail.anim(t + .7, t + .95, 1, EXPONENTIAL_IN)
        c.add(line)
        el.sy.anim(t + .6, t + .85, 0.02, EXPONENTIAL_IN)
        c.sfx(t + .45, "whoosh", .6, .3)
        return t + 1.0

    def command(self, t, a="COMMAND", b="SENT.", size=260):
        """COMMAND huge / cut / full red / cut / SENT. even larger."""
        c, x, y = self.c, self.cx, self.cy
        e1 = P.flash_text(c, a, t, .42, x=x, y=y, size=size, color=WHITE, layer=self.layer, z=self.z,
                          tracking=-0.01)
        e1.scale.anim(t, t + .42, 1.08, LINEAR)
        c.sfx(t, "hit", 1.0)
        c.camera.kick(t, 20, .08)
        tr = t + .42
        P.red_flash(c, tr, 3)
        P.black_flash(c, tr + c.fr(3), 2)
        ts = tr + c.fr(5)
        e2 = P.slam_text(c, b, ts, x=x, y=y, size=size * 1.45, color=RED if self.reduced else WHITE,
                         layer=self.layer, z=self.z, from_scale=2.2, kick=40)
        c.sfx(ts, "sub", 1.0, 1.2, .7)
        return e2, ts

    def sealed(self, t, a="CONSEQUENCE", b="SEALED.", size=52):
        """The opposite of COMMAND: small, cursor, pause, SEALED. Near silence."""
        c, x, y = self.c, self.cx, self.cy
        c.drone.cut(t - .05, 0.0)               # the world goes quiet
        e1, done = P.type_text(c, a, t, cps=14, cursor=True, x=x, y=y - 40, size=size,
                               color=GREY, layer=self.layer, z=self.z, font="mono")
        tp = done + 1.15                        # the pause is the threat
        e1.text = (lambda tt, s=a, d=done: s + ("█" if int((tt - d) * 2.4) % 2 == 0 else " ")
                   if tt < tp else s)
        e1.start = done - 1e-6
        e0, _ = P.type_text(c, a, t, cps=14, cursor=True, x=x, y=y - 40, size=size, color=GREY,
                            layer=self.layer, z=self.z, font="mono", sound=False, end=done)
        e2 = Text(b, size=size * 1.35, x=x, y=y + 40, color=RED, start=tp, layer=self.layer, z=self.z,
                  font="mono")
        c.add(e2)
        c.sfx(tp, "click", .4, .02)
        c.sfx(tp + .02, "sub", .18, 2.5, .5)
        return e1, e2, tp
