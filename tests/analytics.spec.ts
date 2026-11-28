import { expect, test } from '@playwright/test';
import { blockExternal, clearEvents, events, recordEvents } from './helpers';

test.beforeEach(async ({ page }) => {
  await recordEvents(page);
  await blockExternal(page);
});

test('ticket_click names the event', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The header ticket button is shown on desktop; the strip below covers phones');
  await page.goto('/');
  await clearEvents(page);
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator('header').getByRole('link', { name: /tickets/i }).click()]);
  await popup.close();
  const sent = (await events(page)).filter((e) => e.event === 'ticket_click');
  expect(sent).toHaveLength(1);
  expect(sent[0].event_name).toBeTruthy();
});

test('ticket_click also fires from the next-event strip', async ({ page }) => {
  await page.goto('/');
  await clearEvents(page);
  // One link is shown at each width: "Tickets" on a phone, "Get tickets" on desktop
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('region', { name: 'Next event' }).getByRole('link', { name: /tickets/i }).click(),
  ]);
  await popup.close();
  expect((await events(page)).filter((e) => e.event === 'ticket_click')).toHaveLength(1);
});

test('whatsapp_click', async ({ page }) => {
  await page.goto('/artists');
  await clearEvents(page);
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: /whatsapp us/i }).click()]);
  await popup.close();
  expect((await events(page)).filter((e) => e.event === 'whatsapp_click')).toHaveLength(1);
});

test('book_artist_click carries the artist and opens the form on Book an artist', async ({ page }) => {
  await page.goto('/artists/haze-46');
  await clearEvents(page);
  await page.getByRole('link', { name: /^Book Haze 46/i }).click();
  await page.waitForURL('**/contact**');
  const sent = (await events(page)).filter((e) => e.event === 'book_artist_click');
  expect(sent).toHaveLength(1);
  expect(sent[0].artist).toBe('Haze 46');
  await expect(page.getByLabel('Book an artist')).toBeChecked();
});
