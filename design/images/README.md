# Cover art

`public/images/covers/stage-01.jpg` to `stage-36.jpg` (1440 x 810) and the two About pictures, `public/images/about-home.jpg` (4:3) and `about-page.jpg` (16:10), are **drawn by `generate_covers.py`. They are not photographs and they are not AI-model images.** The script builds smoke, light beams, out-of-focus lights, an optional crowd silhouette and film grain from noise, in the Stage Light palette (deep red, warm white, near-black).

Why they exist: no real photograph was available for most of the page. Every Bulletin story, the home Bulletin cards and the two About slots would otherwise show an empty "Photo · 16:9" box. The stock libraries (Unsplash, Pexels, Freepik) could not be reached from the environment the site was built in, and the spec (section 7) asks for real VIBE photography rather than generic stage shots, so the art is anonymous atmosphere only: no faces, no text, nobody recognisable, nothing that claims to show a VIBE event. It belongs to the project (no third-party material), so there is no licence to check.

They are a fallback, not content. A story with its own photograph keeps it: give the post an `image` and the cover is not used (see `src/lib/content.ts`, `withCover`).

## Where they are used

| Slot | How |
| --- | --- |
| Bulletin story (card, featured card, article header) | `coverFor(slug)` in `src/content/covers.ts` picks one of the 36 from a hash of the slug, so a story keeps the same cover whatever its position. For the 33 stories on the live site that gives 27 different covers, and none repeats within any six neighbours (two rows of the grid) |
| Home About block, About page | `aboutArt.home`, `aboutArt.page` in the same file, used by `src/content/about.ts` |
| Hero | Not generated: `public/images/hero-stage.jpg` is a real photograph (see the README at the project root about its licence) |
| Artists, founders | Not filled on purpose: a named person should show their own portrait, so these keep the monogram placeholder |

The art carries an empty `alt` (decorative), so a screen reader skips it. When a real photograph replaces one, give it a real description.

## Rebuild or change

```bash
pip install numpy opencv-python-headless pillow
python3 generate_covers.py ../../public/images/covers                     # the 36 covers, seeds 1000 + n x 7919
python3 generate_covers.py out --count 12 --seed 5000                     # a different set
python3 generate_covers.py out --name about-home --size 1440x1080 --seed 7   # one picture, 4:3
```

The two About pictures were chosen by eye from six renders each; the seeds were not written down, so the committed JPEGs are the originals. Use `--name` with any `--seed` to make a new candidate.

If `COVER_COUNT` in `src/content/covers.ts` changes, change the number of files to match, and note that the slug hash then picks differently.

## Replacing the art with photographs

1. Put the photographs in `public/images`, 1440 px wide, JPEG, under about 150 KB each.
2. Give each post `image: { src, alt, focal }` (the fields are in `src/content/types.ts`). The slot keeps its ratio, so nothing shifts.
3. When every story has its own photograph, `covers.ts` and the `covers` folder can be deleted, and `withCover` in `src/lib/content.ts` removed.
