import { site } from '@/content/site';
import { renderOg } from '@/lib/og';

export const alt = 'Start a project with VIBE Creative Studios';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return renderOg({ eyebrow: 'Let’s play', title: 'Start a project', meta: `${site.phone.label}  ·  ${site.email}` });
}
