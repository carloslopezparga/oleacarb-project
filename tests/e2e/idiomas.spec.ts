import { test, expect, type Page } from '@playwright/test';

// La versión inglesa dice lo mismo que la española: las mismas secciones, las mismas cifras y ningún resto de español.
const PAIRS = [['/', '/en'], ['/video', '/en/video']] as const;

/** Texto y etiquetas accesibles de cada sección. Fuera, lo que está marcado en otro idioma. */
async function read(page: Page, path: string): Promise<Record<string, string>> {
  await page.emulateMedia({ reducedMotion: 'reduce' });   // sin cuentas a medias
  await page.goto(path, { waitUntil: 'load' });
  if (path.endsWith('/video')) await page.locator('.vp.is-ready').waitFor();   // los mandos salen al activarse el reproductor
  return page.evaluate(() => {
    const out: Record<string, string> = {};
    for (const block of document.querySelectorAll('main > section[id], main > .wrap, .site-head, #menu')) {
      const copy = block.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('script, style, [lang]').forEach(e => e.remove());
      const labels = [...copy.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label'));
      copy.querySelectorAll('template').forEach(e => e.replaceWith(...(e as HTMLTemplateElement).content.childNodes));
      const text: string[] = [];
      const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) text.push(walk.currentNode.nodeValue ?? '');
      out[block.id || block.className] = [...text, ...labels].join(' | ');
    }
    return out;
  });
}

function figures(text: string, lang: 'es' | 'en'): string[] {
  const [thousands, decimal] = lang === 'es' ? ['.', ','] : [',', '.'];
  return (text.match(/\d[\d.,]*\d|\d/g) ?? [])
    .map(n => n.replace(new RegExp(`\\${thousands}(?=\\d{3}(?:\\D|$))`, 'g'), '').replace(decimal, '.')).sort();
}

// Nombres propios y autores que llevan tilde o parecen español.
const NAMES = /El Tejar|Mancha Real|Jaén|Úbeda|Bailén|Villanueva del Arzobispo|Puente del Obispo|Córdoba|Politécnica|de Madrid|Veinticuatro de Jahén|Castilla y León|El Español|Voß|Recio-Ruiz/g;
const SPANISH = /[áéíóúñ¿¡«»]|\b(?:de|del|la|los|las|una|con|sin|por|para|que|hueso|huesos|año|años|cada|desde|hasta|hito|planta|proceso|etapa|corriente)\b/i;

for (const [es, en] of PAIRS) {
  test(`${en} dice lo mismo que ${es}, sin restos de español`, async ({ page }) => {
    const spanish = await read(page, es), english = await read(page, en);
    expect(Object.keys(english)).toEqual(Object.keys(spanish));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    for (const [id, text] of Object.entries(english)) {
      expect(text.split(' | ').filter(t => SPANISH.test(t.replace(NAMES, ''))), `restos en ${id}`).toEqual([]);
      // En las fuentes, las fechas en inglés llevan el mes con letra.
      if (!['fuentes', 'reto'].includes(id)) expect(figures(text, 'en'), `cifras de ${id}`).toEqual(figures(spanish[id], 'es'));
    }
  });
}

test('el enlace de idioma abre la misma sección con el mismo escenario', async ({ page }) => {
  await page.goto('/?p=9&cy=0.32&mi=0.75&ms=21500&cx=1&b=150&a=0#simulador', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.anchored === 'simulador');
  await page.waitForTimeout(400);
  await page.getByRole('link', { name: 'English' }).click();
  await page.waitForURL(/\/en\?p=9.*#simulador$/);
  await expect(page.locator('.kpis dd').first()).toContainText('+€48.3M');
  await page.getByRole('link', { name: 'Español' }).click();
  await page.waitForURL(/\/\?p=9.*#simulador$/);
  await expect(page.locator('.kpis dd').first()).toContainText('+48,3');
});

test('las dos versiones se anuncian una a otra', async ({ page }) => {
  for (const [es, en] of PAIRS) for (const path of [es, en]) {
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', new RegExp(`vercel\\.app${es}$`));
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', new RegExp(`vercel\\.app${en}$`));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`vercel\\.app${path}$`));
  }
});

test('la ficha de una corriente sale en inglés', async ({ page }) => {
  await page.goto('/en#proceso', { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.anchored === 'proceso');
  // El diagrama se activa al acercarse a la pantalla: se insiste hasta que responde.
  await expect(async () => {
    await page.locator('.st[data-s="13"]:visible').click({ force: true });
    await expect(page.locator('.ficha:visible, .ficha-m:visible').first()).toContainText('Hard carbon (product)', { timeout: 1000 });
  }).toPass();
  await expect(page.locator('.ficha:visible, .ficha-m:visible').first()).toContainText('4,071');
});

test('/en/video trae los subtítulos en inglés', async ({ page, request }) => {
  await page.goto('/en/video', { waitUntil: 'load' });
  const track = page.locator('video track[srclang="en"]');
  await expect(track).toHaveCount(1);
  const vtt = await (await request.get((await track.getAttribute('src'))!)).text();
  expect(vtt.startsWith('WEBVTT')).toBe(true);
  // Los tiempos van en orden y ninguno pasa del final del vídeo.
  const times = [...vtt.matchAll(/(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d\.\d{3})/g)].flatMap(m => [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])]);
  expect(times.length).toBe(70);
  expect(times).toEqual([...times].sort((a, b) => a - b));
  expect(times.at(-1)).toBeLessThan(113);
});
