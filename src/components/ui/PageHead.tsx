import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Eyebrow } from './Eyebrow';
import styles from './PageHead.module.css';

interface Props {
  eyebrow: string;
  title: string;
  /** Intro sentence under the title */
  intro?: ReactNode;
  /** h1 size: 64 to 112 px (default) or 54 to 104 px (About) */
  size?: 'page' | 'about';
  className?: string;
}

/** Page opener: eyebrow, h1 in display type and an intro. */
export function PageHead({ eyebrow, title, intro, size = 'page', className }: Props) {
  return (
    <header className={cx(styles.head, className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className={cx('display', styles.title, size === 'about' && styles.about)}>{title}</h1>
      {intro && <p className={cx('body', 'body-lead', styles.intro, size === 'about' && styles.aboutIntro)}>{intro}</p>}
    </header>
  );
}
