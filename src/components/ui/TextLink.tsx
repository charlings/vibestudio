import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './Icon';
import { isExternal } from './Button';
import styles from './TextLink.module.css';

interface Props {
  href: string;
  children: ReactNode;
  /** Font size in px: 20 for "Tickets", 16 for "All releases" */
  size?: 16 | 20;
  arrow?: boolean;
  className?: string;
}

/** Red-text link in display capitals. Hover: 2 px underline, arrow nudges 4 px (spec 6.2). */
export function TextLink({ href, children, size = 20, arrow = true, className }: Props) {
  const cls = cx(styles.link, size === 16 && styles.small, className);
  const content = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={16} className={styles.arrow} />}
    </>
  );
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  const external = isExternal(href);
  return (
    <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {content}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
