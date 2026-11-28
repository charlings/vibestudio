import type { PostCardData } from '@/content/types';
import { cx } from '@/lib/cx';
import { formatDate } from '@/lib/format';
import styles from './PostMeta.module.css';

/** Section in red-text, then the date, then the read time when there is one. */
export function PostMeta({ post, className }: { post: Pick<PostCardData, 'section' | 'date' | 'readTime'>; className?: string }) {
  return (
    <p className={cx('label', styles.meta, className)}>
      <span className={styles.tag}>{post.section}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      {post.readTime && (
        // display: contents lets the dot and the text join the row; cards in list form hide the whole group (PostCard.module.css)
        <span className="post-rt">
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
        </span>
      )}
    </p>
  );
}
