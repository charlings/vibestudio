# VIBE Creative Studios: front end

The VIBE site, built from the UI improvement spec (version 2) and its mockups. Next.js 16 (App Router), React 19 and TypeScript, with plain CSS (CSS Modules plus design tokens as CSS variables). No UI library.

- Eight page types: Home, About, Artists, Artist profile (4 artists), VIBE Bulletin, Article (33 stories), Contact and a designed 404.
- The look is the "Stage Light" system from the mockups: near-black grounds, red `#E11B2D`, Teko capitals for display type, Roboto for text, square corners.
- The logo is VIBE's own, reversed for the dark ground: VIBE in white, the red pin, the tagline visible. It is in the header, the menu, the footer, the favicon and app icons, and on every share image (see **Logo** below).
- Pictures: the hero is a real stage photograph, and the four artists show the booking posters VIBE supplied from the live site (with the old round logo replaced by the new badge). The Bulletin covers and the two About pictures are **generated art, not photographs** (see **Photos** below).
- Home ends with an **Our partners** strip showing the logos of Spotify, Apple Music, Amazon Music, Deezer and YouTube Music: open-source stand-in marks for four, and Amazon Music's name until its file is added (see **Our partners** below).
- Content lives in typed files (`src/content`) that mirror the CMS fields in spec section 9, so a CMS can replace them without touching the UI.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm run start
npm run typecheck
```

End-to-end tests (first time on a machine: `npx playwright install chromium`):

```bash
npm run build
npm run test:e2e       # starts the site on port 3100 itself, or reuses one already running there
```

## Updating this folder

The project is in the repository https://github.com/charlings/vibestudio (branch `main`), and each finished phase is a commit there.

**First time.** Open a terminal (Command Prompt or PowerShell) in the folder that should hold the project, for example your Desktop. The clone creates a folder called `vibestudio`, named after the repository, so there is only one name to remember:

```bat
git clone https://github.com/charlings/vibestudio.git
cd vibestudio
npm install
npm run dev
```

If the folder already holds the project from a zip, open a terminal inside it and connect it instead. This replaces the project files with the repository's; `node_modules` and `.env.local` are left alone:

```bat
git init -b main
git remote add origin https://github.com/charlings/vibestudio.git
git fetch origin
git reset --hard origin/main
git branch --set-upstream-to=origin/main main
npm install
```

**Every update after that:** `git pull`, then `npm install` (quick when nothing changed). If you have edited files yourself, commit or stash them first, or `git pull` will say which files clash.

### Without git

Each finished phase also comes as a new `vibe-studios-web.zip`. The first time, unzip it into the folder that should hold the project (for example `C:\Users\charles.udeh\Desktop`), run `npm install` and `npm run dev`. After that, for every update:

1. Download the new zip (it lands in your Downloads folder).
2. Double-click `update.cmd` in the project folder. It unpacks the newest `vibe-studios-web*.zip` from Downloads over the project, then runs `npm install`. It needs nothing but Node (Windows 10 and 11 include `tar`) and no admin rights. To use a zip from somewhere else, run `update.cmd "C:\path\to\vibe-studios-web.zip"`.

`node_modules`, `.next` and `.env.local` are not in the zip, so they are never touched. A file that a later phase removes stays on disk until you delete it; the hand-off note names any. To unpack by hand instead, extract the zip into the folder that holds the project and choose Replace.

## Settings (`.env.local`, see `.env.example`)

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address. Used for canonical links, the sitemap and share images. Defaults to `https://www.vibestudios.co.za`. |
| `NEXT_PUBLIC_SHOW_SLOT_LABELS` | `true` (default) shows the "Photo · 16:9" captions on image placeholders and the "article body not imported" note. Set `false` once real photos and article bodies are in. |
| `ENQUIRY_WEBHOOK_URL` | Where enquiries go: any HTTPS endpoint that accepts a JSON POST (Wix automation, n8n, Zapier, your own API). **Required in production.** Without it the form answers 503 and shows the phone and WhatsApp fallback, so an enquiry is never silently lost. |
| `ENQUIRY_WEBHOOK_SECRET` | Optional. Sent as the `x-vibe-secret` header with each enquiry. |
| `ENQUIRY_DEMO` | `true` lets a production build accept enquiries without a webhook (it logs them). For previews only. |

The enquiry is posted as JSON: `receivedAt`, `type`, `firstName`, `lastName`, `email`, `message` and, when booking, `artist`. It is validated again on the server, has a hidden spam-trap field, and times out after 8 seconds.

## Routes

| Address | Page |
| --- | --- |
| `/` | Home: hero and next-event strip, About, Services, Artists, Bulletin, Contact, Our partners |
| `/about` | About us |
| `/artists`, `/artists/[slug]` | Roster and artist profiles |
| `/bulletin`, `/bulletin/[slug]` | Bulletin index (filters, Load more) and articles |
| `/contact` | Contact page. `?type=book-an-artist` and `?artist=Haze%2046` preselect the form |
| `/api/enquiry` | Form endpoint |
| `/sitemap.xml`, `/robots.txt` | Search engine files |
| `/manifest.webmanifest`, `/icon.svg`, `/favicon.ico`, `/apple-icon.png` | Web app manifest and icons: the logo as favicon and home-screen icon |
| `/…/opengraph-image` | A share image for every page (1200 x 630 PNG, under 140 KB) |

Old WordPress addresses reach their new home in a single 301 (`next.config.ts`): `/contactus`, `/blog/…`, `/events/…`, `/news/…`, `/podcasts/…`, `/new-releases/…`, `/artists/haze`, `/artists/king`, `/author/…`, and any address with a trailing slash.

## Spec section to code

| Spec section | Where it lives |
| --- | --- |
| 3 Sitemap and redirects | `next.config.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` |
| 4 Design tokens | `src/styles/tokens.css`, `type.css`, `base.css`; fonts in `src/app/fonts`, loaded in `src/app/layout.tsx` |
| 5 Layout, responsive, scroll | `src/styles/layout.css`, `src/components/ui/Section.tsx`, `PageShell.tsx`, scroll snap in `base.css` |
| 6.1 Header and menu | `src/components/site/Header.tsx`, `DesktopNav.tsx`, `MobileMenu.tsx`, `Logo.tsx` |
| 6.1 and 15 Logo and icons | `public/brand`, `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `manifest.ts`, `public/icons`; how they were made: `design/logo` |
| 6.2 Buttons | `src/components/ui/Button.tsx`, `TextLink.tsx` |
| 6.3 Progress bar | `src/components/site/ScrollProgress.tsx` |
| 6.4 Next-event strip | `src/components/site/NextEventStrip.tsx` and `.module.css` (the breathing), `BreathingSection.tsx`, `src/content/event.ts` |
| 6.5 Service row | `src/components/cards/ServiceRow.tsx`, `home/ServicesBlock.tsx`, `src/content/services.ts` |
| 6.6 Artist card | `src/components/cards/ArtistCard.tsx` |
| 6.7 Bulletin cards and filters | `cards/PostCard.tsx`, `FeaturedPost.tsx`, `bulletin/BulletinBrowser.tsx`, `ui/Chip.tsx` |
| 6.8 Forms | `src/components/forms/EnquiryForm.tsx`, `src/app/api/enquiry/route.ts`, `src/content/enquiry.ts` |
| 6.9 Footer | `src/components/site/Footer.tsx` |
| 7 Imagery | `src/components/ui/ImageSlot.tsx`, `src/content/covers.ts`, `public/images`; how the generated art is made: `design/images`; how the artist posters were prepared: `design/artists` |
| 8.1 Home | `src/app/page.tsx`, `src/components/home/*`, `contact/ContactSection.tsx`; Our partners: `home/PartnersStrip.tsx`, `public/partners`, `design/partners` |
| 8.2 to 8.5 | `src/app/artists`, `src/app/artists/[slug]`, `src/app/bulletin`, `src/app/bulletin/[slug]` |
| 8.6 About | `src/app/about/page.tsx`, `src/components/about/*`, `src/content/about.ts` |
| 8.7 Contact | `src/app/contact/page.tsx` |
| 9 Data the front end needs | `src/content/types.ts`, `src/lib/content.ts` |
| 10 Accessibility | focus ring in `base.css`, skip link in `layout.tsx`, menu focus trap in `MobileMenu.tsx`, checks in `tests/a11y.spec.ts` |
| 11 Motion | reduced-motion rules in `base.css`; menu overlay in `MobileMenu.module.css`; the next-event burst in `NextEventStrip.module.css` |
| 15 Launch checklist (share images, analytics, indexing) | `src/lib/seo.ts`, `src/lib/og.tsx`, every `opengraph-image.tsx`, `src/lib/analytics.ts` |

## Changing things

**Photos.** Every picture is a slot with a fixed ratio, so a photograph drops in without layout shift. Give an artist, post or the About page an `image: { src, alt, focal }` and it replaces whatever the slot showed. What each slot shows today:

- Artists: the four booking posters from the live site (`public/images/artists`, set in `src/content/artists.ts`). A poster has its text printed in the picture, so a **profile shows it whole** (the slot takes its ratio from the `width` and `height` in the data) and a **card shows a 4:5 crop** from the top, with the cut edge fading out rather than slicing the small print. King de Deejay's is a square graphic that is half photo, half text, so his card uses a 4:5 crop of the photo half (`cardImage`). The old round white logo on each was replaced with the new badge by `design/artists/replace_logo.py`, which works from the untouched originals in `design/artists/originals`. **To use a clean portrait instead**, set `image: { src, alt, focal }` with no `width` or `height`: it then shows 4:5 on the card and the profile, with no crop and no fade.

- Hero: `public/images/hero-stage.jpg`, a real stage photograph cropped from a phone screenshot of the team's Wix preview. **Its photographer and licence are not known: confirm VIBE owns it**, and swap in the original (about 150 KB at 1440 px wide).
- Bulletin stories without a photograph, and both About pictures: generated stage-light art (`public/images/covers`, `about-home.jpg`, `about-page.jpg`). It is drawn by `design/images/generate_covers.py`. It is not photography, and it is there so that no card is an empty box. (Unsplash, Pexels and Freepik could not be reached from where this was built, and spec section 7 asks for real VIBE photography rather than generic stage shots.) A story's cover is chosen from its slug (`src/content/covers.ts`) and a post with its own `image` always wins. `design/images/README.md` covers replacing and regenerating it.
- Founders: the monogram placeholder, on purpose. A named person should show their own portrait, so no stock or generated person stands in.

**Logo.** `src/components/site/Logo.tsx` picks one of three light-on-dark SVGs in `public/brand` (3 to 6 KB each): the horizontal one (pin, VIBE and the tagline in two lines) in the header and menu; the compact one (no tagline) under 360 px and from 1024 to 1119 px, where the horizontal one would crowd the five links; the stacked one (tagline underneath, as supplied) in the footer. **They are a trace of the 1033 px PNG VIBE sent, not the master artwork.** Put VIBE's original vector file in `public/brand` under the same names and every placement updates. `design/logo/README.md` records the colours chosen and how to rebuild the files.

**Copy and data.** Edit the files in `src/content`. To move to a CMS, keep the function names in `src/lib/content.ts` (`getPosts`, `getArtists`, `getNextEvent` and so on) and replace their bodies with CMS calls. The types in `src/content/types.ts` are the contract.

**Next event.** One record in `src/content/event.ts` drives the strip, the header button and the menu. Set `active: false` (or let its `date` pass) and the strip and every Tickets button disappear.

**Next event breathing.** When at least 60% of the strip is on screen it plays one burst, then stops: a red stage haze swells and fades behind the text, the strip's hairlines turn red, a thin square ring leaves the pip and the Get tickets button (on a phone the Tickets link underlines instead) and the arrow leans 4 px. It plays again after the strip has left the screen. Under reduced motion nothing plays and the haze just stays lit. The numbers are at the top of `NextEventStrip.module.css`: `--beat` (2.4 s a breath), `--beats` (2 breaths), and `--rest` and `--peak` (how lit the haze is when still and at its brightest). The burst is 4.8 s on purpose: WCAG 2.2.2 (Pause, Stop, Hide) asks for a pause control on attention-seeking motion that runs longer than five seconds, so keep `--beat` times `--beats` under 5 s, or add a pause button before setting `--beats: infinite`. `BreathingSection.tsx` is the small client component that notices when the strip is on screen. The header Tickets button stays still, because it is on every page. After changing the haze's colours, run `tests/breathing.spec.ts`: it checks the text stays above 4.5:1 at the brightest moment (now about 5.2:1).

**Our partners.** The strip lists the five platforms in `site.partners` (`src/content/site.ts`), in the live site's order, each shown by its logo (the name is the image's alt text, so a screen reader still hears it). The logos are read from `public/partners` as `spotify.svg`, `apple-music.svg`, `amazon-music.svg`, `deezer.svg` or `youtube-music.svg` (`.png` and `.webp` also work): replace a file, rebuild, and the new one appears, with no code change. Four ship with the project as stand-ins: the single-colour marks from the open-source Simple Icons set (version 16.38.1, CC0), in white and without a wordmark. They are not the platforms' own artwork, and each platform's brand rules (Apple's especially) ask for its official logos or badges, so swap in the official white or reversed files before launch. Amazon Music is in no open icon set, so it shows its name in display type until its file is added. Empty `site.partners` and the strip is not drawn. `design/partners/README.md` has the file names, the sources and the brand-guideline links.

**Colours, type, spacing.** `src/styles/tokens.css`. The hex values and fonts (Teko and Roboto) are stand-ins sampled from the mockups: replace them if VIBE has brand files.

**Analytics.** The six events from the spec (`enquiry_submit`, `ticket_click`, `whatsapp_click`, `book_artist_click`, `menu_open`, `bulletin_filter`) are pushed to `window.dataLayer` and raised as a `vibe:track` DOM event. No analytics script is included: add the Google Tag Manager snippet in `src/app/layout.tsx` and the events arrive.

## Flags carried over from the spec

- **Needs VIBE:** the original vector logo (the site uses a trace of the PNG that was sent), brand fonts and hex values (the site red `#E11B2D` is sampled from the mockups; the supplied logo's red measures `#E91D24`), clean portraits of the artists (the supplied posters have the booking rates and riders printed on them, so they are cropped on the cards and public on the profiles), photographs of the team and events (the Bulletin covers and About pictures are generated stand-ins), the source and licence of the hero photo, the next event's date and venue, WhatsApp confirmation for the phone number, the social addresses, article bodies for 32 of the 33 stories (only the Lowbass DJY story has its text), the official logo files for the five platforms in Our partners (four stand-in marks ship; Amazon Music has none yet).
- **To confirm, Our partners:** the five names are listening platforms, not business partners, and showing their logos under "Our partners" can read as an endorsement by them; each platform's brand rules also say how its name and logo may be used, and the four marks that ship are open-source stand-ins, not official artwork. The five names come from the Partners slide of the team's Wix preview (the spec's first review pass flagged it). The live WordPress page, re-checked on 28 November 2026, shows other logos in its "our partners" block (the VIBE logo twice, "Hierarchy Techno Innovate" and "13.1", plus two blank entries), not these five, and puts the block just above the contact form; here it follows the approved boards and comes after Contact (move `<PartnersStrip />` in `src/app/page.tsx` to change that). If any of this matters, change the heading in `PartnersStrip.tsx` (for example to "Available on") or edit the list in `site.ts`.
- **Draft copy to confirm:** the About vision, "Why choose us", milestones and founders; the one-line service descriptions.
- **Proposed:** the About "Bookings" button opens the enquiry form on "Book an artist" (the live site opens a calendar page), and each service row opens the form with its matching chip preselected.

## Where the build departs from the mockups, on purpose

- The Our partners strip is drawn with the five listening platforms, each shown by its logo (the board shows empty boxes), with Amazon Music's name standing in until its file arrives. It is the last block on the home page, after Contact, two across on a phone, three on a tablet and five from 1024 px.
- The artist cards and profiles show the supplied booking posters, so they are no longer monograms on the boards' 4:5 portraits: a card crops the poster to 4:5 and fades its bottom edge, a profile shows it whole.
- Sections alternate between the two dark grounds at every width.
- The ticket link opens in a new tab.
- On a phone the footer has 24 px above the copyright line; a linked "Worked with" chip shows its arrow at every width; the space between a page title and its intro is 16 px.
- Share images are flat designed cards, not photographs: a photograph as PNG is 500 KB or more, over the roughly 300 KB WhatsApp accepts.
- The About page has no desktop board. Its desktop layout follows the mobile boards and the desktop patterns used elsewhere (split labelled sections, three-column reasons, four-column timeline). The About chips link to the services on the home page.
- There are no tablet boards either. The tablet layouts (768 to 1023 px) are derived: for example the artist profile is two columns from 768 px, and the footer puts Explore down the right.
- The header, menu and footer carry the real logo. The mockup boards still show the earlier text wordmark, and every share image now carries the logo too.
- Bulletin cards, the featured story and the About pictures show generated stage-light art where the boards show an empty placeholder box.
- Image captions ("Photo · 16:9") now appear only on the slots that still have no picture (the founders), and go off with `NEXT_PUBLIC_SHOW_SLOT_LABELS=false`.

## What was checked

- `npm run build` and `npm run typecheck` pass.
- 126 end-to-end tests pass on a desktop and a phone profile (20 more are skipped on purpose, because each only makes sense on one of the two: keyboard focus on desktop, the menu overlay on a phone, the logo tests that set their own widths): every page loads with one `h1`, no console errors and no sideways scroll; unique titles, canonicals and share images; legacy redirects; sitemap and robots; menu (open, close, Escape, focus trap, focus return); the form (validation, sending, success, failure, deep links); Bulletin filters and Load more; the six analytics events; WCAG 2.2 AA with axe on every page; focus rings; reduced motion; the logo file and shape at every width from 320 to 1440 px, with the five links on one line from 1024 px; icons and manifest; that the stories, About slots and hero show their picture; that the four artists show their posters (4:5 crops on the cards, whole on the profiles, described in text) with the old logo gone from the files (a pixel check); the next-event strip's breathing (a two-breath burst when it is seen that ends by itself, plays again after the strip has left the screen, never plays under reduced motion, moves nothing, and keeps the text above 4.5:1 at its brightest); and the Our partners strip: its five platforms in order after Contact (four as loaded logos with no name beside them, Amazon Music as its name until its file is added), and 2, 3 or 5 across with no overflow or clipped cells from 320 to 1440 px.
- All 42 share images are 1200 x 630 PNG, 96 to 134 KB.
- Layout passes: side by side with the mockups at 360 and 1440 px (done before the logo and pictures went in, so those two now differ from the boards on purpose), tablet at 768 and 1024, no sideways scrolling at 320 to 1920 px, 400 % zoom and 125 % text size, re-run after the logo and pictures.
- Not checked: Safari and Firefox (the suite runs in Chromium), and any Wix Headless preview (it could not be reached from where this was built).
