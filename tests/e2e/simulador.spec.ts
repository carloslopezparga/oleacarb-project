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

// Con los mandos en los extremos, la «exposición máx.» se salía de la página y los valores del tornado caían sobre las barras.
for (const [caso, q] of [
  ['todo al mínimo', 'p=4&cy=0.2&mi=0.55&ms=12000&cx=0.7&b=100&a=0'],
  ['todo al máximo', 'p=11&cy=0.38&mi=0.87&ms=32000&cx=1.5&b=230&a=0'],
  ['un precio fuera del rango de la memoria', 'p=6&cy=0.32&mi=0.75&ms=21500&cx=1&b=150&a=0'],
]) {
  test(`con ${caso}, ningún rótulo se sale ni queda encima de otra cosa`, async ({ page }) => {
    await page.goto(`/?${q}#simulador`, { waitUntil: 'load' });
    await expect(page.locator('#simulador .sim[data-ready="true"]')).toBeVisible();
    await page.waitForTimeout(1200);   // los números ruedan 900 ms, y el tornado sale después
    const fallos = await page.evaluate(() => {
      const caja = (e: Element) => e.getBoundingClientRect();
      const visibles = (sel: string) => [...document.querySelectorAll(sel)].filter(e => caja(e).width > 0);
      const fuera = (sel: string, marco: string) => {
        const m = caja(document.querySelector(marco)!);
        return visibles(sel).filter(e => { const c = caja(e); return c.left < m.left || c.right > m.right || c.top < m.top || c.bottom > m.bottom; });
      };
      const juntos = (a: Element, b: Element) => {
        const p = caja(a), q = caja(b), m = 2;
        return p.left < q.right - m && q.left < p.right - m && p.top < q.bottom - m && q.top < p.bottom - m;
      };
      const valores = visibles('.tor-w .tval, .tor-w .tlab'), barras = visibles('.tor-w svg[role] rect'), notas = visibles('.fc svg text');
      return [
        ...fuera('.fc svg text', '.fc'), ...fuera('.mark .mono', '.ctrl'), ...fuera('.tor-w text', '.tor-w'),
        ...valores.filter((v, i) => barras.some(b => juntos(v, b)) || valores.slice(i + 1).some(o => juntos(v, o))),
        ...notas.filter((n, i) => notas.slice(i + 1).some(o => juntos(n, o))),
      ].map(e => e.textContent);
    });
    expect(fallos).toEqual([]);
  });
}
