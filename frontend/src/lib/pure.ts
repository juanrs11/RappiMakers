// Funciones puras deterministas (espejo cliente del contrato de src/shared/).
// Mismas reglas de datos: excluir los ~5 min de vaciado previos a cada hueco;
// no rellenar huecos con ceros ni unir la línea a través de ellos.
import { partesBogota, rangoDelDia } from "./time";

export type Point = [number, number];
export type Gap = { after: string; before: string; minutes: number; valueBefore: number };

const MIN = 60 * 1000;
const DRAIN_MS = 5 * MIN; // ventana móvil 5 min: se vacía en los 5 min previos a un corte

// Marcas de inicio de hueco (epochMs del último punto antes del corte = gap.after).
function iniciosDeHueco(gaps: Gap[]): number[] {
  return gaps.map((g) => new Date(g.after).getTime());
}

// ¿este ts cae en los 5 min de vaciado antes de un corte? → se excluye de stats.
function enVaciado(ts: number, iniciosHueco: number[]): boolean {
  for (const ini of iniciosHueco) {
    if (ts > ini - DRAIN_MS && ts <= ini) return true;
  }
  return false;
}

export function filtrarRango(serie: Point[], desdeMs: number, hastaMs: number): Point[] {
  return serie.filter(([ms]) => ms >= desdeMs && ms < hastaMs);
}

// Segmenta la serie en tramos continuos: corta donde hay un hueco mayor al paso esperado.
// Devuelve tramos para dibujar la línea SIN unir a través de huecos.
export function segmentar(serie: Point[], pasoMs: number): Point[][] {
  const segs: Point[][] = [];
  let actual: Point[] = [];
  const tol = pasoMs * 2.5;
  for (let i = 0; i < serie.length; i++) {
    if (i > 0 && serie[i][0] - serie[i - 1][0] > tol) {
      if (actual.length) segs.push(actual);
      actual = [];
    }
    actual.push(serie[i]);
  }
  if (actual.length) segs.push(actual);
  return segs;
}

export type Kpis = {
  pico: { ts: number; valor: number } | null;
  promedio: number | null;
  horaPico: number | null; // hora Bogota 0-23 del pico
  cobertura: number; // 0..1
};

// cobertura = intervalos con dato / intervalos esperados en el rango (según paso).
export function cobertura(serie: Point[], desdeMs: number, hastaMs: number, pasoMs: number): number {
  const esperados = Math.max(1, Math.round((hastaMs - desdeMs) / pasoMs));
  const presentes = filtrarRango(serie, desdeMs, hastaMs).length;
  return Math.min(1, presentes / esperados);
}

export function kpis(
  serie: Point[],
  desdeMs: number,
  hastaMs: number,
  pasoMs: number,
  gaps: Gap[],
): Kpis {
  const iniciosHueco = iniciosDeHueco(gaps);
  const enRango = filtrarRango(serie, desdeMs, hastaMs);
  const validos = enRango.filter(([ms]) => !enVaciado(ms, iniciosHueco));
  if (!validos.length) {
    return { pico: null, promedio: null, horaPico: null, cobertura: 0 };
  }
  let pico = validos[0];
  let suma = 0;
  for (const p of validos) {
    if (p[1] > pico[1]) pico = p;
    suma += p[1];
  }
  return {
    pico: { ts: pico[0], valor: pico[1] },
    promedio: suma / validos.length,
    horaPico: partesBogota(pico[0]).hora,
    cobertura: cobertura(serie, desdeMs, hastaMs, pasoMs),
  };
}

// Perfil típico por hora para un día de la semana: mediana + p25/p75 (banda de normalidad).
export type PerfilHora = { hora: number; mediana: number; p25: number; p75: number };
export function perfilTipico(serie: Point[], diaSemana: number, gaps: Gap[]): PerfilHora[] {
  const iniciosHueco = iniciosDeHueco(gaps);
  const porHora: number[][] = Array.from({ length: 24 }, () => []);
  for (const [ms, v] of serie) {
    if (enVaciado(ms, iniciosHueco)) continue;
    const { hora, diaSemana: ds } = partesBogota(ms);
    if (ds === diaSemana) porHora[hora].push(v);
  }
  const q = (arr: number[], p: number) => {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    const idx = (s.length - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    return s[lo] + (s[hi] - s[lo]) * (idx - lo);
  };
  return porHora.map((arr, hora) => ({
    hora,
    mediana: q(arr, 0.5),
    p25: q(arr, 0.25),
    p75: q(arr, 0.75),
  }));
}

// Promedio por hora de un día concreto (para comparar contra el perfil típico).
export function perfilDelDia(serie: Point[], dia: string, gaps: Gap[]): (number | null)[] {
  const iniciosHueco = iniciosDeHueco(gaps);
  const [desde, hasta] = rangoDelDia(dia);
  const acc: { suma: number; n: number }[] = Array.from({ length: 24 }, () => ({ suma: 0, n: 0 }));
  for (const [ms, v] of serie) {
    if (ms < desde || ms >= hasta) continue;
    if (enVaciado(ms, iniciosHueco)) continue;
    const { hora } = partesBogota(ms);
    acc[hora].suma += v;
    acc[hora].n += 1;
  }
  return acc.map((a) => (a.n ? a.suma / a.n : null));
}

export const fmtNum = (n: number | null): string =>
  n == null ? "—" : new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(Math.round(n));
