<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="Maqueta del proceso: los huesos de aceituna suben por una cinta a un horno rotatorio con bandas al rojo, el carbón cae en una bandeja y al lado se carga una batería.">
</picture>

# Oleacarb

**De hueso de aceituna a *hard carbon* para baterías de ion-sodio: la web de un proyecto de planta industrial.**

[Web](https://oleacarb.vercel.app) &nbsp;·&nbsp; [Vídeo](https://oleacarb.vercel.app/video) &nbsp;·&nbsp; Proyecto del Grupo T1 de Proyectos, ETSII-UPM

<details>
<summary>In English</summary>

<br>

University team project at ETSII-UPM: the basic engineering of a plant in Mancha Real (Jaén, Spain) that turns olive pits into hard carbon, the anode material of sodium-ion batteries. This repository is its website, with a live process diagram, a 2D and 3D plant, mass and energy balances, and an economic simulator with a Monte Carlo. The site and the rest of this document are in Spanish.

Built with Astro, Svelte, d3 and three.js; tested with Vitest and Playwright.

</details>

## Qué es

Web del proyecto OLEACARB, del Grupo T1 de Proyectos (55000037, GITI, ETSII-UPM).
Presenta una planta en Mancha Real (Jaén) que convierte hueso de aceituna en *hard carbon* para el ánodo de las baterías de ion-sodio.
Las cifras son las de la memoria final (ingeniería básica) y se exploran en la web: proceso, planta en 2D y 3D, balances, calendario y simulador económico con Monte Carlo.

## Cómo se ejecuta

Requiere Node 22.23.4 o posterior.

```bash
npm ci
npm run dev        # desarrollo en http://localhost:4321
npm run build      # build estática en dist/
npm run preview    # sirve dist/
npm test           # Vitest: modelo, formato es-ES y Monte Carlo
npm run check      # astro check (TypeScript estricto)
npm run test:e2e   # Playwright (Chromium y WebKit), contra la build servida en :4321
npm run lhci       # Lighthouse móvil sobre dist/ con los umbrales del brief
npm run screens    # capturas de revisión en docs/screens/
```

Para pasar las e2e contra producción: `E2E_BASE_URL=https://oleacarb.vercel.app npx playwright test`.

## Piezas

- **Web** (`src/pages`, `src/sections`, `src/layouts`). Astro 7 estática con islas Svelte 5; doce secciones, `/video` y 404.
- **Diagrama de proceso** (`src/components/Pfd.astro`, `src/lib/pfd.ts`, `src/scripts/proceso.ts`, `src/data/process.json`). PFD de las siete etapas con sus corrientes numeradas, calculado en la compilación, y ficha de cada etapa.
- **Planta** (`src/scripts/planta.ts`, `src/components/PlantSheet.svelte`, `src/data/plant.json`). Plano a escala de la parcela de 200 × 200 m, con ruta del material y ficha de cada edificio.
- **Planta 3D** (`src/scripts/plant3d.ts`). Maqueta en three.js (alturas supuestas), que se carga con `import()` solo al pulsar «Ver en 3D».
- **Balances** (`src/components/Sankey.svelte`, `src/lib/sankey.ts`, `src/data/balances.json`). Sankey de materia y de energía.
- **Simulador** (`src/components/Simulator.svelte`, `src/lib/model.ts`, `realista.ts`, `sim.ts`). Modelo económico de la memoria: escenarios, deslizadores, flujos y tornado.
- **Monte Carlo** (`src/lib/montecarlo.ts`, `src/workers/montecarlo.worker.ts`). VAN con distribuciones triangulares y PRNG con semilla (mulberry32), en un *worker*.

## Resultados

Caso realista de la memoria final (ingeniería básica, diciembre de 2026), en euros constantes de 2026. Fuente: `src/data/key-figures.json`, generado desde el modelo Python de la memoria (fuera de este repositorio).

| Magnitud y campo | Valor |
|---|---|
| Hueso recibido<br>`hueso_recibido_t` | 24.157 t/año |
| *Hard carbon*, tres hornos<br>`hc_t` | 4.071 t/año |
| Inversión en la planta<br>`capex_planta_Meur`, `capex_precision` | 71,24 M€ (± 30 %) |
| VAN real al 8 %, a 8 €/kg y sin ayudas<br>`escenarios.RE.npv` | +30,39 M€ |
| TIR real del proyecto<br>`escenarios.RE.irr` | 13,59 % |
| Precio mínimo para VAN = 0<br>`escenarios.RE.breakeven` | 6,30 €/kg |
| Empleos directos<br>`empleos_directos` | 61 |
| Probabilidad de VAN positivo (Monte Carlo)<br>`montecarlo.p_van_pos_hoy`, `montecarlo.p_van_pos_hitos` | 79,35 % hoy · 99,925 % si se cumplen los hitos |

La web reproduce el modelo: `tests/model.test.ts` recorre los 11 casos de `src/data/model.test.json` con tolerancia 1e-6, y `tests/montecarlo.test.ts` comprueba que el Monte Carlo de la web queda a ± 2 puntos (hoy) y ± 1 punto (hitos) de la memoria.

## Direcciones de los QR de la memoria

| Dirección | Qué abre |
|---|---|
| `/` | La web completa |
| `/#proceso` | El diagrama de flujo vivo |
| `/#planta` | El plano navegable y la maqueta 3D |
| `/#simulador` | El simulador financiero |
| `/video` | El vídeo de presentación (1:53, con locución y subtítulos), alojado en la propia web |

Las cinco funcionan en carga en frío (iOS Safari y Chrome Android): la página espera a las fuentes y a que GSAP monte la sección fijada del viaje, y salta al titular de la sección dejando libre la cabecera. Está cubierto por las pruebas e2e.

## Stack

- **Astro 7** con salida estática y TypeScript estricto.
- **Islas Svelte 5**: simulador, ficha de planta, Sankey y reproductor de vídeo. El resto, scripts de Astro sin framework.
- **GSAP + ScrollTrigger + SplitText** y **Lenis** (solo con ratón; en pantallas táctiles, scroll nativo), sincronizados por el ticker de GSAP.
- **d3** en módulos sueltos (`d3-sankey`, `d3-geo`, `d3-scale`, `d3-shape`) y `es-atlas`. El Sankey, el mapa, el PFD, el plano y el Gantt se calculan en la compilación: no cuestan JS en el cliente.
- **three.js** a pelo, cargado con `import()` solo al pulsar «Ver en 3D».
- **Fuentes** de `@fontsource`, solo latin y latin-ext: Syne (titulares y cifras) e Instrument Sans (texto), del sistema común de `.design/`; IBM Plex Mono y Plex Sans Condensed para datos y rótulos técnicos. El logotipo escrito conserva Source Serif 4 en un subconjunto de 1,6 kB. Más un subconjunto propio de flechas, signos y subíndices (← → ≈ ≤ ≥ ₂) en `src/fonts/` que solo se descarga si la página los usa.
- CSS propio con *custom properties* y capas (`tokens`, `base`, `components`, `sections`); los tokens del sistema común (`--ds-*`) están al principio de `src/styles/tokens.css`. Sin Tailwind ni bibliotecas de gráficos genéricas.

## Estructura

- `src/pages/`: `index.astro`, `video.astro` y `404.astro`.
- `src/sections/`: Hero, Reto, Territorio, Viaje, Proceso, Planta, Balances, Calendario, Simulador, Impacto, Video y Fuentes.
- `src/components/`: Header, Logo, SectionHead, Cajetin, Pfd y Fonts, más las islas Svelte (Simulator, Sankey, PlantSheet, VideoPlayer…).
- `src/scripts/`: hero, viaje, proceso, planta, plant3d (three.js) e inview.
- `src/lib/`: el modelo (`model.ts`, `realista.ts`, `sim.ts`, `montecarlo.ts`), los datos y el formato (`data.ts`, `format.ts`) y el dibujo (`pfd.ts`, `sankey.ts`, `sheet.ts`, `motion.ts`, `anchors.ts`).
- `src/workers/`: `montecarlo.worker.ts`.
- `src/data/`: los JSON de la memoria final, que mandan sobre todo lo demás.
- `src/styles/`: `tokens.css`, `base.css` y `components.css`.
- `src/fonts/`: subconjuntos de glifos (flechas, signos y subíndices), el del logotipo y sus licencias OFL.
- `public/`: el vídeo (720p, 1080p y póster), `img/` y los iconos.
- `tests/`: `model.test.ts`, `montecarlo.test.ts` y las e2e (`e2e/*.spec.ts`).
- `docs/`: `BRIEF.md`, `PROMPT.md`, `DIRECCION.md`, `hero.svg`, `reference/`, `brand/`, `readme/` y `screens/` (con `screens/revision/`).
- `.design/`: `DESIGN.md` (sistema común aplicado a esta web), `README.md` y `hero.py` (genera `docs/hero.svg`).

## Datos y modelo

- Todas las cifras salen de `src/data/*.json` o de la sección 5 del brief. Las derivadas se calculan en `src/lib/data.ts` con su fórmula en un comentario (por ejemplo, 1,50 €/kg = 32,29 M€ de ventas de 2037 ÷ 21.500 t; 112–140 kWh = 168,5 kg ÷ 1,5–1,2 kg/kWh).
- Formato español centralizado en `src/lib/format.ts`: miles con punto también en cuatro cifras, coma decimal, signo menos U+2212 y espacio fino duro antes de la unidad.
- Las cifras son las de la memoria final (ingeniería básica, diciembre de 2026): caso realista con pirólisis del 32 %, molienda del 75 % y tres hornos; decisión a 8 €/kg (VAN +30,39 M€, TIR 13,59 %, inversión 71,24 M€). Los JSON de `src/data` se generan desde el modelo Python de la memoria (fuera de este repositorio), igual que los vectores de prueba.
- `src/lib/model.ts` es la traducción literal de `docs/reference/model.js` y no cambia; `src/lib/realista.ts` traduce el caso realista de la memoria final (`work/realista.py`: balance por pirólisis y molienda, planta de tres hornos, partidas escaladas con su caudal, energía y plantilla) y el caso con capacidad limitada del tornado y el Monte Carlo. `src/lib/sim.ts` aplica la regla de ayudas (`aid_test = 0,4` si `aid_ier > 0`).
- `tests/model.test.ts` recorre los 11 casos de `model.test.json` (los cuatro escenarios de la memoria y siete variantes: VAN, TIR, recuperación, inversión, ventas y EBITDA de 2037, hard carbon, precio mínimo y los 25 flujos) con tolerancia absoluta 1e-6, y comprueba la tabla R.2 de la memoria.
- Monte Carlo con mulberry32 (semillas 7 y 8): 80,2 % de VAN positivo hoy (memoria: 79,35 %) y 99,85 % si se cumplen los hitos (memoria: 99,925 %).

## Calidad

**Lighthouse móvil** (build de producción, 4G lento simulado, tres pasadas, `npm run lhci`), medido tras aplicar el sistema común de `.design/`:

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 95–96 | 100 | 100 | 100 | 1,9–2,3 s | 0,001 | 140–190 ms |
| `/video` | 100 | 100 | 100 | 100 | 1,1–1,4 s | < 0,001 | 0–55 ms |

La tabla anterior (97–99 en `/`, CLS 0) se midió en otro momento. En esta misma máquina, `main` antes del cambio daba en `/` 95–97, CLS 0 y TBT 140–200 ms: el rendimiento no cambia y el CLS pasa de 0 a 0,001, el salto horizontal de unos píxeles de algunos textos al pasar de las fuentes de reserva a Syne e Instrument Sans.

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

## Sistema de diseño

La web usa el sistema común descrito en [`.design/DESIGN.md`](.design/DESIGN.md): fondo `#0b0b0b`, tinta `#f2ede6`, acento ámbar `#d9a441`, Syne en titulares e Instrument Sans en el texto, radios de 18 px y trazo de 1 px. Se aplica solo con *tokens* y CSS: las hojas de papel, los colores de los datos, las cifras y la maqueta 3D no cambian.

## Créditos

Proyecto del Grupo T1 de Proyectos (55000037), GITI, ETSII, Universidad Politécnica de Madrid, diciembre de 2026. El contenido técnico y las cifras salen de la memoria final del proyecto del grupo.

Como dice la propia web (sección «Fuentes»): el contenido se creó con ayuda de Claude Code y de repositorios de GitHub, y la información se contrastó con investigaciones hechas con Claude. La bibliografía completa está en esa sección (`src/sections/Fuentes.astro`).

Foto de portada: Veinticuatro de Jahén, CC BY-SA 4.0, virada a duotono. Cifras de la memoria final del proyecto (ingeniería básica), en euros constantes de 2026; inversión con precisión de ± 30 %.

Fuentes tipográficas con licencia SIL Open Font License 1.1 (Syne, Instrument Sans, IBM Plex y Source Serif 4; ver `src/fonts/`).
