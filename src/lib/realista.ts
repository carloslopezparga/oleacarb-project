/* OLEACARB · caso realista de la ingeniería básica (traducción literal de work/realista.py y del
 * caso con capacidad limitada de work/riesgo_realista.py).
 *
 * Parte del modelo de model.ts, que no se toca, y cambia lo mismo que la memoria final:
 * - el rendimiento sale de la pirólisis (char_yield) y de la molienda (mill), no de un % global;
 * - la planta se dimensiona con su número de hornos (tres en el caso realista);
 * - las partidas de inversión que dependen del caudal se escalan con su propio caudal;
 * - electricidad, ORC, consumibles, agua y plantilla salen del balance nuevo.
 * Como realista.py, sustituye temporalmente el precio de referencia de esas partidas en ITEMS
 * para que el modelo calcule exactamente el coste de la planta, y lo restaura al terminar. */
import { BASE, ITEMS, run as runModel, type Overrides, type RunResult, type Params } from './model';

export const CIVIL_PEC_EP = 8.7128998383;      // obra civil por mediciones de los estudios previos
export const COST_STAFF_EP = 47008.35;
export const STAFF_EP = 55;

// caso de diseño de los estudios previos (14 %), para escalar partidas y energía
const D = (() => {
  const char = 21070 * 0.205, washed = char * 0.97, carb = washed * 0.83, hc = 21500 * 0.14;
  const fines = carb - hc, ac = fines * 0.41;
  return { char, washed, carb, hc, fines, ac, burn: fines - ac, carb_gas: washed * 0.17, minerals: char * 0.03 };
})();
export const WASHED_PER_FURNACE = D.washed / 2;  // 2.094,9 t/año de carbonizado lavado por horno

// energía eléctrica del caso de diseño (MWh/año, memoria de estudios previos, cap. 8)
const E_DESIGN = { carb: 5960.0, n2: 753.0, mill: 2258.0, wash: 452.0, pyro: 1505.0, serv: 813.0 };

export interface Physical {
  ms: number; pyro_in: number; char: number; minerals: number; washed: number; carb_gas: number;
  carb: number; hc: number; fines: number; ac: number; burn: number; nf: number; yield_hc: number;
}

export function physical(char_yield: number, mill: number, ms = 21500.0, reject = 0.02): Physical {
  const pyro_in = ms * (1 - reject);
  const char = pyro_in * char_yield;
  const minerals = char * 0.03;
  const washed = char - minerals;
  const carb_gas = washed * 0.17;
  const carb = washed - carb_gas;
  const hc = carb * mill;
  const fines = carb - hc;
  const ac = fines * 0.41;
  const burn = fines - ac;
  const nf = Math.max(2, Math.ceil(washed / (WASHED_PER_FURNACE * 1.06)));
  return { ms, pyro_in, char, minerals, washed, carb_gas, carb, hc, fines, ac, burn, nf, yield_hc: hc / ms };
}

export interface Energy { el: Record<keyof typeof E_DESIGN, number>; e_hc: number; orc_mwh: number; orc_mwh_ms: number }

/** Electricidad (MWh/año) y generación del ORC (MWh/año) con el balance b. */
export function energy(b: Physical): Energy {
  const el = {
    carb: E_DESIGN.carb * b.washed / D.washed,
    n2: E_DESIGN.n2 * b.washed / D.washed,
    mill: E_DESIGN.mill * b.carb / D.carb,
    wash: E_DESIGN.wash * b.char / D.char,
    pyro: E_DESIGN.pyro,
    serv: E_DESIGN.serv * (b.nf > 2 ? 1.05 : 1.0)
  };
  const e_hc = (el.carb + el.n2 + el.mill + el.wash + el.pyro + el.serv) / b.hc;
  // gases al oxidador (GWh): el carbonizado que se queda en el sólido no se quema
  const gases = 77.639 - (b.char - D.char) * 30 / 3600 + (b.carb_gas - D.carb_gas) * 15 / 3600 + (b.burn - D.burn) * 30 / 3600;
  const useful = 0.85 * gases;
  const process = 7.0 + 3.5 + 3.8 * b.washed / D.washed + 1.2 * b.fines / D.fines + 1.0 * b.minerals / D.minerals + 0.5;
  const orc_gwh = Math.max(useful - process, 0) * (7.955 / 49.0);
  return { el, e_hc, orc_mwh: orc_gwh * 1000, orc_mwh_ms: orc_gwh * 1000 / b.ms };
}

/** Coste directo (M€) de las partidas que dependen del caudal, con la planta de b.nf hornos. Índice = posición en ITEMS. */
export function capexItems(b: Physical): Record<number, number> {
  const nf = b.nf, per_f = b.washed / nf;
  const furn = 10.023 * (0.75 * (nf / 2) * Math.pow(per_f / WASHED_PER_FURNACE, 0.6) + 0.25 * Math.pow(b.washed / D.washed, 0.6));
  return {
    3: 3.006 * Math.pow(b.char / D.char, 0.6),     // lavado ácido y secado
    4: furn,                                       // hornos, N2 y gacetas
    5: 4.509 * Math.pow(b.carb / D.carb, 0.6),     // molienda, clasificación y envasado
    6: 1.002 * Math.pow(b.fines / D.fines, 0.6),   // activación de finos
    8: 2.175 + (nf > 2 ? 0.30 : 0.0),              // energía: acometida mayor
    9: 3.5 + (nf > 2 ? 0.20 : 0.0)                 // automatización: PLC, SCR y SIS del tercer horno
  };
}

// +1.130 m² (N4 +850 por el tercer horno, N6 +280) a ≈ 600 €/m² de PEM, ×1,19 a PEC
export const civilPec = (b: Physical) => CIVIL_PEC_EP + (b.nf > 2 ? 1130 * 600 * 1.19 / 1e6 : 0.0);

export function staff(b: Physical): [number, number] {
  if (b.nf > 2) {
    const n = STAFF_EP + 6;                        // +1 operador por turno (5) y +1 de mantenimiento
    return [n, (COST_STAFF_EP * STAFF_EP + 5 * 42333 + 47286) / n];
  }
  return [STAFF_EP, COST_STAFF_EP];
}

/** Parámetros del modelo para un rendimiento dado. plant = balance con el que se dimensiona la planta. */
export function params(char_yield = 0.32, mill = 0.75, plant: Physical | null = null, ms = 21500.0, sc: Overrides = {}) {
  const b = physical(char_yield, mill, ms);
  const pl = plant ?? b;
  const en = energy(b);
  const [n, cs] = staff(pl);
  const p: Overrides = {
    ms, char_yield, yield_hc: b.yield_hc, e_hc: en.e_hc, orc_mwh_ms: en.orc_mwh_ms,
    cons_hc: 0.38487 * b.washed / b.hc, water_ms: pl.nf > 2 ? 1.9 : 1.5,
    staff: n, cost_staff: cs, civil_pec: civilPec(pl),
    ...sc
  };
  return { p, b, en, pl };
}

export interface RealResult extends RunResult { bal: Physical; plant: Physical; en: Energy }

export function run(char_yield = 0.32, mill = 0.75, plant: Physical | null = null, ms = 21500.0, sc: Overrides = {}): RealResult {
  const { p, b, en, pl } = params(char_yield, mill, plant, ms, sc);
  const over = capexItems(pl);
  const saved = ITEMS.map(it => [...it] as typeof it);
  try {
    for (const [js, cost] of Object.entries(over)) {
      const j = Number(js);
      const [name, , scl, ex, typ, sav] = ITEMS[j];
      // el modelo calcula ref·(hc/3000)^ex·(1-ahorro) o ref·(ms/21500)^ex·(1-ahorro): se despeja ref
      const ratio = scl === 'hc' ? (p.yield_hc! * p.ms! / 3000.0) : (p.ms! / 21500.0);
      ITEMS[j] = [name, cost / Math.pow(ratio, ex) / (1 - sav), scl, ex, typ, sav];
    }
    const o = runModel(p);
    return { ...o, bal: b, plant: pl, en };
  } finally {
    saved.forEach((it, i) => { ITEMS[i] = it; });
  }
}

/* ---------- caso de la web: planta de diseño a 32 % y 75 % con la capacidad elegida ---------- */
export const DESIGN = { char_yield: 0.32, mill: 0.75 } as const;

/** Entradas del simulador: los parámetros del modelo más la molienda (la pirólisis es char_yield). */
export type RealOverrides = Overrides & { mill?: number };

/** Como case() de riesgo_realista.py: la planta se dimensiona con el caso de diseño (32 %, 75 %) para la
 *  capacidad ms; si con otra pirólisis llega más carbonizado del que caben los hornos (+6 %), se compra menos hueso. */
export function caseRun(over: RealOverrides = {}): RealResult {
  const { mill: mi, char_yield: cy, ms: ms0, ...sc } = over;
  const char_yield = cy ?? DESIGN.char_yield, mill = mi ?? DESIGN.mill, msD = ms0 ?? BASE.ms;
  const plant = physical(DESIGN.char_yield, DESIGN.mill, msD);
  const cap = plant.washed * 1.06;
  const b = physical(char_yield, mill, msD);
  const ms = b.washed <= cap ? msD : msD * cap / b.washed;
  return run(char_yield, mill, plant, ms, sc as Partial<Params>);
}

export function breakeven(over: RealOverrides = {}, lo = 3.0, hi = 14.0): number {
  for (let it = 0; it < 60; it++) {
    const mid = (lo + hi) / 2;
    if (caseRun({ ...over, price_hc: mid }).npv > 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}
