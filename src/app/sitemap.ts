import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { getArtists, getPosts } from '@/lib/content';

/** Every public page. Posts carry their publish date; the rest are left without a modified date rather than a made-up one. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, '');
  const [artists, posts] = await Promise.all([getArtists(), getPosts()]);

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/artists`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/about`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/bulletin`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.7 },
  ];

  return [
    ...pages,
    ...artists.map((a) => ({ url: `${base}/artists/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...posts.map((p) => ({
      url: `${base}/bulletin/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    })),
  ];
}
