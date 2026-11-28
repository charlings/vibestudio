"""Generated cover art for Bulletin posts that have no photograph yet.

These are NOT photographs and not AI-model images: they are drawn by this script (smoke noise, light beams,
bokeh, an optional crowd silhouette, grain) in the Stage Light palette, so a story card is never an empty box.
Each file is anonymous atmosphere: no faces, no text, nobody recognisable, nothing that claims to show a VIBE event.
Replace a story's cover by giving the post an `image` in the CMS; the art is only the fallback.

usage: python3 generate_covers.py <output dir> [--count 36] [--size 1440x810] [--seed 1000] [--name about-home]
  default: stage-01.jpg ... stage-36.jpg, 1440 x 810 (the Bulletin covers)
  --name writes one file with that name instead, from --seed (used for the two About photos)
needs: numpy, opencv-python-headless, pillow
"""
import argparse, math, os
import numpy as np
import cv2
from PIL import Image, ImageDraw

_ap = argparse.ArgumentParser()
_ap.add_argument('out')
_ap.add_argument('--count', type=int, default=36)
_ap.add_argument('--size', default='1440x810')
_ap.add_argument('--seed', type=int, default=1000)
_ap.add_argument('--name')
_args = _ap.parse_args()
OUT = _args.out
COUNT = _args.count
W, H = (int(v) for v in _args.size.split('x'))
os.makedirs(OUT, exist_ok=True)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(rng, scale, shape=(H, W)):
    """Smooth value noise: a small random grid, cubic-resized to the frame."""
    gh, gw = max(2, int(round(scale * shape[0] / shape[1] * 1.0)) + 2), max(2, scale + 2)
    g = rng.random((gh, gw)).astype(np.float32)
    return cv2.resize(g, (shape[1], shape[0]), interpolation=cv2.INTER_CUBIC)


def fbm(rng, base, octaves=5, shape=(H, W)):
    out = np.zeros(shape, np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        out += amp * noise(rng, base * (2 ** o), shape)
        tot += amp
        amp *= 0.5
    return out / tot


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def render(seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # ---- smoke -------------------------------------------------------------------------------------
    warp = (fbm(rng, 2, 3) - 0.5) * 220
    warp2 = (fbm(rng, 2, 3) - 0.5) * 160
    s = fbm(rng, 3, 6)
    s = cv2.remap(s, xx + warp, yy + warp2, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    s = (s - s.min()) / (s.max() - s.min())
    density = smoothstep(0.30, 0.82, s)
    density *= 0.45 + 0.75 * (yy / H) ** 0.8  # thicker toward the stage, thin near the rig
    fine = fbm(rng, 7, 5)  # finer wisps, so a beam breaks up the way light does in smoke
    fine = cv2.remap(fine, xx + warp * 0.35, yy + warp2 * 0.35, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    wisp = smoothstep(0.28, 0.78, 0.45 * s + 0.55 * (fine - fine.min()) / (fine.max() - fine.min()))
    # ---- colour: ambient haze is deep red, beams are red or warm white ------------------------------
    red = np.array([0.92, 0.07, 0.12], np.float32)
    deep = np.array([0.55, 0.02, 0.05], np.float32)
    warm = np.array([1.0, 0.72, 0.70], np.float32)
    img = np.zeros((H, W, 3), np.float32)
    img += 0.012
    img += density[..., None] * deep * 0.34
    # a soft pool of colour on one side, so the frame has a mood
    side = rng.choice([0.15, 0.85]) * W
    pool = np.exp(-(((xx - side) / (W * 0.55)) ** 2 + ((yy - H * 0.55) / (H * 0.7)) ** 2))
    img += pool[..., None] * deep * 0.22 * (0.5 + density[..., None])

    # ---- beams --------------------------------------------------------------------------------------
    nb = int(rng.integers(3, 7))
    for b in range(nb):
        sx = rng.uniform(-0.08, 1.08) * W
        sy = rng.uniform(-0.12, 0.02) * H
        tilt = rng.uniform(-0.75, 0.75)  # radians from straight down
        theta0 = math.pi / 2 + tilt
        sig = rng.uniform(0.045, 0.115)
        length = rng.uniform(0.55, 1.15) * H
        dx, dy = xx - sx, yy - sy
        r = np.hypot(dx, dy) + 1e-3
        th = np.arctan2(dy, dx)
        dth = np.arctan2(np.sin(th - theta0), np.cos(th - theta0))
        cross = np.exp(-0.5 * (dth / sig) ** 2)
        core = np.exp(-0.5 * (dth / (sig * 0.33)) ** 2)
        along = np.exp(-r / length) * smoothstep(0, 40, r)
        scatter = 0.18 + 1.25 * wisp
        colour = warm if rng.random() < 0.35 else red
        amp = rng.uniform(0.75, 1.45)
        light = (cross * 0.85 + core * 0.55) * along * scatter * amp
        img += light[..., None] * colour
        # where the beam lands: a soft pool in the haze
        ex, ey = sx + math.cos(theta0) * length * 0.9, sy + math.sin(theta0) * length * 0.9
        pool_b = np.exp(-(((xx - ex) / (W * 0.16)) ** 2 + ((yy - ey) / (H * 0.07)) ** 2)) * amp * 0.5
        img += pool_b[..., None] * colour * (0.35 + density[..., None])
        # the fixture head, when it is inside the frame
        if 0 <= sx <= W and sy > -20:
            d = np.hypot(dx, dy)
            img += (np.exp(-(d / 26) ** 2) * 1.2 + np.exp(-(d / 90) ** 2) * 0.35)[..., None] * colour

    # ---- backlight behind the crowd
    band_y = rng.uniform(0.74, 0.82) * H
    band = np.exp(-(((yy - band_y) / (H * 0.075)) ** 2)) * (0.35 + 0.9 * density)
    img += band[..., None] * (deep * 0.85 + red * 0.15) * rng.uniform(0.55, 0.95)

    # ---- bokeh: out-of-focus lights --------------------------------------------------------------
    bok = Image.new('L', (W, H), 0)
    bd = ImageDraw.Draw(bok)
    for _ in range(int(rng.integers(8, 22))):
        cx, cy = rng.uniform(0, W), rng.uniform(0.15, 0.85) * H
        rad = rng.uniform(10, 46)
        a = int(rng.uniform(18, 70))
        bd.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=a)
    bokeh = blur(np.asarray(bok, np.float32) / 255.0, 2.0)
    bk_col = red if rng.random() < 0.7 else warm
    img += bokeh[..., None] * bk_col * 0.9

    # ---- crowd silhouette -------------------------------------------------------------------------
    phones = []
    if rng.random() < 0.72:
        S = 2
        for row, (base_y, head_r, sigma, haze) in enumerate([(0.80, 24, 4.2, 0.22), (0.88, 36, 2.4, 0.10), (0.99, 54, 1.2, 0.0)]):
            m = Image.new('L', (W * S, H * S), 0)
            d = ImageDraw.Draw(m)
            x = -rng.uniform(0, head_r * 2)
            while x < W + 80:
                r_h = head_r * rng.uniform(0.85, 1.12)
                cy = base_y * H - rng.uniform(0, head_r * 0.9)
                # shoulders then head
                d.ellipse(((x - r_h * 2.1) * S, (cy + r_h * 0.9) * S, (x + r_h * 2.1) * S, (cy + r_h * 4.6) * S), fill=255)
                d.ellipse(((x - r_h) * S, (cy - r_h) * S, (x + r_h) * S, (cy + r_h * 1.15) * S), fill=255)
                if rng.random() < 0.085:  # a raised arm
                    ang = rng.uniform(-0.35, 0.35)
                    ln = rng.uniform(r_h * 3.2, r_h * 6.0)
                    w_ = r_h * rng.uniform(0.2, 0.28)
                    ax, ay = x + rng.uniform(-r_h, r_h), cy + r_h * 1.6
                    tx, ty = ax + math.sin(ang) * ln, ay - math.cos(ang) * ln
                    d.line((ax * S, ay * S, tx * S, ty * S), fill=255, width=int(w_ * 2 * S))
                    d.ellipse(((tx - w_ * 1.5) * S, (ty - w_ * 1.9) * S, (tx + w_ * 1.5) * S, (ty + w_ * 1.2) * S), fill=255)
                if row < 2 and rng.random() < 0.07:  # a phone held up
                    px, py = x + rng.uniform(-r_h, r_h), cy - r_h * rng.uniform(1.8, 3.4)
                    phones.append((px, py, r_h))
                x += r_h * rng.uniform(1.5, 2.3)
            mm = np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255.0
            mm = blur(mm, sigma)
            tint = (img.mean(axis=2, keepdims=True) * 0.0 + 1) * deep * haze
            img = img * (1 - mm[..., None]) + tint * mm[..., None]

    for px, py, r_h in phones:
        pw, ph = r_h * 0.34, r_h * 0.6
        patch = np.exp(-(((xx - px) / (pw * 3.2)) ** 2 + ((yy - py) / (ph * 3.2)) ** 2))
        img += patch[..., None] * np.array([0.55, 0.62, 0.8], np.float32) * 0.5
        core = (np.abs(xx - px) < pw / 2) & (np.abs(yy - py) < ph / 2)
        img[core] = np.array([0.9, 0.95, 1.0], np.float32)

    # ---- bloom, vignette, tone, grain --------------------------------------------------------------
    bright = np.clip(img - 0.55, 0, None)
    img += blur(bright, 16) * 0.9 + blur(bright, 60) * 0.7
    vx, vy = (xx / W - 0.5), (yy / H - 0.5)
    img *= (1 - 0.55 * (vx ** 2 + vy ** 2) * 2.2)[..., None]
    img = 1 - np.exp(-img * 1.35)
    img = np.clip(img, 0, 1) ** 1.08
    grain = rng.normal(0, 0.018, (H, W)).astype(np.float32)
    img += grain[..., None] * (0.5 + img.mean(axis=2, keepdims=True))
    # tiny chromatic shift
    img[..., 0] = np.roll(img[..., 0], 1, axis=1)
    img[..., 2] = np.roll(img[..., 2], -1, axis=1)
    return (np.clip(img, 0, 1) * 255).astype(np.uint8)


if _args.name:
    path = os.path.join(OUT, f'{_args.name}.jpg')
    Image.fromarray(render(_args.seed)).save(path, quality=72, optimize=True, progressive=True)
    print(path, os.path.getsize(path) // 1024, 'KB')
else:
    for i in range(COUNT):
        path = os.path.join(OUT, f'stage-{i + 1:02d}.jpg')
        Image.fromarray(render(_args.seed + i * 7919)).save(path, quality=70, optimize=True, progressive=True)
        print(path, os.path.getsize(path) // 1024, 'KB')
