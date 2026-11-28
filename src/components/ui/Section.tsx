import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Eyebrow } from './Eyebrow';
import styles from './Section.module.css';

interface SectionProps {
  id?: string;
  /** base is bg-0, alt is bg-1. Sections alternate at every width (spec section 5) */
  tone?: 'base' | 'alt';
  /** A scroll-snap target on the home page (1024 px and up, proximity only) */
  snap?: boolean;
  /** No hairline above the section */
  flush?: boolean;
  'aria-labelledby'?: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, tone = 'base', snap, flush, className, children, ...rest }: SectionProps) {
  return (
    <section
      id={id}
      data-snap={snap ? '' : undefined}
      className={cx(styles.section, tone === 'alt' && styles.alt, flush && styles.flush, className)}
      {...rest}
    >
      <div className={cx('container', styles.inner)}>{children}</div>
    </section>
  );
}

interface HeadProps {
  eyebrow: string;
  title: string;
  /** h2 for a home section, h1 for a page */
  level?: 1 | 2;
  /** section: 64 to 88 px. page: 64 to 112 px. contact: 56 to 88 px */
  size?: 'section' | 'page' | 'contact';
  id?: string;
  /** Sits at the right of the heading from 1024 px (a button or a short sentence) */
  right?: ReactNode;
  /** No space below the heading (the caller sets its own) */
  tight?: boolean;
  className?: string;
}

/** Eyebrow with a red rule, then the section title in display type. */
export function SectionHead({ eyebrow, title, level = 2, size = 'section', id, right, tight, className }: HeadProps) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div className={cx(styles.head, tight && styles.tight, className)}>
      <div className={styles.titleWrap}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading id={id} className={cx('display', styles.title, styles[`size${size[0].toUpperCase()}${size.slice(1)}` as 'sizeSection'])}>
          {title}
        </Heading>
      </div>
      {right && <div className={styles.right}>{right}</div>}
    </div>
  );
}
