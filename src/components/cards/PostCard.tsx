import Link from 'next/link';
import { ImageSlot } from '@/components/ui/ImageSlot';
import type { PostCardData } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './PostCard.module.css';
import { PostMeta } from './PostMeta';

interface Props {
  post: PostCardData;
  /**
   * Mobile layout (spec 6.7). featured: a 16:9 image above the text. row: an 88 px square thumbnail beside it.
   */
  layout?: 'featured' | 'row';
  /** Where the card becomes stacked with a 16:10 image: from 768 px (Bulletin index), 1024 px (home, three across), or never (always a row) */
  stack?: 'md' | 'lg' | 'never';
  /** Stacked title size: lg is 34 px (home), md is 26 px (Bulletin index) */
  titleSize?: 'lg' | 'md';
  /** Show the card excerpt when stacked. The featured card also shows it on mobile */
  excerpt?: boolean;
  /** The last row has no divider */
  last?: boolean;
  /** Clamp the title to this many lines (row layout) */
  lines?: 2 | 3;
  priority?: boolean;
}

/**
 * Bulletin card (spec 6.7). The whole card is the link: no "Read more" text.
 * The excerpt is its own field, written for the card and never cut from the article.
 */
export function PostCard({
  post,
  layout = 'featured',
  stack = 'md',
  titleSize = 'lg',
  excerpt = true,
  last,
  lines = 3,
  priority,
}: Props) {
  return (
    <Link
      href={`/bulletin/${post.slug}`}
      className={cx(
        'hv-card',
        styles.card,
        styles[layout],
        stack === 'lg' ? styles.stackLg : stack === 'md' ? styles.stackMd : styles.never,
        styles[titleSize],
        !excerpt && styles.noExcerpt,
        last && styles.last,
        lines === 2 && styles.twoLines,
      )}
    >
      <div className={styles.media}>
        <ImageSlot
          kind={layout === 'featured' ? 'Photo · 16:9' : 'Photo · 16:10'}
          subject={post.subject}
          variant={post.variant}
          image={post.image}
          priority={priority}
          sizes={
            layout === 'featured'
              ? '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'
              : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 120px'
          }
        />
      </div>
      <div className={styles.body}>
        <PostMeta post={post} />
        <h3 className={cx('display', 'hv-title', styles.title)}>{post.title}</h3>
        {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
      </div>
    </Link>
  );
}
