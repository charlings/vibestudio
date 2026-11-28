import type { Milestone } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './Timeline.module.css';

/**
 * Milestones (spec 8.6): dated entries on a vertical rule with a red square marker, and across the page from 1024 px.
 * Dates are drafts that VIBE must confirm (Needs VIBE), kept as text so they can be edited in the CMS.
 */
export function Timeline({ items }: { items: readonly Milestone[] }) {
  return (
    <ol className={styles.list}>
      {items.map((m) => (
        <li key={m.date + m.title} className={styles.item}>
          <span className={cx('label', styles.date)}>{m.date}</span>
          <p className={cx('display', styles.title)}>{m.title}</p>
        </li>
      ))}
    </ol>
  );
}
