# Genera docs/hero.svg (1200 × 400), el banner de texto del README, con el sistema común de .design/DESIGN.md.
# El texto es texto (accesible y editable). Syne e Instrument Sans van incrustadas como subconjuntos variables en base64,
# porque GitHub no deja cargar fuentes externas en un SVG; si no se aplican, manda la pila de reserva del sistema.
# Las etapas salen de src/data/process.json (campo «short» y su título).
#
#   npm ci && pip install fonttools brotli
#   python3 .design/hero.py
import base64, io, json, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
NM = ROOT / 'node_modules' / '@fontsource-variable'
BG, BG2, INK, INK2, ACC, LINE = '#0b0b0b', '#161513', '#f2ede6', '#a8a5a0', '#d9a441', 'rgba(242,237,230,.14)'

TITLE = 'oleacarb-project'
META = 'Grupo T1 · Proyectos (55000037) · GITI · ETSII-UPM · Mancha Real (Jaén)'
SUB1 = ('Planta que convierte hueso de aceituna en ', 'hard carbon')
SUB2 = 'para el ánodo de las baterías de ion-sodio.'

stages = json.loads((ROOT / 'src/data/process.json').read_text(encoding='utf-8'))['stages']
detail = {  # segunda línea de cada etapa, tomada de su título en process.json
    'Recepción': 'y limpieza', 'Secado': 'a baja temperatura', 'Pirólisis': 'a 550 °C', 'Lavado': 'ácido',
    'Carbonización': 'a 1.300 °C', 'Molienda': 'y clasificación', 'Envasado': 'y control de lote'}
nodes = []
for s in stages:
    d = detail[s['short']]
    assert d.split(' ')[-1].rstrip('.') in s['title'] or d in s['title'].lower(), (s['short'], s['title'])
    nodes.append((s['short'], d))
nodes.append(('hard carbon', 'ánodo de ion-sodio'))


def font_b64(path: pathlib.Path, text: str) -> str:
    """Subconjunto variable (conserva el eje wght) con solo los caracteres usados, en woff2 y base64."""
    f = TTFont(str(path))
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga']; o.hinting = False
    o.desubroutinize = True; o.name_IDs = ['*']; o.notdef_outline = True
    sub = subset.Subsetter(o); sub.populate(text=text); sub.subset(f)
    f.flavor = 'woff2'; buf = io.BytesIO(); f.save(buf)
    return base64.b64encode(buf.getvalue()).decode('ascii')


def esc(s: str) -> str:
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


sans_text = META + SUB1[0] + SUB2 + ''.join(a + b for a, b in nodes) + ' '
syne = font_b64(NM / 'syne/files/syne-latin-wght-normal.woff2', TITLE)
sans = font_b64(NM / 'instrument-sans/files/instrument-sans-latin-wght-normal.woff2', sans_text)
ital = font_b64(NM / 'instrument-sans/files/instrument-sans-latin-wght-italic.woff2', SUB1[1] + ' ')

X0, X1, Y = 64, 1136, 300
step = (X1 - X0 - 92) / (len(nodes) - 1)  # el último rótulo cabe dentro del margen derecho
parts = []
for i, (name, sub) in enumerate(nodes):
    x = round(X0 + i * step, 1)
    last = i == len(nodes) - 1
    if last:
        parts.append(f'<circle cx="{x}" cy="{Y}" r="6" fill="{ACC}"/>')
        parts.append(f'<text x="{x}" y="{Y + 34}" class="t n acc"><tspan font-style="italic">{esc(name)}</tspan></text>')
    else:
        parts.append(f'<circle cx="{x}" cy="{Y}" r="4" fill="{BG}" stroke="{INK}" stroke-width="1"/>')
        parts.append(f'<text x="{x}" y="{Y + 34}" class="t n">{esc(name)}</text>')
    parts.append(f'<text x="{x}" y="{Y + 54}" class="t d">{esc(sub)}</text>')
last_x = round(X0 + (len(nodes) - 1) * step, 1)

label = ('oleacarb-project: planta que convierte hueso de aceituna en hard carbon para el ánodo de las baterías de '
         'ion-sodio. Etapas: ' + ', '.join(f'{a} {b}' for a, b in nodes[:-1]) + '; producto: hard carbon.')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" width="1200" height="400" role="img" aria-labelledby="t">
<title id="t">{esc(label)}</title>
<style>
@font-face{{font-family:'Syne';font-weight:400 800;src:url(data:font/woff2;base64,{syne}) format('woff2')}}
@font-face{{font-family:'Instrument Sans';font-weight:400 700;src:url(data:font/woff2;base64,{sans}) format('woff2')}}
@font-face{{font-family:'Instrument Sans';font-style:italic;font-weight:400 700;src:url(data:font/woff2;base64,{ital}) format('woff2')}}
.h{{font-family:'Syne','Helvetica Neue',Arial,sans-serif;font-weight:700;font-size:80px;letter-spacing:-.02em;fill:{INK}}}
.t{{font-family:'Instrument Sans','Helvetica Neue',Arial,sans-serif}}
.m{{font-size:15px;word-spacing:.18em;fill:{INK2}}}
.s{{font-size:26px;fill:{INK}}}
.n{{font-size:15px;font-weight:600;fill:{INK}}}
.d{{font-size:13px;fill:{INK2}}}
.acc{{fill:{ACC}}}
</style>
<rect x=".5" y=".5" width="1199" height="399" rx="18" fill="{BG}" stroke="{LINE}"/>
<text x="{X0}" y="70" class="t m">{esc(META)}</text>
<text x="{X0 - 4}" y="160" class="h">{TITLE}</text>
<text x="{X0}" y="208" class="t s">{esc(SUB1[0])}<tspan class="acc" font-style="italic">{esc(SUB1[1])}</tspan></text>
<text x="{X0}" y="242" class="t s">{esc(SUB2)}</text>
<line x1="{X0}" y1="{Y}" x2="{last_x}" y2="{Y}" stroke="{LINE}"/>
<line x1="{round(X0 + (len(nodes) - 2) * step, 1)}" y1="{Y}" x2="{last_x}" y2="{Y}" stroke="{ACC}"/>
{chr(10).join(parts)}
</svg>
'''
out = ROOT / 'docs/hero.svg'
out.write_text(svg, encoding='utf-8')
print(out.relative_to(ROOT), f'{len(svg.encode()) / 1024:.1f} kB')
