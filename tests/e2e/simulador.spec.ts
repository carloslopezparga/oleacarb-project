import { test, expect, type Page } from '@playwright/test';

const norm = (s: string) => s.replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();

async function kpis(page: Page) {
  await page.waitForTimeout(450);   // tween de 200 ms
  return norm(await page.locator('#simulador .kpis').innerText());
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#simulador', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.anchored === 'simulador');
  await expect(page.locator('#simulador .sim[data-ready="true"]')).toBeVisible();
});

test('«Realista», el caso de decisión, da +30,4 M€ y 13,6 %', async ({ page }) => {
  await page.getByRole('button', { name: 'Realista', exact: true }).click();
  const t = await kpis(page);
  expect(t).toContain('+30,4 M€');
  expect(t).toContain('13,6 %');
  expect(t).toContain('6,5 años');
  expect(t).toContain('6,30 €/kg');
});

test('«Realista + ayudas» da +41,8 M€', async ({ page }) => {
  await page.getByRole('button', { name: 'Realista + ayudas', exact: true }).click();
  const t = await kpis(page);
  expect(t).toContain('+41,8 M€');
  expect(t).toContain('16,8 %');
});

test('«Prudente» y «Suelo» dan las cifras de la memoria', async ({ page }) => {
  await page.getByRole('button', { name: 'Prudente', exact: true }).click();
  let t = await kpis(page);
  expect(t).toContain('+2,0 M€'); expect(t).toContain('8,4 %'); expect(t).toContain('9,0 años'); expect(t).toContain('6,88 €/kg');
  await page.getByRole('button', { name: 'Suelo', exact: true }).click();
  t = await kpis(page);
  expect(t).toContain('+12,4 M€'); expect(t).toContain('10,4 %'); expect(t).toContain('7,9 años'); expect(t).toContain('6,30 €/kg');
});

test('el estado viaja en la URL y respeta #simulador', async ({ page }) => {
  await page.goto('/?p=8&cy=0.32&mi=0.75&ms=21500&cx=1&b=150&a=0.3#simulador', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.anchored === 'simulador');
  await expect(page.locator('#simulador .sim[data-ready="true"]')).toBeVisible();
  expect(await kpis(page)).toContain('+41,8 M€');
});
