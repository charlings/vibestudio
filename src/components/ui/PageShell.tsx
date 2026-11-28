import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './PageShell.module.css';

interface Props {
  /** bg-0 (base) or bg-1 (alt). The Bulletin and About pages sit on bg-1 */
  tone?: 'base' | 'alt';
  /** Top padding on mobile. standard is 36 px. tight (8 px) suits a breadcrumb, which is 44 px tall itself. photo (16 px) is for a page that opens with a picture */
  top?: 'standard' | 'tight' | 'photo';
  className?: string;
  children: ReactNode;
}

/** The standard inner-page frame: a coloured band holding one container, with the page rhythm padding. */
export function PageShell({ tone = 'base', top = 'standard', className, children }: Props) {
  return (
    <div className={cx(styles.shell, tone === 'alt' && styles.alt)}>
      <div className={cx('container', styles.inner, top === 'tight' && styles.tight, top === 'photo' && styles.photo, className)}>{children}</div>
    </div>
  );
}
