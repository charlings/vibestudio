import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { ImageRef } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './ImageSlot.module.css';

const SHOW_LABELS = process.env.NEXT_PUBLIC_SHOW_SLOT_LABELS !== 'false';

interface Props {
  /** CSS aspect-ratio, for example "16 / 9". Leave it out to let a parent set --slot-ratio (default 16 / 9) */
  ratio?: string;
  /** Caption for the placeholder, for example "Photo · 16:9" */
  kind?: string;
  /** What the photograph should show. Used for the caption and the accessible name */
  subject: string;
  /** Which of the three stage-haze variants the placeholder uses */
  variant?: 0 | 1 | 2;
  /** The real photograph. When present it replaces the placeholder (spec section 7) */
  image?: ImageRef;
  /** Draw a portrait placeholder: these initials in display type */
  monogram?: string;
  /** Initials size, any CSS length */
  monoSize?: string;
  /** Fixed square size in px, for thumbnails */
  size?: number;
  /** next/image `sizes` for the real photograph */
  sizes?: string;
  priority?: boolean;
  /** Show the caption inside the placeholder. Defaults to NEXT_PUBLIC_SHOW_SLOT_LABELS (on) */
  caption?: boolean;
  /** Corner ticks on the placeholder */
  ticks?: boolean;
  /** Fade the bottom edge of the real photograph into the page, for a crop that would otherwise cut through small print */
  fade?: boolean;
  className?: string;
}

/**
 * The image slot (spec section 7). Every slot has a fixed ratio, so a photograph can be dropped in without layout shift.
 * Until a real photograph is supplied it draws the "stage haze" recipe: a red radial haze from a top corner,
 * two faint beams, hairline corner ticks and a caption saying what belongs here.
 */
export function ImageSlot({
  ratio,
  kind,
  subject,
  variant = 0,
  image,
  monogram,
  monoSize,
  size,
  sizes = '(min-width: 1024px) 560px, 100vw',
  priority = false,
  caption,
  ticks = true,
  fade = false,
  className,
}: Props) {
  const showCaption = caption ?? SHOW_LABELS;
  const style = {
    ...(size ? { '--slot-w': `${size}px`, '--slot-ratio': '1 / 1' } : ratio ? { '--slot-ratio': ratio } : {}),
    ...(monoSize ? { '--mono-fs': monoSize } : {}),
  } as CSSProperties;

  if (image) {
    return (
      <div className={cx('slot-root', styles.slot, fade && styles.fade, className)} style={style}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={size ? `${size}px` : sizes}
          priority={priority}
          className={cx('slot-layer', styles.img)}
          style={{ objectPosition: image.focal ?? '50% 50%' }}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${monogram ? 'Portrait' : 'Photo'} placeholder: ${subject}`}
      className={cx('slot-root', styles.slot, monogram ? styles.mono : styles.photo, styles[`v${variant}`], className)}
      style={style}
    >
      <div className={cx('slot-layer', styles.layer)} />
      {ticks && (
        <>
          <span className={cx('slot-tick', styles.tick, styles.tl)} />
          <span className={cx('slot-tick', styles.tick, styles.tr)} />
          <span className={cx('slot-tick', styles.tick, styles.bl)} />
          <span className={cx('slot-tick', styles.tick, styles.br)} />
        </>
      )}
      {monogram && (
        <span className={styles.initials} aria-hidden="true">
          {monogram}
        </span>
      )}
      {showCaption && kind && (
        monogram ? (
          <span className={cx('slot-caption', styles.kind, styles.monoKind)}>{kind}</span>
        ) : (
          <span className={cx('slot-caption', styles.caption)}>
            <span className={styles.kind}>{kind}</span>
            <span className={styles.subject}>{subject}</span>
          </span>
        )
      )}
    </div>
  );
}
