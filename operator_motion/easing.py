"""Easing curves. Every curve maps t in [0,1] -> progress (may overshoot 1)."""
import math

LINEAR = "linear"
EASE_IN = "ease_in"
EASE_OUT = "ease_out"
EASE_IN_OUT = "ease_in_out"
EXPONENTIAL_OUT = "expo_out"
EXPONENTIAL_IN = "expo_in"
BACK_OUT = "back_out"
OVERSHOOT = "overshoot"
ELASTIC_MICRO = "elastic_micro"
HARD_CUT = "hard_cut"


def _back_out(t, s=1.70158):
    t -= 1
    return t * t * ((s + 1) * t + s) + 1


def _elastic_micro(t):
    # A tight, low-amplitude settle: typography lands, quivers once, locks.
    if t <= 0 or t >= 1:
        return float(t >= 1)
    return 1 - math.exp(-9 * t) * math.cos(t * math.pi * 5.5) * (1 - t)


CURVES = {
    LINEAR: lambda t: t,
    EASE_IN: lambda t: t * t * t,
    EASE_OUT: lambda t: 1 - (1 - t) ** 3,
    EASE_IN_OUT: lambda t: 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2,
    EXPONENTIAL_OUT: lambda t: 1.0 if t >= 1 else 1 - 2 ** (-10 * t),
    EXPONENTIAL_IN: lambda t: 0.0 if t <= 0 else 2 ** (10 * t - 10),
    BACK_OUT: _back_out,
    OVERSHOOT: lambda t: _back_out(t, 3.2),
    ELASTIC_MICRO: _elastic_micro,
    HARD_CUT: lambda t: 1.0 if t >= 1 else 0.0,
}


def ease(name, t):
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return CURVES[name](t)
