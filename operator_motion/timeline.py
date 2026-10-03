"""Keyframed properties. All times are in seconds."""
from bisect import bisect_right
from .easing import ease, HARD_CUT, EASE_OUT


def lerp(a, b, p):
    if isinstance(a, tuple):
        return tuple(x + (y - x) * p for x, y in zip(a, b))
    return a + (b - a) * p


class Track:
    """A keyframed value. Keys are (time, value, ease-into-this-key)."""

    def __init__(self, value=0.0):
        self.times = [-1e9]
        self.keys = [(-1e9, value, HARD_CUT)]

    def __call__(self, t):
        i = bisect_right(self.times, t) - 1
        _, v, _ = self.keys[i]
        if i + 1 >= len(self.keys):
            return v
        t0 = self.times[i]
        t1, v1, e = self.keys[i + 1]
        if e == HARD_CUT:
            return v
        return lerp(v, v1, ease(e, (t - t0) / max(t1 - t0, 1e-9)))

    def key(self, t, value, e=EASE_OUT):
        i = bisect_right(self.times, t)
        if i > 0 and abs(self.times[i - 1] - t) < 1e-9:
            self.keys[i - 1] = (t, value, e)
            return self
        self.times.insert(i, t)
        self.keys.insert(i, (t, value, e))
        return self

    def hold(self, t):
        return self.key(t, self(t), HARD_CUT)

    def anim(self, t0, t1, value, e=EASE_OUT):
        """Hold current value until t0, then move to `value` by t1."""
        self.hold(t0)
        return self.key(t1, value, e)

    def cut(self, t, value):
        """Jump to value exactly at t."""
        self.hold(t)
        return self.key(t + 1e-6, value, HARD_CUT)

    def static(self):
        return len(self.keys) == 1


def T(v):
    return v if isinstance(v, Track) else Track(v)
