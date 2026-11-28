import type { Metadata } from 'next';
import { Block } from '@/components/about/Block';
import { Founders } from '@/components/about/Founders';
import { NumberedRows } from '@/components/about/NumberedRows';
import { Timeline } from '@/components/about/Timeline';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { ImageSlot } from '@/components/ui/ImageSlot';
import { PageHead } from '@/components/ui/PageHead';
import { PageShell } from '@/components/ui/PageShell';
import { CtaPanel, Panel } from '@/components/ui/Panel';
import { about } from '@/content/about';
import { contactHref } from '@/content/enquiry';
import { site } from '@/content/site';
import { getServiceGroups } from '@/lib/content';
import { cx } from '@/lib/cx';
import { openGraph } from '@/lib/seo';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'About us',
  description: about.intro,
  alternates: { canonical: '/about' },
  openGraph: openGraph({ title: 'About us | VIBE Creative Studios', description: about.intro, url: '/about' }),
};

/**
 * About (spec 8.6): photo, intro, what VIBE creates, vision, reasons to choose VIBE, milestones, founders,
 * the eight services as chips, and a closing panel. No repeating services strip.
 * The vision, reasons, milestones and founders are drafts that VIBE must confirm (Needs VIBE).
 */
export default async function AboutPage() {
  const groups = await getServiceGroups();
  const services = groups.flatMap((g) => g.services);

  return (
    <PageShell tone="alt" top="photo">
      <div className={styles.hero}>
        <div className={styles.copy}>
          <PageHead eyebrow={about.eyebrow} title={about.title} intro={about.intro} size="about" />
          <div className={styles.actions}>
            <Button href={contactHref()} arrow>
              Start a project
            </Button>
            {/* Proposed: the live BOOKINGS button opens a Google Calendar page. Routed to the enquiry form unless VIBE wants call booking */}
            <Button href={contactHref('Book an artist')} kind="outline">
              Bookings
            </Button>
          </div>
        </div>
        <div className={styles.media}>
          <ImageSlot
            ratio="16 / 10"
            kind="Photo · 16:10"
            subject={about.photo.subject}
            variant={2}
            image={about.photo.image}
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
          />
        </div>
      </div>

      <Block id="create-title" title="What we create" className={styles.first}>
        <NumberedRows items={about.create} />
      </Block>

      <Panel as="section" aria-labelledby="vision-title" className={styles.vision}>
        <Eyebrow as="h2" id="vision-title" rule={false}>
          Our vision
        </Eyebrow>
        <p className={cx('display', styles.visionText)}>{about.vision}</p>
      </Panel>

      <Block id="why-title" title="Why choose us" layout="stacked">
        <NumberedRows items={about.reasons} columns />
      </Block>

      <Block id="milestones-title" title="Milestones" layout="stacked">
        <Timeline items={about.milestones} />
      </Block>

      <Block id="founders-title" title="Founders" className={styles.founders}>
        <Founders founders={about.founders} />
      </Block>

      <Block id="roof-title" title="Everything under one roof">
        <ul className={styles.chips}>
          {services.map((s) => (
            <li key={s.name}>
              <Chip href="/#services">{s.name}</Chip>
            </li>
          ))}
        </ul>
      </Block>

      <CtaPanel
        id="lets-play"
        className={styles.cta}
        row
        title="Let’s play"
        text="Tell us about your event, release or brand idea."
        actions={
          <>
            <Button href={contactHref()} arrow>
              Start a project
            </Button>
            <Button href={site.phone.href} kind="outline">
              Call {site.phone.label}
            </Button>
          </>
        }
      />
    </PageShell>
  );
}
