import type { Metadata } from 'next';
import { ArtistGrid } from '@/components/cards/ArtistCard';
import { PostCard } from '@/components/cards/PostCard';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { PageShell } from '@/components/ui/PageShell';
import { CtaPanel } from '@/components/ui/Panel';
import { TextLink } from '@/components/ui/TextLink';
import { TrackClick } from '@/components/ui/TrackClick';
import { artistsIntro } from '@/content/about';
import { contactHref } from '@/content/enquiry';
import { site } from '@/content/site';
import { getArtistReleases, getArtists } from '@/lib/content';
import { openGraph } from '@/lib/seo';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Artists',
  description:
    'The DJs and producers managed by VIBE Creative Studios, sourced from the cultural melting pot of Mzansi. Explore the roster and book an artist.',
  alternates: { canonical: '/artists' },
  openGraph: openGraph({ title: 'Artists | VIBE Creative Studios', url: '/artists' }),
};

/** Artists (spec 8.2): the roster, a Book an artist panel and the latest releases. */
export default async function ArtistsPage() {
  const [artists, releases] = await Promise.all([getArtists(), getArtistReleases(2)]);
  return (
    <PageShell>
      <PageHead eyebrow="The roster" title="Artists" intro={artistsIntro.page} />

      <div className={styles.grid}>
        <ArtistGrid artists={artists} headingLevel="h2" />
      </div>

      <CtaPanel
        id="book-artist"
        className={styles.cta}
        row
        title="Book an artist"
        text="Tell us about your event and we will come back to you."
        actions={
          <>
            <TrackClick event="book_artist_click" params={{ artist: 'any' }}>
              <Button href={contactHref('Book an artist')} arrow>
                Book an artist
              </Button>
            </TrackClick>
            <TrackClick event="whatsapp_click">
              <Button href={site.whatsapp} kind="outline">
                WhatsApp us
              </Button>
            </TrackClick>
          </>
        }
      />

      {releases.length > 0 && (
        <section aria-labelledby="releases-title" className={styles.releases}>
          <div className={styles.releasesHead}>
            <h2 id="releases-title" className={`display ${styles.releasesTitle}`}>
              Releases
            </h2>
            <TextLink href="/bulletin?section=new-releases" size={16}>
              All releases
            </TextLink>
          </div>
          <div className={styles.list}>
            {releases.map((post, i) => (
              <PostCard
                key={post.slug}
                post={post}
                layout="row"
                stack="md"
                titleSize="md"
                excerpt={false}
                lines={2}
                last={i === releases.length - 1}
              />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
