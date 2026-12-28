/* Acceso tipado a src/data/*.json y cifras derivadas.
 * Regla: ninguna cifra inventada. Lo que no está tal cual en los JSON se calcula aquí con su fórmula. */
import key from '../data/key-figures.json';
import process from '../data/process.json';
import balances from '../data/balances.json';
import plant from '../data/plant.json';
import territory from '../data/territory.json';
import economics from '../data/economics.json';
import timeline from '../data/timeline.json';
import impact from '../data/impact.json';

export { key, process, balances, plant, territory, economics, timeline, impact };

/* ---------- por tonelada (process.json → por_tonelada, caso realista: pirólisis 32 %, molienda 75 %) ---------- */
const pt = process.por_tonelada;
export const tonne = {
  rechazos: pt.rechazos,                                   // 20,0 kg
  tras_recepcion: 1000 - pt.rechazos,                      // 1.000 − 20,0 = 980,0 kg
  agua: pt.agua_evaporada,                                 // 107,8 kg
  a_pirolisis: pt.a_pirolisis,                             // 872,2 kg
  volatiles: pt.volatiles,                                 // 593,1 kg
  carbonizado: pt.carbonizado,                             // 279,1 kg
  minerales: pt.minerales,                                 // 8,4 kg
  lavado: pt.lavado,                                       // 270,7 kg
  gases_carb: pt.gases_carbonizacion,                      // 46,0 kg
  c1300: pt.carbonizado_1300,                              // 224,7 kg
  finos: pt.finos,                                         // 56,2 kg
  carbon_activo: pt.carbon_activo,                         // 23,0 kg
  hc: pt.hard_carbon,                                      // 168,5 kg
  T: pt.temperaturas_C
};

/* kWh de celda que da el hard carbon de una tonelada, con 1,2–1,5 kg de hard carbon por kWh (SMM, SPIR). */
export const KG_PER_KWH = { lo: 1.2, hi: 1.5 };
export const tonneKWh = { lo: tonne.hc / KG_PER_KWH.hi, hi: tonne.hc / KG_PER_KWH.lo }; // 168,5/1,5 = 112,4 · 168,5/1,2 = 140,4

/* GWh de celdas al año que abastece la planta: t/año ÷ (kg/kWh) → MWh → GWh. */
export const plantGWh = {
  re: { lo: key.hc_t / KG_PER_KWH.hi / 1000, hi: key.hc_t / KG_PER_KWH.lo / 1000 },                     // 4.071/1,5 = 2,7 · 4.071/1,2 = 3,4
  pr: { lo: key.hc_t_prudente / KG_PER_KWH.hi / 1000, hi: key.hc_t_prudente / KG_PER_KWH.lo / 1000 }    // 3.691/1,5 = 2,5 · 3.691/1,2 = 3,1
};

/* ---------- valor del hueso ---------- */
// Coste del hueso seco puesto en planta (modelo): (25 % de El Tejar a 140 €/t + 75 % a 150 €/t + 12,6 €/t de porte) ÷ 0,89 de materia seca.
export const boneCostPerT = (0.25 * 140 + 0.75 * (150 + 12.6)) / 0.89;   // 176,35 €/t
// Ventas de un año tipo (2037, caso de decisión RE, 8 €/kg) entre el hueso seco: 32,29 M€ ÷ 21.500 t (memoria final, figura 2.3).
export const valuePerKgDry = economics.scenarios.RE.kpi.sales37 * 1e6 / key.hueso_seco_t / 1000; // 1,50 €/kg
// Lo mismo al suelo contractual de 7 €/kg (SU): 28,42 M€ ÷ 21.500 t.
export const valuePerKgDryFloor = economics.scenarios.SU.kpi.sales37 * 1e6 / key.hueso_seco_t / 1000; // 1,32 €/kg
export const FUEL_PRICE_EUR_KG = 0.204; // AVEBIOM 2T-2026: 204 €/t sin IVA, entregado

/* ---------- territorio ---------- */
export const supplyTowns = Object.entries(territory.towns)
  .filter(([, t]) => t.supply_t)
  .map(([name, t]) => ({ name, ...t, supply_t: t.supply_t as number }))
  .sort((a, b) => b.supply_t - a.supply_t);
export const supplyTotal = supplyTowns.reduce((s, t) => s + t.supply_t, 0); // 24.157 t/año (memoria final, tabla 6.3)
/* Orígenes que se dibujan en el mapa de Jaén: Palenciana (Córdoba), 157 t de complemento, queda fuera del encuadre. */
export const supplyTownsJaen = supplyTowns.filter(t => !(t as { fuera_de_jaen?: boolean }).fuera_de_jaen);

/* ---------- electricidad (balances.json → energy.electricidad) ---------- */
const el = balances.energy.electricidad;
export const elec = {
  totalGWh: el.total_MWh / 1000,                   // 18,26 GWh
  orc: el.orc_MWh / el.total_MWh,                  // 28,4 %
  fv: el.fv_MWh / el.total_MWh,                    // 7,2 %
  red: el.red_MWh / el.total_MWh                   // 64,3 %
};

/* ---------- impacto ---------- */
const fp = impact.footprint_kgCO2_per_kg;
export const footprintRatio = {
  coco: fp[1].v / fp[0].v,      // 2,6 / 0,357 = 7,3 → «unas siete veces menos»
  grafito: fp[2].v / fp[0].v    // 25,1 / 0,357 = 70,3 → «unas setenta veces menos» (memoria final, cap. 24)
};

/* ---------- proceso: equipos por etapa ---------- */
type Equip = (typeof process.equipment)[number];
const byArea = (a: string) => process.equipment.filter(e => e.area === a);
export const stageEquipment: Equip[][] = [
  byArea('100'),
  byArea('200'),
  byArea('300'),
  byArea('400'),
  byArea('500'),
  [...byArea('600').filter(e => e.tag !== 'EV-601'), ...byArea('700')],   // molienda, clasificación y activación de finos
  [...process.equipment.filter(e => e.tag === 'EV-601'), ...byArea('900')] // envasado y laboratorio de lote
];

/* ---------- calendario ---------- */
const MONTHS = {
  es: ['ene-', 'feb-', 'mar-', 'abr-', 'may-', 'jun-', 'jul-', 'ago-', 'sep-', 'oct-', 'nov-', 'dic-'],
  en: ['Jan ', 'Feb ', 'Mar ', 'Apr ', 'May ', 'Jun ', 'Jul ', 'Aug ', 'Sep ', 'Oct ', 'Nov ', 'Dec ']
};
/** Mes contado desde enero de 2027: «dic-2027» o «Dec 2027». */
export const monthLabels = (lang: 'es' | 'en') => (m: number) => `${MONTHS[lang][m % 12]}${2027 + Math.floor(m / 12)}`;
