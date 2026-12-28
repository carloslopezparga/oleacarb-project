/* La web en español y en inglés.
 * - Cada texto lleva sus dos idiomas juntos, en la plantilla donde se usa: t('Índice', 'Contents').
 * - Los nombres que vienen de src/data (equipos, corrientes, actividades…) pasan por d(), que los busca en data.en.ts.
 * - Las cifras, con num, pct, meur…: las mismas, con la puntuación de cada idioma. */
import { formats, THIN, type Lang } from '../lib/format';
import { pick } from './pick';
import { DATA_EN } from './data.en';

export type { Lang };

const PAGES = { inicio: { es: '/', en: '/en' }, video: { es: '/video', en: '/en/video' } } as const;
export type Page = keyof typeof PAGES;
export const pathOf = (page: Page, lang: Lang): string => PAGES[page][lang];

/** En los JSON la cifra y su unidad van con un espacio normal: aquí se unen con uno fino que no se parte, como en el resto de la web. */
const UNITS = '%|°C|M€|k€|€|t|kg|km|m|mm|µm|nm|m²|m³|Nm³|h|min|s|bar|L|M|G|ppm|kW|MW|MWe|MWt|MWp|kWh|MWh|GWh|kV|kVA|mAh';
const joinUnits = (s: string) => s.replace(new RegExp(`(\\d) (?=(?:${UNITS})(?![\\p{L}]))`, 'gu'), `$1${THIN}`);

function fromData(lang: Lang) {
  return (es: string): string => {
    if (lang === 'es') return joinUnits(es);
    const en = DATA_EN[es] ?? (es.includes(' · ') ? es.split(' · ').map(part => DATA_EN[part]).join(' · ') : undefined);
    if (en === undefined || en.includes('undefined')) throw new Error(`Falta la traducción de «${es}» en src/i18n/data.en.ts`);
    return joinUnits(en);
  };
}

/** Lo que necesita una plantilla: const { t, d, num } = site(Astro.currentLocale). */
export function site(locale: string | undefined) {
  const lang: Lang = locale === 'en' ? 'en' : 'es';
  return { lang, en: lang === 'en', t: pick(lang), d: fromData(lang), THIN, ...formats(lang) };
}
