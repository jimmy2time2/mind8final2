"""Composition = camera + elements + post-fx events + audio cues, and the renderer."""
import json
import math
import os
import subprocess
import time
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw

from .camera import Camera, View, ScreenView
from .timeline import Track
from . import fx as FX
from .audio import render_audio

W, H = 1080, 1920


class Ctx:
    """Per-frame drawing context: a PIL image with an on-demand NumPy view."""

    def __init__(self, comp, t):
        self._img = Image.new("RGB", (comp.w, comp.h), comp.bg)
        self._draw = ImageDraw.Draw(self._img)
        self._arr = None
        self.comp, self.t = comp, t
        self.world = View(comp.camera, t)
        self.hud = ScreenView(comp.camera, t, shake=True)

    def _flush(self):
        if self._arr is not None:
            self._img = Image.fromarray(self._arr)
            self._draw = ImageDraw.Draw(self._img)
            self._arr = None

    @property
    def img(self):
        self._flush()
        return self._img

    @property
    def draw(self):
        self._flush()
        return self._draw

    def np(self):
        if self._arr is None:
            self._arr = np.array(self._img)
        return self._arr

    def view(self, el):
        return self.hud if el.layer == "hud" else self.world

    def blend_fill(self, c, a):
        arr = self.np()
        arr[:] = (arr * (1 - a) + np.array(c) * a).astype(np.uint8)


class Composition:
    def __init__(self, name, duration, fps=60, w=W, h=H, reduced_flash=False, bg=(0, 0, 0)):
        self.name, self.duration, self.fps, self.w, self.h = name, duration, fps, w, h
        self.reduced = reduced_flash
        self.bg = bg
        self.camera = Camera(w, h)
        self.elements = []
        self.events = []          # post-fx: (t0, t1, kind, params)
        self.cues = []            # audio: (t, kind, gain, dur, pitch)
        self.drone = Track(0.0)   # ambient bed gain
        self.markers = {}         # named times, e.g. for thumbnails

    def fr(self, n):
        """n frames in seconds."""
        return n / self.fps

    def add(self, *els):
        for e in els:
            self.elements.append(e)
        return els[0] if len(els) == 1 else els

    def fx(self, t0, dur, kind, **prm):
        self.events.append((t0, t0 + dur, kind, prm))

    def sfx(self, t, kind, gain=1.0, dur=0.5, pitch=1.0):
        self.cues.append((t, kind, gain, dur, pitch))

    def mark(self, name, t):
        self.markers[name] = t

    # -- rendering -----------------------------------------------------------
    def render_frame(self, fi):
        t = fi / self.fps
        ctx = Ctx(self, t)
        live = [e for e in self.elements if e.alive(t)]
        live.sort(key=lambda e: (e.layer == "hud", e.z))
        for e in live:
            e.draw(ctx, t)
        return FX.post(ctx.img, t, fi, self.events)

    @property
    def frames(self):
        return int(round(self.duration * self.fps))


# ---------------------------------------------------------------------------
_WORKER = {}


def _init(builder, cfg, reduced):
    _WORKER["comp"] = builder(cfg, reduced)


def _work(fi):
    img = _WORKER["comp"].render_frame(fi)
    small = np.asarray(img.resize((54, 96)), np.float32) / 255
    return fi, img.tobytes(), small


def _rel_lum(a):
    c = np.where(a <= 0.03928, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def flash_report(smalls, fps):
    """WCAG 2.3.1-style check on screen-average luminance & saturated-red area.
    A 'flash' = pair of opposing luminance changes >= 10% (darker state < 0.8)."""
    lum = np.array([_rel_lum(s).mean() for s in smalls])
    red = np.array([((s[..., 0] > .6) & (s[..., 1] < .3)).mean() for s in smalls])

    def count(series, th):
        # hysteresis extrema detection: each reversal >= th is one "change"
        ev, d, hi, lo, m = [], 0, series[0], series[0], series[0]
        for i, v in enumerate(series):
            if d == 0:
                hi, lo = max(hi, v), min(lo, v)
                if v - lo >= th:
                    d, m = 1, v
                    ev.append(i)
                elif hi - v >= th:
                    d, m = -1, v
                    ev.append(i)
            elif d == 1:
                if v > m:
                    m = v
                elif m - v >= th:
                    d, m = -1, v
                    ev.append(i)
            else:
                if v < m:
                    m = v
                elif v - m >= th:
                    d, m = 1, v
                    ev.append(i)
        ev = np.array(ev)
        if not len(ev):
            return 0
        # a flash is a pair of opposing changes; worst 1-second window
        return max(int(((ev >= e) & (ev < e + fps)).sum()) // 2 for e in ev)

    return {"max_general_flashes_per_sec": int(count(lum, 0.10)),
            "max_red_flashes_per_sec": int(count(red, 0.20)),
            "limit": 3}


def render(builder, cfg, out_path, reduced=False, workers=None, stills=None, crf=17):
    comp = builder(cfg, reduced)
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    wav = out_path[:-4] + ".wav"
    render_audio(comp.cues, comp.duration, wav, drone=comp.drone)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{comp.w}x{comp.h}", "-r", str(comp.fps), "-i", "-", "-i", wav,
           "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k",
           "-shortest", out_path]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    still_frames = {int(round(t * comp.fps)): n for n, t in (stills or {}).items()}
    still_frames.update({int(round(t * comp.fps)): n for n, t in comp.markers.items()})
    smalls = []
    t0 = time.time()
    n = comp.frames
    with Pool(workers or os.cpu_count(), initializer=_init, initargs=(builder, cfg, reduced)) as pool:
        for k, (fi, raw, small) in enumerate(pool.imap(_work, range(n), chunksize=4)):
            ff.stdin.write(raw)
            smalls.append(small)
            if fi in still_frames:
                d = os.path.join(os.path.dirname(out_path), "stills")
                os.makedirs(d, exist_ok=True)
                Image.frombytes("RGB", (comp.w, comp.h), raw).save(
                    os.path.join(d, f"{comp.name}_{still_frames[fi]}.png"))
            if k % 300 == 0:
                print(f"  [{comp.name}] {k}/{n} frames  {time.time() - t0:.0f}s", flush=True)
    ff.stdin.close()
    ff.wait()
    os.remove(wav)
    rep = flash_report(smalls, comp.fps)
    rep.update(name=comp.name, frames=n, fps=comp.fps, seconds=comp.duration,
               reduced_flash=reduced, render_seconds=round(time.time() - t0, 1))
    print(f"  [{comp.name}] done -> {out_path}  flash={rep}", flush=True)
    return rep
