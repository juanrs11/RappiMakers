// Test del respaldo por reglas, sin red. Carga la serie real procesada y corre
// el handler forzando RulesProvider. Demuestra, para 4 preguntas tipo, el texto,
// la fuente ("respaldo") y la evidencia (tool + args + result agregado).
//
// Ejecutar (Node >=20):
//   node --experimental-strip-types src/ai/chat.test.ts
//
// Usa el stub determinista de sharedAdapter (mismo contrato que src/shared/),
// así el test no depende de que fullstack haya publicado src/shared/ todavía.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import assert from "node:assert/strict";

import { responderChat } from "./index.ts";
import { RulesProvider } from "./rulesProvider.ts";
import { stubShared } from "./sharedAdapter.ts";
import type { Point } from "./types.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seriePath = resolve(__dirname, "../../data/processed/series-5m.json");
const serie: Point[] = JSON.parse(readFileSync(seriePath, "utf8"));

const deps = { serie, shared: stubShared, provider: new RulesProvider() };

const preguntas = [
  { titulo: "pico del día", message: "¿Cuál fue el pico del 2026-02-08?" },
  { titulo: "comparar dos días", message: "Compara 2026-02-08 vs 2026-02-09" },
  { titulo: "cobertura de un rango", message: "¿Qué cobertura de datos hubo el 2026-02-02?" },
  { titulo: "qué pasó en un rango", message: "¿Qué pasó el 2026-02-09?" },
];

let fallos = 0;

for (const p of preguntas) {
  const r = await responderChat({ message: p.message }, deps);
  console.log("\n==============================");
  console.log(`PREGUNTA (${p.titulo}): ${p.message}`);
  console.log(`TEXTO   : ${r.texto}`);
  console.log(`FUENTE  : ${r.fuente}`);
  console.log(`EVIDENCIA: ${JSON.stringify(r.evidencia)}`);
  if (r.accionVista) console.log(`ACCION  : ${JSON.stringify(r.accionVista)}`);

  try {
    assert.equal(r.fuente, "respaldo", "la fuente debe ser respaldo");
    assert.equal(r.evidencia.length, 1, "debe haber exactamente 1 evidencia");
    assert.ok(r.evidencia[0].tool, "la evidencia debe citar la tool");
    assert.ok(r.evidencia[0].result != null, "la evidencia debe traer el resultado agregado");
    assert.ok(r.texto.length > 0, "debe haber texto");
    // La redacción no debe hablar de 'número de tiendas' (ver DECISIONS D1).
    assert.ok(!/n[uú]mero de tiendas/i.test(r.texto), "no debe decir 'número de tiendas'");
  } catch (e) {
    fallos++;
    console.log(`FALLO   : ${(e as Error).message}`);
  }
}

// Caso extra: pregunta fuera de alcance → respuesta honesta, sin cifras.
const fuera = await responderChat({ message: "¿Cuántas tiendas de Rappi hay en Bogotá?" }, deps);
console.log("\n==============================");
console.log("PREGUNTA (fuera de alcance): ¿Cuántas tiendas de Rappi hay en Bogotá?");
console.log(`TEXTO   : ${fuera.texto}`);
console.log(`FUENTE  : ${fuera.fuente}`);
console.log(`EVIDENCIA: ${JSON.stringify(fuera.evidencia)}`);
try {
  assert.equal(fuera.evidencia.length, 0, "fuera de alcance no debe traer evidencia");
  assert.equal(fuera.fuente, "respaldo");
} catch (e) {
  fallos++;
  console.log(`FALLO   : ${(e as Error).message}`);
}

console.log("\n==============================");
if (fallos === 0) {
  console.log("OK: todos los casos pasaron (respaldo por reglas).");
} else {
  console.log(`FALLARON ${fallos} casos.`);
  process.exit(1);
}
