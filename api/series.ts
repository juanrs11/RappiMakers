// GET /api/series?res=5m   -> { metric, resolucion, quality, serie: Point[] }
// Sirve las series procesadas al frontend. Lee del disco empaquetado en la función.
// Resoluciones válidas: 10s, 1m, 5m, 1h. Default 5m (equilibrio peso/detalle).

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { METRIC } from "../src/shared/metric.ts";

const RESOLUCIONES = new Set(["10s", "1m", "5m", "1h"]);
const DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data",
  "processed"
);

export default async function handler(req: any, res: any) {
  try {
    const url = new URL(req.url, "http://local");
    const resolucion = String(url.searchParams.get("res") ?? "5m");
    if (!RESOLUCIONES.has(resolucion)) {
      res.statusCode = 400;
      res.setHeader("content-type", "application/json");
      res.end(
        JSON.stringify({
          error: `Resolución inválida. Usa una de: ${[...RESOLUCIONES].join(", ")}`,
        })
      );
      return;
    }

    const [serieRaw, qualityRaw] = await Promise.all([
      readFile(path.join(DIR, `series-${resolucion}.json`), "utf8"),
      readFile(path.join(DIR, "quality.json"), "utf8"),
    ]);

    res.statusCode = 200;
    res.setHeader("content-type", "application/json");
    res.setHeader("cache-control", "public, max-age=300");
    res.end(
      JSON.stringify({
        metric: METRIC,
        resolucion,
        quality: JSON.parse(qualityRaw),
        serie: JSON.parse(serieRaw),
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "No se pudo leer la serie." }));
  }
}
