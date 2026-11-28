import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArtistCard } from '@/components/cards/ArtistCard';
import { PostCard } from '@/components/cards/PostCard';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ImageSlot } from '@/components/ui/ImageSlot';
import { PageShell } from '@/components/ui/PageShell';
import { CtaPanel } from '@/components/ui/Panel';
import { TrackClick } from '@/components/ui/TrackClick';
import { contactHref } from '@/content/enquiry';
import { site } from '@/content/site';
import { getArtist, getArtists, getPost } from '@/lib/content';
import { openGraph } from '@/lib/seo';
import styles from './page.module.css';

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getArtists()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) return {};
  const description = [artist.lead, artist.bio].filter(Boolean).join(' ') || `${artist.name}, managed by VIBE Creative Studios.`;
  return {
    title: artist.name,
    description,
    alternates: { canonical: `/artists/${artist.slug}` },
    openGraph: openGraph({ type: 'profile', title: `${artist.name} | VIBE Creative Studios`, description, url: `/artists/${artist.slug}` }),
  };
}

/**
 * Artist profile (spec 8.3). Mobile is one column: portrait, name, bio, facts, Listen, Worked with, Book panel,
 * then the lower blocks. Desktop is two columns: portrait and Book panel left, text right.
 * Every field after the name is optional, so a thin profile (King de Deejay) still reads as finished.
 */
export default async function ArtistPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [artist, roster] = await Promise.all([getArtist(slug), getArtists()]);
  if (!artist) notFound();

  const related = artist.relatedPost ? await getPost(artist.relatedPost) : undefined;
  const index = roster.findIndex((a) => a.slug === artist.slug);
  const others = roster.filter((a) => a.slug !== artist.slug);
  const rosterSlugs = new Set(roster.map((a) => a.slug));
  // A booking poster is shown whole, so its slot takes the picture's own ratio; a plain portrait is 4:5
  const { image } = artist;
  const portraitRatio = image?.width && image?.height ? `${image.width} / ${image.height}` : '4 / 5';

  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: artist.name,
    description: artist.lead,
    url: `${site.url}/artists/${artist.slug}`,
    ...(image && { image: `${site.url}${image.src}` }),
    jobTitle: artist.profileRole,
    worksFor: { '@type': 'Organization', name: site.name, url: site.url },
  };

  return (
    <>
      <PageShell top="tight">
        <Breadcrumb items={[{ label: 'Artists', href: '/artists' }, { label: artist.name }]} />

        <div className={styles.layout}>
          <div className={styles.left}>
            <div className={styles.portrait}>
              <ImageSlot
                ratio={portraitRatio}
                kind="Portrait · 4:5"
                subject={artist.name}
                monogram={artist.initials}
                monoSize="calc(150px + 70 * var(--vp))"
                variant={((index < 0 ? 0 : index) + 2) % 3 as 0 | 1 | 2}
                image={image}
                priority
                sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw"
              />
            </div>

            <CtaPanel
              id="book"
              className={styles.book}
              title={`Book ${artist.name}`}
              text="Send us your date, venue and what you have in mind."
              actions={
                <>
                  <TrackClick event="book_artist_click" params={{ artist: artist.name }}>
                    <Button href={contactHref('Book an artist', artist.name)} full arrow>
                      Book {artist.name}
                    </Button>
                  </TrackClick>
                  <a href={site.phone.href} className={styles.call}>
                    Or call {site.phone.label}
                  </a>
                </>
              }
            />
          </div>

          <div className={styles.right}>
            <div className={styles.intro}>
              <p className={`label ${styles.role}`}>{artist.profileRole}</p>
              <h1 className={`display ${styles.name}`}>{artist.name}</h1>
              {artist.lead && <p className={`body body-lead ${styles.lead}`}>{artist.lead}</p>}
              {artist.bio && <p className={`body ${styles.bio}`}>{artist.bio}</p>}
            </div>

            {artist.facts && artist.facts.length > 0 && (
              <dl className={styles.facts}>
                {artist.facts.map(([label, value]) => (
                  <div key={label} className={styles.fact}>
                    <dt className={`label ${styles.factLabel}`}>{label}</dt>
                    <dd className={styles.factValue}>{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {(artist.listen || (artist.worked && artist.worked.length > 0)) && (
              <div className={styles.actions}>
                {artist.listen && (
                  <div className={styles.listen}>
                    <Button href={artist.listen.href} arrow>
                      {artist.listen.label}
                    </Button>
                  </div>
                )}
                {artist.worked && artist.worked.length > 0 && (
                  <div className={styles.worked}>
                    <h2 className={`display ${styles.workedTitle}`}>Worked with</h2>
                    <ul className={styles.chips}>
                      {artist.worked.map((w) => (
                        <li key={w.name}>
                          {w.slug && rosterSlugs.has(w.slug) ? (
                            <Chip href={`/artists/${w.slug}`} arrow>
                              {w.name}
                            </Chip>
                          ) : (
                            <Chip>{w.name}</Chip>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </PageShell>

      <div className={styles.lower}>
        <div className={`container ${styles.lowerInner}`}>
          {related && (
            <section aria-labelledby="related-title" className={styles.related}>
              <h2 id="related-title" className={`display ${styles.lowerTitle}`}>
                Related story
              </h2>
              <div className={styles.relatedCard}>
                <PostCard post={related} layout="row" stack="never" excerpt={false} lines={2} last />
              </div>
            </section>
          )}
          {others.length > 0 && (
            <section aria-labelledby="more-title" className={styles.more}>
              <h2 id="more-title" className={`display ${styles.lowerTitle}`}>
                More artists
              </h2>
              <ul className={styles.moreGrid}>
                {others.map((a) => (
                  <li key={a.slug}>
                    <ArtistCard artist={a} index={roster.findIndex((r) => r.slug === a.slug)} size="mini" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
