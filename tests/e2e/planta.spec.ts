import { test, expect, type Page } from '@playwright/test';

// Lo que se toca en el plano, en el diagrama y en los balances responde a quien lo toca: con el ratón, con el dedo
// y con el teclado. El clic del ratón sobre un edificio estuvo sin hacer nada, porque el plano se quedaba con él.
const ready = (page: Page, id: string) => page.waitForFunction(s => document.documentElement.dataset.anchored === s, id);
const go = async (page: Page, id: string) => { await page.goto('/#' + id, { waitUntil: 'load' }); await ready(page, id); };
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) > 900;

/** Centro de un edificio en la pantalla, ya a la vista. */
async function middle(page: Page, id: string) {
  const shape = page.locator(`.zone[data-id="${id}"] .zshape`).first();
  await shape.scrollIntoViewIfNeeded();
  const r = (await shape.boundingBox())!;
  return { x: r.x + r.width * 0.3, y: r.y + r.height * 0.7 };
}

test('un clic o un toque en un edificio abre su ficha', async ({ page }) => {
  await go(page, 'planta');
  const tag = page.locator('.pficha .pf-tag');
  await expect(tag).toHaveText(/^N4/);
  for (const id of ['N1', 'N3']) {
    const p = await middle(page, id);
    if (wide(page)) await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y);
    await expect(tag).toHaveText(new RegExp(`^${id}`));
    if (!wide(page)) {
      await expect(page.locator('.pf-close')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator(`.zone[data-id="${id}"]`)).toBeFocused();
    }
  }
});

test('un edificio pulsado antes de que la ficha esté lista también la abre', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>(r => { release = r; });
  await page.route(/PlantSheet[^/]*\.js/, async route => { await held; await route.continue(); });
  // Sin «#planta»: mientras la página se asienta, ese enlace la vuelve a colocar y el edificio se mueve de sitio.
  // Y sin esperar a que cargue: Safari no la da por cargada mientras falte ese archivo.
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(async () => {
    const p = await middle(page, 'N1');
    if (wide(page)) await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y);
    await expect(page.locator('.zone[data-id="N1"]')).toHaveClass(/is-on/, { timeout: 1000 });
  }).toPass({ timeout: 40000 });
  release();
  await expect(page.locator('.pficha .pf-tag')).toHaveText(/^N1/);
  if (!wide(page)) await expect(page.locator('.pf-close')).toBeFocused();
});

test('la chimenea, que es un punto en el plano, también se puede pulsar', async ({ page }) => {
  await go(page, 'planta');
  const hit = page.locator('.zone[data-id="CH"] .zhit');
  await hit.scrollIntoViewIfNeeded();
  const r = (await hit.boundingBox())!, p = { x: r.x + r.width * 0.7, y: r.y + r.height / 2 };   // sobre su rótulo
  if (wide(page)) await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y);
  await expect(page.locator('.pficha .pf-tag')).toHaveText(/^CH/);
});

test('arrastrar mueve el plano y no abre ninguna ficha', async ({ page }) => {
  test.skip(!wide(page), 'con el dedo se mueve con dos');
  await go(page, 'planta');
  await page.getByRole('button', { name: 'Acercar' }).click();
  const plan = page.locator('.plan'), before = await plan.getAttribute('viewBox');
  const p = await middle(page, 'N3');
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x - 40, p.y - 30, { steps: 5 });
  await expect(plan).toHaveClass(/is-drag/);
  await page.mouse.up();
  await expect(plan).not.toHaveClass(/is-drag/);
  expect(await plan.getAttribute('viewBox')).not.toBe(before);
  await expect(page.locator('.pficha .pf-tag')).toHaveText(/^N4/);
});

test('con Intro, la ficha de una corriente sigue junto a ella', async ({ page }) => {
  test.skip(!wide(page), 'en el móvil sale en la hoja de abajo');
  await go(page, 'proceso');
  const stream = page.locator('.pfd-desk .st').nth(6), card = page.locator('#proceso .ficha');
  await stream.focus();
  await expect(card).toBeVisible();
  const at = await card.evaluate(c => c.style.cssText);
  await page.keyboard.press('Enter');
  expect(await card.evaluate(c => c.style.cssText)).toBe(at);
  await page.keyboard.press('Enter');
  await expect(card).toBeHidden();
});

test('en los balances, un clic en otra banda cambia a ella', async ({ page }) => {
  test.skip(!wide(page), 'mismo código en vertical');
  await go(page, 'balances');
  const band = (name: RegExp) => page.locator('.sk-h .band').and(page.getByRole('button', { name }));
  const info = page.locator('.sk-info');
  await band(/^Hueso recibido → Agua/).click();
  await expect(info).toContainText('2.604');
  await band(/^Finos → Carbón activo/).click();
  await expect(info).toContainText('556');
  await band(/^Finos → Carbón activo/).click();
  await expect(info).not.toContainText('556');
});

test('en una ventana estrecha se llega a Monte Carlo con el teclado', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await go(page, 'simulador');
  await expect(page.locator('#simulador .sim[data-ready="true"]')).toBeVisible();
  await page.locator('#tab-tor').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#tab-mc')).toBeFocused();
  await expect(page.locator('#pan-mc')).toBeVisible();
  await expect(page.locator('#pan-tor')).toBeHidden();
  await page.keyboard.press('Home');
  await expect(page.locator('#pan-tor')).toBeVisible();
});
