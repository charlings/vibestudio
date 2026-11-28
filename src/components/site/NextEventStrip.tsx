import { BreathingSection } from '@/components/site/BreathingSection';
import { Button } from '@/components/ui/Button';
import { TextLink } from '@/components/ui/TextLink';
import { TrackClick } from '@/components/ui/TrackClick';
import type { NextEvent } from '@/content/types';
import { formatDate } from '@/lib/format';
import styles from './NextEventStrip.module.css';

/** Subtitle, then date and venue once VIBE supplies them. */
export function eventLine(event: NextEvent): string {
  return [event.subtitle, event.date ? formatDate(event.date) : '', event.venue ?? ''].filter(Boolean).join(' · ');
}

/**
 * The next-event strip (spec 6.4). One record drives it. Mobile: pinned to the bottom of the hero, with a Tickets link.
 * Desktop: a full-width band under the hero with a Get tickets button. Renders nothing when there is no active event.
 *
 * It breathes to call attention (spec 11, motion): when a visitor sees it, a red stage haze swells and fades twice,
 * the square pip rings out and the tickets button answers on the same beat, then everything settles (see the
 * stylesheet for the timings and why a burst is short). Under reduced motion it stays lit and still.
 */
export function NextEventStrip({ event }: { event: NextEvent | null }) {
  if (!event) return null;
  return (
    <BreathingSection label="Next event" className={styles.strip}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={`label ${styles.kicker}`}>
            <span className={styles.dot} aria-hidden="true" />
            Next event
          </p>
          <div className={styles.text}>
            <h2 className={`display ${styles.title}`}>{event.name}</h2>
            <p className={styles.sub}>{eventLine(event)}</p>
          </div>
        </div>
        <TrackClick event="ticket_click" params={{ event_name: event.name }}>
          <span className={styles.mobileOnly}>
            <TextLink href={event.ticketUrl} className={styles.ctaLink}>
              Tickets
            </TextLink>
          </span>
          <span className={styles.desktopOnly}>
            <Button href={event.ticketUrl} size="l" arrow className={styles.ctaButton}>
              Get tickets
            </Button>
          </span>
        </TrackClick>
      </div>
    </BreathingSection>
  );
}
