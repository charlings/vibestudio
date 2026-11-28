import type { Metadata } from 'next';
import { ContactBlock } from '@/components/contact/ContactSection';
import { PageShell } from '@/components/ui/PageShell';
import { parseEnquiry } from '@/content/enquiry';
import { openGraph } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact us',
  description:
    'Start a project with VIBE Creative Studios. Tell us about your event, media production or artist booking and we will come back to you.',
  alternates: { canonical: '/contact' },
  openGraph: openGraph({ title: 'Contact us | VIBE Creative Studios', url: '/contact' }),
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Contact (spec 8.7): the home Contact block as its own page, with an h1.
 * ?type=media-production preselects a chip and ?artist=Haze%2046 names the artist being booked (spec 6.8).
 * Reading the query on the server means the right chip is already selected in the first paint.
 */
export default async function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const type = parseEnquiry(first(params.type));
  // The artist name ends up in a hidden field: strip control characters and keep it short
  const artist = first(params.artist)?.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80) || undefined;

  return (
    <PageShell tone="alt">
      <ContactBlock level={1} defaultType={type} artist={artist} id="contact-title" />
    </PageShell>
  );
}
