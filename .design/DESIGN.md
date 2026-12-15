# Sistema de diseño común aplicado a la web de OLEACARB

El sistema común que comparten los proyectos y cómo se aplica a esta web. Se aplica solo con *tokens* y CSS acotado: no
rediseña secciones, no toca la maqueta 3D y no cambia ninguna cifra.

## El sistema común

| Token | Valor | Uso |
|---|---|---|
| `--ds-bg` | `#0b0b0b` | Fondo |
| `--ds-ink` | `#f2ede6` | Tinta sobre el fondo |
| `--ds-accent` | `#d9a441` | Acento ámbar |
| `--ds-line` | `rgba(242,237,230,.14)` | Trazo de 1 px |
| `--ds-radius` | `18px` | Radio de contenedores y botones |
| Titulares | Syne | Display, peso 600 |
| Texto | Instrument Sans | 400 a 600, con cursiva |

Derivados que necesita esta web, con el mismo criterio:

| Token | Valor | Por qué |
|---|---|---|
| `--ds-bg-2` | `#161513` | Superficie algo más clara sobre el fondo (pista del viaje, fondo del micro) |
| `--ds-ink-2` | `#a8a5a0` | Texto secundario: la tinta al 68 % sobre el fondo, el mismo contraste (8,0) que tenía el gris anterior |

Todos están al principio de `src/styles/tokens.css`.

## Cómo se mapea a esta web

La web tiene dos superficies: **carbón** (portada, viaje, balances, vídeo, fuentes, 404 y `/video`) y **papel** (las
hojas de plano: reto, territorio, proceso, planta, calendario, simulador e impacto). El sistema gobierna el carbón, la
tipografía y los radios; el papel se queda como está.

| Antes | Ahora | Dónde |
|---|---|---|
| `--char: #15191A` | `var(--ds-bg)` | Fondo de la página, cabecera y capítulos oscuros |
| `--char-2: #1D2320` | `var(--ds-bg-2)` | |
| `--char-rule: #333B35` | `var(--ds-line)` | Filetes, bordes y separadores sobre carbón |
| `--char-ink: #EEF0E7` | `var(--ds-ink)` | |
| `--char-muted: #A9B0A4` | `var(--ds-ink-2)` | |
| `--ochre-l: #D6A54A` | `var(--ds-accent)` | Era casi el mismo ámbar; sigue siendo el calor sobre carbón |
| `--ion` en botón principal, foco, progreso y vídeo | `--accent` (`var(--ds-accent)`) | Interfaz sobre carbón. La clase se sigue llamando `.btn--ion` |
| `--f-serif` (Source Serif 4) | `--f-display` (Syne) | `h1`–`h4`, cifras grandes, menú. `--f-serif` queda como alias |
| Entradillas en Source Serif 400 | `--f-sans` (Instrument Sans) | `.lede`, entradilla de portada, cierre del reto, pie del capital, micro del viaje |
| `--f-sans` (IBM Plex Sans) | Instrument Sans | Texto, botones, navegación |
| Radios de 2 y 4 px | `--r` (18 px) | `.field`, paneles del simulador y del proceso, ficha de planta, hoja inferior, vídeo, botones, chips y botones de la cabecera |

Las superficies semitransparentes que imitaban el carbón (velos de la portada, barra del vídeo, sombra de la hoja
inferior, `theme-color`) pasan de `rgba(21,25,26,…)` a `rgba(11,11,11,…)` para fundirse con el nuevo fondo.

## Lo que no cambia, y por qué

- **Papel y colores de datos** (`--paper`, `--ink`, `--muted`, oliva, ocre, terracota, ion): codifican materia, calor,
  riesgo y sodio en todos los diagramas, y sus contrastes están medidos sobre `--paper`. Pasar el papel a `#f2ede6`
  dejaría la terracota en 4,4 : 1, por debajo de AA.
- **Maqueta 3D** (`src/scripts/plant3d.ts`): sus colores están escritos en el propio script y no leen *tokens*. Solo
  heredan el sistema la barra de la maqueta y sus botones, que son los componentes comunes.
- **Cifras**: ningún JSON ni ninguna fórmula cambia; las pruebas del modelo y las e2e del simulador siguen pasando.
- **Logotipo escrito y cajetín** (`--f-brand`): la marca conserva su letra, Source Serif 4 a 600, como en el vídeo y la
  memoria. Va en un subconjunto de 1,6 kB con solo las letras de OLEACARB (`src/fonts/README.md`).
- **Datos y rótulos técnicos**: IBM Plex Mono y Plex Sans Condensed. El sistema no define monoespaciada.
- **Etiquetas pequeñas** (`.tag`, `.pill`, muestras de leyenda) conservan su radio de 2 px: con 18 px dejarían de leerse
  como etiquetas, y no todo debe llevar el mismo radio.
- **Acento sobre papel**: nunca. El ámbar sobre `--paper` da 2,0 : 1; allí el foco sigue en `--ion-d`.

## Contraste (WCAG)

Medido con la fórmula de luminancia relativa de WCAG 2.

| Par | Contraste |
|---|---|
| `--ds-ink` sobre `--ds-bg` | 16,9 |
| `--ds-ink-2` sobre `--ds-bg` | 8,0 |
| `--ds-accent` sobre `--ds-bg` | 8,8 |
| Texto `#0b0b0b` sobre `--ds-accent` (botón principal) | 8,8 |
| `--olive-l` · `--ion` · `--terra-l` sobre `--ds-bg` | 8,7 · 7,4 · 7,3 |
| `--ds-ink-2` sobre `--ds-bg-2` | 7,4 |
| `--ds-accent` sobre `--paper` | 2,0 (no se usa) |

El trazo `--ds-line` es decorativo (1,4 : 1 sobre el fondo): separa, no transmite información.

## Tipografía

- **Syne** (`@fontsource-variable/syne`, `wght` 400–800) y **Instrument Sans** (`@fontsource-variable/instrument-sans`,
  `wght` 400–700, con cursiva), solo latin y latin-ext, con `font-display: swap`.
- Ninguna de las dos trae ← → ≈ ≤ ≥ ni subíndices (CO₂, N₂): la pila de cada una sigue con el subconjunto propio de
  IBM Plex Sans de `src/fonts/`, que solo se descarga si la página usa esos signos.
- **Fuentes de reserva** con métricas ajustadas (`size-adjust`, `ascent-override`, `descent-override`) en
  `src/components/Fonts.astro`, calculadas con fontTools y comprobadas en Chromium contra Liberation Sans (que comparte
  métricas con Arial). Los *overrides* llevan tres decimales para que, multiplicados por `size-adjust`, den justo los de
  la fuente web.
- **Medidas en `ch`**: el «0» de Syne mide 0,683 em frente a los 0,488 de la Source Serif, y el de Instrument Sans
  0,666 frente a 0,51 (serif) o 0,60 (Plex Sans). Cada `max-width` en `ch` se ha reescalado para conservar el mismo
  ancho en píxeles; el titular y la entradilla de la portada pasan a `em`, que no cambia al cargar la fuente.
- **Cifras que cuentan** (las cinco de la portada): `font-variant-numeric: tabular-nums`. La Source Serif ya traía
  cifras tabulares por defecto; Syne no, y sin ellas la cuenta movía el texto.
- El titular de la portada baja de 88 a 76 px como máximo y de 42 a 36 px como mínimo: Syne es más ancha y, con el
  tamaño anterior, el titular ocupaba cinco líneas y las cifras caían bajo el pliegue a 1440 × 810 y 1366 × 768.

## Qué evitar al seguir aplicándolo

- No usar el ámbar como color de datos nuevo: en los diagramas el ocre ya significa calor y gases.
- No poner el mismo radio en todo: etiquetas y marcas de leyenda conservan el suyo.
- No sustituir la letra del logotipo por la display: la marca es la misma en la web, el vídeo y la memoria.
- No medir anchos de texto nuevos en `ch` si la fuente puede cambiar: mejor en `em`.
