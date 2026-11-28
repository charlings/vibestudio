import type { ReactNode } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { cx } from '@/lib/cx';
import styles from './Block.module.css';

interface Props {
  id: string;
  /** The section title, drawn as a red eyebrow and marked up as an h2 */
  title: string;
  /** split: title at the left and content at the right from 1024 px. stacked: title above full-width content */
  layout?: 'split' | 'stacked';
  className?: string;
  children: ReactNode;
}

/** One section of the About page: a labelled block with the page rhythm (spec 8.6). */
export function Block({ id, title, layout = 'split', className, children }: Props) {
  return (
    <section aria-labelledby={id} className={cx(styles.block, layout === 'split' ? styles.split : styles.stacked, className)}>
      <Eyebrow as="h2" id={id} className={styles.title}>
        {title}
      </Eyebrow>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
