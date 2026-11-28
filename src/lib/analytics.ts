/**
 * The six events from the spec (section 15):
 * enquiry submitted (with type), ticket click (with event), WhatsApp click,
 * Book artist click (with artist), menu open, Bulletin filter used.
 *
 * Events go to `window.dataLayer` (Google Tag Manager / GA4) and to a `vibe:track` DOM event,
 * so any analytics tool can listen without changing the components.
 */
export type TrackName =
  | 'enquiry_submit'
  | 'ticket_click'
  | 'whatsapp_click'
  | 'book_artist_click'
  | 'menu_open'
  | 'bulletin_filter';

export type TrackParams = Record<string, string | number | boolean | undefined>;

export function track(event: TrackName, params: TrackParams = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  // `event` goes last so a parameter can never overwrite the event name
  w.dataLayer.push({ ...params, event });
  window.dispatchEvent(new CustomEvent('vibe:track', { detail: { ...params, event } }));
}
