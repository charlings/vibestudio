import { formatDate } from '@/lib/format';
import { getPost, getPosts } from '@/lib/content';
import { renderOg } from '@/lib/og';

export const alt = 'VIBE Bulletin story';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return renderOg({
    eyebrow: post ? `VIBE Bulletin · ${post.section}` : 'VIBE Bulletin',
    title: post?.title ?? 'VIBE Bulletin',
    meta: post ? `${formatDate(post.date)}  ·  By ${post.author}` : undefined,
  });
}
