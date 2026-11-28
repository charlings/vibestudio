import Link from 'next/link';
import { ImageSlot } from '@/components/ui/ImageSlot';
import type { PostCardData } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './FeaturedPost.module.css';
import { PostMeta } from './PostMeta';

/**
 * The featured post at the top of the Bulletin index (spec 6.7): 16:9 image, tag, date and read time, a large title
 * and the card excerpt. Mobile stacks it. From 1024 px the image and text sit side by side, with the byline.
 */
export function FeaturedPost({ post }: { post: PostCardData }) {
  return (
    <Link href={`/bulletin/${post.slug}`} className={cx('hv-card', styles.featured)}>
      <div className={styles.media}>
        <ImageSlot
          kind="Photo · 16:9"
          subject={post.subject}
          variant={post.variant}
          image={post.image}
          priority
          sizes="(min-width: 1024px) 640px, 100vw"
        />
      </div>
      <div className={styles.body}>
        <PostMeta post={post} />
        <h2 className={cx('display', 'hv-title', styles.title)}>{post.title}</h2>
        {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
        <p className={cx('label', styles.by)}>By {post.author}</p>
      </div>
    </Link>
  );
}
