import { describe, it, expect } from 'vitest';
import econ from '../src/data/economics.json';
import { runBatch, type MCConfig, type Tri } from '../src/lib/montecarlo';

const mc = econ.montecarlo;
const comunes = mc.comunes as unknown as MCConfig['comunes'];
const cfg = (m: { price_hc: number[]; char_yield: number[]; mill: number[] }): MCConfig =>
  ({ modo: { price_hc: m.price_hc as Tri, char_yield: m.char_yield as Tri, mill: m.mill as Tri }, comunes });
const pPos = (xs: number[]) => xs.filter(v => v > 0).length / xs.length;

describe('Monte Carlo de la memoria final (4.000 tiradas, mulberry32)', () => {
  it('«Hoy» queda a ±2 puntos del 79,35 % de la memoria', () => {
    const p = pPos(runBatch(mc.n, 7, cfg(mc.hoy)));
    expect(Math.abs(p - mc.resultados.hoy.p_pos)).toBeLessThanOrEqual(0.02);
  });
  it('«Si se cumplen los hitos» queda a ±1 punto del 99,9 % de la memoria', () => {
    const p = pPos(runBatch(mc.n, 8, cfg(mc.hitos)));
    expect(Math.abs(p - mc.resultados.hitos.p_pos)).toBeLessThanOrEqual(0.01);
  });
});
