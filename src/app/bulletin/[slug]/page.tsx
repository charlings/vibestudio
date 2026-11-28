import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostCard } from '@/components/cards/PostCard';
import { PostMeta } from '@/components/cards/PostMeta';
import { CopyLinkButton } from '@/components/bulletin/CopyLinkButton';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ImageSlot } from '@/components/ui/ImageSlot';
import { PageShell } from '@/components/ui/PageShell';
import { CtaPanel } from '@/components/ui/Panel';
import { contactHref } from '@/content/enquiry';
import { site } from '@/content/site';
import type { ArticleBlock } from '@/content/types';
import { getMorePosts, getPost, getPosts } from '@/lib/content';
import { cx } from '@/lib/cx';
import { openGraph } from '@/lib/seo';
import styles from './page.module.css';

type Params = { slug: string };

const SHOW_NOTES = process.env.NEXT_PUBLIC_SHOW_SLOT_LABELS !== 'false';

export async function generateStaticParams(): Promise<Params[]> {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const description = post.excerpt ?? `${post.section} from the VIBE Bulletin, ${post.date.slice(0, 4)}.`;
  return {
    title: post.title,
    description,
    alternates: { canonical: `/bulletin/${post.slug}` },
    openGraph: openGraph({
      type: 'article',
      title: post.title,
      description,
      url: `/bulletin/${post.slug}`,
      publishedTime: post.date,
      authors: [post.author],
      section: post.section,
    }),
  };
}

function Blocks({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === 'lead') {
          return (
            <p key={i} className={styles.lead}>
              {block.text}
            </p>
          );
        }
        if (block.type === 'term') {
          return (
            <div key={i} className={styles.term}>
              <p className={cx('label', styles.termLabel)}>{block.label}</p>
              <p className={cx('display', styles.termTitle)}>{block.term}</p>
              <p className={styles.termText}>{block.text}</p>
            </div>
          );
        }
        return (
          <p key={i} className={styles.p}>
            {block.text}
          </p>
        );
      })}
    </>
  );
}

/**
 * Article (spec 8.5): breadcrumb, 16:9 image, tag, date and read time, title, byline, lead, body, share row,
 * More from the Bulletin and a Work with VIBE panel. Most seeded posts have no body yet: the article then shows
 * its header and card excerpt, and (in previews) a note saying where the CMS body goes.
 */
export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const more = await getMorePosts(post.slug, 2);
  const blocks: ArticleBlock[] = post.body ?? (post.excerpt ? [{ type: 'lead', text: post.excerpt }] : []);
  const url = `${site.url}/bulletin/${post.slug}`;
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`;

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.date,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: site.name, url: site.url },
    mainEntityOfPage: url,
    articleSection: post.section,
  };

  return (
    <PageShell top="tight">
      <Breadcrumb items={[{ label: 'VIBE Bulletin', href: '/bulletin' }, { label: post.section }]} />

      <article className={styles.article}>
        <div className={styles.cover}>
          <ImageSlot
            ratio="16 / 9"
            kind="Photo · 16:9"
            subject={post.subject}
            variant={post.variant}
            image={post.image}
            priority
            sizes="(min-width: 1024px) 880px, 100vw"
          />
        </div>

        <header className={styles.header}>
          <PostMeta post={post} />
          <h1 className={cx('display', styles.title)}>{post.title}</h1>
          <p className={cx('label', styles.by)}>By {post.author}</p>
        </header>

        <div className={styles.prose}>
          <Blocks blocks={blocks} />
          {!post.body && SHOW_NOTES && (
            <p className={styles.note}>
              Preview note: this story’s body has not been imported yet. It comes from the CMS body field (spec section 9).
            </p>
          )}
        </div>

        <div className={styles.share}>
          <span className="label">Share</span>
          <Button href={whatsappShare} kind="outline" size="s">
            WhatsApp
          </Button>
          <CopyLinkButton url={url} />
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className={styles.more}>
          <div className={styles.moreHead}>
            <h2 id="more-title" className={cx('display', styles.moreTitle)}>
              More from the Bulletin
            </h2>
          </div>
          <div className={styles.moreList}>
            {more.map((p, i) => (
              <PostCard
                key={p.slug}
                post={p}
                layout="row"
                stack="md"
                titleSize="md"
                excerpt={false}
                lines={2}
                last={i === more.length - 1}
              />
            ))}
          </div>
        </section>
      )}

      <CtaPanel
        id="work-with-vibe"
        className={styles.cta}
        row
        title="Work with VIBE"
        text="Events, media production and talent management from Johannesburg."
        actions={
          <Button href={contactHref()} arrow>
            Start a project
          </Button>
        }
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd).replace(/</g, '\\u003c') }}
      />
    </PageShell>
  );
}
