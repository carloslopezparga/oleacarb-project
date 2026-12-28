/* Lo mínimo para el navegador (islas y scripts): elegir entre los dos textos y saber el idioma de la página. */
import { formats, type Lang } from '../lib/format';

export const pick = (lang: Lang) => <T,>(es: T, en: T): T => (lang === 'en' ? en : es);

/** Idioma, textos y cifras de la página que se está viendo. Solo en el navegador. */
export function page() {
  const lang: Lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  return { lang, t: pick(lang), ...formats(lang) };
}
