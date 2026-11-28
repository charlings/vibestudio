import { expect, test } from '@playwright/test';

const NAMES = ['Spotify', 'Apple Music', 'Amazon Music', 'Deezer', 'YouTube Music'];
// These four have a logo file in public/partners. Amazon Music has none yet (no open icon set carries its mark), so it
// shows its name until its file is added, and this test then sees an image there too.
const WITH_LOGO = ['Spotify', 'Apple Music', 'Deezer', 'YouTube Music'];

test.describe('our partners', () => {
  test('the home page ends with an Our partners section: the five platforms in order, each as its logo', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('section[aria-labelledby="partners-title"]');
    await expect(section).toHaveCount(1);
    await expect(section.getByRole('heading', { level: 2, name: 'Our partners' })).toBeVisible();

    const items = section.getByRole('listitem');
    await expect(items).toHaveCount(NAMES.length);
    for (let i = 0; i < NAMES.length; i++) {
      const item = items.nth(i);
      const logo = item.locator('img');
      if (WITH_LOGO.includes(NAMES[i]) || (await logo.count())) {
        // A logo: an image named for the platform, loaded, with no name printed beside it
        await expect(logo, NAMES[i]).toHaveCount(1);
        await expect(logo).toHaveAttribute('alt', NAMES[i]);
        await logo.scrollIntoViewIfNeeded();
        await expect
          .poll(() => logo.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0), { message: `${NAMES[i]} logo loads` })
          .toBe(true);
        expect((await item.innerText()).trim(), `${NAMES[i]} has no visible name beside its logo`).toBe('');
      } else {
        await expect(item).toHaveText(NAMES[i]);
      }
    }

    // After the contact section, as on the live site
    const order = await page.evaluate(() => {
      const contact = document.querySelector('#contact');
      const partners = document.querySelector('section[aria-labelledby="partners-title"]');
      return !!contact && !!partners && !!(contact.compareDocumentPosition(partners) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order).toBe(true);
  });

  test('the strip fits every width: 2 across, then 3, then 5, with no overflow and no clipped names', async ({ page }) => {
    const widths: Array<[number, number]> = [[320, 2], [390, 2], [768, 3], [1023, 3], [1024, 5], [1440, 5]];
    for (const [w, perRow] of widths) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto('/');
      const m = await page.evaluate(() => {
        const section = document.querySelector('section[aria-labelledby="partners-title"]')!;
        section.scrollIntoView();
        const cells = [...section.querySelectorAll('li')] as HTMLElement[];
        const rect = (el: HTMLElement) => el.getBoundingClientRect();
        const rows = new Map<number, number>();
        for (const c of cells) rows.set(Math.round(rect(c).top), (rows.get(Math.round(rect(c).top)) ?? 0) + 1);
        const box = rect(section.querySelector('ul') as HTMLElement);
        return {
          pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          perRow: Math.max(...rows.values()),
          rows: rows.size,
          // every name stays inside its own cell, and every cell inside the list
          clipped: cells.filter((c) => c.scrollWidth > c.clientWidth || c.scrollHeight > c.clientHeight).length,
          outside: cells.filter((c) => rect(c).left < box.left - 0.5 || rect(c).right > box.right + 0.5).length,
        };
      });
      expect(m.pageOverflow, `page overflow at ${w}`).toBe(false);
      expect(m.perRow, `cells per row at ${w}`).toBe(perRow);
      expect(m.rows, `rows at ${w}`).toBe(Math.ceil(NAMES.length / perRow));
      expect(m.clipped, `clipped names at ${w}`).toBe(0);
      expect(m.outside, `cells outside the list at ${w}`).toBe(0);
    }
  });
});
