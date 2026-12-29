import { test, expect } from '@playwright/test';

// Con el contraste alto de Windows el sistema quita los fondos: no se veía qué escenario estaba elegido y las etiquetas
// de los gráficos dibujados sobre el papel de la página quedaban en negro sobre negro.
test.skip(({ browserName }) => browserName === 'webkit', 'Safari no tiene este modo');

for (const colorScheme of ['dark', 'light'] as const) {
  test(`contraste alto (${colorScheme}): se ve lo elegido y se leen los gráficos`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' });
    await page.goto('/#simulador', { waitUntil: 'load' });
    await page.locator('#simulador .presets [aria-pressed="true"]').waitFor();

    const paint = (sel: string) => page.locator(sel).evaluateAll(all => [...new Set(all.map(e => getComputedStyle(e).backgroundColor))]);
    const on = await paint('#simulador .presets [aria-pressed="true"]');
    const off = await paint('#simulador .presets [aria-pressed="false"]');
    expect(on).toHaveLength(1);
    expect(off).not.toContain(on[0]);

    const unread = await page.evaluate(() => {
      const rgba = (c: string) => { const n = c.match(/[\d.]+/g)!.map(Number); return { rgb: n.slice(0, 3), a: n[3] ?? 1 }; };
      const lum = (c: number[]) => { const [r, g, b] = c.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const under = (e: Element | null) => { for (; e; e = e.parentElement) { const { rgb, a } = rgba(getComputedStyle(e).backgroundColor); if (a > 0.9) return rgb; } return rgba(getComputedStyle(document.documentElement).backgroundColor).rgb; };
      return [...document.querySelectorAll('.cal .gantt svg text, .cal .capital svg text, #simulador .fc text, #simulador .tor-w text, #simulador .mc-out text, #balances .sk-svg text')]
        .filter(e => e.getClientRects().length && e.textContent!.trim())
        .map(e => { const [a, b] = [lum(rgba(getComputedStyle(e).fill).rgb), lum(under(e.closest('svg')))]; return { text: e.textContent!.trim(), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }; })
        .filter(e => e.ratio < 3);
    });
    expect(unread).toEqual([]);
  });
}
