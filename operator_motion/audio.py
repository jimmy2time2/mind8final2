"""Procedural sound design synthesised from the composition's cue list.
Every motion primitive registers cues, so sound is sample-accurate to motion."""
import wave
import numpy as np

SR = 48000


def _env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    e = np.exp(-t / max(d, 1e-4))
    na = int(a * SR)
    if na:
        e[:na] *= np.linspace(0, 1, na)
    return e


def _noise(n, seed=0):
    return np.random.default_rng(seed).uniform(-1, 1, n)


def _lp_fast(x, width):
    if width <= 1:
        return x
    c = np.cumsum(np.concatenate([[0], x]))
    y = (c[width:] - c[:-width]) / width
    return np.concatenate([y, np.zeros(width - 1)])


def synth(kind, dur=0.5, seed=0, pitch=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    if kind == "hit":          # typographic slam: kick + click + noise
        f = 48 * pitch + 120 * np.exp(-t * 30)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, .001, .18)
        s += _lp_fast(_noise(n, seed), 6) * _env(n, .0005, .03) * .8
        return s * .9
    if kind == "sub":          # flash / impact boom
        f = 36 * pitch + 50 * np.exp(-t * 8)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, .003, .55)
        s += _lp_fast(_noise(n, seed), 40) * _env(n, .001, .25) * 1.5
        return s
    if kind == "tick":
        return np.sin(2 * np.pi * 2400 * pitch * t) * _env(n, .0003, .008) * .35
    if kind == "click":
        return _noise(n, seed) * _env(n, .0001, .004) * .5
    if kind == "beep":
        s = np.sign(np.sin(2 * np.pi * 880 * pitch * t)) * .25
        e = np.clip(np.minimum(t / .004, (dur - t) / .01), 0, 1)
        return _lp_fast(s, 4) * e * .45
    if kind == "glitch":
        rng = np.random.default_rng(seed)
        s = np.zeros(n)
        for _ in range(int(dur * 40)):
            a = rng.integers(0, n)
            L = rng.integers(200, 2500)
            seg = np.sign(np.sin(2 * np.pi * rng.uniform(80, 3000) * t[:L]))
            s[a:a + L] += seg[:max(0, min(L, n - a))] * rng.uniform(.1, .4)
        return np.round(s * 6) / 6 * .7
    if kind == "whoosh":
        x = _lp_fast(_noise(n, seed), 12) * 3
        e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
        return x * e * .5
    if kind == "riser":
        f = 80 * pitch * (1 + 8 * (t / dur) ** 2)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / dur) ** 2 * .35
        s += _lp_fast(_noise(n, seed), 20) * (t / dur) ** 3 * .8
        return s
    if kind == "alarm":
        f = np.where((t * 6) % 1 < .5, 660, 520) * pitch
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * .2 * np.clip((dur - t) / .05, 0, 1)
    if kind == "data":         # dense data chatter
        rng = np.random.default_rng(seed)
        s = np.zeros(n)
        for k in range(int(dur * 30)):
            a = int(k / 30 * SR)
            L = 400
            s[a:a + L] += np.sin(2 * np.pi * rng.choice([1200, 1800, 2400, 3000]) * t[:L])[:max(0, n - a)] * .12
        return s
    if kind == "door":         # heavy slam
        s = synth("sub", dur, seed, .8) + _lp_fast(_noise(n, seed + 1), 3) * _env(n, .0005, .06)
        return s
    if kind == "heartbeat":
        return synth("hit", dur, seed, .6) * .6
    raise ValueError(kind)


def render_audio(cues, duration, path, drone=None):
    """cues: [(t, kind, gain, dur, pitch)]; drone: Track-like gain fn(t) for the bed."""
    n = int(SR * duration) + SR
    mix = np.zeros(n)
    for i, (t, kind, gain, dur, pitch) in enumerate(cues):
        s = synth(kind, dur, i, pitch) * gain
        a = int(t * SR)
        if a >= n:
            continue
        L = min(len(s), n - a)
        mix[a:a + L] += s[:L]
    if drone is not None:
        tt = np.arange(n) / SR
        g = np.array([drone(x) for x in np.arange(0, n / SR, 0.01)])
        g = np.interp(tt, np.arange(len(g)) * 0.01, g)
        bed = (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 82.4 * tt + np.sin(tt * .7)) * .3
               + np.sin(2 * np.pi * 110.3 * tt) * .12 * (0.5 + 0.5 * np.sin(tt * 1.3)))
        bed += _lp_fast(_noise(n, 77), 60) * .6
        mix += bed * g * .22
    mix = np.tanh(mix * 1.2)
    mix = mix[:int(SR * duration)]
    peak = np.abs(mix).max() or 1
    mix = mix / peak * 0.89
    # slight stereo: delay right channel 0.4ms for width
    d = int(SR * 0.0004)
    st = np.stack([mix, np.concatenate([np.zeros(d), mix[:-d]])], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
