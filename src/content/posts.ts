import type { ArticleBlock, Post, PostSection } from './types';

/**
 * All 33 posts on the live site (pages 1 to 4 of /blog, read on 27 November 2026), newest first.
 * - `slug` and `legacyPath` are the live URLs, so the 301 redirects in next.config.ts land on real pages.
 * - The live site shows no category labels. Sections come from each post's URL path (/events/, /news/,
 *   /podcasts/, /new-releases/). Seven older posts live under /blog/, so their section is Proposed.
 * - Excerpts, read times and the article body are drafts (Needs VIBE). Only the first four have excerpts and
 *   only the Lowbass DJY post has body copy; the rest come from the CMS.
 * - "Offical" in one older title is corrected here; its slug keeps the old spelling so the URL does not change.
 */
const SECTION_BY_PATH: Record<string, PostSection> = {
  events: 'Events',
  news: 'News',
  podcasts: 'Podcasts',
  'new-releases': 'New releases',
};

const VIBE = 'VIBE Bulletin';

type Row = [
  date: string,
  path: 'events' | 'news' | 'podcasts' | 'new-releases' | 'blog',
  slug: string,
  title: string,
  author: string,
  extra?: Partial<Post>,
];

const lowbassBody: ArticleBlock[] = [
  {
    type: 'lead',
    text: 'Lowbass DJY, born Nkateko Shihambi, grew up in Tsonga cultural traditions and drummed for his church’s praise and worship team.',
  },
  { type: 'p', text: 'He found digital music by chance, after seeing FL Studio on a computer at his uncle’s home.' },
  {
    type: 'p',
    text: 'Today he is recognised as a pioneer of Sgidongo, an Amapiano subgenre, and describes his signature sound as Bambo Sound.',
  },
  {
    type: 'term',
    label: 'In his words',
    term: 'Bambo Sound',
    text: 'Lowbass DJY’s name for his signature sound, which he translates as “power” or “success.”',
  },
  {
    type: 'p',
    text: 'His album The Amazing Bass was released on 17 August 2026: a long-play project of about 2 hours and 24 minutes with an experimental, jazzy lean.',
  },
];

const rows: Row[] = [
  // Page 1
  ['2026-11-18', 'events', 'slikour-the-voice-of-a-hip-hop-generation-talks-sol-distro', 'SLIKOUR: The Voice of a Hip-Hop Generation talks SOL Distro', 'Nkateko Twala', {
    readTime: '3 min read',
    excerpt: 'Slikour of Skwatta Kamp moderates the panel “Independent Is the New Major” and talks SOL Distro.',
    subject: 'Slikour moderating the “Independent Is the New Major” panel',
  }],
  ['2026-11-07', 'news', 'lowbass-djy-breaking-boundaries-with-bambo-sound', 'LOWBASS DJY – Breaking Boundaries with Bambo Sound', VIBE, {
    readTime: '3 min read',
    excerpt: 'From his church’s praise and worship team to the decks, Nkateko Shihambi carries Tsonga rhythm into Bambo Sound.',
    subject: 'Lowbass DJY at the decks',
    body: lowbassBody,
  }],
  ['2026-11-05', 'events', 'vibe-at-acces-2026', 'VIBE at ACCES 2026', VIBE, {
    readTime: '3 min read',
    excerpt: 'The 9th edition of the ACCES music trade conference, 29–30 October at The Forum in Bryanston.',
    subject: 'ACCES 2026 at The Forum, Bryanston',
  }],
  ['2026-10-27', 'news', 'bittersoul-an-amapiano-pioneer', 'BitterSoul – An Amapiano Pioneer', 'Tolo Ratshefola', {
    readTime: '4 min read',
    excerpt: 'Time with Patrick Tsunyane taught Tolo the difference between producing a sound and pioneering it.',
    subject: 'BitterSoul (Patrick Tsunyane)',
  }],
  ['2026-10-21', 'news', 'thr333logy-on-sounds-of-hof-and-embracing-their-own-musical-identity', 'Thr333logy on Sounds of Hof and Embracing their Own Musical Identity', 'Nkateko Twala', { subject: 'Thr333logy' }],
  ['2026-10-14', 'events', '20-years-of-sa-hip-hop-bttc', '20 Years of SA Hip Hop – BTTC', 'Tolo Ratshefola', { subject: 'BTTC: 20 Years of SA Hip Hop' }],
  ['2026-10-07', 'podcasts', 'vibe-creative-club-005-jack-motlanthe-and-mizkay-interview-nkosinathi-mahlangu-and-salem-nyathi', 'VIBE Creative Club 005 – JACK Motlanthe and Mizkay interview Nkosinathi Mahlangu and Salem Nyathi', 'JACK Motlanthe', { subject: 'JACK Motlanthe, Mizkay and guests' }],
  ['2026-09-30', 'new-releases', 'its-just-the-jazz-in-me-happy-jazzman', 'It’s just The Jazz In Me – Happy Jazzman', 'Tolo Ratshefola', { subject: 'Happy Jazzman' }],
  ['2026-09-17', 'new-releases', 'waves-sunset-edition-skindeep-turns-sunsets-into-sounds', 'WAVES: Sunset Edition – Skindeep Turns Sunsets Into Sounds', 'Lebogang Leteane', { subject: 'Skindeep at WAVES: Sunset Edition' }],
  // Page 2
  ['2026-09-15', 'new-releases', 'kiko-shows-no-remorse', 'Kiko shows No Remorse', 'Tolo Ratshefola'],
  ['2026-09-01', 'podcasts', 'vibe-creative-club-004-jack-motlanthe-and-mizkay-interview-eddie-hatitye', 'VIBE Creative Club 004 – JACK Motlanthe and Mizkay interview Eddie Hatitye', 'JACK Motlanthe'],
  ['2026-08-24', 'events', 'sama32-aftermovie', 'SAMA32 Aftermovie', VIBE],
  ['2026-07-20', 'podcasts', 'vibe-creative-club-003-mizkay-interviews-hlelo-seale', 'VIBE Creative Club 003 – Mizkay interviews Hlelo Seale', 'Aurelia Mizkay'],
  ['2026-07-13', 'events', 'vibe-showcase-2026-highlights-reel', 'VIBE Showcase 2026 Highlights Reel', 'Lebogang Leteane'],
  ['2026-07-06', 'podcasts', 'vibe-creative-club-002-enhle-mhlanga-and-ntando-swaddy-interview-karabo-ndobela', 'VIBE Creative Club 002 – Enhle Mhlanga and Ntando Swaddy interview Karabo Ndobela', 'Enhle Mhlanga'],
  ['2026-07-04', 'events', 'vibe-workshop-2026-highlights-reel', 'VIBE Workshop 2026 Highlights Reel', 'Lebogang Leteane'],
  ['2026-07-02', 'podcasts', 'vibe-creative-club-001-enhle-mhlanga-and-ntando-swaddy-interview-palesa-moditambi', 'VIBE Creative Club 001 – Enhle Mhlanga and Ntando Swaddy interview Palesa Moditambi', 'Enhle Mhlanga'],
  ['2026-07-02', 'events', 'vibe-creative-studios-hosts-successful-talent-development-workshop-and-showcase', 'VIBE Creative Studios hosts successful artist workshop and showcase', 'Niki Gud'],
  // Page 3
  ['2026-06-09', 'events', 'vibe-artist-workshop-showcase-2026-set-to-empower-the-next-generation-of-music-talent', 'VIBE Artist Workshop and Showcase 2026 set to Empower the Next Generation of Music Talent', VIBE],
  ['2026-05-28', 'podcasts', 'that-lunch-show-on-vow-88-1fm-chats-to-vibe-creative-studios', 'That Lunch Show on VOW 88.1FM chats to VIBE Creative Studios', VIBE],
  ['2026-05-15', 'events', 'we-at-it-again-save-the-dates-vibe-workshop-showcase-2026', 'WE AT IT AGAIN!! Save The Dates – 26 and 27 June 2026 – VIBE Workshop & Showcase', VIBE],
  ['2026-05-01', 'blog', 'exciting-news-houseonmag-evolves-into-vibe-bulletin', 'Exciting News: Houseonmag Evolves into VIBE Bulletin!', VIBE, { section: 'News' }],
  ['2026-04-21', 'events', 'captivating-visuals-from-the-vibe-showcase-2025', 'Captivating Visuals from the VIBE Showcase 2025', VIBE],
  ['2025-05-14', 'events', 'vibe-artist-and-talent-development-workshop-14-june-2025', 'VIBE Artist and Talent Development Workshop – 14 June 2025', VIBE],
  ['2024-08-02', 'blog', 'vibe-creative-studios-exhibits-at-musicex', 'VIBE Creative Studios exhibits at MusicEx', VIBE, { section: 'Events' }],
  ['2024-06-19', 'blog', 'danki-mdali-hassan-mangete-x-thebz-rsa-feat-phila-keys-offical-video', 'Danki Mdali – Hassan Mangete x Thebz Rsa feat Phila Keys [Official Video]', VIBE, { section: 'New releases' }],
  ['2024-04-26', 'new-releases', 'shukela-by-shaun-mistro', 'SHUKELA by Shaun Mistro', VIBE],
  // Page 4
  ['2024-04-26', 'new-releases', 'rafiki-rhythms-sounds-of-rafiki', 'Rafiki Rhythms – Sounds of Rafiki', 'Enhle Mhlanga'],
  ['2024-04-18', 'blog', 'nghamba-nawe-by-humble-moose-sa-x-rafiki-rhythms-feat-akayzero-official-visualizer', 'Ng’Hamba Nawe by Humble Moose SA x Rafiki Rhythms feat AkayZero – Official Visualizer', VIBE, { section: 'New releases' }],
  ['2024-01-28', 'new-releases', 'hassan-mangete-x-thebz-rsa-feat-phila-keys-danki-mdali', 'Hassan Mangete x Thebz RSA feat. Phila Keys – Danki Mdali', VIBE],
  ['2023-10-20', 'blog', 'vibe-creative-studio-launches-website', 'VIBE Creative Studio launches website', VIBE, { section: 'News' }],
  ['2023-10-19', 'blog', 'party-mix-with-rafiki-rhythms-on-you-fm', 'Party Mix with Rafiki Rhythms on YOU FM', VIBE, { section: 'Podcasts' }],
  ['2023-08-31', 'blog', 'sound-scape-with-jack-on-919-fm', 'Sound Scape With JACK On 919 FM', VIBE, { section: 'Podcasts' }],
];

export const posts: Post[] = rows.map(([date, path, slug, title, author, extra], i) => ({
  slug,
  title,
  date,
  section: path === 'blog' ? 'News' : SECTION_BY_PATH[path],
  author,
  subject: title,
  variant: (i % 3) as 0 | 1 | 2,
  legacyPath: `/${path}/${slug}/`,
  ...extra,
}));
