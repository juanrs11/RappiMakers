// Funciones puras deterministas sobre la serie temporal (ver ARCHITECTURE.md).
// Dashboard y chat usan ESTAS mismas funciones => misma cifra.
// Regla crítica (DECISIONS D2): los ~5 min de vaciado previos a cada hueco se
// excluyen de mínimos, promedios y detección de anomalías. Los huecos no se rellenan.

import type {
  Point,
  Gap,
  Rango,
  Kpis,
  PerfilTipico,
  Anomalia,
  ComparacionDias,
} from "./types.ts";
import { METRIC } from "./metric.ts";
import {
  isoAEpoch,
  fechaBogota,
  horaBogota,
  horaDelDia,
  inicioDiaBogota,
  finDiaBogota,
} from "./time.ts";

/** Ventana de vaciado a excluir antes de cada hueco, en ms. */
const DRAIN_MS = METRIC.ventanaMovilMin * 60 * 1000; // 5 min

/**
 * Construye los intervalos [inicio, fin] (epochMs) que deben excluirse del análisis:
 * los ~5 min de vaciado inmediatamente anteriores al corte de cada hueco.
 * El propio hueco ya está ausente de la serie; aquí sólo quitamos el drenaje previo.
 */
export function intervalosVaciado(gaps: Gap[]): [number, number][] {
  return gaps.map((g) => {
    const corte = isoAEpoch(g.after);
    return [corte - DRAIN_MS, corte] as [number, number];
  });
}

function enVaciado(ts: number, excluir: [number, number][]): boolean {
  for (const [ini, fin] of excluir) {
    if (ts >= ini && ts <= fin) return true;
  }
  return false;
}

/** Filtra la serie al rango [desdeISO, hastaISO] inclusive. No modifica la original. */
export function filtrarRango(
  serie: Point[],
  desdeISO: string,
  hastaISO: string
): Point[] {
  const desde = isoAEpoch(desdeISO);
  const hasta = isoAEpoch(hastaISO);
  return serie.filter(([ts]) => ts >= desde && ts <= hasta);
}

/** Valor más cercano (dentro de 'toleranciaMin') a una fecha/hora dada, o null. */
export function valorEn(
  serie: Point[],
  fechaHoraISO: string,
  toleranciaMin = 10
): { ts: number; valor: number } | null {
  const objetivo = isoAEpoch(fechaHoraISO);
  const tol = toleranciaMin * 60 * 1000;
  let mejor: { ts: number; valor: number } | null = null;
  let mejorDist = Infinity;
  for (const [ts, valor] of serie) {
    const dist = Math.abs(ts - objetivo);
    if (dist < mejorDist) {
      mejorDist = dist;
      mejor = { ts, valor };
    }
  }
  if (!mejor || mejorDist > tol) return null;
  return mejor;
}

/**
 * Pico (máximo) de un día en hora de Bogotá, excluyendo vaciados.
 * El pico es un máximo, no se ve afectado por el drenaje, pero excluimos por
 * consistencia con el resto del análisis.
 */
export function picoDelDia(
  serie: Point[],
  fechaYYYYMMDD: string,
  gaps: Gap[] = []
): { ts: number; valor: number } | null {
  const ini = inicioDiaBogota(fechaYYYYMMDD);
  const fin = finDiaBogota(fechaYYYYMMDD);
  const excluir = intervalosVaciado(gaps);
  let mejor: { ts: number; valor: number } | null = null;
  for (const [ts, valor] of serie) {
    if (ts < ini || ts > fin) continue;
    if (enVaciado(ts, excluir)) continue;
    if (!mejor || valor > mejor.valor) mejor = { ts, valor };
  }
  return mejor;
}

/**
 * % de intervalos con dato respecto a los esperados en el rango, descontando los
 * minutos de hueco (no se penaliza por los huecos conocidos, se reporta la densidad real).
 * pasoMs = resolución esperada de la serie (se infiere del primer par si no se pasa).
 */
export function cobertura(
  serie: Point[],
  rango: Rango,
  gaps: Gap[] = [],
  pasoMs?: number
): number {
  const desde = isoAEpoch(rango.desde);
  const hasta = isoAEpoch(rango.hasta);
  const enRango = serie.filter(([ts]) => ts >= desde && ts <= hasta);
  if (enRango.length === 0) return 0;
  const paso = pasoMs ?? inferirPaso(serie);
  if (!paso) return enRango.length > 0 ? 1 : 0;

  // Minutos de hueco dentro del rango que no contamos como "esperados".
  let huecoMs = 0;
  for (const g of gaps) {
    const ga = isoAEpoch(g.after);
    const gb = isoAEpoch(g.before);
    const solapaIni = Math.max(ga, desde);
    const solapaFin = Math.min(gb, hasta);
    if (solapaFin > solapaIni) huecoMs += solapaFin - solapaIni;
  }
  const esperados = Math.max(1, Math.round((hasta - desde - huecoMs) / paso));
  return Math.min(1, enRango.length / esperados);
}

/** KPIs del rango, excluyendo vaciados de promedio. Pico = máximo. */
export function kpis(serie: Point[], rango: Rango, gaps: Gap[] = []): Kpis {
  const desde = isoAEpoch(rango.desde);
  const hasta = isoAEpoch(rango.hasta);
  const excluir = intervalosVaciado(gaps);

  let suma = 0;
  let n = 0;
  let pico: { ts: number; valor: number } | null = null;
  for (const [ts, valor] of serie) {
    if (ts < desde || ts > hasta) continue;
    if (enVaciado(ts, excluir)) continue; // drenaje fuera de promedio/pico
    suma += valor;
    n += 1;
    if (!pico || valor > pico.valor) pico = { ts, valor };
  }
  return {
    pico,
    promedio: n > 0 ? suma / n : null,
    horaPico: pico ? horaBogota(pico.ts) : null,
    cobertura: cobertura(serie, rango, gaps),
  };
}

/**
 * Perfil típico por hora para un día de semana (0=domingo), sobre todos los días
 * de ese tipo en la serie. Devuelve mediana y p25/p75 como banda de normalidad.
 * Excluye vaciados.
 */
export function perfilTipico(
  serie: Point[],
  diaSemana: number,
  gaps: Gap[] = []
): PerfilTipico {
  const excluir = intervalosVaciado(gaps);
  const porHora: number[][] = Array.from({ length: 24 }, () => []);
  for (const [ts, valor] of serie) {
    const d = new Date(ts + -5 * 60 * 60 * 1000);
    if (d.getUTCDay() !== diaSemana) continue;
    if (enVaciado(ts, excluir)) continue;
    porHora[d.getUTCHours()].push(valor);
  }
  return {
    diaSemana,
    porHora: porHora.map((vals, hora) => ({
      hora,
      mediana: percentil(vals, 50),
      p25: percentil(vals, 25),
      p75: percentil(vals, 75),
    })),
  };
}

/**
 * Compara dos días hora a hora (promedio por hora en Bogotá, excluyendo vaciados).
 * deltaPct = variación del promedio diario de B respecto a A.
 */
export function compararDias(
  serie: Point[],
  diaA: string,
  diaB: string,
  gaps: Gap[] = []
): ComparacionDias {
  const curvaA = curvaPorHora(serie, diaA, gaps);
  const curvaB = curvaPorHora(serie, diaB, gaps);
  const promA = promedioCurva(curvaA);
  const promB = promedioCurva(curvaB);
  const deltaPct =
    promA && promA !== 0 && promB !== null ? ((promB - promA) / promA) * 100 : null;
  return { curvaA, curvaB, deltaPct };
}

/**
 * Anomalías: tramos donde el valor cae por debajo de p25 del perfil típico
 * durante más de 10 min continuos. Excluye vaciados y huecos (no son incidentes).
 */
export function detectarAnomalias(
  serie: Point[],
  rango: Rango,
  perfil: PerfilTipico,
  gaps: Gap[] = []
): Anomalia[] {
  const desde = isoAEpoch(rango.desde);
  const hasta = isoAEpoch(rango.hasta);
  const excluir = intervalosVaciado(gaps);
  const bandaInf = new Map(perfil.porHora.map((h) => [h.hora, h.p25]));

  const out: Anomalia[] = [];
  let actual: { inicio: number; profundidad: number; ultimo: number } | null = null;
  const DURACION_MIN = 10 * 60 * 1000;

  const puntos = serie
    .filter(([ts]) => ts >= desde && ts <= hasta && !enVaciado(ts, excluir))
    .sort((a, b) => a[0] - b[0]);

  for (const [ts, valor] of puntos) {
    const inf = bandaInf.get(horaDelDia(ts)) ?? 0;
    const fueraDeBanda = inf > 0 && valor < inf;
    if (fueraDeBanda) {
      const deficit = valor - inf; // negativo
      if (!actual) actual = { inicio: ts, profundidad: deficit, ultimo: ts };
      else {
        actual.profundidad = Math.min(actual.profundidad, deficit);
        actual.ultimo = ts;
      }
    } else if (actual) {
      cerrar(actual, ts);
      actual = null;
    }
  }
  if (actual) cerrar(actual, null);

  function cerrar(
    a: { inicio: number; profundidad: number; ultimo: number },
    recuperacion: number | null
  ) {
    const duracionMs = a.ultimo - a.inicio;
    if (duracionMs >= DURACION_MIN) {
      out.push({
        inicio: a.inicio,
        profundidad: a.profundidad,
        duracion: Math.round(duracionMs / 60000),
        recuperacion,
      });
    }
  }
  return out;
}

// ---- helpers internos ----

function curvaPorHora(
  serie: Point[],
  dia: string,
  gaps: Gap[]
): { hora: number; valor: number | null }[] {
  const excluir = intervalosVaciado(gaps);
  const ini = inicioDiaBogota(dia);
  const fin = finDiaBogota(dia);
  const sumas: number[] = Array(24).fill(0);
  const cuentas: number[] = Array(24).fill(0);
  for (const [ts, valor] of serie) {
    if (ts < ini || ts > fin) continue;
    if (enVaciado(ts, excluir)) continue;
    const h = horaDelDia(ts);
    sumas[h] += valor;
    cuentas[h] += 1;
  }
  return sumas.map((s, hora) => ({
    hora,
    valor: cuentas[hora] > 0 ? s / cuentas[hora] : null,
  }));
}

function promedioCurva(curva: { valor: number | null }[]): number | null {
  const vals = curva.map((c) => c.valor).filter((v): v is number => v !== null);
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function percentil(vals: number[], p: number): number {
  if (vals.length === 0) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const idx = (p / 100) * (s.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return s[lo];
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

function inferirPaso(serie: Point[]): number {
  if (serie.length < 2) return 0;
  // mediana de diferencias de los primeros pares (robusta a un hueco inicial)
  const difs: number[] = [];
  for (let i = 1; i < Math.min(serie.length, 50); i++) {
    difs.push(serie[i][0] - serie[i - 1][0]);
  }
  difs.sort((a, b) => a - b);
  return difs[Math.floor(difs.length / 2)] || 0;
}
