// GET /api/series?res=5m   -> { metric, resolucion, quality, serie: Point[] }
// Sirve las series procesadas al frontend. Los JSON se importan como módulos para
// que Vercel los empaquete dentro del bundle de la función serverless (leer del
// disco con rutas relativas no es fiable en el entorno serverless).
// Resoluciones válidas: 1m, 5m, 1h. Default 5m (equilibrio peso/detalle).
// 10s (1.5 MB) se omite a propósito del bundle de la función.

import { METRIC } from "../src/shared/metric.ts";
import series1m from "../data/processed/series-1m.json" with { type: "json" };
import series5m from "../data/processed/series-5m.json" with { type: "json" };
import series1h from "../data/processed/series-1h.json" with { type: "json" };
import quality from "../data/processed/quality.json" with { type: "json" };

const SERIES: Record<string, unknown> = {
  "1m": series1m,
  "5m": series5m,
  "1h": series1h,
};

export default async function handler(req: any, res: any) {
  try {
    const url = new URL(req.url, "http://local");
    const resolucion = String(url.searchParams.get("res") ?? "5m");
    const serie = SERIES[resolucion];
    if (!serie) {
      res.statusCode = 400;
      res.setHeader("content-type", "application/json");
      res.end(
        JSON.stringify({
          error: `Resolución inválida. Usa una de: ${Object.keys(SERIES).join(", ")}`,
        })
      );
      return;
    }

    res.statusCode = 200;
    res.setHeader("content-type", "application/json");
    res.setHeader("cache-control", "public, max-age=300");
    res.end(
      JSON.stringify({
        metric: METRIC,
        resolucion,
        quality,
        serie,
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "No se pudo leer la serie." }));
  }
}
