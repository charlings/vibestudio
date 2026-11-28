import { ArtistGrid } from '@/components/cards/ArtistCard';
import { Button } from '@/components/ui/Button';
import { Section, SectionHead } from '@/components/ui/Section';
import { TrackClick } from '@/components/ui/TrackClick';
import { artistsIntro } from '@/content/about';
import { contactHref } from '@/content/enquiry';
import type { Artist } from '@/content/types';
import styles from './ArtistsBlock.module.css';

/**
 * Artists (spec 8.1): heading, four cards and a Book an artist button.
 * The button sits in the heading row on desktop and under the grid on mobile, beside All artists.
 */
export function ArtistsBlock({ artists }: { artists: Artist[] }) {
  const book = (
    <TrackClick event="book_artist_click" params={{ artist: 'any' }}>
      <Button href={contactHref('Book an artist')} arrow>
        Book an artist
      </Button>
    </TrackClick>
  );
  return (
    <Section id="artists" tone="alt" snap aria-labelledby="artists-title">
      <SectionHead
        eyebrow="The roster"
        title="Artists"
        id="artists-title"
        tight
        right={book}
      />
      <p className={`body body-lead ${styles.intro}`}>{artistsIntro.home}</p>
      <ArtistGrid artists={artists} />
      <div className={styles.actions}>
        {book}
        <Button href="/artists" kind="outline">
          All artists
        </Button>
      </div>
    </Section>
  );
}
