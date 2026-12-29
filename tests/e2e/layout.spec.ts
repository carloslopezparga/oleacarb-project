import { test, expect } from '@playwright/test';

// 280: un móvil con la página ampliada al 140 %.
for (const path of ['/', '/en']) for (const width of [280, 320, 360, 375, 390, 768, 1024, 1440]) {
  test(`${path} sin scroll horizontal a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    // recorre la página para que se monten las piezas que esperan a entrar en pantalla
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      document.getElementById('simulador')!.scrollIntoView(); await new Promise(r => setTimeout(r, 400));
    });
    const [sw, iw, wide] = await page.evaluate(() => {
      const clipped = (e: Element) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false; };
      const wide = [...document.querySelectorAll('body *:not(svg *)')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !clipped(e));
      return [document.documentElement.scrollWidth, innerWidth, wide.slice(0, 8).map(e => `${e.tagName} .${e.className} «${e.textContent!.trim().slice(0, 40)}» ${Math.round(e.getBoundingClientRect().right)}`).join(' | ')] as const;
    });
    expect(sw, wide).toBeLessThanOrEqual(iw);
  });
}

test('la página /404 enlaza a la portada', async ({ page }) => {
  const res = await page.goto('/no-existe');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Ir a la portada' })).toHaveAttribute('href', '/');
});

// Portátiles habituales: el botón «Sigue una tonelada» y las cinco cifras se ven sin hacer scroll.
for (const path of ['/', '/en']) for (const [width, height] of [[1440, 810], [1366, 768], [1440, 900]]) {
  test(`${path} sobre el pliegue a ${width} × ${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'solo escritorio');
    await page.setViewportSize({ width, height });
    await page.goto(path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({
      cta: document.querySelector('.hero-cta .btn')!.getBoundingClientRect().bottom,
      figs: document.querySelector('.hero .figs')!.getBoundingClientRect().bottom
    }));
    expect(r.cta).toBeLessThanOrEqual(height);
    expect(r.figs).toBeLessThanOrEqual(height);
  });
}
