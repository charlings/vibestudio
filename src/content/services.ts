import type { ServiceGroup } from './types';

/**
 * Eight services in two groups (spec 6.5). One-liners are drafted from VIBE's own wording and need approval.
 * `enquiry` is which chip the row preselects on the contact form (Proposed).
 */
export const serviceGroups: ServiceGroup[] = [
  {
    name: 'Creative Solutions',
    services: [
      { icon: 'talent', name: 'Talent Agency', description: 'Artist development, A&R, music publishing and bookings.', enquiry: 'Other' },
      { icon: 'events', name: 'Events Agency', description: 'Live brand experiences, record label showcases and album launches.', enquiry: 'Event' },
      { icon: 'digital', name: 'Digital Media Agency', description: 'Digital media content for brands, artists and events.', enquiry: 'Media production' },
    ],
  },
  {
    name: 'Creative Studios',
    services: [
      { icon: 'film', name: 'Film Studios', description: 'Film and video production for artists, brands and events.', enquiry: 'Media production' },
      { icon: 'podcast', name: 'Podcast Studio', description: 'Podcast and interview-series production, like VIBE Creative Club.', enquiry: 'Media production' },
      { icon: 'record', name: 'Recording Studio', description: 'A dedicated space to record your music.', enquiry: 'Studio hire' },
      { icon: 'photo', name: 'Photography Studio', description: 'Photography for artists, brands and live events.', enquiry: 'Studio hire' },
      { icon: 'stream', name: 'Live Streaming', description: 'Take your show or event live to a wider audience.', enquiry: 'Media production' },
    ],
  },
];

/** Section copy around the service rows. */
export const servicesCopy = {
  eyebrow: 'What we do',
  title: 'Services',
  /** Desktop only, at the right of the heading */
  intro: 'Eight services in two groups, all under one roof.',
  /** Mobile only: the panel after the last group */
  help: {
    title: 'Not sure where to start?',
    text: 'Tell us about the event, release or brand idea and we will point you to the right studio.',
  },
} as const;
