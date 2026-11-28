'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/cx';
import { isActive } from '@/content/site';
import styles from './DesktopNav.module.css';

interface Props {
  items: ReadonlyArray<{ label: string; href: string }>;
}

/** Five links from 1024 px. The current page is red-text with a 2 px red underline and aria-current. */
export function DesktopNav({ items }: Props) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className={styles.nav}>
      <ul className={styles.list}>
        {items.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cx(styles.link, active && styles.active)}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
