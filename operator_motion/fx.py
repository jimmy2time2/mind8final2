"""Frame-level signal effects (NumPy). Applied after all layers are drawn."""
import numpy as np
from PIL import Image, ImageFilter

_cache = {}


def _vignette(w, h):
    k = ("vig", w, h)
    if k not in _cache:
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
        _cache[k] = np.clip(1.08 - 0.42 * d ** 2.2, 0.35, 1)[..., None].astype(np.float32)
    return _cache[k]


def _scan(w, h):
    k = ("scan", w, h)
    if k not in _cache:
        m = np.ones((h, 1, 1), np.float32)
        m[::3] = 0.86
        _cache[k] = m
    return _cache[k]


def _grain(w, h, i):
    k = ("grain", w, h)
    if k not in _cache:
        rng = np.random.default_rng(9)
        _cache[k] = [rng.normal(0, 4.5, (h, w, 1)).astype(np.float32) for _ in range(6)]
    return _cache[k][i % 6]


def bloom(img, strength=0.55):
    small = img.resize((img.width // 6, img.height // 6), Image.BILINEAR)
    small = small.filter(ImageFilter.GaussianBlur(7))
    return np.asarray(small.resize(img.size, Image.BILINEAR), np.float32) * strength


def rgb_split(a, px):
    px = int(px)
    if px:
        a[..., 0] = np.roll(a[..., 0], px, 1)
        a[..., 2] = np.roll(a[..., 2], -px, 1)
    return a


def frame_tear(a, amount, seed):
    """Shift random horizontal bands sideways — the signal tears."""
    rng = np.random.default_rng(seed)
    h = a.shape[0]
    for _ in range(int(3 + amount * 9)):
        y0 = rng.integers(0, h)
        bh = int(rng.integers(6, 30 + amount * 140))
        sh = int(rng.normal(0, 30 + amount * 180))
        a[y0:y0 + bh] = np.roll(a[y0:y0 + bh], sh, 1)
    return a


def crt_displace(a, amount, t):
    h = a.shape[0]
    rows = np.arange(h)
    off = (np.sin(rows * 0.021 + t * 40) * amount * 24).astype(np.int32)
    idx = (np.arange(a.shape[1])[None, :] - off[:, None]) % a.shape[1]
    return np.take_along_axis(a, idx[..., None].repeat(3, 2), 1)


def vertical_duplicate(a, amount):
    """Signal ghosting: copies of the image offset vertically."""
    sh = int(amount * 90)
    if sh:
        g = np.roll(a, sh, 0) * 0.45 + np.roll(a, -sh, 0) * 0.3
        a = np.maximum(a, g)
    return a


def scanline_pass(a, p, strength=0.35):
    h = a.shape[0]
    y = int(p * (h + 200)) - 100
    y0, y1 = max(0, y - 60), min(h, y + 6)
    if y1 > y0:
        ramp = np.linspace(0, 1, y1 - y0, dtype=np.float32)[:, None, None]
        a[y0:y1] += ramp * 255 * strength * np.array([1, .25, .25], np.float32)
    return a


def post(img, t, fi, events, base=True):
    """Apply global look + time-ranged events. events: [(t0,t1,kind,params)]."""
    a = np.asarray(img, np.float32).copy()
    h, w = a.shape[:2]
    a += bloom(img)
    for t0, t1, kind, prm in events:
        if not (t0 <= t < t1):
            continue
        p = (t - t0) / max(t1 - t0, 1e-6)
        amt = prm.get("amount", 1.0) * (1 - p if prm.get("decay", True) else 1)
        if kind == "tear":
            a = frame_tear(a, amt, fi)
        elif kind == "rgb":
            a = rgb_split(a, prm.get("px", 10) * amt)
        elif kind == "crt":
            a = crt_displace(a, amt, t)
        elif kind == "dup":
            a = vertical_duplicate(a, amt)
        elif kind == "scan":
            a = scanline_pass(a, p, prm.get("strength", .35))
        elif kind == "dim":
            a *= 1 - prm.get("amount", .5) * min(1, p * 4, (1 - p) * 4)
    if base:
        a *= _scan(w, h)
        a *= _vignette(w, h)
        a += _grain(w, h, fi)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
