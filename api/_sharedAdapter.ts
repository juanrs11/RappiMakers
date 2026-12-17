// Adaptador de integración (fullstack): envuelve las funciones puras de
// src/shared/ para cumplir exactamente la interfaz SharedTools que consume
// src/ai/. Aquí se inyectan los `gaps` (que src/ai/ no necesita conocer) y se
// adapta la forma de salida (p.ej. kpis.pico número vs objeto).
import * as shared from "../src/shared/index.ts";
import type { Gap, Point } from "../src/shared/types.ts";
import type { SharedTools, Rango } from "../src/ai/types.ts";

/** Crea un SharedTools ligado a los huecos del dataset. */
export function crearSharedTools(gaps: Gap[]): SharedTools {
  return {
    valorEn(serie, fechaHoraISO) {
      return shared.valorEn(serie, fechaHoraISO);
    },
    picoDelDia(serie, fecha) {
      const p = shared.picoDelDia(serie, fecha, gaps);
      if (!p) throw new Error(`sin datos para ${fecha}`);
      return p;
    },
    kpis(serie, rango) {
      const k = shared.kpis(serie, rango, gaps);
      return {
        pico: k.pico?.valor ?? 0,
        promedio: k.promedio ?? 0,
        horaPico: k.horaPico ?? "",
        cobertura: k.cobertura,
      };
    },
    compararDias(serie, diaA, diaB) {
      const c = shared.compararDias(serie, diaA, diaB, gaps);
      const aPts: Point[] = c.curvaA.map((h) => [h.hora, h.valor ?? 0]);
      const bPts: Point[] = c.curvaB.map((h) => [h.hora, h.valor ?? 0]);
      return { curvaA: aPts, curvaB: bPts, deltaPct: c.deltaPct ?? 0 };
    },
    cobertura(serie, rango: Rango) {
      return shared.cobertura(serie, rango, gaps);
    },
    filtrarRango(serie, desdeISO, hastaISO) {
      return shared.filtrarRango(serie, desdeISO, hastaISO);
    },
  };
}
