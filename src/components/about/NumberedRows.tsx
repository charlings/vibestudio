import type { NumberedItem } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './NumberedRows.module.css';

interface Props {
  items: readonly NumberedItem[];
  /** Three columns of reasons from 1024 px, instead of rows */
  columns?: boolean;
  className?: string;
}

/**
 * Numbered rows (spec 8.6): "What we create" and "Why choose us". A number in red-text, a title in display type
 * and an optional sentence. A title that has a sentence under it is an h3; a plain row is just a list item.
 */
export function NumberedRows({ items, columns = false, className }: Props) {
  return (
    <ol className={cx(styles.list, columns && styles.columns, className)}>
      {items.map((item, i) => {
        const Title = item.description ? 'h3' : 'p';
        return (
          <li key={item.title} className={styles.row}>
            <span className={cx('label', styles.num)} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className={styles.text}>
              <Title className={cx('display', styles.title)}>{item.title}</Title>
              {item.description && <p className={cx('body', styles.desc)}>{item.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
