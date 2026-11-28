import { Button } from '@/components/ui/Button';
import { TrackClick } from '@/components/ui/TrackClick';
import { nav, site } from '@/content/site';
import { getNextEvent } from '@/lib/content';
import { DesktopNav } from './DesktopNav';
import styles from './Header.module.css';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { ScrollProgress } from './ScrollProgress';

/**
 * Sticky header (spec 6.1). Mobile: 64 px, logo, Tickets and the menu button.
 * 1024 px and up: 88 px, logo, five links and Tickets. The Tickets button comes from the next-event record
 * and disappears with it.
 */
export async function Header() {
  const event = await getNextEvent();
  return (
    <div className={styles.shell}>
      <ScrollProgress />
      <header className={styles.header}>
        <div className={styles.inner}>
          <Logo placement="header" eager />
          <DesktopNav items={nav} />
          <div className={styles.actions}>
            {event && (
              <TrackClick event="ticket_click" params={{ event_name: event.name }}>
                <Button href={event.ticketUrl} size="header">
                  Tickets
                </Button>
              </TrackClick>
            )}
            <MobileMenu
              items={nav}
              event={event ? { name: event.name, subtitle: event.subtitle, ticketUrl: event.ticketUrl } : null}
              socials={site.socials}
              handle={site.handle}
            />
          </div>
        </div>
      </header>
    </div>
  );
}
