"""Trace the supplied VIBE logo and build the dark-site logo files.

Everything lives in one coordinate space: the pixels of the supplied 1033 x 1037 PNG.
Each output file only chooses its own viewBox.

  word_f   VIBE, faithful trace of the supplied letters
  word_s   VIBE for small sizes: same trace, eroded 2.5 units so the hairline gaps and slits stay open
  pin      the red map pin (outer silhouette, the black dot is a hole)
  tag      CREATIVE STUDIOS, set from Teko SemiBold (the supplied tagline matches Teko closely)
"""
import io, json, math, sys
import numpy as np, cv2, potrace
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

import os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
SRC = os.path.join(HERE, 'vibe-logo-supplied.png')
FONT = os.path.join(HERE, '..', '..', 'src', 'app', 'fonts', 'teko-latin-600-normal.woff2')
S = 4  # trace at 4x

WHITE = '#F1F0EE'   # --vibe-text-1
RED = '#E11B2D'     # --vibe-red
RED_TEXT = '#FE3A48'  # --vibe-red-text
BG = '#090909'      # --vibe-bg-0

im = Image.open(SRC).convert('RGBA')
white = Image.new('RGBA', im.size, (255, 255, 255, 255))
rgb = np.array(Image.alpha_composite(white, im).convert('RGB')).astype(np.float32)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
lum = 0.299 * r + 0.587 * g + 0.114 * b
redness = r - 0.5 * (g + b)
ink = 1.0 - np.minimum(np.minimum(r, g), b) / 255.0


def crop(a, x0, y0, x1, y1):
    return a[y0:y1, x0:x1]


def up(a):
    return cv2.resize(a, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)


def fmt(v):
    s = f'{v:.1f}'
    return s[:-2] if s.endswith('.0') else s


def trace(mask, ox, oy, turd=24, alphamax=1.0, opttol=0.6):
    # potracer traces the dark pixels of an 8-bit image, so ink = 0 and background = 255
    bm = potrace.Bitmap(np.where(mask, 0, 255).astype(np.uint8))
    pl = bm.trace(turdsize=turd, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=alphamax,
                  opticurve=True, opttolerance=opttol)
    P = lambda p: f'{fmt(p.x / S + ox)} {fmt(p.y / S + oy)}'
    parts = []
    for curve in pl:
        parts.append('M' + P(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                parts.append('L' + P(seg.c) + 'L' + P(seg.end_point))
            else:
                parts.append('C' + P(seg.c1) + ' ' + P(seg.c2) + ' ' + P(seg.end_point))
        parts.append('Z')
    return ''.join(parts)


def bbox_of(mask, ox, oy):
    ys, xs = np.nonzero(mask)
    return (xs.min() / S + ox, ys.min() / S + oy, (xs.max() + 1) / S + ox, (ys.max() + 1) / S + oy)


# ---- VIBE ------------------------------------------------------------------------------------------------------
WX0, WY0, WX1, WY1 = 66, 405, 972, 698
lum_up = up(crop(lum, WX0, WY0, WX1, WY1))
red_up = up(crop(redness, WX0, WY0, WX1, WY1))
word_mask = (lum_up < 110) & (red_up < 70)
word_f = trace(word_mask, WX0, WY0)
k = int(round(2.5 * S)) * 2 + 1
word_mask_s = cv2.erode(word_mask.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))).astype(bool)
word_s = trace(word_mask_s, WX0, WY0)
WB_F = bbox_of(word_mask, WX0, WY0)
WB_S = bbox_of(word_mask_s, WX0, WY0)
print('word_f bbox', [round(v, 2) for v in WB_F], 'len', len(word_f))
print('word_s bbox', [round(v, 2) for v in WB_S], 'len', len(word_s))

# ---- pin ---------------------------------------------------------------------------------------------------------
PX0, PY0, PX1, PY1 = 340, 222, 470, 402
ink_up = up(crop(ink, PX0, PY0, PX1, PY1))
pin_mask = ink_up > 0.5
# the supplied pin's outline drags a little to one side at the tip (it merges with its drop shadow):
# keep only what the left and right halves share, so the pin is symmetric about its dot
AXIS = 402.7
Xc = (AXIS - PX0) * S
_j = np.floor(2 * Xc - np.arange(pin_mask.shape[1]) - 0.5).astype(int)
_ok = (_j >= 0) & (_j < pin_mask.shape[1])
pin_mask = pin_mask & _ok[None, :] & pin_mask[:, np.clip(_j, 0, pin_mask.shape[1] - 1)]
# the black dot: component of dark pixels fully inside the pin
dark_small = ((crop(lum, PX0, PY0, PX1, PY1) < 100) & (crop(redness, PX0, PY0, PX1, PY1) < 60)).astype(np.uint8)
n, lab, stats, cent = cv2.connectedComponentsWithStats(dark_small, connectivity=8)
dot = None
for i in range(1, n):
    x, y, w, h, area = stats[i]
    if 500 < area < 1000 and abs(w - h) <= 2:
        dot = (cent[i][0] + PX0 + 0.5, cent[i][1] + PY0 + 0.5, math.sqrt(area / math.pi))
print('dot', dot)
pin_sil = trace(pin_mask, PX0, PY0, turd=60, alphamax=1.2, opttol=0.8)
PB = bbox_of(pin_mask, PX0, PY0)
print('pin bbox', [round(v, 2) for v in PB])
dx, dy, dr = dot
dot_path = f'M{fmt(dx - dr)} {fmt(dy)}a{fmt(dr)} {fmt(dr)} 0 1 0 {fmt(2 * dr)} 0a{fmt(dr)} {fmt(dr)} 0 1 0 {fmt(-2 * dr)} 0Z'
pin = pin_sil + dot_path

# ---- ring (for the badge) --------------------------------------------------------------------------------------
dark = (lum < 100) & (redness < 60)
ys, xs = np.nonzero(dark)
H, W = dark.shape
d0 = np.hypot(xs - W / 2, ys - H / 2)
sel = d0 > 485
rx, ry = xs[sel].astype(np.float64), ys[sel].astype(np.float64)
A = np.c_[2 * rx, 2 * ry, np.ones_like(rx)]
sol, *_ = np.linalg.lstsq(A, rx ** 2 + ry ** 2, rcond=None)
cx, cy = sol[0] + 0.5, sol[1] + 0.5
d = np.hypot(rx + 0.5 - cx, ry + 0.5 - cy)
R_mean = d.mean()
# radial profile for thickness
r_in, r_out = np.percentile(d, 0.5), np.percentile(d, 99.5)
ring = dict(cx=round(cx, 2), cy=round(cy, 2), r_in=round(r_in, 2), r_out=round(r_out, 2))
print('ring', ring)

# ---- tagline from Teko SemiBold ---------------------------------------------------------------------------------
tf = TTFont(FONT)
tf.flavor = None
gs = tf.getGlyphSet()
cmap = tf.getBestCmap()
bp = BoundsPen(gs)
gs[cmap[ord('E')]].draw(bp)
CAP_UNITS = bp.bounds[3] - bp.bounds[1]
XS = 0.86  # horizontal scale that matches the supplied lettering


def gname(ch):
    return cmap[ord(ch)]


def adv(ch):
    return tf['hmtx'][gname(ch)][0]


def glyph_path(ch, ox_units, cap_px, baseline, x_origin, xscale=XS):
    """Glyph origin at x_origin + xscale*k*ox_units, baseline at `baseline`, cap height cap_px."""
    kk = cap_px / CAP_UNITS
    pen = SVGPathPen(gs, ntos=lambda v: fmt(v))
    tp = TransformPen(pen, (kk * xscale, 0, 0, -kk, x_origin + kk * xscale * ox_units, baseline))
    gs[gname(ch)].draw(tp)
    return pen.getCommands()


# stacked, faithful: put every glyph on the centre x of the supplied glyph
ORIG = [('C', 188, 205), ('R', 236, 253), ('E', 284, 301), ('A', 332, 352), ('T', 382, 399), ('I', 429, 435),
        ('V', 466, 485), ('E', 516, 532), ('S', 601, 618), ('T', 648, 665), ('U', 695, 712), ('D', 743, 760),
        ('I', 791, 797), ('O', 827, 844), ('S', 875, 892)]
TAG_BASE, TAG_CAP = 762, 34
tag_f = []
for ch, xl, xr in ORIG:
    bpn = BoundsPen(gs)
    gs[gname(ch)].draw(bpn)
    cxu = (bpn.bounds[0] + bpn.bounds[2]) / 2
    kk = TAG_CAP / CAP_UNITS
    origin = (xl + xr) / 2 - kk * XS * cxu
    tag_f.append(glyph_path(ch, 0, TAG_CAP, TAG_BASE, origin))
tag_f = ''.join(tag_f)
TAGB_F = (ORIG[0][1], TAG_BASE - TAG_CAP, ORIG[-1][2], TAG_BASE)


def set_line(text, cap_px, baseline, x_left, track_cap=0.30):
    """A tracked line of Teko caps; the first glyph's ink starts at x_left. Returns (path, width)."""
    kk = cap_px / CAP_UNITS
    track_units = track_cap * CAP_UNITS
    # origin so the first glyph's left ink edge sits at x_left
    bp0 = BoundsPen(gs)
    gs[gname(text[0])].draw(bp0)
    x_units = 0.0
    out = []
    last_right = 0.0
    for ch in text:
        out.append(glyph_path(ch, x_units, cap_px, baseline, x_left - kk * XS * bp0.bounds[0]))
        bpc = BoundsPen(gs)
        gs[gname(ch)].draw(bpc)
        last_right = x_units + bpc.bounds[2]
        x_units += adv(ch) + track_units
    width = kk * XS * (last_right - bp0.bounds[0])
    return ''.join(out), width


data = dict(
    word_f=word_f, word_s=word_s, pin=pin, tag_f=tag_f, ring=ring,
    WB_F=WB_F, WB_S=WB_S, PB=PB, TAGB_F=TAGB_F, CAP_UNITS=CAP_UNITS, dot=dot,
)

# ---- layouts ---------------------------------------------------------------------------------------------------
PIN_SHIFT = WB_S[1] - WB_F[1]   # keep the pin's gap to the letters the same when the letters shrink


def pin_shifted(dy_):
    return f'<g transform="translate(0 {fmt(dy_)})"><path d="{pin}" fill="{RED}" fill-rule="evenodd"/></g>'


def svg(vb, body, title='VIBE Creative Studios'):
    x, y, w, h = vb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{fmt(x)} {fmt(y)} {fmt(w)} {fmt(h)}" '
            f'role="img" aria-label="{title}">{body}</svg>\n')


# A. stacked (faithful): pin, VIBE, tagline
sx0, sy0 = min(WB_F[0], TAGB_F[0]), PB[1]
sx1, sy1 = max(WB_F[2], TAGB_F[2]), TAG_BASE
vb_stacked = (sx0, sy0, sx1 - sx0, sy1 - sy0)
stacked_body = (f'<path d="{word_f}" fill="{WHITE}" fill-rule="evenodd"/>'
                f'<path d="{pin}" fill="{RED}" fill-rule="evenodd"/>'
                f'<path d="{tag_f}" fill="{RED_TEXT}"/>')

# B. horizontal: pin over the I, small-size VIBE, tagline in two lines on the right, top and bottom aligned to the letters
wtop, wbot = WB_S[1], WB_S[3]
LH = wbot - wtop
GAP_LINES = 0.5      # gap between the two lines, in cap heights
CAP_H = LH / (2 + GAP_LINES)
TRACK = 0.26
x_tag = WB_S[2] + 0.20 * LH
l1, w1 = set_line('CREATIVE', CAP_H, wtop + CAP_H, x_tag, TRACK)
l2, w2 = set_line('STUDIOS', CAP_H, wbot, x_tag, TRACK)
hx0, hy0 = WB_S[0], PB[1] + PIN_SHIFT
hx1, hy1 = x_tag + max(w1, w2), wbot
vb_horiz = (hx0, hy0, hx1 - hx0, hy1 - hy0)
horiz_body = (f'<path d="{word_s}" fill="{WHITE}" fill-rule="evenodd"/>'
              + pin_shifted(PIN_SHIFT)
              + f'<path d="{l1}{l2}" fill="{RED_TEXT}"/>')
print('horizontal viewBox', [round(v, 1) for v in vb_horiz], 'tag widths', round(w1, 1), round(w2, 1), 'cap', round(CAP_H, 1))

# C. compact: pin + VIBE (small size)
cx0, cy0 = WB_S[0], PB[1] + PIN_SHIFT
cx1, cy1 = WB_S[2], wbot
vb_compact = (cx0, cy0, cx1 - cx0, cy1 - cy0)
compact_body = (f'<path d="{word_s}" fill="{WHITE}" fill-rule="evenodd"/>' + pin_shifted(PIN_SHIFT))

files = {
    'vibe-logo-stacked.svg': svg(vb_stacked, stacked_body),
    'vibe-logo-horizontal.svg': svg(vb_horiz, horiz_body),
    'vibe-logo-compact.svg': svg(vb_compact, compact_body, 'VIBE'),
}

# D. badge: the supplied composition, reversed (dark disc, light ring)
rc, ro, ri = (ring['cx'], ring['cy']), ring['r_out'], ring['r_in']
vb_badge = (rc[0] - ro, rc[1] - ro, 2 * ro, 2 * ro)
badge_body = (f'<circle cx="{fmt(rc[0])}" cy="{fmt(rc[1])}" r="{fmt(ro)}" fill="{BG}"/>'
              f'<circle cx="{fmt(rc[0])}" cy="{fmt(rc[1])}" r="{fmt((ro + ri) / 2)}" fill="none" stroke="{WHITE}" stroke-width="{fmt(ro - ri)}"/>'
              + stacked_body)
files['vibe-badge.svg'] = svg(vb_badge, badge_body)

os.makedirs(OUT, exist_ok=True)
for name, content in files.items():
    open(os.path.join(OUT, name), 'w').write(content)
    print(name, len(content), 'bytes')
json.dump(dict(vb_stacked=vb_stacked, vb_horiz=vb_horiz, vb_compact=vb_compact, vb_badge=vb_badge, ring=ring,
               PIN_SHIFT=PIN_SHIFT, CAP_H=CAP_H, WB_F=WB_F, WB_S=WB_S, PB=PB),
          open(os.path.join(OUT, 'geometry.json'), 'w'), indent=1)
