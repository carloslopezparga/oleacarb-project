<p align="center">
<img src="docs/readme/hero.svg" width="100%" alt="OLEACARB: web del proyecto de una planta en Mancha Real (Jaén) que convierte hueso de aceituna en hard carbon para el ánodo de las baterías de ion-sodio, con diagrama de flujo vivo, planta en 3D y simulador Monte Carlo.">
</p>

Web del proyecto OLEACARB (Grupo T1, Proyectos 55000037, GITI, ETSII-UPM): una planta en Mancha Real (Jaén) que convierte hueso de aceituna en *hard carbon* para el ánodo de las baterías de ion-sodio.

**Producción:** https://oleacarb.vercel.app

## Direcciones de los QR de la memoria

| Dirección | Qué abre |
|---|---|
| `/` | La web completa |
| `/#proceso` | El diagrama de flujo vivo |
| `/#planta` | El plano navegable y la maqueta 3D |
| `/#simulador` | El simulador financiero |
| `/video` | El vídeo de presentación (1:53, con locución y subtítulos), alojado en la propia web |

Las cinco funcionan en carga en frío (iOS Safari y Chrome Android): la página espera a las fuentes y a que GSAP monte la sección fijada del viaje, y salta al titular de la sección dejando libre la cabecera. Está cubierto por las pruebas e2e.

## Puesta en marcha

Requiere Node 22.23.4 o posterior.

```bash
npm ci
npm run dev        # desarrollo en http://localhost:4321
npm run build      # build estática en dist/
npm run preview    # sirve dist/
npm test           # Vitest: 11 casos del modelo de la memoria final (1e-6), formato es-ES y Monte Carlo
npm run check      # astro check (TypeScript estricto)
npm run test:e2e   # Playwright (Chromium y WebKit), contra la build servida en :4321
npm run lhci       # Lighthouse móvil sobre dist/ con los umbrales del brief
npm run screens    # capturas de revisión en docs/screens/
```

Para pasar las e2e contra producción: `E2E_BASE_URL=https://oleacarb.vercel.app npx playwright test`.

## Stack

- **Astro 7** con salida estática y TypeScript estricto.
- **Islas Svelte 5**: simulador, ficha de planta, Sankey y reproductor de vídeo. El resto, scripts de Astro sin framework.
- **GSAP + ScrollTrigger + SplitText** y **Lenis** (solo con ratón; en pantallas táctiles, scroll nativo), sincronizados por el ticker de GSAP.
- **d3** en módulos sueltos (`d3-sankey`, `d3-geo`, `d3-scale`, `d3-shape`) y `es-atlas`. El Sankey, el mapa, el PFD, el plano y el Gantt se calculan en la compilación: no cuestan JS en el cliente.
- **three.js** a pelo, cargado con `import()` solo al pulsar «Ver en 3D».
- **Fuentes** de `@fontsource` (Source Serif 4 variable con eje óptico, IBM Plex Sans, Mono y Sans Condensed), solo latin y latin-ext, más un subconjunto propio de flechas, signos y subíndices (← → ≈ ≤ ≥ ₂) en `src/fonts/` que solo se descarga si la página los usa.
- CSS propio con *custom properties* y capas (`tokens`, `base`, `components`, `sections`). Sin Tailwind ni bibliotecas de gráficos genéricas.

## Estructura

```
src/
  pages/        index.astro · video.astro · 404.astro
  sections/     Hero · Reto · Territorio · Viaje · Proceso · Planta · Balances · Calendario · Simulador · Impacto · Video · Fuentes
  components/   Header · Logo · SectionHead · Cajetin · Pfd · Fonts · Simulator.svelte · Sankey.svelte · PlantSheet.svelte · VideoPlayer.svelte …
  scripts/      hero · viaje · proceso · planta · plant3d (three.js) · inview
  lib/          model.ts · realista.ts · sim.ts · montecarlo.ts · format.ts · data.ts · pfd.ts · sankey.ts · motion.ts · anchors.ts · sheet.ts
  workers/      montecarlo.worker.ts
  data/         *.json de la memoria final (mandan sobre todo lo demás)
  styles/       tokens.css · base.css · components.css
  fonts/        subconjuntos de glifos (U+2070–209F, U+2190–21FF, U+2248, U+2264–2265) y sus licencias OFL
public/         video/ (720p, 1080p y póster) · img/ · favicon.svg · apple-touch-icon.png
tests/          model.test.ts · montecarlo.test.ts · e2e/*.spec.ts
docs/           BRIEF.md · PROMPT.md · DIRECCION.md · reference/ · brand/ · screens/ (y screens/revision/)
```

## Datos y modelo

- Todas las cifras salen de `src/data/*.json` o de la sección 5 del brief. Las derivadas se calculan en `src/lib/data.ts` con su fórmula en un comentario (por ejemplo, 1,50 €/kg = 32,29 M€ de ventas de 2037 ÷ 21.500 t; 112–140 kWh = 168,5 kg ÷ 1,5–1,2 kg/kWh).
- Formato español centralizado en `src/lib/format.ts`: miles con punto también en cuatro cifras, coma decimal, signo menos U+2212 y espacio fino duro antes de la unidad.
- Las cifras son las de la memoria final (ingeniería básica, diciembre de 2026): caso realista con pirólisis del 32 %, molienda del 75 % y tres hornos; decisión a 8 €/kg (VAN +30,39 M€, TIR 13,59 %, inversión 71,24 M€). Los JSON de `src/data` se generan desde el modelo Python de la memoria (fuera de este repositorio), igual que los vectores de prueba.
- `src/lib/model.ts` es la traducción literal de `docs/reference/model.js` y no cambia; `src/lib/realista.ts` traduce el caso realista de la memoria final (`work/realista.py`: balance por pirólisis y molienda, planta de tres hornos, partidas escaladas con su caudal, energía y plantilla) y el caso con capacidad limitada del tornado y el Monte Carlo. `src/lib/sim.ts` aplica la regla de ayudas (`aid_test = 0,4` si `aid_ier > 0`).
- `tests/model.test.ts` recorre los 11 casos de `model.test.json` (los cuatro escenarios de la memoria y siete variantes: VAN, TIR, recuperación, inversión, ventas y EBITDA de 2037, hard carbon, precio mínimo y los 25 flujos) con tolerancia absoluta 1e-6, y comprueba la tabla R.2 de la memoria.
- Monte Carlo con mulberry32 (semillas 7 y 8): 80,2 % de VAN positivo hoy (memoria: 79,35 %) y 99,85 % si se cumplen los hitos (memoria: 99,925 %).

## Calidad

**Lighthouse móvil** (build de producción, 4G lento simulado, tres pasadas, `npm run lhci`):

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 97–99 | 100 | 100 | 100 | 1,8–2,0 s | 0 | 50–140 ms |
| `/video` | 100 | 100 | 100 | 100 | 1,1–1,6 s | 0 | 0 ms |

JS de la carga inicial: 67 kB comprimidos (GSAP, ScrollTrigger, SplitText, Lenis y el código de la página). Las islas, three.js y el *worker* de Monte Carlo se cargan cuando hacen falta.

**Pruebas e2e** (Playwright, Chromium y WebKit en 390 × 844 y 1440 × 900): las 12 anclas en carga en frío, el riel del viaje oculto al llegar a `/#proceso` y `/#planta`, la portada sin scroll a 1440 × 810, 1366 × 768 y 1440 × 900, ausencia de scroll horizontal de 360 a 1440 px, los cuatro escenarios del simulador (Prudente, Suelo, Realista y Realista + ayudas) y el estado en la URL, `/video` (src, póster, rangos y Open Graph), la página 404 y el modo de movimiento reducido.

## Despliegue en Vercel

1. vercel.com → **Add New → Project** → importar `oleacarb-project` desde GitHub.
2. Nombre del proyecto: **oleacarb** (la URL queda en `https://oleacarb.vercel.app`). Astro se detecta solo; `vercel.json` fija la build, las cabeceras de caché y seguridad y las URL limpias (`/video`).
3. **Deploy.** Cada *push* a `main` publica en producción y cada PR tiene vista previa.

Con la URL definitiva, se cambia en `site.mjs` (la usan `astro.config.mjs` y `src/config.ts`) y en este README.

## Configuración opcional (`src/config.ts`)

- `PUBLIC_MEMORIA_URL`: si se define (variable de entorno o en el archivo), aparece «Descargar la memoria (PDF)» en `#fuentes`.
- `PUBLIC_YOUTUBE_ID`: si algún día el vídeo se sube a YouTube, se usa una fachada ligera de `youtube-nocookie.com`. Por defecto está vacío y se sirve el MP4 propio.

Sin cookies ni rastreadores.

## Créditos

Foto de portada: Veinticuatro de Jahén, CC BY-SA 4.0, virada a duotono. Cifras de la memoria final del proyecto (ingeniería básica), en euros constantes de 2026; inversión con precisión de ± 30 %.
