import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

/**
 * Web app manifest: the name and icons used when the site is added to a home screen.
 * The icons are the dark-square versions of the logo (public/icons, made from public/brand).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: 'VIBE',
    start_url: '/',
    display: 'standalone',
    background_color: '#090909',
    theme_color: '#090909',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
