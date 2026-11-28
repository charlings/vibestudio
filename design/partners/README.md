# Partner logos

The logo files themselves are in `public/partners/` (this note is kept out of `public/` so it is not published).

The "Our partners" strip on the home page shows five listening platforms, in the order of the live site, each as its
logo. The platform's name is the image's alt text. A platform with no logo file shows its name in display type.

## What ships today

| Platform      | File                | What it is                                                         |
| ------------- | ------------------- | ------------------------------------------------------------------ |
| Spotify       | `spotify.svg`       | Stand-in: Simple Icons mark, white, no wordmark                    |
| Apple Music   | `apple-music.svg`   | Stand-in: Simple Icons mark, white, no wordmark                    |
| Amazon Music  | `amazon-music.svg`  | **Not there yet.** No open icon set has it, so the name shows      |
| Deezer        | `deezer.svg`        | Stand-in: Simple Icons mark, white, no wordmark                    |
| YouTube Music | `youtube-music.svg` | Stand-in: Simple Icons mark, white, no wordmark                    |

The four stand-ins are from the open-source [Simple Icons](https://simpleicons.org) set, version 16.38.1. Its SVG
files are released under CC0, and the only change here is `fill="#fff"` on the `<svg>` tag so they show on the dark
strip. The names and marks belong to their owners (Simple Icons asks its users to check each brand's permissions and
guidelines), and they are not the platforms' own artwork.

## Swapping in the official logos

Each platform publishes its own logos and rules. The brand pages listed by Simple Icons (check that they are still
current):

- Spotify: https://developer.spotify.com/documentation/general/design-and-branding/#using-our-logo
- Apple Music: https://www.apple.com/itunes/marketing-on-music/identity-guidelines.html#apple-music-icon
- Deezer: https://deezerbrand.com/document/37#/-/logo
- YouTube Music: https://partnermarketinghub.withgoogle.com/#/brands
- Amazon Music: look for its brand or press kit.

Put the file in `public/partners/` under the name in the table and rebuild. No code change is needed.

- A file with the same name replaces the stand-in. `.png` and `.webp` also work (the folder is checked for `.svg`, then
  `.png`, then `.webp`), so delete the old `.svg` if you add a `.png` of the same platform.
- The strip sits on a dark background: use each brand's white or reversed version, as supplied. Logos are shown 32 px
  tall (a wide logo is narrower than its cell), in their own colours, with no filter or recolouring, which the brand
  rules usually do not allow.
- Read each platform's guidelines first (clear space, minimum size, how the name may be used). Apple's are the
  strictest: it asks for its own Apple Music badges and icon.
- To change the list or the order, edit `partners` in `src/content/site.ts`.
