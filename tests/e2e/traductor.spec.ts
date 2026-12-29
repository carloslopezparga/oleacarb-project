import { test, expect, type Page } from '@playwright/test';

// Quien no lee español ni inglés abre la web con el traductor del navegador, que cambia cada texto por un <font>.
// Svelte seguía escribiendo en el de antes: se elegía otro escenario y se quedaban las cifras del anterior.
// Las mismas pulsaciones en dos páginas, una de ellas traducida, y las dos tienen que decir lo mismo.
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) > 900;
const says = async (page: Page, sel: string) =>
  (await page.locator(sel).evaluateAll(all => all.map(e => e.textContent).join(' | '))).replace(/\s+/g, ' ').trim();

test.beforeEach(async ({ page }) => { await page.addInitScript({ path: 'tests/traductor.js' }); });

async function same(translated: Page, id: string, sel: string, steps: ((page: Page) => Promise<unknown>)[]) {
  const plain = await translated.context().newPage();
  for (const page of [plain, translated]) {
    await page.bringToFront();
    await page.goto('/#' + id, { waitUntil: 'load' });
    await page.waitForFunction(s => document.documentElement.dataset.anchored === s, id);
    await page.locator(sel).first().waitFor({ state: 'attached' });   // en el móvil la ficha espera debajo
    await page.waitForTimeout(900);   // el traductor llega después de la página
  }
  expect(await translated.locator('font').count()).toBeGreaterThan(100);
  const seen = [await says(plain, sel)];
  expect(await says(translated, sel)).toBe(seen[0]);
  for (const step of steps) {
    await plain.bringToFront(); await step(plain); await plain.waitForTimeout(500);   // las cifras ruedan 200 ms
    await translated.bringToFront(); await step(translated); await translated.waitForTimeout(500);
    seen.push(await says(plain, sel));
    expect(seen.at(-1)).not.toBe(seen.at(-2));
    expect(await says(translated, sel)).toBe(seen.at(-1));
  }
  await plain.close();
}

test('traducido, el simulador cambia todas sus cifras', async ({ page }) => {
  const preset = (name: string) => (p: Page) => p.getByRole('button', { name, exact: true }).click();
  const key = (id: string, name: string) => async (p: Page) => { await p.locator(`#sl-${id}`).focus(); await p.keyboard.press(name); };
  await same(page, 'simulador', '#simulador .ctrl, #simulador .kpis, #simulador .verdict, #simulador .mini, #pan-tor .sub', [
    preset('Suelo'), preset('Realista + ayudas'), key('price_hc', 'Home'), key('mill', 'Home'), key('ms', 'End'), key('capex_f', 'End'), preset('Realista')
  ]);
});

test('traducida, la ficha de la planta es la del edificio que se pulsa', async ({ page }) => {
  const zone = (id: string) => async (p: Page) => {
    await p.locator(`.zone[data-id="${id}"]`).focus(); await p.keyboard.press('Enter');
    if (!wide(p)) await p.keyboard.press('Escape');
  };
  await same(page, 'planta', '.pficha', [zone('N1'), zone('N3'), zone('CH')]);
});

test('traducidos, los balances dicen la banda que se pulsa, y ninguna al soltarla', async ({ page }) => {
  test.skip(!wide(page), 'mismo código en vertical');
  const band = (name: RegExp) => async (p: Page) => { await p.locator('.sk-h .band').and(p.getByRole('button', { name })).click(); await p.mouse.move(2, 2); };
  await same(page, 'balances', '.sk-info', [band(/^Hueso recibido → Agua/), band(/^Finos → Carbón activo/)]);
});
