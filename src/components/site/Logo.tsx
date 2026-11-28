import Link from 'next/link';
import { cx } from '@/lib/cx';
import styles from './Logo.module.css';

/**
 * The VIBE logo for the dark site (spec 6.1): VIBE in white, the red pin, the tagline in red.
 * The files are in public/brand and were traced from the supplied logo (design/logo).
 *
 * - header: the horizontal lockup. The tagline sits beside VIBE in two lines so it stays readable at header size;
 *   set under the word it would be about 3 px tall. Where there is no room for it it falls back to the compact
 *   lockup (no tagline): on phones narrower than 360 px (next to the Tickets and menu buttons) and from 1024 to
 *   1119 px (next to the five nav links).
 * - footer: the stacked lockup, the arrangement of the supplied logo.
 *
 * Swap the SVGs in public/brand for the master artwork and every placement updates.
 */
export function Logo({ placement, eager = false }: { placement: 'header' | 'footer'; eager?: boolean }) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <Link href="/" aria-label="VIBE Creative Studios, home" className={cx(styles.logo, styles[placement])}>
      {placement === 'header' ? (
        <picture>
          <source
            media="(max-width: 359px), (min-width: 1024px) and (max-width: 1119px)"
            srcSet="/brand/vibe-logo-compact.svg"
            width={878}
            height={442}
          />
          <img
            src="/brand/vibe-logo-horizontal.svg"
            alt=""
            width={1554}
            height={442}
            loading={loading}
            decoding="async"
            fetchPriority={eager ? 'high' : undefined}
          />
        </picture>
      ) : (
        <img
          src="/brand/vibe-logo-stacked.svg"
          alt=""
          width={883}
          height={525}
          loading="lazy"
          decoding="async"
        />
      )}
    </Link>
  );
}
