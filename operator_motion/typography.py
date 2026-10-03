"""Glyph masks + fast masked blitting (crop-aware, so text can be zoomed 50x)."""
import math
import os
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..", "assets", "fonts")
FONTS = {
    "display": "Anton-Regular.ttf",        # condensed impact face — the performer
    "heavy": "ArchivoBlack-Regular.ttf",   # wide heavy face for buttons / numbers
    "mono": "SpaceMono-Bold.ttf",          # system / OS voice
    "mono_light": "SpaceMono-Regular.ttf",
}


@lru_cache(maxsize=256)
def font(key, size):
    return ImageFont.truetype(os.path.join(ROOT, FONTS[key]), int(size))


MAX_RASTER = 1500


def _bucket(size):
    # quantise render size on a 4% log grid; the remainder is done by resampling
    if size <= 8:
        return 8
    return int(round(1.04 ** round(math.log(size, 1.04))))


@lru_cache(maxsize=600)
def text_mask(key, size, text, tracking=0.0):
    """Returns (mask L-image, anchor_x, anchor_y). Anchor = optical centre of caps."""
    f = font(key, size)
    asc, desc = f.getmetrics()
    pad = int(size * 0.08) + 2
    adv = [f.getlength(c) + tracking * size for c in text]
    width = max(1, int(sum(adv) - (tracking * size if text else 0)) + pad * 2)
    im = Image.new("L", (width, asc + desc + pad * 2), 0)
    d = ImageDraw.Draw(im)
    x = pad
    if tracking == 0 and "█" not in text:
        d.text((x, pad + asc), text, font=f, fill=255, anchor="ls")
    else:
        cap_top = f.getbbox("H", anchor="ls")[1]
        for c, a in zip(text, adv):
            if c == "█":      # terminal block cursor (not in the mono face)
                d.rectangle([x + a * .1, pad + asc + cap_top, x + a * .85, pad + asc], fill=255)
            else:
                d.text((x, pad + asc), c, font=f, fill=255, anchor="ls")
            x += a
    cap = f.getbbox("H", anchor="ls")
    cap_h = -cap[1]
    return im, width / 2, pad + asc - cap_h / 2


def measure(key, size, text, tracking=0.0):
    m, _, _ = text_mask(key, _bucket(size), text, tracking)
    k = size / _bucket(size)
    return m.width * k, m.height * k


_LUT = {}


def _alpha_lut(op):
    q = int(op * 64)
    if q not in _LUT:
        _LUT[q] = [int(v * q / 64) for v in range(256)]
    return _LUT[q]


def blit(frame, mask, ax, ay, px, py, sx, sy, color, opacity=1.0,
         crop=(0, 1, 0, 1), blur=0.0, rot=0.0):
    """Paste `mask` (anchor ax,ay) at screen px,py scaled sx,sy, tinted color."""
    if opacity <= 0.004 or sx <= 0 or sy <= 0:
        return
    if rot:
        mask = mask.rotate(-rot, resample=Image.BILINEAR, expand=True)
        ax, ay = mask.width / 2, mask.height / 2   # rotation pivots on centre
    mw, mh = mask.size
    cx0, cx1, cy0, cy1 = crop[0] * mw, crop[1] * mw, crop[2] * mh, crop[3] * mh
    if cx1 <= cx0 or cy1 <= cy0:
        return
    left, top = px - ax * sx, py - ay * sy
    x0, y0 = max(left + cx0 * sx, 0), max(top + cy0 * sy, 0)
    x1 = min(left + cx1 * sx, frame.width)
    y1 = min(top + cy1 * sy, frame.height)
    ix0, iy0, ix1, iy1 = int(x0), int(y0), int(math.ceil(x1)), int(math.ceil(y1))
    if ix1 - ix0 < 1 or iy1 - iy0 < 1:
        return
    box = (max(0.0, (ix0 - left) / sx), max(0.0, (iy0 - top) / sy),
           min(float(mw), (ix1 - left) / sx), min(float(mh), (iy1 - top) / sy))
    if box[2] <= box[0] or box[3] <= box[1]:
        return
    piece = mask.resize((ix1 - ix0, iy1 - iy0), Image.BILINEAR, box=box)
    if blur > 0.3:
        piece = piece.filter(ImageFilter.GaussianBlur(blur))
    if opacity < 0.995:
        piece = piece.point(_alpha_lut(opacity))
    frame.paste(color, (ix0, iy0), piece)


def draw_text(frame, view, text, key, size, wx, wy, color, scale=1.0, sx=1.0,
              sy=1.0, opacity=1.0, tracking=0.0, crop=(0, 1, 0, 1), blur=0.0,
              rot=0.0, align="center"):
    px, py = view.pt(wx, wy)
    s = size * scale * view.z
    if s < 1.5 or not text:
        return
    # cull: rough extent check before rasterising anything
    ext = s * (0.75 * len(text) + 1) * max(sx, 1)
    if px + ext < 0 or px - ext > view.w or py + s * sy * 1.5 < 0 or py - s * sy * 1.5 > view.h:
        return
    b = min(_bucket(s), MAX_RASTER)        # beyond this we upsample (text is filling frame)
    m, ax, ay = text_mask(key, b, text, tracking)
    if align == "left":
        ax = b * 0.08 + 2
    elif align == "right":
        ax = m.width - (b * 0.08 + 2)
    k = s / b
    blit(frame, m, ax, ay, px, py, k * sx, k * sy, color, opacity, crop, blur, rot)
