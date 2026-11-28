import type { Metadata } from 'next';
import { AboutBlock } from '@/components/home/AboutBlock';
import { ArtistsBlock } from '@/components/home/ArtistsBlock';
import { BulletinBlock } from '@/components/home/BulletinBlock';
import { Hero } from '@/components/home/Hero';
import { PartnersStrip } from '@/components/home/PartnersStrip';
import { ServicesBlock } from '@/components/home/ServicesBlock';
import { ContactSectionWrap } from '@/components/contact/ContactSectionWrap';
import { site } from '@/content/site';
import { getArtists, getLatestPosts, getNextEvent, getServiceGroups } from '@/lib/content';
import { openGraph } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'VIBE Creative Studios | Events, media production and talent management' },
  description:
    'Bespoke events, multimedia production and a leading talent management agency in Johannesburg, South Africa. Start a project with VIBE Creative Studios.',
  alternates: { canonical: '/' },
  openGraph: openGraph({
    title: 'VIBE Creative Studios',
    description: site.tagline,
    url: '/',
  }),
};

/**
 * Home (spec 8.1): Hero with the next-event strip, About, Services, Artists, Bulletin, Contact, then Our partners (the platform logos).
 * Sections alternate bg-0 and bg-1. Each is a snap target from 1024 px (proximity only).
 */
export default async function HomePage() {
  const [event, groups, artists, posts] = await Promise.all([
    getNextEvent(),
    getServiceGroups(),
    getArtists(),
    getLatestPosts(3),
  ]);

  return (
    <div data-snap-home="">
      <Hero event={event} />
      <AboutBlock />
      <ServicesBlock groups={groups} />
      <ArtistsBlock artists={artists} />
      <BulletinBlock posts={posts} />
      <ContactSectionWrap />
      <PartnersStrip />
    </div>
  );
}
