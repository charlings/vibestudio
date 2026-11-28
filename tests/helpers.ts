import type { Page } from '@playwright/test';

/** Every kind of page the site serves (an article stands in for the others). All four profiles are here: they differ (a related story or not, a poster or a square graphic). */
export const PAGES = [
  '/',
  '/about',
  '/artists',
  '/artists/rafiki-rhythms',
  '/artists/king-de-deejay',
  '/artists/haze-46',
  '/artists/shaun-mistro',
  '/bulletin',
  '/bulletin/lowbass-djy-breaking-boundaries-with-bambo-sound',
  '/contact',
] as const;

/** Keeps every analytics event the page raises in sessionStorage, so it survives a page load. */
export async function recordEvents(page: Page) {
  await page.addInitScript(() => {
    window.addEventListener('vibe:track', (e) => {
      try {
        const all = JSON.parse(sessionStorage.getItem('__events') || '[]');
        all.push((e as CustomEvent).detail);
        sessionStorage.setItem('__events', JSON.stringify(all));
      } catch {
        /* storage blocked: the test will fail on its own */
      }
    });
  });
}

export async function events(page: Page): Promise<Array<Record<string, string>>> {
  return page.evaluate(() => JSON.parse(sessionStorage.getItem('__events') || '[]'));
}

export async function clearEvents(page: Page) {
  await page.evaluate(() => sessionStorage.setItem('__events', '[]'));
}

/** Any request that leaves the site is cancelled, so a test never opens the live Quicket or WhatsApp pages. */
export async function blockExternal(page: Page) {
  await page.context().route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) => route.abort(),
  );
}
