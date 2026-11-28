# VIBE logo for the dark site

`vibe-logo-supplied.png` is the logo VIBE sent: black VIBE, red pin and tagline on a white disc. The site is dark, so it needs a light-on-dark version. The vector files in `public/brand` were made from it:

| File | What it is | Used for |
| --- | --- | --- |
| `vibe-logo-stacked.svg` | Pin, VIBE, tagline underneath (the supplied arrangement) | Footer, app icons, anywhere there is room |
| `vibe-logo-horizontal.svg` | Pin and VIBE, the tagline beside them in two lines | Header and menu (under the word, the tagline would be about 3 px tall) |
| `vibe-logo-compact.svg` | Pin and VIBE, no tagline | Header under 360 px wide and from 1024 to 1119 px (where the five links and the horizontal logo do not fit side by side), favicon |
| `vibe-badge.svg`, `.png` | The supplied disc, reversed: dark disc, light ring | Social avatars |

What changed from the supplied file: VIBE is white (`#F1F0EE`); the pin is the site red (`#E11B2D`, the supplied red measures `#E91D24`); the tagline is the lighter text red (`#FE3A48`) so the thin letters stay readable on black. The pin is redrawn as one red shape with the dot as a hole, because the black outline and the drop shadow cannot show on a dark ground. The small-size lockups (`horizontal`, `compact`) use the same letters thinned by 2.5 units on every edge, so the hairline slits in B and E and the gaps between letters stay open at 25 px tall.

**This is a trace of a 1033 px PNG, not the master artwork.** VIBE's designer should supply the original vector file; drop it into `public/brand` under the same names and every placement updates. The tagline in the supplied file is Teko (the same family the site uses), so it is set from the Teko outlines instead of traced.

## Rebuild

```bash
pip install potracer opencv-python-headless numpy pillow fonttools brotli
python3 build_logo.py out                 # writes the four SVGs and geometry.json into out/
for f in out/*.svg; do npx svgo@3 --config svgo.config.cjs "$f" -o "min/$(basename $f)"; done
python3 build_icons.py min icons          # favicon, apple-icon.png, icon-192/512, maskable-512, vibe-badge.png
```

`rsvg-convert` (librsvg) is needed for the PNGs.
