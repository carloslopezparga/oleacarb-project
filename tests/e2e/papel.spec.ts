import { test, expect } from '@playwright/test';

// Al imprimir salían cinco páginas en blanco (la sección fijada), los capítulos oscuros en gris claro sobre blanco y
// los gráficos a los que no se había llegado, vacíos.
test('en papel: el viaje entero, tinta oscura y los gráficos dibujados', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(800);   // GSAP ya ha fijado la sección
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await page.setViewportSize({ width: 704, height: 1000 });   // un A4 con sus márgenes
  await page.waitForTimeout(300);
  const seen = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const steps = [...document.querySelectorAll('#viaje .vstep')].map(e => ({ e, r: e.getBoundingClientRect(), s: getComputedStyle(e) }));
    const light = (e: Element) => getComputedStyle(e).color.match(/\d+/g)!.slice(0, 3).map(Number).every(v => v > 120);
    return {
      head: getComputedStyle(document.querySelector('.site-head')!).display,
      steps: steps.filter(({ r, s }) => r.height > 40 && s.visibility === 'visible' && s.opacity === '1').length,
      covered: Math.max(...steps.map(({ r }) => r.bottom)) > box('#proceso').top,
      blank: Math.round(box('#proceso').top - Math.max(...steps.map(({ r }) => r.bottom))),
      light: [...document.querySelectorAll('.on-char h1, .on-char h2, .on-char h3, .on-char p')].filter(e => e.getClientRects().length && light(e)).map(e => e.textContent!.trim().slice(0, 40)),
      tornado: document.querySelectorAll('#pan-tor .b-neg, #pan-tor .b-pos').length,
      undrawn: document.querySelectorAll('.waffle:not(.is-in), .gantt:not(.is-in), .fp:not(.is-in), .vbars:not(.is-in)').length
    };
  });
  expect(seen).toMatchObject({ head: 'none', steps: 9, covered: false, light: [], undrawn: 0 });
  expect(seen.blank).toBeLessThan(200);
  expect(seen.tornado).toBeGreaterThan(9);
});

test('sin JavaScript también se leen las siete paradas y se ven los gráficos', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto('/', { waitUntil: 'load' });
  for (const step of await page.locator('#viaje .vstep').all()) await expect(step).toHaveCSS('opacity', '1');
  await expect(page.locator('.waffle .c-terra').first()).toHaveCSS('fill', 'rgb(163, 90, 58)');
  expect(await page.locator('#pan-tor .b-neg, #pan-tor .b-pos').count()).toBeGreaterThan(9);
  await context.close();
});
