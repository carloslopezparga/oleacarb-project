import { test } from '@playwright/test';
const IDS = ['proceso', 'planta', 'balances', 'calendario', 'simulador', 'impacto', 'video', 'fuentes'];
for (const id of IDS) test(`menú → #${id}`, async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 760 });
  await page.goto('/en', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.locator('.menu-btn').click(); await page.waitForTimeout(500);
  await page.locator(`#menu a[href$="#${id}"]`).first().click();
  let last = ''; const log: string[] = []; const t0 = Date.now();
  while (Date.now() - t0 < 6000) { const s = await page.evaluate(i => `top ${Math.round(document.getElementById(i)!.getBoundingClientRect().top)} · y ${Math.round(scrollY)}`, id); if (s !== last) { log.push(`${Date.now() - t0} ms ${s}`); last = s; } await page.waitForTimeout(100); }
  console.log(`== ${test.info().project.name} menú #${id}: ${log.at(-1)}`);
});
for (const id of ['planta', 'simulador', 'video']) test(`dirección cambiada → #${id}`, async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 760 });
  await page.goto('/en', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(i => { location.hash = '#' + i; }, id); await page.waitForTimeout(5000);
  console.log(`== ${test.info().project.name} hash #${id}: ${await page.evaluate(i => `top ${Math.round(document.getElementById(i)!.getBoundingClientRect().top)}`, id)}`);
});
