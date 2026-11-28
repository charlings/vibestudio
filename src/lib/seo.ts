import type { Metadata } from 'next';
import { site } from '@/content/site';

type OpenGraph = NonNullable<Metadata['openGraph']>;

/**
 * Next.js replaces a parent's openGraph object instead of merging it, so every page repeats the site-wide fields.
 * `images` is left out on purpose: each route has its own opengraph-image file (spec 15: a share image per page).
 */
export function openGraph(page: { title: string; description?: string; url: string; type?: 'website' | 'article' | 'profile' } & Partial<OpenGraph>): OpenGraph {
  const { type = 'website', ...rest } = page;
  return { type, siteName: site.name, locale: 'en_ZA', ...rest } as OpenGraph;
}
