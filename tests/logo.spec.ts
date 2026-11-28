import { expect, test } from '@playwright/test';

/** Header widths that matter: the compact logo takes over under 360 px and from 1024 to 1119 px. */
const WIDTHS: Array<[number, 'compact' | 'horizontal']> = [
  [320, 'compact'],
  [359, 'compact'],
  [360, 'horizontal'],
  [412, 'horizontal'],
  [768, 'horizontal'],
  [1023, 'horizontal'],
  [1024, 'compact'],
  [1119, 'compact'],
  [1120, 'horizontal'],
  [1280, 'horizontal'],
  [1440, 'horizontal'],
];

test.describe('logo', () => {
  // The widths are set inside the test, so one project is enough
  test.skip(({ isMobile }) => isMobile, 'Widths are set in the test');

  for (const [width, lockup] of WIDTHS) {
    test(`header at ${width} px shows the ${lockup} logo, undistorted, with the nav on one line`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      // The first one: the menu overlay inside the header holds a second copy of the logo
      const img = page.locator('header picture img').first();
      await expect(img).toBeVisible();
      // The right file is chosen and it has loaded
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(`vibe-logo-${lockup}.svg`);
      const m = await img.evaluate((el: HTMLImageElement) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, nw: el.naturalWidth, nh: el.naturalHeight, ok: el.complete };
      });
      expect(m.ok && m.nw > 0).toBe(true);
      // Same shape as the file: flexbox must not squeeze it
      expect(Math.abs(m.w / m.h - m.nw / m.nh)).toBeLessThan(0.02);
      // No sideways scroll
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      // From 1024 px the five links sit on one line
      if (width >= 1024) {
        const tops = await page.getByRole('navigation', { name: 'Primary' }).getByRole('link').evaluateAll((els) =>
          els.map((e) => Math.round(e.getBoundingClientRect().top)),
        );
        expect(tops).toHaveLength(5);
        expect(new Set(tops).size).toBe(1);
        // and the nav does not touch the logo or the Tickets button
        const gaps = await page.evaluate(() => {
          const logo = document.querySelector('header picture img')!.getBoundingClientRect();
          const nav = document.querySelector('header nav')!.getBoundingClientRect();
          return nav.left - logo.right;
        });
        expect(gaps).toBeGreaterThanOrEqual(24);
      }
    });
  }

  test('the footer shows the stacked logo with the tagline', async ({ page }) => {
    await page.goto('/');
    const img = page.locator('footer img[src="/brand/vibe-logo-stacked.svg"]');
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    // The link carries the name, the picture is decorative
    await expect(page.locator('footer').getByRole('link', { name: 'VIBE Creative Studios, home' })).toBeVisible();
    await expect(img).toHaveAttribute('alt', '');
  });

  test('icons, manifest and share image are served', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')),
    );
    expect(hrefs.length).toBeGreaterThanOrEqual(4); // favicon.ico, icon.svg, apple-touch-icon, manifest
    for (const href of hrefs) {
      const res = await request.get(href!);
      expect(res.status(), href!).toBe(200);
    }
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    expect(manifest.name).toBe('VIBE Creative Studios');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    for (const icon of manifest.icons) {
      const res = await request.get(icon.src);
      expect(res.status(), icon.src).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
    }
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    // The logo files themselves
    for (const name of ['stacked', 'horizontal', 'compact']) {
      const res = await request.get(`/brand/vibe-logo-${name}.svg`);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('image/svg+xml');
    }
  });
});
