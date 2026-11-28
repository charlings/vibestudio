import { expect, test } from '@playwright/test';
import { events, recordEvents } from './helpers';

test.describe('mobile menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'The menu overlay only exists below 1024 px');

  test.beforeEach(async ({ page }) => {
    await recordEvents(page);
    await page.goto('/');
  });

  test('opens, traps focus, closes on Escape and gives focus back', async ({ page }) => {
    const open = page.getByRole('button', { name: 'Open menu' });
    const overlay = page.locator('#site-menu');
    await expect(overlay).toBeHidden();

    await open.click();
    await expect(overlay).toBeVisible();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused();
    expect((await events(page)).some((e) => e.event === 'menu_open')).toBe(true);

    // The page behind does not scroll
    await expect(page.locator('html')).toHaveAttribute('data-menu-open', '');

    // Focus stays inside the overlay in both directions
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press(key);
        expect(await page.evaluate(() => !!document.activeElement?.closest('#site-menu'))).toBe(true);
      }
    }

    await page.keyboard.press('Escape');
    await expect(overlay).toBeHidden();
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await expect(open).toBeFocused();
  });

  test('following a link closes it and marks the current page', async ({ page }) => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.locator('#site-menu').getByRole('link', { name: /about us/i }).click();
    await page.waitForURL('**/about');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('html')).not.toHaveAttribute('data-menu-open', '');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.locator('#site-menu a[aria-current=page]')).toHaveCount(1);
  });

  test('the Close button closes it', async ({ page }) => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('button', { name: 'Close menu' }).click();
    await expect(page.locator('#site-menu')).toBeHidden();
  });
});

test('desktop navigation marks the current section, also on an article', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop navigation only');
  await page.goto('/bulletin/lowbass-djy-breaking-boundaries-with-bambo-sound');
  await expect(page.getByRole('navigation', { name: 'Primary' }).locator('a[aria-current=page]')).toHaveText('VIBE Bulletin');
});
