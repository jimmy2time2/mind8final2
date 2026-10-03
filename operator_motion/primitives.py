"""Reusable motion primitives. Each one builds elements on a Composition,
registers its sound cues, and returns what it built so the next beat can
transform it (never just remove it)."""
import math
import random
import numpy as np
from .elements import (Text, Rect, Dot, Line, Pulse, Pictogram, Particles, FullFrame,
                       Custom, Brackets, RED, WHITE, GREY, DIM, BLACK, tint)
from .easing import (LINEAR, EASE_IN, EASE_OUT, EASE_IN_OUT, EXPONENTIAL_OUT,
                     EXPONENTIAL_IN, BACK_OUT, OVERSHOOT, ELASTIC_MICRO, HARD_CUT)

GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$/<>"


# --- typography --------------------------------------------------------------
def slam_text(comp, text, t, x=0, y=0, size=200, color=WHITE, font="display", end=1e9,
              layer="world", from_scale=2.6, dur=0.16, sound=True, kick=14, **kw):
    """Text arrives from oversize with weight: overshoot-free expo, micro settle."""
    el = Text(text, size=size, font=font, x=x, y=y, color=color, layer=layer,
              start=t, end=end, scale=from_scale, opacity=0, **kw)
    el.opacity.cut(t, 1.0)
    el.scale.anim(t, t + dur, 1.0, EXPONENTIAL_OUT)
    el.blur.cut(t, 6.0)
    el.blur.anim(t, t + dur * .8, 0.0, EASE_OUT)
    comp.add(el)
    if sound:
        comp.sfx(t + dur * .7, "hit", 0.9)
    if kick:
        comp.camera.kick(t + dur * .7, kick, 0.08)
    return el


def flash_text(comp, text, t, dur, **kw):
    """Hard-cut on, hard-cut off."""
    kw.setdefault("size", 160)
    el = Text(text, start=t, end=t + dur, **kw)
    comp.add(el)
    return el


def scale_text(el, t0, t1, scale, e=EXPONENTIAL_OUT):
    el.scale.anim(t0, t1, scale, e)
    return el


def track_text(el, t0, t1, tracking, e=EASE_OUT):
    el.tracking.anim(t0, t1, tracking, e)
    return el


def crop_reveal(el, t0, t1, direction="right", e=EXPONENTIAL_OUT):
    if direction == "right":
        el.crop_r.key(t0, 0.0, HARD_CUT).key(t1, 1.0, e)
    elif direction == "up":
        el.crop_t.key(t0, 1.0, HARD_CUT).key(t1, 0.0, e)
    elif direction == "down":
        el.crop_b.key(t0, 0.0, HARD_CUT).key(t1, 1.0, e)
    return el


def crop_hide(el, t0, t1, direction="right", e=EXPONENTIAL_IN):
    if direction == "right":
        el.crop_l.anim(t0, t1, 1.0, e)
    elif direction == "up":
        el.crop_b.anim(t0, t1, 0.0, e)
    return el


def type_text(comp, text, t, cps=28, cursor=True, sound=True, end=1e9, **kw):
    """Typewriter with block cursor; returns (element, time typing completes)."""
    n = len(text)
    done = t + n / cps

    def s(tt):
        k = int(max(0, tt - t) * cps)
        cur = "█" if cursor and (tt < done or int(tt * 2.2) % 2 == 0) else ""
        if cursor and k < n:
            cur = "█"
        return text[:k] + cur if cursor else text[:k]
    kw.setdefault("font", "mono")
    kw.setdefault("size", 44)
    el = Text(s, start=t, end=end, **kw)
    comp.add(el)
    if sound:
        for i in range(n):
            if text[i] != " ":
                comp.sfx(t + i / cps, "tick", 0.35, 0.03, 1 + (i % 3) * .1)
    return el, done


def scramble_text(comp, text, t, dur=0.5, sound=True, end=1e9, **kw):
    """Random glyphs resolve left to right into the real copy."""
    rng = random.Random(hash(text) & 0xffff)

    def s(tt):
        p = (tt - t) / dur
        if p >= 1:
            return text
        k = int(max(0, p) * len(text))
        r = random.Random(int(tt * 30) + 7)
        return text[:k] + "".join(c if c == " " else r.choice(GLYPHS) for c in text[k:])
    kw.setdefault("font", "mono")
    el = Text(s, start=t, end=end, **kw)
    comp.add(el)
    if sound:
        comp.sfx(t, "data", 0.5, dur)
    return el


def jitter_text(el, t0, t1, amp=6):
    el.jitter.cut(t0, amp)
    el.jitter.cut(t1, 0)
    return el


def compress_to_rect(comp, el, t, dur=0.22, w=None, h=40, color=RED, end=1e9):
    """Text collapses vertically into a solid bar occupying its width."""
    tw = w or el.size * len(el.string(t)) * 0.45
    el.sy.anim(t, t + dur * .6, 0.05, EXPONENTIAL_IN)
    el.end = t + dur * .6
    x, y = el.x(t), el.y(t)
    r = Rect(w=tw, h=h, x=x, y=y, color=color, start=t + dur * .45, end=end, layer=el.layer,
             parent=el.parent)
    r.sy.key(t + dur * .45, 0.1, HARD_CUT).key(t + dur, 1.0, OVERSHOOT)
    comp.add(r)
    comp.sfx(t + dur * .5, "click", 0.8, 0.02)
    return r


# --- signal / frame fx -------------------------------------------------------
def red_flash(comp, t, frames=2, color=RED):
    """Full red frame. In reduced-flash builds: low-amplitude tint + impact kick."""
    d = comp.fr(frames)
    if comp.reduced:
        f = FullFrame(start=t, end=t + d * 3, color=color, opacity=0.16)
        f.opacity.anim(t, t + d * 3, 0.0, EASE_OUT)
        comp.add(f)
        comp.camera.kick(t, 26, 0.09)
    else:
        comp.add(FullFrame(start=t, end=t + d, color=color))
    comp.sfx(t, "sub", 1.0, 0.9)
    return t + d


def black_flash(comp, t, frames=1):
    d = comp.fr(frames)
    comp.add(FullFrame(start=t, end=t + d, color=BLACK, z=999))
    return t + d


def edge_pulse(comp, t, dur=0.18, color=RED, thick=22):
    """IMPORTANT information: a single pulse on the frame edge (no full-frame flash)."""
    def fn(ctx, tt, e):
        p = (tt - t) / dur
        a = math.sin(math.pi * min(max(p, 0), 1))
        c = tint(color, a)
        w, h = ctx.img.width, ctx.img.height
        th = int(thick * (0.5 + 0.5 * a))
        d = ctx.draw
        d.rectangle([0, 0, w, th], fill=c)
        d.rectangle([0, h - th, w, h], fill=c)
        d.rectangle([0, 0, th, h], fill=c)
        d.rectangle([w - th, 0, w, h], fill=c)
    comp.add(Custom(fn, start=t, end=t + dur, layer="hud", z=900))
    comp.sfx(t, "beep", 0.5, 0.09, 0.5)


def signal_break(comp, t, dur=0.18, amount=1.0, sound=True):
    a = amount * (0.45 if comp.reduced else 1)
    comp.fx(t, dur, "tear", amount=a)
    comp.fx(t, dur, "rgb", px=14 * a)
    comp.fx(t, dur * 1.2, "crt", amount=a * .6)
    if sound:
        comp.sfx(t, "glitch", 0.8, dur + .05)


def frame_tear(comp, t, dur=0.12, amount=1.0):
    comp.fx(t, dur, "tear", amount=amount * (0.5 if comp.reduced else 1))


def crt_displace(comp, t, dur=0.3, amount=0.6):
    comp.fx(t, dur, "crt", amount=amount)


def scanline_pass(comp, t, dur=0.6, strength=0.3):
    comp.fx(t, dur, "scan", strength=strength * (0.5 if comp.reduced else 1), decay=False)
    comp.sfx(t, "whoosh", 0.25, dur)


# --- camera ------------------------------------------------------------------
def zoom_camera(comp, t0, t1, zoom, x=None, y=None, e=EASE_IN_OUT, sound=True):
    comp.camera.move(t0, t1, x=x, y=y, zoom=zoom, e=e)
    if sound and t1 - t0 > 0.2:
        comp.sfx(t0, "whoosh", 0.45, t1 - t0)


def pan_camera(comp, t0, t1, x=None, y=None, e=EASE_IN_OUT):
    comp.camera.move(t0, t1, x=x, y=y, e=e)


def follow_object(comp, el, t0, t1, ramp=0.2, offset=(0, 0)):
    comp.camera.follow(t0, t1, lambda tt: (el.pos(tt)[0] + offset[0], el.pos(tt)[1] + offset[1]), ramp)


def follow_pulse(comp, pulse, t0, t1, ramp=0.15):
    def fn(tt):
        return pulse.line.world_at(tt, pulse.p(tt))
    comp.camera.follow(t0, t1, fn, ramp)


# --- information graphics ----------------------------------------------------
def draw_connection(comp, a, b, t, dur=0.35, color=RED, width=5, arrow=True, e=EXPONENTIAL_OUT,
                    end=1e9, sound=True, **kw):
    ln = Line([a, b], width=width, color=color, head=0.0, arrow=arrow, start=t, end=end, **kw)
    ln.head.anim(t, t + dur, 1.0, e)
    comp.add(ln)
    if sound:
        comp.sfx(t, "whoosh", 0.35, dur + .1)
    return ln


def send_pulse(comp, line, t, dur=0.5, e=EASE_IN_OUT, r=14, end=None, sound=True):
    p = Pulse(line, r=r, start=t, end=end or t + dur + 0.02, layer=line.layer)
    p.p.key(t, 0.0, HARD_CUT).key(t + dur, 1.0, e)
    comp.add(p)
    if sound:
        comp.sfx(t, "riser", 0.25, dur, 1.4)
    return p


def pulse_line(comp, line, t, dur=0.25):
    """The line itself throbs (width punch + white hot)."""
    line.color.cut(t, WHITE)
    line.color.anim(t, t + dur, RED, EASE_OUT)
    return line


def animate_counter(comp, t, dur, v0, v1, fmt="{:,}", e=EXPONENTIAL_OUT, sound=True, end=1e9,
                    **kw):
    from .easing import ease

    def s(tt):
        p = ease(e, (tt - t) / dur)
        return fmt.format(int(round(v0 + (v1 - v0) * p)))
    kw.setdefault("font", "heavy")
    el = Text(s, start=t, end=end, **kw)
    comp.add(el)
    if sound:
        n = int(dur * 24)
        for i in range(n):
            comp.sfx(t + dur * (i / n) ** 2.2, "tick", 0.3, 0.02, 1.3)
    return el


def pictogram_grid(comp, n, cols, cx, cy, gap, t, h=110, color=WHITE, stagger=0.03,
                   end=1e9, layer="world", sound=True):
    rows = math.ceil(n / cols)
    out = []
    for i in range(n):
        r, c = divmod(i, cols)
        x = cx + (c - (cols - 1) / 2) * gap
        y = cy + (r - (rows - 1) / 2) * gap * 1.25
        p = Pictogram(h=h, x=x, y=y, color=color, start=t + i * stagger, end=end, layer=layer,
                      scale=0.0)
        p.scale.anim(t + i * stagger, t + i * stagger + 0.18, 1.0, BACK_OUT)
        out.append(comp.add(p))
        if sound:
            comp.sfx(t + i * stagger, "tick", 0.3, 0.03, 0.7)
    return out


def spawn_nodes(comp, center, positions, t, dur=0.8, size=4, color=WHITE, end=1e9, **kw):
    src = np.tile(np.asarray(center, np.float32), (len(positions), 1))
    p = Particles(src, positions, size=size, color=color, start=t, end=end, **kw)
    p.p.key(t, 0.0, HARD_CUT).key(t + dur, 1.0, EASE_OUT)
    comp.add(p)
    comp.sfx(t, "data", 0.4, dur)
    return p


def collapse_nodes(comp, particles, t, dur, point):
    """Retarget an existing particle system into a single point."""
    cur = particles.positions(t) - np.array(particles.pos(t), np.float32)
    np2 = Particles(cur, np.tile(np.asarray(point, np.float32), (len(cur), 1)),
                    size=particles.size(t), color=particles.color(t), start=t,
                    end=t + dur + 0.05, layer=particles.layer, stagger=0.25)
    np2.p.key(t, 0, HARD_CUT).key(t + dur, 1, EXPONENTIAL_IN)
    particles.end = t
    comp.add(np2)
    comp.sfx(t, "whoosh", 0.5, dur)
    return np2


def explode_network(comp, center, n, radius, t, dur=0.7, color=RED, size=5, seed=5, end=1e9):
    rng = np.random.default_rng(seed)
    ang = rng.random(n) * 6.283
    rad = radius * np.sqrt(rng.random(n))
    dst = np.stack([center[0] + np.cos(ang) * rad, center[1] + np.sin(ang) * rad], 1)
    return spawn_nodes(comp, center, dst, t, dur, size=size, color=color, end=end, stagger=0.2)


def dissolve_text(comp, el, t, dst, dur=1.0, size=3, color=None, swirl=60.0, end=1e9):
    """Text breaks into particles that fly to dst positions (it *becomes* them)."""
    src = el.glyph_points(t, len(dst))
    el.end = t
    p = Particles(src, dst, size=size, color=color or el.color(t), start=t, end=end,
                  layer=el.layer, swirl=swirl, stagger=0.45)
    p.p.key(t, 0.0, HARD_CUT).key(t + dur, 1.0, EASE_IN_OUT)
    comp.add(p)
    comp.sfx(t, "data", 0.6, dur)
    comp.sfx(t, "whoosh", 0.5, dur)
    return p


def label(comp, text, x, y, t, size=34, color=GREY, font="mono", end=1e9, scramble=True, **kw):
    if scramble:
        return scramble_text(comp, text, t, 0.28, sound=False, x=x, y=y, size=size, color=color,
                             font=font, end=end, **kw)
    el = Text(text, x=x, y=y, size=size, color=color, font=font, start=t, end=end, **kw)
    return comp.add(el)


def draw_map(comp, regions, edges, t, step=0.35, color=WHITE, line_color=GREY, end=1e9,
             follow=False, size=46):
    """regions: {name: (x,y)}, edges: [(a,b)] in reveal order. Map grows line by line."""
    out = {"nodes": {}, "lines": []}
    shown = set()
    tt = t
    for a, b in edges:
        for n in (a,):
            if n not in shown:
                shown.add(n)
                out["nodes"][n] = _map_node(comp, n, regions[n], tt, color, end, size)
        ln = draw_connection(comp, regions[a], regions[b], tt + .05, step * .9, color=line_color,
                             width=4, arrow=False, end=end, sound=False)
        out["lines"].append(ln)
        if follow:
            comp.camera.move(tt, tt + step, x=regions[b][0], y=regions[b][1], e=EASE_IN_OUT)
        tt += step
        if b not in shown:
            shown.add(b)
            out["nodes"][b] = _map_node(comp, b, regions[b], tt, color, end, size)
    out["end"] = tt
    return out


def _map_node(comp, name, pos, t, color, end, size):
    d = Dot(r=12, x=pos[0], y=pos[1], color=RED, start=t, end=end, scale=0)
    d.scale.anim(t, t + .15, 1, BACK_OUT)
    ring = Dot(r=26, ring=True, width=3, x=pos[0], y=pos[1], color=RED, start=t, end=end, scale=0.4,
               opacity=1)
    ring.scale.anim(t, t + .4, 1.6, EXPONENTIAL_OUT)
    ring.opacity.anim(t, t + .4, 0.0, EASE_OUT)
    lb = Text(name, size=size, font="display", x=pos[0], y=pos[1] - 52, color=color,
              start=t, end=end, tracking=0.06)
    crop_reveal(lb, t, t + .25)
    comp.add(d, ring, lb)
    comp.sfx(t, "hit", 0.35, 0.3, 1.6)
    return {"dot": d, "label": lb}
