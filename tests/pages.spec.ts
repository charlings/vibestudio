import { expect, test } from '@playwright/test';
import { PAGES } from './helpers';

for (const path of PAGES) {
  test(`${path}: loads, has one h1, no console errors, no sideways scroll`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));

    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    expect(problems).toEqual([]);
  });
}

test('every page has its own title, canonical address and share image', async ({ page }) => {
  const titles = new Set<string>();
  const images = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    const title = await page.title();
    expect(title.length).toBeGreaterThan(5);
    titles.add(title);
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(new URL(canonical ?? '').pathname).toBe(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toBeTruthy();
    images.add(og ?? '');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveCount(1);
  }
  expect(titles.size).toBe(PAGES.length);
  expect(images.size).toBe(PAGES.length);
});

test('share images are PNG, 1200 x 630 and small enough for WhatsApp', async ({ page, request }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    const res = await request.get(new URL(og ?? '').pathname);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type']).toBe('image/png');
    const body = await res.body();
    expect(body.length, `${path} is ${body.length} bytes`).toBeLessThan(300_000);
    // PNG header: width and height are the two 32-bit numbers at bytes 16 and 20
    expect(body.readUInt32BE(16)).toBe(1200);
    expect(body.readUInt32BE(20)).toBe(630);
  }
});

test('an unknown address gets the designed 404 page, not indexed', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('meta[name=robots]')).toHaveCount(1);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  expect((await page.goto('/artists/nobody'))?.status()).toBe(404);
  expect((await page.goto('/bulletin/nothing-here'))?.status()).toBe(404);
});

test('old WordPress addresses reach their new home in a single 301', async ({ request }) => {
  const moves: Array<[string, string]> = [
    ['/contactus/', '/contact'],
    ['/blog/', '/bulletin'],
    ['/blog/page/3/', '/bulletin'],
    ['/blog/vibe-at-acces-2026/', '/bulletin/vibe-at-acces-2026'],
    ['/events/vibe-at-acces-2026/', '/bulletin/vibe-at-acces-2026'],
    ['/artists/haze/', '/artists/haze-46'],
    ['/artists/king/', '/artists/king-de-deejay'],
    ['/author/someone/', '/bulletin'],
    ['/about/', '/about'],
    ['/artists/rafiki-rhythms/', '/artists/rafiki-rhythms'],
  ];
  for (const [from, to] of moves) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(301);
    expect(new URL(res.headers()['location'], 'http://x').pathname, from).toBe(to);
  }
  // The query string survives
  const res = await request.get('/bulletin/?section=events', { maxRedirects: 0 });
  expect(res.headers()['location']).toContain('section=events');
});

test('sitemap lists every page and robots points to it', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of PAGES) {
    expect(sitemap, path).toContain(path === '/' ? '</loc>' : path);
  }
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  expect(robots).toContain('Disallow: /api/');
});
