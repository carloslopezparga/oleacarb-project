# .design

Documentación del sistema de diseño común aplicado a esta web. No es código de la web: Astro no lo compila ni lo sirve.

| Archivo | Qué es |
|---|---|
| [`DESIGN.md`](DESIGN.md) | El sistema común (fondo, tinta, acento, trazo, radio y fuentes), cómo se mapea a los *tokens* de la web, qué no cambia y por qué, contrastes medidos y reglas para seguir aplicándolo. |
| [`hero.py`](hero.py) | Genera `docs/hero.svg`, el banner del README (1200 × 400). |

## Dónde vive el sistema en el código

- **Tokens**: `src/styles/tokens.css`, bloque `--ds-*` al principio. El resto de *tokens* de la web (`--char*`, `--accent`,
  `--f-display`, `--f-sans`, `--f-brand`, `--r`) apuntan a ellos.
- **Fuentes**: `src/components/Fonts.astro` (caras web y fuentes de reserva con métricas ajustadas) y `src/fonts/`
  (subconjuntos propios y licencias).
- **Componentes comunes**: `src/styles/base.css` y `src/styles/components.css` (titulares, botones, chips, `.field`,
  hoja inferior, foco).

Para cambiar un valor del sistema basta con tocar su `--ds-*`. Si cambian las fuentes, hay que recalcular las métricas de
reserva y revisar las medidas en `ch` (ver «Tipografía» en `DESIGN.md`).

## Regenerar el banner del README

```bash
npm ci
pip install fonttools brotli
python3 .design/hero.py
```

Lee las etapas de `src/data/process.json` e incrusta Syne e Instrument Sans como subconjuntos en base64, porque GitHub no
deja cargar fuentes externas dentro de un SVG. Si no se aplicaran, el texto sale con la fuente de reserva del sistema y
sigue cabiendo.

## Comprobar después de un cambio

```bash
npm run check && npm test && npm run build
npm run test:e2e   # incluye «portada sobre el pliegue» y «sin scroll horizontal», sensibles a la tipografía
npm run lhci       # Lighthouse móvil; en local, con CHROME_PATH apuntando a un Chromium
```
