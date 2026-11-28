import { expect, test } from '@playwright/test';
import { events, recordEvents } from './helpers';

const postLinks = (page: import('@playwright/test').Page) =>
  page.evaluate(() => [...new Set([...document.querySelectorAll('main a[href^="/bulletin/"]')].map((a) => a.getAttribute('href')))]);

test('Load more adds nine posts, moves focus to the first new one and ends when all are shown', async ({ page, request }) => {
  await page.goto('/bulletin');
  const first = await postLinks(page);
  expect(first).toHaveLength(9);

  await page.getByRole('button', { name: 'Load more' }).click();
  await expect.poll(async () => (await postLinks(page)).length).toBe(18);
  const after = await postLinks(page);
  expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe(after[9]);

  while (await page.getByRole('button', { name: 'Load more' }).count()) {
    await page.getByRole('button', { name: 'Load more' }).click();
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const published = (sitemap.match(/\/bulletin\/[a-z0-9-]+</g) ?? []).length;
  expect((await postLinks(page)).length).toBe(published);
});

test('the filters narrow the list, update the address and report the count', async ({ page }) => {
  await recordEvents(page);
  await page.goto('/bulletin');
  const filters = page.getByRole('navigation', { name: 'Filter posts' });
  await filters.getByRole('button', { name: 'Events' }).click();
  await expect(filters.getByRole('button', { name: 'Events' })).toHaveAttribute('aria-pressed', 'true');
  await expect(filters.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL(/\/bulletin\?section=events/);
  await expect(page.locator('[role=status]').first()).toContainText('in Events');
  const sent = (await events(page)).filter((e) => e.event === 'bulletin_filter');
  expect(sent).toHaveLength(1);
  expect(sent[0].section).toBe('Events');
});

test('?section= opens with that filter already on', async ({ page }) => {
  await page.goto('/bulletin?section=new-releases');
  await expect(
    page.getByRole('navigation', { name: 'Filter posts' }).getByRole('button', { name: 'New releases' }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('an article can copy its link and share to WhatsApp', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions are set for Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/bulletin/lowbass-djy-breaking-boundaries-with-bambo-sound');
  await page.getByRole('button', { name: /copy link/i }).click();
  await expect(page.getByRole('button', { name: /copied/i })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^https?:\/\/.+\/bulletin\/lowbass-djy-breaking-boundaries-with-bambo-sound$/);
  await expect(page.getByRole('link', { name: /whatsapp/i }).first()).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
});
