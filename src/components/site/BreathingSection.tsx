'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A <section> that tells its stylesheet when a visitor can see it, so a short burst of motion plays when it is seen
 * and not while it is still below the fold (the next-event strip, spec 6.4).
 *
 * - `data-breathing="on"` is set once at least 60 % of the section is on screen. It is removed only when the section has
 *   left the screen completely, so scrolling up and down around its edge does not restart the burst; coming back to it
 *   after it was out of view plays the burst again.
 * - It never starts anything by itself: the animations live in the stylesheet, which defines none under
 *   prefers-reduced-motion. Without JavaScript the section simply stays at rest.
 */
export function BreathingSection({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let armed = true;
    const observer = new IntersectionObserver(
      (entries) => {
        // Entries can arrive in a batch: the last one is where the section stands now
        const entry = entries[entries.length - 1];
        if (entry.intersectionRatio >= 0.6 && armed) {
          armed = false;
          setOn(true);
        } else if (entry.intersectionRatio === 0) {
          armed = true;
          setOn(false);
        }
      },
      { threshold: [0, 0.6] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} aria-label={label} className={className} data-breathing={on ? 'on' : undefined}>
      {children}
    </section>
  );
}
