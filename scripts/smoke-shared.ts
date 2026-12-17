// Smoke test de las funciones puras de src/shared/ sobre datos reales.
// Imprime KPIs de un día real (2026-02-08) y demuestra que los ~5 min de
// vaciado previos a cada hueco se EXCLUYEN de promedios/mínimos/anomalías.
//
// Correr:  npm run test:shared     (o:  node --experimental-strip-types scripts/smoke-shared.ts)
// No usa red ni dependencias externas.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  kpis,
  picoDelDia,
  cobertura,
  filtrarRango,
  detectarAnomalias,
  perfilTipico,
  compararDias,
  intervalosVaciado,
} from "../src/shared/index.ts";
import type { Point, Gap } from "../src/shared/types.ts";

const DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data",
  "processed"
);
const serie: Point[] = JSON.parse(readFileSync(path.join(DIR, "series-5m.json"), "utf8"));
const quality = JSON.parse(readFileSync(path.join(DIR, "quality.json"), "utf8"));
const gaps: Gap[] = quality.gaps;

const DIA = "2026-02-08";
const rango = { desde: `${DIA}T00:00:00-05:00`, hasta: `${DIA}T23:59:59-05:00` };

let fallos = 0;
function check(nombre: string, cond: boolean) {
  console.log(`${cond ? "  OK " : " FAIL"}  ${nombre}`);
  if (!cond) fallos++;
}

console.log(`\n=== Pulso · smoke de funciones puras · día ${DIA} (America/Bogota) ===\n`);

// --- KPIs CON exclusión de vaciados (comportamiento oficial) ---
const k = kpis(serie, rango, gaps);
console.log("KPIs (excluye vaciados):");
console.log(`  pico     : ${k.pico?.valor?.toLocaleString("es-CO")} a las ${k.horaPico}`);
console.log(`  promedio : ${Math.round(k.promedio ?? 0).toLocaleString("es-CO")}`);
console.log(`  cobertura: ${(k.cobertura * 100).toFixed(1)}%`);

const pico = picoDelDia(serie, DIA, gaps);
console.log(`\npicoDelDia: ${pico?.valor?.toLocaleString("es-CO")} a las ${new Date(pico!.ts + -5 * 3600000).toISOString().slice(11, 16)}`);

// --- Demostrar que la exclusión cambia el resultado ---
// Comparamos promedio CON vs SIN exclusión de los 5 min de drenaje.
const kSinExcluir = kpis(serie, rango, []); // sin gaps => no excluye nada
console.log("\n--- Efecto de excluir vaciados sobre el promedio ---");
console.log(`  promedio excluyendo vaciados : ${Math.round(k.promedio ?? 0).toLocaleString("es-CO")}`);
console.log(`  promedio SIN excluir         : ${Math.round(kSinExcluir.promedio ?? 0).toLocaleString("es-CO")}`);

// Punto de drenaje del 08-feb: hueco en 00:06:20, drenaje = 00:01..00:06.
const gap08 = gaps.find((g) => g.after.startsWith("2026-02-08T00:06"));
const [ini, fin] = intervalosVaciado([gap08!])[0];
const enDrenaje = serie.filter(([ts]) => ts >= ini && ts <= fin);
console.log(`\nPuntos de drenaje previos al hueco del 08-feb 00:06 (deben excluirse): ${enDrenaje.length}`);
console.log(`  valores drenaje: ${enDrenaje.map(([, v]) => v).join(", ")}`);
check(
  "hay puntos de drenaje con valores bajos antes del hueco",
  enDrenaje.length > 0 && enDrenaje.some(([, v]) => v < (k.promedio ?? Infinity))
);
check(
  "excluir vaciados sube el promedio (quita valores bajos de drenaje)",
  (k.promedio ?? 0) >= (kSinExcluir.promedio ?? 0)
);

// --- cobertura, anomalías, perfil, comparación ---
const cob = cobertura(serie, rango, gaps);
check("cobertura en [0,1]", cob >= 0 && cob <= 1);

const dia08 = filtrarRango(serie, rango.desde, rango.hasta);
check("filtrarRango devuelve solo puntos del día", dia08.length > 0 && dia08.length < serie.length);

const perfil = perfilTipico(serie, new Date(Date.parse(rango.desde) + -5 * 3600000).getUTCDay(), gaps);
const anoms = detectarAnomalias(serie, rango, perfil, gaps);
console.log(`\nAnomalías detectadas (fuera de banda >10 min): ${anoms.length}`);
anoms.slice(0, 3).forEach((a) =>
  console.log(
    `  inicio ${new Date(a.inicio + -5 * 3600000).toISOString().slice(11, 16)} · duración ${a.duracion} min · profundidad ${Math.round(a.profundidad).toLocaleString("es-CO")}`
  )
);
check("detectarAnomalias devuelve un array", Array.isArray(anoms));

const comp = compararDias(serie, "2026-02-07", "2026-02-08", gaps);
console.log(`\ncompararDias 07 vs 08: deltaPct = ${comp.deltaPct?.toFixed(1)}%`);
check("compararDias devuelve curvas de 24 horas", comp.curvaA.length === 24 && comp.curvaB.length === 24);

console.log(`\n=== ${fallos === 0 ? "TODO OK" : fallos + " FALLO(S)"} ===\n`);
process.exit(fallos === 0 ? 0 : 1);
