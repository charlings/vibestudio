import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PAGES } from './helpers';

for (const path of PAGES) {
  test(`${path}: no WCAG 2.2 AA or best-practice violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`)).toEqual([]);
  });
}

test('the skip link is the first tab stop and moves focus into the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard users only: the phone project has no keyboard');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to content/i });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('every tab stop shows a visible focus ring', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard users only');
  await page.goto('/about');
  const missing: string[] = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return { name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30), ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 };
    });
    if (!info) break;
    if (!info.ring) missing.push(info.name);
  }
  expect(missing).toEqual([]);
});

test('reduced motion switches every transition off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const longest = await page.evaluate(() => {
    let max = 0;
    for (const el of document.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      for (const d of [...cs.transitionDuration.split(','), ...cs.animationDuration.split(',')]) max = Math.max(max, parseFloat(d) || 0);
    }
    return max;
  });
  expect(longest).toBeLessThan(0.011);
});
