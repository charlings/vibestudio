import Link from 'next/link';
import { Chip } from '@/components/ui/Chip';
import { nav, site } from '@/content/site';
import styles from './Footer.module.css';
import { Logo } from './Logo';

/**
 * Footer (spec 6.9). Mobile: logo, line, two-column links, socials. From 768 px it adds the
 * phone and email column. Every link is at least 44 px tall. The preview note is gone.
 */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo placement="footer" />
            <p className={styles.line}>{site.footerLine}</p>
          </div>

          <nav aria-label="Footer" className={styles.explore}>
            <p className={`label ${styles.heading}`} aria-hidden="true">
              Explore
            </p>
            <ul className={styles.links}>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.reach}>
            <div className={styles.direct}>
              <p className={`label ${styles.heading}`}>Let’s play</p>
              <a href={site.phone.href} className={styles.contact}>
                {site.phone.label}
              </a>
              <a href={`mailto:${site.email}`} className={styles.contact}>
                {site.email}
              </a>
            </div>
            <p className={`label ${styles.follow}`}>Follow {site.handle}</p>
            <div className={styles.socials}>
              {site.socials.map((s) => (
                <Chip key={s.label} href={s.href} small>
                  {s.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <p className={styles.copy}>{site.copyright}</p>
      </div>
    </footer>
  );
}
