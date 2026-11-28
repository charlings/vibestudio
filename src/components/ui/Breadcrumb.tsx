import Link from 'next/link';
import styles from './Breadcrumb.module.css';

interface Crumb {
  label: string;
  /** Leave out for the current page */
  href?: string;
}

/** Breadcrumb trail. Links are at least 44 px tall; the current page is plain text with aria-current. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.nav}>
      <ol className={styles.list}>
        {items.map((item, i) => (
          <li key={item.label} className={styles.item}>
            {item.href ? (
              <Link href={item.href} className={styles.link}>
                {item.label}
              </Link>
            ) : (
              <span className={styles.current} aria-current="page">
                {item.label}
              </span>
            )}
            {i < items.length - 1 && (
              <span className={styles.sep} aria-hidden="true">
                /
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
