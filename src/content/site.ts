import type { ImageRef, Partner } from './types';

/** Site-wide facts. Verified against vibestudios.co.za on 27 November 2026. */
export const site = {
  name: 'VIBE Creative Studios',
  shortName: 'VIBE',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.vibestudios.co.za',
  location: 'Johannesburg, South Africa',
  tagline: 'Bespoke events, multimedia production and talent management.',
  heroSubhead: 'Bespoke events, multimedia production, and a leading talent management agency.',
  footerLine: 'Bespoke events, multimedia production and talent management. Johannesburg, South Africa.',
  ownership: 'A collaboration between Tessuto Records CC and Psychedelic Age.',
  copyright: 'Copyright © 2026 VIBE Creative Studios',
  handle: '@vibestudios_za',
  phone: { label: '+27 81 756 0362', href: 'tel:+27817560362' },
  email: 'play@vibestudios.co.za',
  /** Needs VIBE: confirm the number is on WhatsApp before launch */
  whatsapp: 'https://wa.me/27817560362',
  /** Needs VIBE: confirm these addresses (the TikTok link on the live site has no @) */
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/vibestudios_za' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@vibestudios_za' },
    { label: 'Facebook', href: 'https://www.facebook.com/vibestudios_za' },
    { label: 'X', href: 'https://x.com/vibestudios_za' },
  ],
  /**
   * "Our partners" on the home page: the five listening platforms, in the order the live site shows them.
   * Each appears as its logo, read from public/partners/<id>.svg (or .png): see design/partners/README.md. A platform
   * with no file there shows its name in type. Empty the list and the strip is not drawn.
   */
  partners: [
    { id: 'spotify', name: 'Spotify' },
    { id: 'apple-music', name: 'Apple Music' },
    { id: 'amazon-music', name: 'Amazon Music' },
    { id: 'deezer', name: 'Deezer' },
    { id: 'youtube-music', name: 'YouTube Music' },
  ] satisfies readonly Partner[],
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Artists', href: '/artists' },
  { label: 'About us', href: '/about' },
  { label: 'VIBE Bulletin', href: '/bulletin' },
  { label: 'Contact us', href: '/contact' },
] as const;

/** True when `href` is the current section for nav highlighting. */
export function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The one real photograph supplied so far, cropped from a phone screenshot of the preview.
 * Needs VIBE: replace /public/images/hero-stage.jpg with the original file (keep it near 150 KB at 1440 px wide).
 */
export const heroImage: ImageRef = {
  src: '/images/hero-stage.jpg',
  alt: 'Band performing on a stage lit by red beams and haze',
  focal: '50% 45%',
};
