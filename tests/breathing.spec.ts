import { expect, test, type Locator, type Page } from '@playwright/test';

const BEAT_MS = 2400;
const BEATS = 2;

/** The next-event strip: a red haze, a lit edge, a ring from the pip and from the tickets button, all on one beat. */
function strip(page: Page): Locator {
  return page.getByRole('region', { name: 'Next event' });
}

async function showStrip(page: Page) {
  await page.goto('/');
  await strip(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

/** Every animation running on the strip, its pseudo-elements and everything inside it. */
function animations(page: Page) {
  return strip(page).evaluate((el) =>
    el.getAnimations({ subtree: true }).map((a) => {
      const t = a.effect!.getComputedTiming();
      const target = a.effect instanceof KeyframeEffect ? a.effect.target : null;
      return {
        name: (a as CSSAnimation).animationName,
        state: a.playState,
        iterations: t.iterations,
        activeDuration: Number(t.activeDuration),
        pseudo: a.effect instanceof KeyframeEffect ? a.effect.pseudoElement : null,
        tag: target ? target.tagName.toLowerCase() : '',
      };
    }),
  );
}

const running = async (page: Page) => (await animations(page)).filter((a) => a.state === 'running').length;

test.describe('the next-event strip breathes', () => {
  test('a burst of two breaths when the strip is seen: haze, lit edge, pip ring, tickets ring or underline, lean', async ({ page }) => {
    await showStrip(page);
    await expect(strip(page)).toHaveAttribute('data-breathing', 'on');

    const all = await animations(page);
    const names = all.map((a) => a.name);
    for (const want of ['haze', 'edge', 'ring-pip', 'lean']) {
      expect(names.some((n) => n.endsWith(want)), `${want} is running`).toBe(true);
    }
    // One of the two, whichever the width shows: the ring round the Get tickets button, or the Tickets underline
    expect(names.some((n) => n.endsWith('ring-button') || n.endsWith('underline'))).toBe(true);
    // The haze is a pseudo-element, the rest are real elements
    expect(all.find((a) => a.name.endsWith('haze'))?.pseudo).toBe('::before');

    // Two beats of 2.4 s, so the motion lasts 4.8 s: inside the five seconds WCAG 2.2.2 allows without a pause control
    for (const a of all) {
      expect(a.iterations, a.name).toBe(BEATS);
      expect(a.activeDuration, a.name).toBe(BEAT_MS * BEATS);
      expect(a.activeDuration, a.name).toBeLessThanOrEqual(5000);
    }

    // ...and then it stops by itself and the strip is back at rest: lit haze, grey hairline
    await expect.poll(() => running(page), { timeout: 8000, message: 'the burst ends' }).toBe(0);
    const rest = await strip(page).evaluate((el) => ({
      haze: getComputedStyle(el, '::before').opacity,
      edge: getComputedStyle(el).borderTopColor,
    }));
    expect(Number(rest.haze)).toBeGreaterThan(0.3);
    expect(rest.edge).toBe('rgb(39, 39, 43)'); // --vibe-line #27272B
  });

  test('it plays again when the strip comes back from out of view, not while it stays partly in view', async ({ page }) => {
    await showStrip(page);
    await expect(strip(page)).toHaveAttribute('data-breathing', 'on');
    await expect.poll(() => running(page), { timeout: 8000 }).toBe(0);

    // Part of the strip stays on screen: nothing restarts
    await strip(page).evaluate((el) => {
      const r = el.getBoundingClientRect();
      window.scrollBy({ top: r.top + r.height * 0.7, behavior: 'instant' });
    });
    await page.waitForTimeout(400);
    await strip(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(600);
    expect(await running(page), 'no replay while it never left the screen').toBe(0);

    // Right out of view, then back: a new burst
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(strip(page)).not.toHaveAttribute('data-breathing', 'on');
    await strip(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(strip(page)).toHaveAttribute('data-breathing', 'on');
    await expect.poll(() => running(page)).toBeGreaterThan(3);
  });

  test('reduced motion: nothing moves, the strip just stays lit', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showStrip(page);
    await page.waitForTimeout(1500);
    expect(await animations(page)).toEqual([]);
    await expect(strip(page)).not.toHaveAttribute('data-breathing', 'on');
    const haze = await strip(page).evaluate((el) => getComputedStyle(el, '::before').opacity);
    expect(Number(haze), 'the haze is lit, so the strip still stands out').toBeGreaterThan(0.3);
  });

  test('the burst never moves the layout: no sideways scroll, and the strip and its link stay put', async ({ page }) => {
    await showStrip(page);
    await expect(strip(page)).toHaveAttribute('data-breathing', 'on');
    const link = strip(page).getByRole('link', { name: /tickets/i }); // one link is shown at each width
    const before = { strip: await strip(page).boundingBox(), link: await link.boundingBox() };

    // Step the clock to the rings' widest point and to the haze's peak
    for (const ms of [700, 1080, 1600]) {
      await strip(page).evaluate((el, t) => {
        for (const a of el.getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = t;
        }
      }, ms);
      const m = await page.evaluate(() => ({ over: document.documentElement.scrollWidth > document.documentElement.clientWidth }));
      expect(m.over, `sideways scroll at ${ms} ms`).toBe(false);
      expect(await strip(page).boundingBox(), `strip at ${ms} ms`).toEqual(before.strip);
      expect(await link.boundingBox(), `link at ${ms} ms`).toEqual(before.link);
    }
  });

  test('at the brightest moment the haze keeps every word of the strip above 4.5:1 (WCAG AA)', async ({ page }) => {
    await showStrip(page);
    await expect(strip(page)).toHaveAttribute('data-breathing', 'on');

    // The words, their boxes and colours, measured before they are hidden so that only the background is sampled
    const items = await strip(page).evaluate((el) => {
      const box = el.getBoundingClientRect();
      const out: Array<{ name: string; x: number; y: number; w: number; h: number; color: string }> = [];
      const add = (name: string, r: DOMRect, color: string) => out.push({ name, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, color });
      const kicker = el.querySelector('p')!;
      const words = [...kicker.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim())!; // not the red pip beside them
      const range = document.createRange();
      range.selectNodeContents(words);
      add('kicker', range.getBoundingClientRect(), getComputedStyle(kicker).color);
      for (const [name, node] of [['title', el.querySelector('h2')], ['sub', el.querySelector('h2 + p')]] as const) {
        if (node) add(name, node.getBoundingClientRect(), getComputedStyle(node).color);
      }
      // The phone's text link sits on the haze; the desktop button is white on its own red fill
      for (const a of el.querySelectorAll('a')) {
        const r = a.getBoundingClientRect();
        if (r.width > 0 && !a.className.includes('ctaButton')) add('link', r, getComputedStyle(a).color);
      }
      return out;
    });
    expect(items.map((i) => i.name)).toEqual(expect.arrayContaining(['kicker', 'title', 'sub']));

    await page.addStyleTag({ content: '[aria-label="Next event"] :is(p, h2, a) { color: transparent !important; } [aria-label="Next event"] a svg { visibility: hidden; }' });

    const scale = await page.evaluate(() => window.devicePixelRatio); // the screenshot is in device pixels
    let worst = Infinity;
    for (const ms of [0, 500, 900, 1080, 1300, 1700, 2400, 3500]) {
      await strip(page).evaluate((el, t) => {
        for (const a of el.getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = t;
        }
      }, ms);
      const png = (await strip(page).screenshot({ animations: 'allow' })).toString('base64');
      const min = await page.evaluate(
        async ({ png, items, scale }) => {
          const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
          const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const canvas = new OffscreenCanvas(bmp.width, bmp.height);
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(bmp, 0, 0);
          const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          const lum = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
          const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          let lowest = Infinity;
          for (const it of items) {
            const [cr, cg, cb] = it.color.match(/[\d.]+/g)!.map(Number);
            const x = Math.max(0, Math.floor(it.x * scale));
            const y = Math.max(0, Math.floor(it.y * scale));
            const w = Math.min(bmp.width - x, Math.ceil(it.w * scale));
            const h = Math.min(bmp.height - y, Math.ceil(it.h * scale));
            const d = ctx.getImageData(x, y, w, h).data;
            const text = lum(cr, cg, cb);
            for (let i = 0; i < d.length; i += 4) lowest = Math.min(lowest, ratio(text, lum(d[i], d[i + 1], d[i + 2])));
          }
          return lowest;
        },
        { png, items, scale },
      );
      worst = Math.min(worst, min);
    }
    expect(worst, 'lowest text contrast across the burst').toBeGreaterThanOrEqual(4.5);
  });
});
