import Link from 'next/link';
import { ImageSlot } from '@/components/ui/ImageSlot';
import type { Artist } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './ArtistCard.module.css';

interface Props {
  artist: Artist;
  /** Position in the roster. Picks the haze variant so neighbours differ */
  index: number;
  /** large: the roster. mini: "More artists" on a profile */
  size?: 'large' | 'mini';
  /** Level of the artist's name: h3 under a section heading, h2 when the grid follows the page title directly */
  headingLevel?: 'h2' | 'h3';
}

/**
 * Artist card (spec 6.6): 4:5 portrait, name in display type, role in label style.
 * The whole card is one link with a focus ring. Until a picture exists the portrait is a monogram.
 * The picture is decorative here (alt is empty): the name and role under it are the link's text.
 */
export function ArtistCard({ artist, index, size = 'large', headingLevel: Heading = 'h3' }: Props) {
  const large = size === 'large';
  const picture = artist.cardImage ?? artist.image;
  // A booking poster is taller than 4:5, so the card shows its top part and the cut fades out instead of slicing the small print
  const cropped = Boolean(picture?.width && picture?.height && Math.abs(picture.width / picture.height - 0.8) > 0.02);
  return (
    <Link href={`/artists/${artist.slug}`} className={cx('hv-card', styles.card, !large && styles.mini)}>
      <ImageSlot
        ratio="4 / 5"
        kind="Portrait · 4:5"
        subject={artist.name}
        monogram={artist.initials}
        monoSize={large ? 'calc(84px + 44 * var(--vp))' : 'calc(40px + 16 * var(--vp))'}
        variant={(index % 3) as 0 | 1 | 2}
        image={picture && { ...picture, alt: '' }}
        fade={cropped}
        caption={large ? undefined : false}
        ticks={large}
        sizes={large ? '(min-width: 1024px) 262px, 50vw' : '(min-width: 1024px) 160px, 33vw'}
      />
      <Heading className={cx('display', 'hv-title', styles.name)}>{artist.name}</Heading>
      <p className={cx('label', styles.role)}>{artist.role}</p>
    </Link>
  );
}

/** Grid wrapper used by the home page and the Artists page. */
export function ArtistGrid({ artists, headingLevel }: { artists: Artist[]; headingLevel?: 'h2' | 'h3' }) {
  return (
    <ul className={styles.grid}>
      {artists.map((artist, i) => (
        <li key={artist.slug}>
          <ArtistCard artist={artist} index={i} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
