"""Swap the old round VIBE logo on the four artist booking posters for the current badge.

originals/ holds the posters exactly as supplied (taken from the live site, 28 November 2026).
The old logo is a white disc with a black outline and black VIBE at the top left of the three portrait posters, and a
small dark ring at the bottom left of King de Deejay's square graphic. The new badge (public/brand/vibe-badge.svg:
dark disc, light ring, white VIBE, red pin) is drawn a little larger than the old one and centred on the same spot,
so nothing of the old logo shows.

Also writes king-de-deejay-card.jpg: his graphic is half photo, half text, so the 4:5 cards use the photo half.

usage:  python3 replace_logo.py        (run from this folder; writes ../../public/images/artists)
needs:  pillow, rsvg-convert (librsvg)
"""
import os
import subprocess
import tempfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'originals')
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'public', 'images', 'artists'))
BADGE = os.path.normpath(os.path.join(HERE, '..', '..', 'public', 'brand', 'vibe-badge.svg'))

# centre and radius (px) of the disc that covers the old logo, measured on the supplied files
OLD_LOGO = {
    'haze-46': (102.5, 105.9, 80),        # old disc: radius 76 including its outline
    'shaun-mistro': (102.5, 105.9, 80),
    'rafiki-rhythms': (102.5, 105.9, 80),
    'king-de-deejay': (603.8, 1037.9, 29.5),  # old ring: radius about 25.5
}

QUALITY = 86


def badge_png(diameter: int) -> Image.Image:
    """The badge as RGBA at `diameter` px: drawn at 4x and reduced, so the thin ring stays smooth."""
    with tempfile.TemporaryDirectory() as tmp:
        big = os.path.join(tmp, 'badge.png')
        subprocess.run(['rsvg-convert', '-w', str(diameter * 4), '-h', str(diameter * 4), BADGE, '-o', big], check=True)
        return Image.open(big).convert('RGBA').resize((diameter, diameter), Image.LANCZOS)


def put_badge(img: Image.Image, cx: float, cy: float, r: float) -> Image.Image:
    d = int(round(r * 2))
    badge = badge_png(d)
    canvas = img.convert('RGBA')
    # paste at a sub-pixel-accurate whole-pixel position (centre rounded)
    canvas.alpha_composite(badge, (int(round(cx - d / 2)), int(round(cy - d / 2))))
    return canvas.convert('RGB')


def save(img: Image.Image, name: str) -> None:
    path = os.path.join(OUT, name)
    img.save(path, quality=QUALITY, optimize=True, progressive=True)
    print(f'{name}: {img.width} x {img.height}, {os.path.getsize(path) // 1024} KB')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for slug, (cx, cy, r) in OLD_LOGO.items():
        poster = Image.open(os.path.join(SRC, f'{slug}.jpg')).convert('RGB')
        done = put_badge(poster, cx, cy, r)
        save(done, f'{slug}.jpg')
        if slug == 'king-de-deejay':
            # the photo half, 4:5, no text: 565 x 706 from the top left
            save(done.crop((0, 0, 565, 706)), 'king-de-deejay-card.jpg')
