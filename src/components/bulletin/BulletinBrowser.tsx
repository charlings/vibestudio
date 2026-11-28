'use client';

import { useEffect, useRef, useState } from 'react';
import { FeaturedPost } from '@/components/cards/FeaturedPost';
import { PostCard } from '@/components/cards/PostCard';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { PostCardData, PostSection } from '@/content/types';
import { track } from '@/lib/analytics';
import styles from './BulletinBrowser.module.css';

type Filter = PostSection | 'All';

const PAGE_SIZE = 9;

const slugOf = (s: PostSection) => s.toLowerCase().replace(/\s+/g, '-');

interface Props {
  posts: PostCardData[];
  sections: PostSection[];
}

/**
 * Filter chips, one featured post, the list or grid, and Load more (spec 6.7).
 * Chips are toggle buttons with aria-pressed. The filter lives in ?section= so a filtered list can be linked to,
 * and it is read after hydration so the page itself stays static.
 */
export function BulletinBrowser({ posts, sections }: Props) {
  const [filter, setFilter] = useState<Filter>('All');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const listRef = useRef<HTMLDivElement>(null);
  const focusIndex = useRef<number | null>(null);

  // Apply ?section= (for example from "All releases" on the Artists page)
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('section');
    const match = sections.find((s) => slugOf(s) === wanted);
    if (match) setFilter(match);
  }, [sections]);

  const filtered = filter === 'All' ? posts : posts.filter((p) => p.section === filter);
  const shown = filtered.slice(0, visible);
  const [featured, ...rest] = shown;
  const hasMore = filtered.length > visible;

  // After Load more, move focus to the first new post so keyboard and screen reader users land in the new content
  useEffect(() => {
    if (focusIndex.current === null) return;
    const links = listRef.current?.querySelectorAll<HTMLAnchorElement>('a');
    links?.[focusIndex.current]?.focus({ preventScroll: false });
    focusIndex.current = null;
  }, [visible]);

  const choose = (next: Filter) => {
    setFilter(next);
    setVisible(PAGE_SIZE);
    const url = next === 'All' ? '/bulletin' : `/bulletin?section=${slugOf(next)}`;
    window.history.replaceState(null, '', url);
    track('bulletin_filter', { section: next });
  };

  const loadMore = () => {
    // rest[] starts at the second post, so the first new one sits at index (visible - 1) in it
    focusIndex.current = visible - 1;
    setVisible((v) => v + PAGE_SIZE);
  };

  return (
    <div className={styles.root}>
      <nav aria-label="Filter posts" className={styles.filters}>
        {(['All', ...sections] as Filter[]).map((label) => (
          <Chip key={label} selected={filter === label} onClick={() => choose(label)}>
            {label}
          </Chip>
        ))}
      </nav>

      <p className="sr-only" role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'post' : 'posts'}
        {filter === 'All' ? '' : ` in ${filter}`}
      </p>

      {featured ? (
        <>
          <div className={styles.featured}>
            <FeaturedPost post={featured} />
          </div>
          {rest.length > 0 && (
            <div ref={listRef} className={styles.list}>
              {rest.map((post, i) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  layout="row"
                  stack="md"
                  titleSize="md"
                  excerpt={false}
                  last={i === rest.length - 1}
                />
              ))}
            </div>
          )}
          {hasMore && (
            <div className={styles.more}>
              <Button kind="outline" size="auto" onClick={loadMore}>
                Load more
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className={styles.empty}>
          <p className="body body-lead">No posts in {filter} yet.</p>
          <div className={styles.emptyAction}>
            <Button kind="outline" onClick={() => choose('All')}>
              Show all posts
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
