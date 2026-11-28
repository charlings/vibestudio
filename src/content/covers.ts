import type { ImageRef } from './types';

/**
 * Generated cover art (design/images/generate_covers.py), used until a story has its own photograph.
 * These are drawings, not photographs: smoke, light beams, bokeh and a crowd silhouette in the Stage Light palette,
 * with no faces, no text and nothing that claims to show a VIBE event. They are decorative, so the alt text is empty.
 * A post (or CMS entry) with its own `image` always wins; see getPosts in src/lib/content.ts.
 */
export const COVER_COUNT = 36;

/**
 * FNV-1a, so a story keeps the same cover for good: the choice depends only on its slug, not on its position.
 * The salt was picked so the 33 stories on the live site get 27 different covers and none repeats within any six
 * neighbours (two rows of the grid).
 */
const SALT = '#574';
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function coverFor(slug: string): ImageRef {
  const n = (hash(slug + SALT) % COVER_COUNT) + 1;
  return { src: `/images/covers/stage-${String(n).padStart(2, '0')}.jpg`, alt: '', focal: '50% 50%' };
}

/** The two About photos: stage-light art at 4:3 (home) and 16:10 (About page), until VIBE supplies a photograph. */
export const aboutArt = {
  home: { src: '/images/about-home.jpg', alt: '', focal: '50% 55%' },
  page: { src: '/images/about-page.jpg', alt: '', focal: '50% 55%' },
} satisfies Record<string, ImageRef>;
