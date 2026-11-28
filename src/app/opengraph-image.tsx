import { renderOg } from '@/lib/og';

export const alt = 'VIBE Creative Studios: bespoke events, media production and talent management';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Home share image. A flat designed card, so it stays under 100 KB for WhatsApp and similar previews. */
export default function Image() {
  return renderOg({
    eyebrow: 'Johannesburg, South Africa',
    title: 'Bespoke events, media production and talent management',
  });
}
