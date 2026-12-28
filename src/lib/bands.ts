/* El dibujo de las bandas del Sankey, para el navegador. La geometría la calcula sankey.ts en la compilación. */
import type { Orient } from './sankey';

/** Camino de una banda a partir de sus seis números, en horizontal o en vertical. */
export function bandPath(g: number[], orient: Orient): string {
  const [x0, a0, b0, x1, a1, b1] = g, xm = (x0 + x1) / 2;
  if (orient === 'h') return `M${x0},${a0}C${xm},${a0} ${xm},${a1} ${x1},${a1}L${x1},${b1}C${xm},${b1} ${xm},${b0} ${x0},${b0}Z`;
  return `M${a0},${x0}C${a0},${xm} ${a1},${xm} ${a1},${x1}L${b1},${x1}C${b1},${xm} ${b0},${xm} ${b0},${x0}Z`;
}
export function bandCenter(g: number[], orient: Orient): string {
  const [x0, a0, b0, x1, a1, b1] = g, xm = (x0 + x1) / 2, c0 = (a0 + b0) / 2, c1 = (a1 + b1) / 2;
  if (orient === 'h') return `M${x0},${c0}C${xm},${c0} ${xm},${c1} ${x1},${c1}`;
  return `M${c0},${x0}C${c0},${xm} ${c1},${xm} ${c1},${x1}`;
}
