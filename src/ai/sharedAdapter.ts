// Puente hacia src/shared/ (lo escribe fullstack en paralelo).
// Mientras no exista, exporta un stub determinista que cumple el contrato
// SharedTools para poder probar el enrutado y la redacción sin red.
//
// AL FINAL: cuando src/shared/ esté publicado, reemplazar `stubShared` por el
// import real, p.ej.:  import * as shared from "../shared/index";
//   export const sharedTools: SharedTools = shared;
// La firma es idéntica (ver docs/ARCHITECTURE.md "Contrato de funciones puras").
import type { Point, Rango, SharedTools } from "./types.js";

// --- Stub determinista para tests sin red (NO es la fuente de verdad real) ---
// Opera sobre la serie que reciba; calcula de forma simple y honesta.
function enRango(serie: Point[], r: Rango): Point[] {
  const d = Date.parse(r.desde);
  const h = Date.parse(r.hasta);
  return serie.filter(([t]) => t >= d && t <= h);
}

export const stubShared: SharedTools = {
  valorEn(serie, iso) {
    const t = Date.parse(iso);
    let best: Point | null = null;
    for (const p of serie) if (best === null || Math.abs(p[0] - t) < Math.abs(best[0] - t)) best = p;
    return best ? { ts: best[0], valor: best[1] } : null;
  },
  picoDelDia(serie, fecha) {
    const r: Rango = { desde: `${fecha}T00:00:00-05:00`, hasta: `${fecha}T23:59:59-05:00` };
    const pts = enRango(serie, r);
    if (!pts.length) throw new Error("sin datos ese día");
    let top = pts[0];
    for (const p of pts) if (p[1] > top[1]) top = p;
    return { ts: top[0], valor: top[1] };
  },
  kpis(serie, rango) {
    const pts = enRango(serie, rango);
    if (!pts.length) return { pico: 0, promedio: 0, horaPico: "--:--", cobertura: 0 };
    let top = pts[0];
    let suma = 0;
    for (const p of pts) {
      suma += p[1];
      if (p[1] > top[1]) top = p;
    }
    const d = new Date(top[0] - 5 * 3600000);
    const horaPico = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    return { pico: top[1], promedio: suma / pts.length, horaPico, cobertura: this.cobertura(serie, rango) };
  },
  compararDias(serie, diaA, diaB) {
    const a = enRango(serie, { desde: `${diaA}T00:00:00-05:00`, hasta: `${diaA}T23:59:59-05:00` });
    const b = enRango(serie, { desde: `${diaB}T00:00:00-05:00`, hasta: `${diaB}T23:59:59-05:00` });
    const avg = (p: Point[]) => (p.length ? p.reduce((s, x) => s + x[1], 0) / p.length : 0);
    const ma = avg(a);
    const mb = avg(b);
    const deltaPct = ma === 0 ? 0 : ((mb - ma) / ma) * 100;
    return { curvaA: a, curvaB: b, deltaPct };
  },
  cobertura(serie, rango) {
    const pts = enRango(serie, rango);
    const span = Date.parse(rango.hasta) - Date.parse(rango.desde);
    const esperados = Math.max(1, Math.round(span / (5 * 60000))); // base 5 min
    return Math.min(100, (pts.length / esperados) * 100);
  },
  filtrarRango(serie, desdeISO, hastaISO) {
    return enRango(serie, { desde: desdeISO, hasta: hastaISO });
  },
};

// Selección del backend de tools. Se mantiene el stub por defecto en tests.
// En producción, fullstack debe exportar las funciones reales y aquí se cambia
// el import (una línea). El stub respeta el mismo contrato, así los tests valen.
export const sharedTools: SharedTools = stubShared;
