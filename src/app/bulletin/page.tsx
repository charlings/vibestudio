import type { Metadata } from 'next';
import { BulletinBrowser } from '@/components/bulletin/BulletinBrowser';
import { PageHead } from '@/components/ui/PageHead';
import { PageShell } from '@/components/ui/PageShell';
import { bulletinIntro } from '@/content/about';
import type { PostCardData } from '@/content/types';
import { getPosts, postSections } from '@/lib/content';
import { openGraph } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'VIBE Bulletin',
  description: bulletinIntro,
  alternates: { canonical: '/bulletin' },
  openGraph: openGraph({ title: 'VIBE Bulletin | VIBE Creative Studios', description: bulletinIntro, url: '/bulletin' }),
};

/** Bulletin index (spec 8.4): intro, filter chips, one featured post, the list or grid, and Load more. */
export default async function BulletinPage() {
  const posts = await getPosts();
  // Article bodies stay on the server: the browser only needs what a card shows
  const cards: PostCardData[] = posts.map(({ body: _body, legacyPath: _legacy, ...card }) => card);
  return (
    <PageShell tone="alt">
      <PageHead eyebrow="Hot off the press" title="VIBE Bulletin" intro={bulletinIntro} />
      <BulletinBrowser posts={cards} sections={postSections} />
    </PageShell>
  );
}
