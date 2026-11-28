import Image from 'next/image';
import { NextEventStrip } from '@/components/site/NextEventStrip';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { heroImage, site } from '@/content/site';
import type { NextEvent } from '@/content/types';
import { contactHref } from '@/content/enquiry';
import styles from './Hero.module.css';

/**
 * Hero (spec 8.1). Mobile: image on top with the text overlapping its lower edge, and the next-event strip pinned to
 * the bottom of the first screen. Desktop: text left, 600 px image right with a 96 x 4 red bar, then the event band.
 * The hero photo is the largest element on the page, so it is the one priority image (LCP).
 */
export function Hero({ event }: { event: NextEvent | null }) {
  return (
    <section id="home" data-snap="" aria-labelledby="hero-title" className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.media}>
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 560px, 100vw"
            className={styles.photo}
            style={{ objectPosition: heroImage.focal }}
          />
          <div className={styles.scrim} aria-hidden="true" />
          <div className={styles.bar} aria-hidden="true" />
        </div>

        <div className={styles.copy}>
          <Eyebrow className={styles.eyebrow}>
            {site.location}
          </Eyebrow>
          <h1 id="hero-title" className={`display ${styles.title}`}>
            Welcome to <span className="red-text">VIBE</span> Creative Studios
          </h1>
          <p className={`body body-lead ${styles.lead}`}>{site.heroSubhead}</p>
          <div className={styles.actions}>
            <Button href={contactHref()} arrow>
              Start a project
            </Button>
            <Button href="/#services" kind="outline">
              Our services
            </Button>
          </div>
        </div>
      </div>
      <NextEventStrip event={event} />
    </section>
  );
}
