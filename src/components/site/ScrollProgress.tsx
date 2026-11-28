'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import styles from './ScrollProgress.module.css';

/**
 * The one progress indicator (spec 6.3): a 3 px red bar above the header that follows page scroll.
 * Mobile home only. Decorative, so aria-hidden.
 */
export function ScrollProgress() {
  const pathname = usePathname();
  const enabled = pathname === '/';
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      fill.current?.style.setProperty('--p', progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className={styles.track} aria-hidden="true">
      <div ref={fill} className={styles.fill} />
    </div>
  );
}
