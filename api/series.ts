// GET /api/series?res=5m   -> { metric, resolucion, quality, serie: Point[] }
// Autocontenida (sin imports a src/). Lee los JSON del disco; vercel.json los
// empaqueta con la función vía functions.includeFiles.
// Resoluciones válidas: 1m, 5m, 1h. 10s (1.5 MB) se omite a propósito.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data",
  "processed"
);

// Etiquetas de la métrica (espejo de src/shared/metric.ts; ver DECISIONS D1).
const METRIC = {
  id: "synthetic_monitoring_visible_stores",
  nombre: "Índice de tiendas visibles",
  unidad: "índice (ventana móvil 5 min)",
  nota: "No es el número de tiendas de Rappi ni un conteo de cambios online/offline.",
};

const VALIDAS = new Set(["1m", "5m", "1h"]);

export default function handler(req: any, res: any) {
  try {
    const url = new URL(req.url, "http://local");
    const resolucion = String(url.searchParams.get("res") ?? "5m");
    res.setHeader("content-type", "application/json");
    if (!VALIDAS.has(resolucion)) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({ error: `Resolución inválida. Usa: ${[...VALIDAS].join(", ")}` })
      );
      return;
    }
    const serie = JSON.parse(readFileSync(path.join(DIR, `series-${resolucion}.json`), "utf8"));
    const quality = JSON.parse(readFileSync(path.join(DIR, "quality.json"), "utf8"));
    res.statusCode = 200;
    res.setHeader("cache-control", "public, max-age=300");
    res.end(JSON.stringify({ metric: METRIC, resolucion, quality, serie }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "No se pudo leer la serie." }));
  }
}
