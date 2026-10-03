"""Virtual 2D camera: x, y, zoom, rotation, shake, plus object following."""
import math
from .timeline import Track
from .easing import ease, EASE_IN_OUT


class Camera:
    def __init__(self, w, h, x=0, y=0, zoom=1.0):
        self.w, self.h = w, h
        self.x, self.y, self.zoom = Track(x), Track(y), Track(zoom)
        self.rot = Track(0.0)
        self.shake = Track(0.0)          # shake amplitude in screen px
        self.follows = []                # (t0, t1, fn(t)->(x,y), ramp)
        self.kicks = []                  # (t, amp, decay) impulse shakes

    # -- authoring -------------------------------------------------------
    def move(self, t0, t1, x=None, y=None, zoom=None, rot=None, e=EASE_IN_OUT):
        for tr, v in ((self.x, x), (self.y, y), (self.zoom, zoom), (self.rot, rot)):
            if v is not None:
                tr.anim(t0, t1, v, e)
        return self

    def cut(self, t, x=None, y=None, zoom=None):
        for tr, v in ((self.x, x), (self.y, y), (self.zoom, zoom)):
            if v is not None:
                tr.cut(t, v)
        return self

    def follow(self, t0, t1, fn, ramp=0.25):
        """Lock onto fn(t) between t0..t1, blending in over `ramp` s. When the follow
        ends the camera's base position is cut to where the object was, so control
        hands back without a jump."""
        self.follows.append((t0, t1, fn, ramp))
        x, y = fn(t1)
        self.cut(t1, x=x, y=y)
        return self

    def kick(self, t, amp=18, decay=0.25):
        self.kicks.append((t, amp, decay))
        return self

    # -- evaluation ------------------------------------------------------
    def state(self, t):
        x, y, z = self.x(t), self.y(t), self.zoom(t)
        for t0, t1, fn, ramp in self.follows:
            if t0 <= t <= t1:
                b = ease(EASE_IN_OUT, (t - t0) / ramp) if ramp else 1
                fx, fy = fn(t)
                x, y = x + (fx - x) * b, y + (fy - y) * b
        amp = self.shake(t)
        for tk, a, d in self.kicks:
            if 0 <= t - tk < d * 4:
                amp += a * math.exp(-(t - tk) / d)
        sx = sy = 0.0
        if amp > 0.01:
            n = t * 60
            sx = amp * (math.sin(n * 12.9898) * 43758.5453 % 1 - .5) * 2
            sy = amp * (math.sin(n * 78.233) * 12543.123 % 1 - .5) * 2
        return x, y, max(z, 1e-4), math.radians(self.rot(t)), sx, sy


class View:
    """Frozen camera state for one frame; maps world -> screen."""

    def __init__(self, cam, t):
        self.w, self.h = cam.w, cam.h
        self.x, self.y, self.z, self.r, self.sx, self.sy = cam.state(t)
        self.c, self.s = math.cos(self.r), math.sin(self.r)

    def pt(self, wx, wy):
        dx, dy = (wx - self.x) * self.z, (wy - self.y) * self.z
        if self.r:
            dx, dy = dx * self.c - dy * self.s, dx * self.s + dy * self.c
        return dx + self.w / 2 + self.sx, dy + self.h / 2 + self.sy


class ScreenView(View):
    """Identity view for HUD layer (still receives camera shake)."""

    def __init__(self, cam, t, shake=True):
        super().__init__(cam, t)
        self.x, self.y, self.z, self.r = self.w / 2, self.h / 2, 1.0, 0.0
        self.c, self.s = 1.0, 0.0
        if not shake:
            self.sx = self.sy = 0.0
