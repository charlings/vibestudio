import { getArtist, getArtists } from '@/lib/content';
import { renderOg } from '@/lib/og';

export const alt = 'VIBE Creative Studios artist';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getArtists()).map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  return renderOg({
    eyebrow: 'VIBE artist',
    title: artist?.name ?? 'VIBE Creative Studios',
    meta: artist?.profileRole,
  });
}
