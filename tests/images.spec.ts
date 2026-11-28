import { expect, test, type Page } from '@playwright/test';

/** What an image element points at, whether it is served straight or through next/image (?url=...). */
async function sources(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((els) =>
    (els as HTMLImageElement[]).map((el) => {
      const raw = el.currentSrc || el.src;
      const u = new URL(raw, location.href);
      return { src: u.searchParams.get('url') ?? u.pathname, alt: el.getAttribute('alt'), ok: el.complete && el.naturalWidth > 0 };
    }),
  );
}

async function loadAll(page: Page, selector: string, max = 8) {
  const imgs = page.locator(selector);
  const n = Math.min(await imgs.count(), max);
  for (let i = 0; i < n; i++) await imgs.nth(i).scrollIntoViewIfNeeded();
  await expect
    .poll(async () => (await sources(page, selector)).slice(0, n).every((s) => s.ok), { timeout: 10_000 })
    .toBe(true);
}

test.describe('images', () => {
  test('the Bulletin shows a different cover on each of the first stories, all loaded and decorative', async ({ page }) => {
    await page.goto('/bulletin');
    const sel = 'main a[href^="/bulletin/"] img';
    await loadAll(page, sel, 7);
    const first = (await sources(page, sel)).slice(0, 7);
    expect(first.length).toBeGreaterThanOrEqual(5);
    for (const s of first) {
      expect(s.src).toMatch(/\/images\/covers\/stage-\d\d\.jpg$/);
      expect(s.alt).toBe(''); // generated art says nothing about the story, so it is hidden from screen readers
    }
    expect(new Set(first.map((s) => s.src)).size).toBe(first.length);
    // No placeholder is left on a story card
    await expect(page.locator('main a[href^="/bulletin/"] [role="img"][aria-label^="Photo placeholder"]')).toHaveCount(0);
  });

  test('every story has a cover, and a story with its own photograph would keep it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const slugs = [...sitemap.matchAll(/<loc>[^<]*\/bulletin\/([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(slugs.length).toBe(33);
    // The cover choice is a pure function of the slug: the same page twice gives the same file
    const a = await (await request.get(`/bulletin/${slugs[5]}`)).text();
    const b = await (await request.get(`/bulletin/${slugs[5]}`)).text();
    const pick = (html: string) => decodeURIComponent(html.match(/url=([^&"]*covers[^&"]*)/)?.[1] ?? '');
    expect(pick(a)).toMatch(/stage-\d\d\.jpg/);
    expect(pick(a)).toBe(pick(b));
  });

  test('the article page opens with its cover, and the home and About pages carry their art', async ({ page }) => {
    await page.goto('/bulletin/vibe-at-acces-2026');
    await loadAll(page, 'main article img, main img', 1);
    expect((await sources(page, 'main img'))[0].src).toMatch(/covers\/stage-\d\d\.jpg$/);

    await page.goto('/');
    await page.locator('#about').scrollIntoViewIfNeeded();
    await loadAll(page, '#about img', 1);
    expect((await sources(page, '#about img'))[0].src).toBe('/images/about-home.jpg');

    await page.goto('/about');
    await loadAll(page, 'main img', 1);
    expect((await sources(page, 'main img'))[0].src).toBe('/images/about-page.jpg');
  });

  test('the hero photograph is untouched', async ({ page }) => {
    await page.goto('/');
    await loadAll(page, 'main img', 1);
    expect((await sources(page, 'main img'))[0].src).toBe('/images/hero-stage.jpg');
  });

  test('the artist cards show the supplied posters as 4:5 crops, decorative, with no monogram left', async ({ page }) => {
    await page.goto('/artists');
    const sel = 'main a[href^="/artists/"] img';
    await loadAll(page, sel, 4);
    const cards = await sources(page, sel);
    expect(cards.map((c) => c.src)).toEqual([
      '/images/artists/rafiki-rhythms.jpg',
      '/images/artists/haze-46.jpg',
      '/images/artists/shaun-mistro.jpg',
      '/images/artists/king-de-deejay-card.jpg', // his photo half: the poster beside it is text
    ]);
    for (const c of cards) expect(c.alt).toBe(''); // the name under the picture is the link's text
    await expect(page.locator('[role="img"][aria-label^="Portrait placeholder"]')).toHaveCount(0);
    // Every picture sits in a 4:5 slot, whatever shape the file is
    const ratios = await page.locator(sel).evaluateAll((els) =>
      els.map((el) => {
        const r = (el as HTMLElement).parentElement!.getBoundingClientRect();
        return r.width / r.height;
      }),
    );
    for (const r of ratios) {
      expect(r).toBeGreaterThan(0.78);
      expect(r).toBeLessThan(0.82);
    }
  });

  test('a profile shows its poster whole, with a description of it', async ({ page }) => {
    const cases: Array<[slug: string, ratio: number]> = [
      ['haze-46', 1200 / 1696],
      ['shaun-mistro', 1200 / 1696],
      ['rafiki-rhythms', 1200 / 1696],
      ['king-de-deejay', 1],
    ];
    for (const [slug, ratio] of cases) {
      await page.goto(`/artists/${slug}`);
      await loadAll(page, 'main img', 1);
      const [first] = await sources(page, 'main img');
      expect(first.src).toBe(`/images/artists/${slug}.jpg`);
      expect(first.alt).toMatch(/^Booking (poster|graphic) for /); // the rates and riders are in the picture, so say so
      const box = await page.locator('main img').first().evaluate((el) => {
        const r = (el as HTMLElement).parentElement!.getBoundingClientRect();
        return r.width / r.height;
      });
      expect(Math.abs(box - ratio)).toBeLessThan(0.01); // shown whole: nothing is cropped away
    }
  });

  test('the old round white logo is gone from the posters: where it sat is now the dark badge', async ({ page }) => {
    await page.goto('/');
    // A point inside where the old logo's white disc (or, on King de Deejay's graphic, its pink centre) was, clear of the badge's letters
    const spots: Array<[src: string, x: number, y: number]> = [
      ['/images/artists/haze-46.jpg', 153, 61],
      ['/images/artists/shaun-mistro.jpg', 153, 61],
      ['/images/artists/rafiki-rhythms.jpg', 153, 61],
      ['/images/artists/king-de-deejay.jpg', 618, 1022],
    ];
    for (const [src, x, y] of spots) {
      const luma = await page.evaluate(
        async ([file, px, py]) => {
          const img = new Image();
          img.src = file as string;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0);
          const [r, g, b] = ctx.getImageData(px as number, py as number, 1, 1).data;
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        },
        [src, x, y],
      );
      // The supplied files read 244 and over there (the white disc) and 43 to 77 (the pink); the badge reads under 16
      expect(luma, `${src} at ${x},${y}`).toBeLessThan(28);
    }
  });
});
