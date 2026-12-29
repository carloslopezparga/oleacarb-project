import { test, expect, type Page } from '@playwright/test';

// BRIEF §5.6: la maqueta 3D solo se ofrece con WebGL y al menos 4 hilos; si no, queda el plano 2D.
const cores = (page: Page, n: number) => page.addInitScript(v => Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => v }), n);
const ready = (page: Page) => page.waitForFunction(() => document.documentElement.dataset.anchored === 'planta');

test('con menos de 4 hilos no aparece el botón «Ver en 3D»', async ({ page }) => {
  await cores(page, 2);
  await page.goto('/#planta', { waitUntil: 'load' });
  await ready(page);
  await expect(page.locator('.pl-route')).toBeVisible();
  await expect(page.locator('.pl-3d')).toBeHidden();
});

test('«Ver en 3D» abre la maqueta y se cierra con Escape', async ({ page }) => {
  await cores(page, 8);
  await page.goto('/#planta', { waitUntil: 'load' });
  await ready(page);
  const gl = await page.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
  test.skip(!gl, 'este navegador de prueba no tiene WebGL');
  const open = page.locator('.pl-3d');
  await expect(open).toBeVisible();
  await open.click();
  await expect(page.locator('.p3d-canvas canvas')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Recorrido' })).toBeVisible();
  // el plano queda tapado: el tabulador no entra en él
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('.pl-map'))).toBe(false);
  await page.keyboard.press('Escape');
  await expect(page.locator('.p3d')).toBeHidden();
  await expect(open).toBeFocused();
});
