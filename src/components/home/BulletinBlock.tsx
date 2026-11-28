import { PostCard } from '@/components/cards/PostCard';
import { Button } from '@/components/ui/Button';
import { Section, SectionHead } from '@/components/ui/Section';
import type { Post } from '@/content/types';
import styles from './BulletinBlock.module.css';

/**
 * Latest from the Bulletin (spec 8.1): the three newest posts and an All posts button.
 * Mobile: one featured card and two rows. Desktop: three cards.
 */
export function BulletinBlock({ posts }: { posts: Post[] }) {
  return (
    <Section id="bulletin" snap aria-labelledby="bulletin-title">
      <SectionHead
        eyebrow="Hot off the press"
        title="Bulletin"
        id="bulletin-title"
        right={
          <Button href="/bulletin" kind="outline" arrow>
            All posts
          </Button>
        }
      />
      <div className={styles.posts}>
        {posts.map((post, i) => (
          <PostCard
            key={post.slug}
            post={post}
            layout={i === 0 ? 'featured' : 'row'}
            titleSize="lg"
            stack="lg"
            last={i === posts.length - 1}
          />
        ))}
      </div>
      <div className={styles.all}>
        <Button href="/bulletin" kind="outline" arrow>
          All posts
        </Button>
      </div>
    </Section>
  );
}
