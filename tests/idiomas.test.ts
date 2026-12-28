import { describe, expect, it } from 'vitest';
import { DATA_EN } from '../src/i18n/data.en';
import { site } from '../src/i18n';
import { formats, THIN } from '../src/lib/format';

/** Las cifras de un texto, leídas con la puntuación de su idioma: «24.157 t · 11 %» y «24,157 t · 11%» dan lo mismo. */
export function figures(text: string, lang: 'es' | 'en'): string[] {
  const [thousands, decimal] = lang === 'es' ? ['.', ','] : [',', '.'];
  return (text.match(/\d[\d.,]*\d|\d/g) ?? [])
    .map(n => n.replace(new RegExp(`\\${thousands}(?=\\d{3}(?:\\D|$))`, 'g'), '').replace(decimal, '.'))
    .sort();
}

describe('los nombres de src/data en inglés', () => {
  for (const [es, en] of Object.entries(DATA_EN)) {
    it(`mismas cifras: ${es.slice(0, 60)}`, () => { expect(figures(en, 'en')).toEqual(figures(es, 'es')); });
  }
  it('si falta uno, la compilación se para y dice cuál', () => {
    expect(() => site('en').d('Tostadora de pan')).toThrow('Tostadora de pan');
    expect(site('es').d('Tostadora de pan')).toBe('Tostadora de pan');
  });
  it('la cifra y su unidad van juntas en los dos idiomas', () => {
    expect(site('es').d('HCl 2 M · 6 h')).toBe(`HCl 2${THIN}M · 6${THIN}h`);
    expect(site('en').d('lotes de 10 t')).toBe(`10${THIN}t batches`);
  });
});

describe('formato inglés', () => {
  const { num, signed, pct, meur, euros, years } = formats('en');
  it('las mismas cifras con la puntuación inglesa', () => {
    expect(num(24157)).toBe('24,157');
    expect(num(3010.456, 2)).toBe('3,010.46');
    expect(signed(-0.2, 1)).toBe('−0.2');
    expect(pct(0.1359)).toBe('13.6%');
    expect(years(6.5)).toBe('6.5 years');
    expect(num(NaN)).toBe('—');
  });
  it('el signo, delante del euro', () => {
    expect(meur(71.24)).toBe('€71.2M');
    expect(meur(30.39, 1, true).replace('\u2060', '')).toBe('+€30.4M');
    expect(meur(-75.2)).toBe('−€75.2M');
    expect(euros(30.39, 1, true)).toEqual(['+€', '30.4', 'M']);
    expect(formats('es').euros(30.39, 1, true).join('')).toBe(`+30,4${THIN}M€`);
  });
});
