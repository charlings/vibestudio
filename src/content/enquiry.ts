import type { EnquiryType } from './types';

/** The five enquiry chips on the contact form, in order (spec 6.8). */
export const enquiryTypes: EnquiryType[] = ['Event', 'Media production', 'Book an artist', 'Studio hire', 'Other'];

const SLUGS: Record<EnquiryType, string> = {
  Event: 'event',
  'Media production': 'media-production',
  'Book an artist': 'book-an-artist',
  'Studio hire': 'studio-hire',
  Other: 'other',
};

/** URL-safe name of an enquiry type, for /contact?type= links. */
export function enquirySlug(type: EnquiryType): string {
  return SLUGS[type];
}

/** The reverse: ?type=media-production becomes "Media production". Unknown values give undefined. */
export function parseEnquiry(value: string | null | undefined): EnquiryType | undefined {
  if (!value) return undefined;
  return enquiryTypes.find((t) => SLUGS[t] === value.toLowerCase());
}

/**
 * Link to the contact form with a chip preselected. Book buttons also carry the artist's name,
 * which the form sends in a hidden field (spec 6.8).
 */
export function contactHref(type?: EnquiryType, artist?: string): string {
  const params = new URLSearchParams();
  if (type) params.set('type', SLUGS[type]);
  if (artist) params.set('artist', artist);
  const query = params.toString();
  return query ? `/contact?${query}` : '/contact';
}
