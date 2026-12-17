// Carga de las series procesadas (fuente de verdad en data/processed/).
// Se importan como módulos JSON → Vite las empaqueta en el build estático de Vercel.
// La serie 10s (67k puntos) no se empaqueta por defecto: el día usa 1m; si en el
// futuro se necesita zoom <6h, se carga aparte.
import series1m from "../../../data/processed/series-1m.json";
import series5m from "../../../data/processed/series-5m.json";
import series1h from "../../../data/processed/series-1h.json";
import quality from "../../../data/processed/quality.json";
import type { Point, Gap } from "./pure";

export type Resolucion = "1m" | "5m" | "1h";

const RAW: Record<Resolucion, Point[]> = {
  "1m": series1m as Point[],
  "5m": series5m as Point[],
  "1h": series1h as Point[],
};

export const PASO_MS: Record<Resolucion, number> = {
  "1m": 60_000,
  "5m": 5 * 60_000,
  "1h": 60 * 60_000,
};

export type Quality = {
  files: number;
  points: number;
  conflicts: number;
  from: string;
  to: string;
  gaps: Gap[];
};

export const QUALITY = quality as Quality;
export const GAPS: Gap[] = QUALITY.gaps;

export function serie(res: Resolucion): Point[] {
  return RAW[res];
}

// Elige la resolución adecuada según el ancho del rango para no saturar el SVG.
export function resolucionPara(desdeMs: number, hastaMs: number): Resolucion {
  const horas = (hastaMs - desdeMs) / 3_600_000;
  if (horas <= 36) return "1m";
  if (horas <= 24 * 5) return "5m";
  return "1h";
}

export const RANGO_TOTAL: [number, number] = [
  new Date(QUALITY.from).getTime(),
  new Date(QUALITY.to).getTime(),
];
