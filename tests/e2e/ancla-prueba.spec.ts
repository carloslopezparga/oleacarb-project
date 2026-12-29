import { test, devices } from '@playwright/test';
for (const id of ['proceso', 'planta', 'simulador']) test(`posiciones #${id}`, async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 760 });
  await page.goto(`/en#${id}`, { waitUntil: 'commit' });
  const log: string[] = []; let last = ''; const t0 = Date.now();
  while (Date.now() - t0 < 9000) {
    const s = await page.evaluate(i => { const e = document.getElementById(i); const m = document.querySelector('main'); return e && m ? `top ${Math.round(e.getBoundingClientRect().top)} · y ${Math.round(scrollY)} · main ${m.offsetHeight} · ${document.documentElement.dataset.anchored ?? '-'} · ${['proceso','planta','balances','calendario','simulador'].map(x => document.getElementById(x)!.offsetHeight).join('/')}` : 'aún no'; }, id).catch(() => 'cargando');
    if (s !== last) { log.push(`${Date.now() - t0} ms · ${s}`); last = s; }
    await page.waitForTimeout(40);
  }
  console.log(`== ${test.info().project.name} #${id}\n` + log.join('\n'));
});
void devices;
