import { artists } from '@/content/artists';
import { coverFor } from '@/content/covers';
import { nextEvent } from '@/content/event';
import { posts } from '@/content/posts';
import { serviceGroups } from '@/content/services';
import type { Artist, NextEvent, Post, PostSection, ServiceGroup } from '@/content/types';

/**
 * The data seam. Every page reads content through these functions and nothing else.
 * Today they return the typed seed files in src/content. To use a CMS (for example Wix Headless), keep these
 * signatures and replace the bodies with SDK calls. Spec section 9 lists the collections and fields.
 */

export async function getServiceGroups(): Promise<ServiceGroup[]> {
  return serviceGroups;
}

export async function getArtists(): Promise<Artist[]> {
  return artists;
}

export async function getArtist(slug: string): Promise<Artist | undefined> {
  return artists.find((a) => a.slug === slug);
}

/** A post with its own photograph keeps it; otherwise it gets generated cover art (src/content/covers.ts). */
const withCover = (post: Post): Post => (post.image ? post : { ...post, image: coverFor(post.slug) });

/** All posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  return [...posts].map(withCover).sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
}

export async function getLatestPosts(count: number): Promise<Post[]> {
  return (await getPosts()).slice(0, count);
}

export async function getPost(slug: string): Promise<Post | undefined> {
  const post = posts.find((p) => p.slug === slug);
  return post && withCover(post);
}

/** Other posts, newest first, preferring the same section. */
export async function getMorePosts(slug: string, count: number): Promise<Post[]> {
  // The posts that follow this one in date order (older), wrapping round to the newest, as the article board shows
  const all = await getPosts();
  const at = all.findIndex((p) => p.slug === slug);
  if (at === -1) return all.slice(0, count);
  const more: Post[] = [];
  for (let step = 1; more.length < count && step < all.length; step++) more.push(all[(at + step) % all.length]);
  return more;
}

/** Releases shown on the Artists page: the stories linked from each artist's profile, newest first (spec 8.2). */
export async function getArtistReleases(count: number): Promise<Post[]> {
  const slugs = new Set(artists.map((a) => a.relatedPost).filter(Boolean));
  const linked = (await getPosts()).filter((p) => slugs.has(p.slug));
  return linked.slice(0, count);
}

export const postSections: PostSection[] = ['News', 'Events', 'Podcasts', 'New releases'];

/** The next event, or null when none is active or its date has passed (spec 6.4). */
export async function getNextEvent(): Promise<NextEvent | null> {
  if (!nextEvent.active) return null;
  if (nextEvent.date) {
    const end = new Date(`${nextEvent.date}T23:59:59+02:00`);
    if (end.getTime() < Date.now()) return null;
  }
  return nextEvent;
}
