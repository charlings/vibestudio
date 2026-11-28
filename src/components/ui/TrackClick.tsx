'use client';

import type { ReactNode } from 'react';
import { track, type TrackName, type TrackParams } from '@/lib/analytics';

/**
 * Wraps a link or button so a click is reported as an analytics event.
 * `display: contents` keeps the wrapper out of the layout, so flex and grid parents are unaffected.
 */
export function TrackClick({ event, params, children }: { event: TrackName; params?: TrackParams; children: ReactNode }) {
  return (
    <span style={{ display: 'contents' }} onClick={() => track(event, params)}>
      {children}
    </span>
  );
}
