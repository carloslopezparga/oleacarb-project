import { test, expect } from '@playwright/test';

// Las secciones lejanas no se maquetan hasta que se acercan, y hasta entonces miden 1.600 px de mentira. Desde el índice,
// «Simulador» se quedaba en el móvil 2.700 px antes, en otra sección.
for (const id of ['proceso', 'planta', 'balances', 'calendario', 'simulador', 'impacto', 'video', 'fuentes']) {
  test(`el índice lleva a #${id}`, async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(800);   // GSAP ya ha fijado el viaje
    const bar = page.locator(`.head-nav a[href$="#${id}"]`);
    if (await bar.count() && await bar.first().isVisible()) await bar.first().click();
    else {
      await page.locator('.menu-btn').click();
      await page.locator(`#menu a[href$="#${id}"]`).first().click();
    }
    // lo que falta para llegar: cero, o quedarse sin página por debajo
    const left = () => page.evaluate(i => {
      const e = document.getElementById(i)!, margin = parseFloat(getComputedStyle(e).scrollMarginTop);
      const end = document.documentElement.scrollHeight - innerHeight - scrollY < 2;
      const miss = Math.round(e.getBoundingClientRect().top - margin);
      return end && miss > 0 ? 0 : miss;
    }, id);
    await expect.poll(async () => { const a = await left(); await page.waitForTimeout(250); return a === await left() ? Math.abs(a) : 999; }, { timeout: 15_000 }).toBeLessThan(4);
  });
}
