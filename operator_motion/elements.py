"""Scene elements. Every visual property is a Track, so anything can animate."""
import math
import random
import numpy as np
from PIL import ImageDraw
from .timeline import Track, T
from .typography import draw_text, text_mask, _bucket
from .easing import ease, EASE_IN_OUT, EASE_OUT

RED = (255, 28, 36)
DEEP_RED = (150, 0, 12)
WHITE = (240, 240, 236)
GREY = (120, 120, 120)
DIM = (60, 60, 62)
BLACK = (0, 0, 0)


def tint(c, k):
    k = max(0.0, min(1.0, k))
    return tuple(int(v * k) for v in c)


class Element:
    """Base: lifetime, transform tracks, optional parent, layer world|hud."""
    _ids = 0

    def __init__(self, start=0, end=1e9, x=0, y=0, scale=1, opacity=1, layer="world",
                 z=0, parent=None, color=WHITE):
        Element._ids += 1
        self.id = Element._ids
        self.start, self.end = start, end
        self.x, self.y, self.scale, self.opacity = T(x), T(y), T(scale), T(opacity)
        self.sx, self.sy, self.rot = Track(1.0), Track(1.0), Track(0.0)
        self.jitter = Track(0.0)
        self.color = T(color)
        self.layer, self.z, self.parent = layer, z, parent

    def alive(self, t):
        return self.start <= t < self.end

    def pos(self, t):
        x, y = self.x(t), self.y(t)
        j = self.jitter(t)
        if j > 0:
            r = random.Random(self.id * 7919 + int(t * 60))
            x += r.uniform(-j, j)
            y += r.uniform(-j, j) * 0.4
        if self.parent is not None:
            px, py = self.parent.pos(t)
            ps = self.parent.scale(t)
            return px + x * ps, py + y * ps
        return x, y

    def world_scale(self, t):
        s = self.scale(t)
        return s * self.parent.world_scale(t) if self.parent is not None else s

    def alpha(self, t):
        a = self.opacity(t)
        return a * self.parent.alpha(t) if self.parent is not None else a

    # fluent helpers ---------------------------------------------------------
    def anim(self, t0, t1, e=EASE_OUT, **props):
        for k, v in props.items():
            getattr(self, k).anim(t0, t1, v, e)
        return self

    def cut(self, t, **props):
        for k, v in props.items():
            getattr(self, k).cut(t, v)
        return self

    def life(self, start, end):
        self.start, self.end = start, end
        return self

    def draw(self, ctx, t):
        pass


class Text(Element):
    def __init__(self, text, size=120, font="display", tracking=0.0, align="center",
                 crop=None, blur=0.0, **kw):
        super().__init__(**kw)
        self.text = text            # str or callable(t) -> str
        self.size, self.font, self.align = size, font, align
        self.tracking = T(tracking)
        self.blur = T(blur)
        self.crop_l, self.crop_r = Track(0.0), Track(1.0)
        self.crop_t, self.crop_b = Track(0.0), Track(1.0)

    def string(self, t):
        return self.text(t) if callable(self.text) else self.text

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        x, y = self.pos(t)
        draw_text(ctx.img, ctx.view(self), self.string(t), self.font, self.size, x, y,
                  self.color(t), scale=self.world_scale(t), sx=self.sx(t), sy=self.sy(t),
                  opacity=a, tracking=self.tracking(t),
                  crop=(self.crop_l(t), self.crop_r(t), self.crop_t(t), self.crop_b(t)),
                  blur=self.blur(t), rot=self.rot(t), align=self.align)

    def glyph_points(self, t, n, seed=1):
        """Sample n world-space points inside the rendered glyphs (for dissolves)."""
        s = self.size * self.world_scale(t)
        b = _bucket(s)
        m, ax, ay = text_mask(self.font, b, self.string(t), self.tracking(t))
        arr = np.asarray(m)
        ys, xs = np.nonzero(arr > 128)
        rng = np.random.default_rng(seed)
        idx = rng.integers(0, len(xs), n)
        k = s / b
        x, y = self.pos(t)
        return np.stack([x + (xs[idx] - ax) * k * self.sx(t),
                         y + (ys[idx] - ay) * k * self.sy(t)], 1).astype(np.float32)


class Rect(Element):
    """Centered rectangle; w/h in world units. fill or outline."""

    def __init__(self, w=100, h=100, fill=True, width=4, **kw):
        super().__init__(**kw)
        self.w, self.h, self.fill, self.width = T(w), T(h), fill, width

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        x, y = self.pos(t)
        s = self.world_scale(t)
        hw, hh = self.w(t) * s * self.sx(t) / 2, self.h(t) * s * self.sy(t) / 2
        x0, y0 = v.pt(x - hw, y - hh)
        x1, y1 = v.pt(x + hw, y + hh)
        if x1 < 0 or y1 < 0 or x0 > v.w or y0 > v.h or x1 - x0 < .5 or y1 - y0 < .3:
            return
        c = tint(self.color(t), a)
        box = [max(x0, -10), max(y0, -10), min(x1, v.w + 10), min(y1, v.h + 10)]
        if self.fill:
            ctx.draw.rectangle(box, fill=c)
        else:
            ctx.draw.rectangle(box, outline=c, width=max(1, int(self.width * s * v.z)))


class Brackets(Rect):
    """HUD corner brackets framing a region."""

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        x, y = self.pos(t)
        s = self.world_scale(t)
        hw, hh = self.w(t) * s * self.sx(t) / 2, self.h(t) * s * self.sy(t) / 2
        x0, y0 = v.pt(x - hw, y - hh)
        x1, y1 = v.pt(x + hw, y + hh)
        L = min(x1 - x0, y1 - y0) * 0.12
        c = tint(self.color(t), a)
        wd = max(1, int(self.width * s * v.z))
        for cx, cy, dx, dy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
            ctx.draw.line([(cx, cy), (cx + dx * L, cy)], fill=c, width=wd)
            ctx.draw.line([(cx, cy), (cx, cy + dy * L)], fill=c, width=wd)


class Dot(Element):
    def __init__(self, r=10, ring=False, width=3, **kw):
        super().__init__(**kw)
        self.r, self.ring, self.width = T(r), ring, width

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        x, y = self.pos(t)
        px, py = v.pt(x, y)
        r = self.r(t) * self.world_scale(t) * v.z
        if r < 0.4 or px + r < 0 or py + r < 0 or px - r > v.w or py - r > v.h:
            return
        c = tint(self.color(t), a)
        if self.ring:
            ctx.draw.ellipse([px - r, py - r, px + r, py + r], outline=c,
                             width=max(1, int(self.width * v.z * self.world_scale(t))))
        else:
            ctx.draw.ellipse([px - r, py - r, px + r, py + r], fill=c)


class Line(Element):
    """Polyline a->b(->c...) revealed by head/tail progress tracks (0..1)."""

    def __init__(self, pts, width=4, head=1.0, tail=0.0, arrow=False, dashed=False, **kw):
        super().__init__(**kw)
        self.pts = [tuple(p) for p in pts]
        self.width, self.arrow, self.dashed = width, arrow, dashed
        self.head, self.tail = T(head), T(tail)
        seg = [math.dist(self.pts[i], self.pts[i + 1]) for i in range(len(self.pts) - 1)]
        self.seg, self.length = seg, sum(seg) or 1

    def at(self, p):
        """World point at fraction p along the polyline."""
        d = max(0, min(1, p)) * self.length
        for i, L in enumerate(self.seg):
            if d <= L or i == len(self.seg) - 1:
                k = d / L if L else 0
                (ax, ay), (bx, by) = self.pts[i], self.pts[i + 1]
                return ax + (bx - ax) * k, ay + (by - ay) * k
            d -= L

    def world_at(self, t, p):
        ox, oy = self.pos(t)
        ws = self.world_scale(t)
        x, y = self.at(p)
        return ox + x * ws, oy + y * ws

    def sub(self, p0, p1):
        out, acc = [self.at(p0)], 0
        for i, L in enumerate(self.seg):
            acc += L
            f = acc / self.length
            if p0 * 1.0 < f < p1:
                out.append(self.pts[i + 1])
        out.append(self.at(p1))
        return out

    def draw(self, ctx, t):
        a = self.alpha(t)
        h, tl = self.head(t), self.tail(t)
        if a <= 0.004 or h - tl <= 0.0005:
            return
        v = ctx.view(self)
        ox, oy = self.pos(t)
        ws = self.world_scale(t)
        pts = [v.pt(ox + x * ws, oy + y * ws) for x, y in self.sub(tl, h)]
        c = tint(self.color(t), a)
        w = max(1, int(round(self.width * v.z * ws)))
        if self.dashed:
            for i in range(len(pts) - 1):
                (x0, y0), (x1, y1) = pts[i], pts[i + 1]
                L = math.dist((x0, y0), (x1, y1))
                n = int(L / (w * 5)) + 1
                for k in range(0, n, 2):
                    p0, p1 = k / n, min(1, (k + 1) / n)
                    ctx.draw.line([(x0 + (x1 - x0) * p0, y0 + (y1 - y0) * p0),
                                   (x0 + (x1 - x0) * p1, y0 + (y1 - y0) * p1)], fill=c, width=w)
        else:
            ctx.draw.line(pts, fill=c, width=w, joint="curve")
        if self.arrow and h > 0.05:
            (x0, y0), (x1, y1) = pts[-2], pts[-1]
            ang = math.atan2(y1 - y0, x1 - x0)
            L = w * 4.5
            for s in (-1, 1):
                ctx.draw.line([(x1, y1), (x1 - L * math.cos(ang + s * .5),
                                          y1 - L * math.sin(ang + s * .5))], fill=c, width=w)


class Pulse(Element):
    """A bright packet travelling along a Line; `p` track = position 0..1."""

    def __init__(self, line, p=0.0, r=12, trail=0.08, **kw):
        kw.setdefault("color", RED)
        super().__init__(**kw)
        self.line, self.p, self.r, self.trail = line, T(p), r, trail

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        p = self.p(t)
        c = self.color(t)
        ws = self.line.world_scale(t) * self.scale(t)
        for i in range(6, -1, -1):
            q = p - self.trail * i / 6
            if q < 0:
                continue
            px, py = v.pt(*self.line.world_at(t, q))
            r = self.r * v.z * ws * (1 - i / 8)
            ctx.draw.ellipse([px - r, py - r, px + r, py + r], fill=tint(c, a * (1 - i / 7)))
        px, py = v.pt(*self.line.world_at(t, p))
        r = self.r * 0.45 * v.z * ws
        ctx.draw.ellipse([px - r, py - r, px + r, py + r], fill=tint(WHITE, a))


class Pictogram(Element):
    """Minimal human: head, spine, legs.  walk track drives the stride phase."""

    def __init__(self, h=120, width=10, **kw):
        super().__init__(**kw)
        self.h, self.width = h, width
        self.walk = Track(0.0)
        self.lost = Track(0.0)     # 0..1 : collapses / greys out

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        x, y = self.pos(t)
        s = self.world_scale(t) * v.z
        H = self.h * s
        if H < 1.2:
            return
        px, py = v.pt(x, y)
        if px < -H or px > v.w + H or py < -H or py > v.h + H:
            return
        c = tint(self.color(t), a)
        w = max(1, int(self.width * s))
        lost = self.lost(t)
        top = py - H / 2
        hr = H * 0.13
        if H < 6:
            ctx.draw.rectangle([px - H * .15, top, px + H * .15, top + H], fill=c)
            return
        ctx.draw.ellipse([px - hr, top, px + hr, top + 2 * hr], fill=c)
        hip = py + H * 0.12
        ctx.draw.line([(px, top + 2.4 * hr), (px, hip)], fill=c, width=w)
        ph = math.sin(self.walk(t) * math.pi * 2) * 0.35
        spread = H * 0.2 * (1 - lost)
        for sgn in (-1, 1):
            k = 1 + sgn * ph
            ctx.draw.line([(px, hip), (px + sgn * spread * k, py + H / 2)], fill=c, width=w)
        if lost > 0:
            L = H * 0.35 * min(1, lost * 2)
            cc = tint(RED, a)
            ctx.draw.line([(px - L, py - L), (px + L, py + L)], fill=cc, width=w + 2)
            ctx.draw.line([(px - L, py + L), (px + L, py - L)], fill=cc, width=w + 2)


class Particles(Element):
    """N points moving from `src` to `dst` (world coords) with per-point stagger.
    progress track p: 0 = all at src, 1 = all at dst.  Optional twinkle."""

    def __init__(self, src, dst=None, size=3, p=0.0, stagger=0.35, twinkle=0.0,
                 swirl=0.0, colors=None, seed=3, screen_size=False, **kw):
        super().__init__(**kw)
        self.src = np.asarray(src, np.float32)
        self.dst = self.src if dst is None else np.asarray(dst, np.float32)
        n = len(self.src)
        rng = np.random.default_rng(seed)
        self.delay = rng.random(n).astype(np.float32) * stagger
        self.stagger = stagger
        self.phase = rng.random(n).astype(np.float32) * 6.283
        self.size, self.p, self.twinkle, self.swirl = T(size), T(p), twinkle, swirl
        self.colors = colors   # None or (n,3) uint8 array
        self.screen_size = screen_size
        self.highlight = {}    # idx -> Track(intensity)

    def positions(self, t):
        p = self.p(t)
        k = np.clip((p * (1 + self.stagger) - self.delay), 0, 1)
        k = 1 - (1 - k) ** 3
        pos = self.src + (self.dst - self.src) * k[:, None]
        if self.swirl:
            off = np.sin(k * np.pi)[:, None] * self.swirl
            pos = pos + off * np.stack([np.cos(self.phase), np.sin(self.phase)], 1)
        ox, oy = self.pos(t)
        return pos + np.array([ox, oy], np.float32)

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        v = ctx.view(self)
        pos = self.positions(t)
        z = v.z
        sx = (pos[:, 0] - v.x) * z + v.w / 2 + v.sx
        sy = (pos[:, 1] - v.y) * z + v.h / 2 + v.sy
        sz = max(1, int(round(self.size(t) * (1 if self.screen_size else z * self.world_scale(t)))))
        if sz > 6 and len(pos) < 3000:     # large: draw as ellipses for proper dots
            c = tint(self.color(t), a)
            m = (sx > -sz) & (sx < v.w + sz) & (sy > -sz) & (sy < v.h + sz)
            for X, Y in zip(sx[m], sy[m]):
                ctx.draw.ellipse([X - sz / 2, Y - sz / 2, X + sz / 2, Y + sz / 2], fill=c)
        else:
            arr = ctx.np()
            xi, yi = sx.astype(np.int32), sy.astype(np.int32)
            m = (xi >= 0) & (xi < v.w - sz) & (yi >= 0) & (yi < v.h - sz)
            if self.colors is not None:
                col = self.colors[m].astype(np.float32)
            else:
                col = np.tile(np.array(self.color(t), np.float32), (m.sum(), 1))
            br = np.full(m.sum(), a, np.float32)
            if self.twinkle:
                br *= 1 - self.twinkle * (0.5 + 0.5 * np.sin(self.phase[m] + t * 5))
            col = (col * br[:, None]).astype(np.uint8)
            for dx in range(sz):
                for dy in range(sz):
                    arr[yi[m] + dy, xi[m] + dx] = np.maximum(arr[yi[m] + dy, xi[m] + dx], col)
        for idx, tr in self.highlight.items():
            k = tr(t)
            if k > 0.01:
                X, Y = sx[idx], sy[idx]
                r = (6 + 30 * k) * max(z, 0.2) ** 0.3
                ctx.draw.ellipse([X - r, Y - r, X + r, Y + r], fill=tint(RED, min(1, k * 1.5) * a))


class FullFrame(Element):
    """Solid colour over the whole frame (flashes, blackouts)."""

    def __init__(self, **kw):
        kw.setdefault("layer", "hud")
        kw.setdefault("z", 1000)
        super().__init__(**kw)

    def draw(self, ctx, t):
        a = self.alpha(t)
        if a <= 0.004:
            return
        c = self.color(t)
        if a >= 0.999:
            ctx.draw.rectangle([0, 0, ctx.img.width, ctx.img.height], fill=c)
        else:
            ctx.blend_fill(c, a)


class Custom(Element):
    """Escape hatch: fn(ctx, t, element)."""

    def __init__(self, fn, **kw):
        super().__init__(**kw)
        self.fn = fn

    def draw(self, ctx, t):
        self.fn(ctx, t, self)
