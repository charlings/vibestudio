import { aboutArt } from './covers';
import type { Founder, Milestone, NumberedItem } from './types';

/**
 * About page copy (spec 8.6).
 * Unconfirmed content (Needs VIBE): the live About page has no vision, reasons, milestones or founders.
 * The founders' names match VIBE's Music In Africa profile. Treat the vision, the three reasons and the four
 * milestones as drafts: VIBE must confirm every name, title, date, sentence and photo.
 */
export const about = {
  eyebrow: 'About us',
  title: 'Producers of unique brand experiences',
  intro:
    'VIBE Creative Studios is a collaboration between Tessuto Records CC and Psychedelic Age: a digital media, bespoke events and talent management agency.',
  create: [
    { title: 'Live brand experiences' },
    { title: 'Record label showcases' },
    { title: 'Album launches' },
    { title: 'Music release events' },
  ] satisfies NumberedItem[],
  vision: 'A leading multi-media production, talent management and event staging agency with global creative reach.',
  reasons: [
    { title: 'Tailor-made experiences', description: 'We help you realise artistic ideas and share them widely.' },
    { title: 'Artists and event specialists', description: 'Artistic talent and event specialists under one roof.' },
    { title: 'A digital marketing team', description: 'Memorable experiences, shared with the right audience.' },
  ] satisfies NumberedItem[],
  milestones: [
    { date: 'Oct 2023', title: 'VIBE Creative Studios launches its website' },
    { date: '14 Jun 2025', title: 'VIBE Artist and Talent Development Workshop' },
    { date: '1 May 2026', title: 'Houseonmag evolves into VIBE Bulletin' },
    { date: '26–27 Jun 2026', title: 'VIBE Workshop & Showcase' },
  ] satisfies Milestone[],
  founders: [
    { name: 'Tsholo Moteka', initials: 'TM', role: 'Co-founder' },
    { name: 'Tolo Ratshefola', initials: 'TR', role: 'Co-founder' },
  ] satisfies Founder[],
  /** `image` is generated stage-light art until VIBE supplies a real photograph (see covers.ts) */
  photo: { subject: 'VIBE Artist Workshop 2026', image: aboutArt.page },
} as const;

/** Home page About block (spec 8.1). */
export const aboutHome = {
  eyebrow: 'Who we are',
  title: 'About us',
  copy: 'VIBE Creative Studios offers bespoke events and media production services. We create live brand experiences, record label showcases, album launches and dedicated music release events.',
  photoSubject: 'VIBE Artist Workshop 2026',
  photo: aboutArt.home,
} as const;

export const artistsIntro = {
  home: 'Sourced from the cultural melting pot of Mzansi, VIBE brings the freshest creative talents.',
  page: 'Sourced from the cultural melting pot of Mzansi, VIBE brings the freshest creative talents. Explore our artist pages and look out for new music releases.',
} as const;

export const bulletinIntro = 'Interviews, event recaps, releases and news from the VIBE Creative Studios family.';
