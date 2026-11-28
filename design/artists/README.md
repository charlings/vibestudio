# Artist pictures

The four pictures on the artist cards and profiles are the booking posters VIBE sent from the live site
(vibestudios.co.za, 28 November 2026). Each had the old round VIBE logo on it. It was replaced with the current
badge (`public/brand/vibe-badge.svg`: dark disc, light ring, white VIBE, red pin, red tagline).

| Folder | What is in it |
| --- | --- |
| `originals/` | The four posters exactly as supplied. Never edited. |
| `replace_logo.py` | Draws the badge over the old logo on each original and writes the site files. |
| `../../public/images/artists/` | What the site serves: `haze-46.jpg`, `shaun-mistro.jpg`, `rafiki-rhythms.jpg` (A4, 1200 x 1696), `king-de-deejay.jpg` (square, 1080 x 1080) and `king-de-deejay-card.jpg` (565 x 706). |

## Re-running it

```bash
cd design/artists
python3 replace_logo.py        # needs pillow and rsvg-convert (librsvg)
```

The script reads `originals/`, so a new badge or a different size is a one-line change followed by a re-run.

## How the old logo was replaced

- On the three A4 posters the old logo is a white disc with a black outline at the top left. It measures 73.9 px
  in radius (76 with its outline), centred 102.5 px from the left and 105.9 px from the top, and it is in the same
  place on all three. The new badge is drawn 80 px in radius on the same centre, so nothing of the old one shows.
- On King de Deejay's square graphic the old logo is a small dark ring at the bottom left, next to the booking
  email address. It is about 25.5 px in radius at 603.8, 1037.9. The new badge is 29.5 px in radius on that spot.
- The badge is rendered at four times its size and reduced, so the thin light ring stays smooth. The result is
  saved as a progressive JPEG at quality 86 (about 235 to 340 KB each for the three A4 posters).
- `tests/images.spec.ts` checks a point inside where each old logo was: the supplied files are light there (white
  or pink), the new files are dark.

## How they are used

- **Profile page:** the poster is shown whole. The slot takes its ratio from `width` and `height` in
  `src/content/artists.ts` (1200 x 1696, or 1 x 1), so nothing is cropped. The text description names the artist and says
  the poster lists the booking rates and technical equipment.
- **Cards** (home, Artists page, "More artists" on a profile): a 4:5 crop. The three A4 posters are shown from the
  top (the faces and the title), and the bottom edge fades into the page, because a hard crop slices through the small print.
  King de Deejay's card uses `king-de-deejay-card.jpg`, the top-left 565 x 706 of his graphic: the photo half, with no text.
  Card pictures are decorative (empty alt text), because the name and role under each one are the link's text.

## Why the posters are not cleaner

A poster has its text printed in the picture, so it cannot be cut into a clean 4:5 portrait: the title crosses the
chin or chest on every one. Inpainting the text out was rejected, because it would invent parts of a real person's
picture. The cleaner answer is a portrait without text from each artist.

The booking rates and technical riders in the posters are public on the profile pages, as they are on the live site.
They are part of the picture, so a screen reader does not read them: if VIBE wants them as page text, add them to `facts`
in `src/content/artists.ts` (after checking they are current).

## Replacing a poster with a clean portrait

1. Put the file in `public/images/artists/` (a 4:5 JPEG about 1200 x 1500, under 200 KB, with the face in the middle 60 %).
2. In `src/content/artists.ts`, set `image: { src, alt, focal }` for that artist. **Leave out `width` and `height`**:
   without them the profile and the card both show a plain 4:5 portrait, with no crop and no fade. Remove `cardImage` if it was set.
3. Write the alt text as a description of the person, for example "Haze 46 in a black cap, looking to the side".
