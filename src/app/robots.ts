import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

/** Everything is indexable (spec 15: no noindex or nofollow anywhere). Only the form endpoint is kept out. */
export default function robots(): MetadataRoute.Robots {
  const base = site.url.replace(/\/$/, '');
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
