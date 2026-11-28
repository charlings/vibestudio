"""Compose the favicon, app icons and badge PNG from the logo SVGs made by build_logo.py.

usage: python3 build_icons.py <dir with the logo svgs> <output dir>
"""
import os, re, struct, subprocess, sys
from PIL import Image

SRC_DIR, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
BG = '#090909'


def read(name):
    t = open(os.path.join(SRC_DIR, name)).read()
    m = re.search(r'<svg[^>]*viewBox="([^"]+)"[^>]*>(.*)</svg>', t, re.S)
    vb = [float(v) for v in m.group(1).split()]
    return vb, m.group(2)


def f(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return s


def place(name, cx, cy, width):
    """Nested svg: the logo `name` scaled to `width`, its bounding box centred on (cx, cy)."""
    vb, body = read(name)
    h = width * vb[3] / vb[2]
    return (f'<svg x="{f(cx - width / 2)}" y="{f(cy - h / 2)}" width="{f(width)}" height="{f(h)}" '
            f'viewBox="{" ".join(f(v) for v in vb)}">{body}</svg>')


def tile(size, logo, width_frac, radius=0.0, cy_frac=0.5):
    r = f' rx="{f(size * radius)}"' if radius else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">'
            f'<rect width="{size}" height="{size}"{r} fill="{BG}"/>'
            + place(logo, size / 2, size * cy_frac, size * width_frac) + '</svg>')


def render(svg_text, px, out_png, bg=None):
    tmp = out_png + '.svg'
    open(tmp, 'w').write(svg_text)
    cmd = ['rsvg-convert', '-w', str(px), '-h', str(px), tmp, '-o', out_png]
    if bg:
        cmd[1:1] = ['-b', bg]
    subprocess.run(cmd, check=True)
    os.remove(tmp)


# favicon: dark rounded tile with the compact lockup (VIBE + pin; the tagline would be a smear at 16 px)
fav = tile(64, 'vibe-logo-compact.svg', 0.86, radius=0.2)
open(os.path.join(OUT, 'icon.svg'), 'w').write(fav)

# ICO with a separately rendered PNG for each size (a downscaled 48 px looks mushy at 16 px)
ico_sizes = (16, 32, 48)
blobs = []
for s in ico_sizes:
    p = os.path.join(OUT, f'_ico{s}.png')
    render(fav, s, p)
    blobs.append(open(p, 'rb').read())
    os.remove(p)
header = struct.pack('<HHH', 0, 1, len(ico_sizes))
offset = 6 + 16 * len(ico_sizes)
entries = b''
for s, blob in zip(ico_sizes, blobs):
    entries += struct.pack('<BBBBHHII', s, s, 0, 0, 1, 32, len(blob), offset)
    offset += len(blob)
open(os.path.join(OUT, 'favicon.ico'), 'wb').write(header + entries + b''.join(blobs))

# app icons: dark square, stacked lockup with the tagline; the maskable one stays inside the 80 % safe circle
render(tile(180, 'vibe-logo-stacked.svg', 0.70), 180, os.path.join(OUT, 'apple-icon.png'))
render(tile(192, 'vibe-logo-stacked.svg', 0.68), 192, os.path.join(OUT, 'icon-192.png'))
render(tile(512, 'vibe-logo-stacked.svg', 0.68), 512, os.path.join(OUT, 'icon-512.png'))
render(tile(512, 'vibe-logo-stacked.svg', 0.60), 512, os.path.join(OUT, 'maskable-512.png'))

# badge as a PNG avatar (transparent outside the ring)
vb, body = read('vibe-badge.svg')
badge = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="{" ".join(f(v) for v in vb)}">{body}</svg>')
render(badge, 1024, os.path.join(OUT, 'vibe-badge.png'))
print(sorted(os.listdir(OUT)))
