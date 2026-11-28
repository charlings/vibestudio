import { renderOg } from '@/lib/og';

export const alt = 'VIBE Creative Studios artists';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return renderOg({ eyebrow: 'The roster', title: 'Artists', meta: 'DJs and producers from the cultural melting pot of Mzansi' });
}
