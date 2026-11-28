import { about } from '@/content/about';
import { renderOg } from '@/lib/og';

export const alt = 'About VIBE Creative Studios';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return renderOg({ eyebrow: about.eyebrow, title: about.title });
}
