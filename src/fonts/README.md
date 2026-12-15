# Subconjuntos de glifos

Flechas, signos y subíndices que no traen los subconjuntos latin y latin-ext de @fontsource (← ↑ → ↓ ↗ ↺ ≈ ≤ ≥, N₂, CO₂, CH₄).
Cubren `U+2070–209F, U+2190–21FF, U+2248, U+2264–2265` y solo se descargan si la página usa alguno de esos caracteres.

- `source-serif-4-glyphs-*.woff2`: Source Serif 4 variable (ejes `wght` y `opsz`), versión 4.005 de adobe-fonts/source-serif. Esta fuente no tiene ↺.
- `ibm-plex-*-glyphs-*.woff2`: IBM Plex Sans 1.1.0, Plex Mono 2.5.0 y Plex Sans Condensed 2.0.0 (paquetes `@ibm/plex-*`, carpeta `complete`).

Hechos con fontTools:

```bash
pyftsubset <fuente> --unicodes="U+2070-209F,U+2190-21FF,U+2248,U+2264-2265" --flavor=woff2 \
  --layout-features='' --no-hinting --desubroutinize --name-IDs='*' --notdef-outline --output-file=<salida>
```

Licencia SIL Open Font License 1.1 (ver los LICENSE de esta carpeta).

## Logotipo escrito

`source-serif-4-wordmark-600.woff2` (1,6 kB): Source Serif 4 variable de `@fontsource-variable/source-serif-4` (latin, ejes
`wght` y `opsz`) fijada a peso 600 y `opsz` 32, solo con las letras de OLEACARB (A B C E L O R) y el *kerning*. La usan el
logotipo de la cabecera y el cajetín (`--f-brand`): la marca conserva su letra aunque la web use el sistema común
(Syne e Instrument Sans, ver `.design/DESIGN.md`).

```python
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
f = instancer.instantiateVariableFont(TTFont('source-serif-4-latin-opsz-normal.woff2'), {'wght': 600, 'opsz': 32})
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern']; o.hinting = False
o.desubroutinize = True; o.name_IDs = ['*']; o.notdef_outline = True
s = subset.Subsetter(o); s.populate(text='OLEACRB'); s.subset(f); f.flavor = 'woff2'
f.save('source-serif-4-wordmark-600.woff2')
```

Los `source-serif-4-glyphs-*.woff2` ya no se cargan (no queda texto en Source Serif fuera del logotipo); se conservan por si
se vuelve a la letra anterior.
