/* Capa fina sobre el modelo de la memoria final: el caso realista de realista.ts (planta de tres hornos
 * dimensionada con pirólisis del 32 % y molienda del 75 %) y la regla de ayudas.
 * No contiene ninguna fórmula económica: todo el cálculo está en model.ts y realista.ts. */
import { YEARS } from './model';
import { caseRun, breakeven, DESIGN, type RealOverrides, type RealResult } from './realista';

/** Regla de la memoria: si hay ayuda regional a la inversión, la Fase 1 recibe el 40 % para el equipo de ensayo. */
export function withAidRule(over: RealOverrides): RealOverrides {
  const o: RealOverrides = { ...over };
  if (o.aid_ier !== undefined) o.aid_test = o.aid_ier > 0 ? 0.4 : 0;
  return o;
}

export interface SimState { price_hc: number; char_yield: number; mill: number; ms: number; capex_f: number; p_bone: number; aid_ier: number }

export function overridesFromState(s: SimState): RealOverrides {
  return withAidRule({ price_hc: s.price_hc, char_yield: s.char_yield, mill: s.mill, ms: s.ms, capex_f: s.capex_f, p_bone: s.p_bone, aid_ier: s.aid_ier });
}

export function simulate(over: RealOverrides): RealResult { return caseRun(withAidRule(over)); }
export function minPrice(over: RealOverrides): number { return breakeven(withAidRule(over)); }

export { YEARS, DESIGN };
export type { RealOverrides, RealResult };
