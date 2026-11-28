import { expect, test } from '@playwright/test';
import { events, recordEvents } from './helpers';

const send = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /send enquiry/i });

async function fillValid(page: import('@playwright/test').Page) {
  await page.getByLabel(/^First name/).fill('Thandi');
  await page.getByLabel(/^Last name/).fill('Nkosi');
  await page.getByLabel(/^Email/).fill('thandi@example.co.za');
  await page.getByLabel(/^Message/).fill('We need a stage and sound for a launch.');
}

test.beforeEach(async ({ page }) => {
  await recordEvents(page);
});

test('an empty form shows four errors and puts focus on the first field', async ({ page }) => {
  await page.goto('/contact');
  await send(page).click();
  await expect(page.locator('form p[id$="-error"]')).toHaveCount(4);
  await expect(page.getByLabel(/^First name/)).toBeFocused();
  // Every invalid field points at its message
  const wired = await page.evaluate(() =>
    [...document.querySelectorAll('form [aria-invalid=true]')].every((el) => el.getAttribute('aria-describedby')),
  );
  expect(wired).toBe(true);
});

test('a bad email is explained, and the error goes as soon as it is fixed', async ({ page }) => {
  await page.goto('/contact');
  await fillValid(page);
  await page.getByLabel(/^Email/).fill('thandi@');
  await send(page).click();
  await expect(page.locator('form p[id$="-error"]')).toContainText(/valid email/i);
  await page.getByLabel(/^Email/).fill('thandi@example.co.za');
  await expect(page.locator('form p[id$="-error"]')).toHaveCount(0);
});

test('a failed send keeps the answers and offers phone and WhatsApp', async ({ page }) => {
  await page.route('**/api/enquiry', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' }));
  await page.goto('/contact');
  await fillValid(page);
  await send(page).click();
  const alert = page.locator('form [role=alert]');
  await expect(alert).toContainText(/could not send/i);
  await expect(alert.getByRole('link')).toHaveCount(2);
  await expect(page.getByLabel(/^First name/)).toHaveValue('Thandi');
  expect((await events(page)).some((e) => e.event === 'enquiry_submit')).toBe(false);
});

test('sending locks the form, then shows the thank-you with focus on it', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route('**/api/enquiry', async (route) => {
    body = route.request().postDataJSON();
    await new Promise((r) => setTimeout(r, 600));
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/contact');
  await fillValid(page);
  await send(page).click();
  await expect(page.locator('form button[type=submit]')).toBeDisabled();
  await expect(page.getByLabel(/^Email/)).toBeDisabled();

  const thanks = page.getByRole('heading', { name: /thanks/i });
  await expect(thanks).toBeVisible();
  await expect(thanks).toBeFocused();
  expect(body).toMatchObject({ type: 'Event', email: 'thandi@example.co.za', website: '' });

  const sent = (await events(page)).filter((e) => e.event === 'enquiry_submit');
  expect(sent).toHaveLength(1);
  expect(sent[0].type).toBe('Event');
});

test('?type= and ?artist= preselect the form and travel with the enquiry', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route('**/api/enquiry', (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/contact?type=book-an-artist&artist=Haze%2046');
  await expect(page.getByLabel('Book an artist')).toBeChecked();
  await fillValid(page);
  await send(page).click();
  await expect(page.getByRole('heading', { name: /thanks/i })).toBeVisible();
  expect(body).toMatchObject({ type: 'Book an artist', artist: 'Haze 46' });
});

test('the API refuses bad input and answers a spam bot with a quiet success', async ({ request }) => {
  const post = (data: unknown) => request.post('/api/enquiry', { data });
  expect((await post({})).status()).toBe(422);
  expect((await request.post('/api/enquiry', { data: Buffer.from('{broken'), headers: { 'content-type': 'application/json' } })).status()).toBe(400);
  const bot = await post({ type: 'Event', firstName: 'a', lastName: 'b', email: 'a@b.co', message: 'hello there', website: 'http://spam' });
  expect(bot.status()).toBe(200);
});
