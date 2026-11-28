'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { TrackClick } from '@/components/ui/TrackClick';
import { isActive } from '@/content/site';
import { track } from '@/lib/analytics';
import { cx } from '@/lib/cx';
import { Logo } from './Logo';
import styles from './MobileMenu.module.css';

interface Props {
  items: ReadonlyArray<{ label: string; href: string }>;
  event: { name: string; subtitle: string; ticketUrl: string } | null;
  socials: ReadonlyArray<{ label: string; href: string }>;
  handle: string;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

/**
 * The menu button and the full-screen overlay (spec 6.1, section 11).
 * Opens by sliding in from the right over 320 ms; the five links fade in 40 ms apart.
 * Focus moves to Close, stays trapped inside, Esc closes, the page behind cannot scroll,
 * and focus returns to the menu button. Under reduced motion it appears instantly.
 */
export function MobileMenu({ items, event, socials, handle }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const restoreFocus = useRef(true);

  const openMenu = useCallback(() => {
    restoreFocus.current = true;
    setOpen(true);
    track('menu_open');
  }, []);

  const closeMenu = useCallback((restore = true) => {
    restoreFocus.current = restore;
    setOpen(false);
  }, []);

  // Scroll lock and focus handling
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      wasOpen.current = true;
      root.setAttribute('data-menu-open', '');
      closeRef.current?.focus({ preventScroll: true });
    } else {
      root.removeAttribute('data-menu-open');
      if (wasOpen.current) {
        wasOpen.current = false;
        if (restoreFocus.current) buttonRef.current?.focus({ preventScroll: true });
      }
    }
    return () => root.removeAttribute('data-menu-open');
  }, [open]);

  // Esc closes from anywhere while the overlay is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeMenu]);

  // A new page closes the menu without stealing focus from the new page
  useEffect(() => {
    closeMenu(false);
  }, [pathname, closeMenu]);

  // The menu button is hidden from 1024 px, so close the overlay if the window grows past it
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeMenu(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [closeMenu]);

  // Keep Tab inside the overlay
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !overlayRef.current) return;
    const nodes = Array.from(overlayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null,
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) closeMenu(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={openMenu}
      >
        <Icon name="menu" size={24} strokeWidth={2} />
      </button>

      <div
        ref={overlayRef}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cx(styles.overlay, open && styles.open)}
        inert={!open}
        onKeyDown={onKeyDown}
        onClick={onOverlayClick}
      >
        <div className={styles.top}>
          <Logo placement="header" />
          <button ref={closeRef} type="button" className={styles.close} aria-label="Close menu" onClick={() => closeMenu()}>
            <Icon name="close" size={22} />
          </button>
        </div>

        <nav aria-label="Primary" className={styles.nav}>
          <ul>
            {items.map((item, i) => {
              const active = isActive(item.href, pathname);
              return (
                <li key={item.href} className={styles.item} style={{ '--i': i } as CSSProperties}>
                  <Link
                    href={item.href}
                    className={cx(styles.link, active && styles.active)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span className={styles.index} aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.label}>{item.label}</span>
                    <Icon name="arrow" size={20} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.foot}>
          {event && (
            <div className={styles.event}>
              <div className={cx('label', styles.kicker)}>
                <span className={styles.dot} aria-hidden="true" />
                Next event
              </div>
              <p className={cx('display', styles.eventTitle)}>{event.name}</p>
              <p className={styles.eventSub}>{event.subtitle}</p>
              <TrackClick event="ticket_click" params={{ event_name: event.name }}>
                <Button href={event.ticketUrl} size="m" full arrow>
                  Get tickets
                </Button>
              </TrackClick>
            </div>
          )}
          <p className={cx('label', styles.follow)}>Follow {handle}</p>
          <div className={styles.socials}>
            {socials.map((s) => (
              <Chip key={s.label} href={s.href} small>
                {s.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
