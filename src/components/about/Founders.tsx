import { ImageSlot } from '@/components/ui/ImageSlot';
import type { Founder } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './Founders.module.css';

/**
 * Founders (spec 8.6): two 1:1 portraits with name and role. Until real photographs exist each portrait is a monogram.
 * Names match VIBE's Music In Africa profile; titles and photos are Needs VIBE.
 */
export function Founders({ founders }: { founders: readonly Founder[] }) {
  return (
    <ul className={styles.grid}>
      {founders.map((f, i) => (
        <li key={f.name} className={styles.person}>
          <ImageSlot
            ratio="1 / 1"
            kind="Portrait · 1:1"
            subject={f.name}
            monogram={f.initials}
            monoSize="calc(64px + 24 * var(--vp))"
            variant={(i % 3) as 0 | 1 | 2}
            caption={false}
            ticks={false}
            sizes="(min-width: 1024px) 280px, 50vw"
          />
          <h3 className={cx('display', styles.name)}>{f.name}</h3>
          <p className={cx('label', styles.role)}>{f.role}</p>
        </li>
      ))}
    </ul>
  );
}
