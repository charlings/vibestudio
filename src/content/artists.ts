import type { Artist, ImageRef } from './types';

/**
 * The four artists on the live site. Wording is condensed from each artist's page on vibestudios.co.za
 * (27 November 2026). Role lines are Proposed labels. Haze 46 and King de Deejay need the most detail (Needs VIBE).
 *
 * Pictures: the four booking posters VIBE supplied from the live site (28 November 2026), in /public/images/artists.
 * The old round logo on each was replaced with the current badge (design/artists). A poster has its text in the
 * picture, so a profile shows it whole (`image`, with its size) and a card shows a 4:5 crop of it. Replace any of them
 * with a clean portrait: `image: { src, alt, focal }` with no width or height gives a 4:5 portrait everywhere.
 */

/** An A4 booking poster, 1200 x 1696. Cards show its top 88 %, which holds the face and the title */
const a4Poster = (slug: string, alt: string): ImageRef => ({
  src: `/images/artists/${slug}.jpg`,
  alt,
  focal: '50% 0%',
  width: 1200,
  height: 1696,
});

export const artists: Artist[] = [
  {
    slug: 'rafiki-rhythms',
    name: 'Rafiki Rhythms',
    initials: 'RR',
    role: 'DJ trio',
    profileRole: 'DJ trio · Producers',
    image: a4Poster(
      'rafiki-rhythms',
      'Booking poster for Rafiki Rhythms: the three members together in dark Rafiki Rhythms T-shirts, with the booking rate and technical equipment listed.',
    ),
    lead: 'Three cousins from Dobsonville, Soweto: DJs, producers and instrumentalists.',
    bio: 'Rafiki Rhythms stands for Friends of Music. The trio moves across Amapiano, Kwaito, hip hop, Afro pop and house.',
    facts: [
      ['Based in', 'Dobsonville, Soweto'],
      ['Together since', '2018'],
      ['Debut album', 'Unapologetic · 2021'],
      ['Latest EP', 'Sounds of Rafiki · April 2024'],
    ],
    listen: { label: 'Listen to Sounds of Rafiki', href: 'https://vibestudios.fanlink.tv/rafiki-rhythms-sor' },
    relatedPost: 'rafiki-rhythms-sounds-of-rafiki',
  },
  {
    slug: 'haze-46',
    name: 'Haze 46',
    initials: 'H46',
    role: 'Artist',
    profileRole: 'Artist',
    image: a4Poster(
      'haze-46',
      'Booking poster for Haze 46: the artist in a black cap and jacket, hand at his chin, looking to the side, with the booking rate and technical equipment listed.',
    ),
    lead: 'Known for soulful melodies, playful harmonies and progressive percussion.',
    bio: 'He teamed up with beatmaker Shaun Mistro on Khet’omthandayo and is working on his debut EP, The Experiment.',
    facts: [['Debut EP', 'The Experiment · in the works']],
    listen: { label: 'Listen on YouTube Music', href: 'https://music.youtube.com/channel/UCYZGAShedZesbKTNaHzLz4g' },
    worked: [
      { name: 'Shaun Mistro', slug: 'shaun-mistro' },
      { name: 'DJ Dzo729' },
      { name: 'Demented Soul' },
      { name: 'Soulhabit' },
      { name: 'TEE F' },
      { name: 'H.Justini' },
    ],
  },
  {
    slug: 'shaun-mistro',
    name: 'Shaun Mistro',
    initials: 'SM',
    role: 'DJ · Producer',
    profileRole: 'DJ · Producer · Vocalist',
    image: a4Poster(
      'shaun-mistro',
      'Booking poster for Shaun Mistro: the artist in a white cap, round glasses and a green tie-dye denim jacket, with the booking rates and technical equipment listed.',
    ),
    lead: 'A self-taught DJ, producer and vocalist from Meadowlands, Soweto.',
    bio: 'He started making music in 2009 as a rapper, then moved into production, making beats in Fruityloops. Soulful house influences shape his Private School Amapiano sound.',
    facts: [
      ['Based in', 'Meadowlands, Soweto'],
      ['Started', '2009, as a rapper'],
      ['Sound', 'Private School Amapiano'],
      ['Debut EP', 'SHUKELA · April 2024'],
    ],
    listen: { label: 'Listen to SHUKELA', href: 'https://music.vibestudios.co.za/shaun-mistro-shukela' },
    worked: [{ name: 'RGee SA' }, { name: 'Haze 46', slug: 'haze-46' }, { name: 'Zay SA' }, { name: 'Kaylo' }],
    relatedPost: 'shukela-by-shaun-mistro',
  },
  {
    slug: 'king-de-deejay',
    name: 'King de Deejay',
    initials: 'KD',
    role: 'Amapiano · DJ',
    profileRole: 'DJ · Producer',
    // A square graphic: photo on the left, rates and riders on the right
    image: {
      src: '/images/artists/king-de-deejay.jpg',
      alt: 'Booking graphic for King de Deejay: the artist in a black cap against a blue background, beside his booking rate, technical riders and hospitality riders.',
      focal: '0% 0%',
      width: 1080,
      height: 1080,
    },
    // His photo half, cropped 4:5 for the cards
    cardImage: {
      src: '/images/artists/king-de-deejay-card.jpg',
      alt: 'King de Deejay in a black cap against a blue background.',
      focal: '50% 0%',
      width: 565,
      height: 706,
    },
    lead: 'A groundbreaking Amapiano producer and DJ.',
    bio: 'He has a good ear for beat making and mixing, has featured as a collaborating producer on several up-and-coming artists’ projects, and promotes events in his own right.',
    facts: [
      ['Sound', 'Amapiano'],
      ['Debut EP', 'Where Is King? · in the works'],
    ],
  },
];
