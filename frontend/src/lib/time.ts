import { TZ } from "./metric";

// Formateo fijo en America/Bogota, sin depender del navegador.
const hhmm = new Intl.DateTimeFormat("es-CO", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const fechaCorta = new Intl.DateTimeFormat("es-CO", {
  timeZone: TZ,
  day: "2-digit",
  month: "short",
});
const fechaHora = new Intl.DateTimeFormat("es-CO", {
  timeZone: TZ,
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const fmtHora = (ms: number) => hhmm.format(ms);
export const fmtFecha = (ms: number) => fechaCorta.format(ms);
export const fmtFechaHora = (ms: number) => fechaHora.format(ms);

// Partes de fecha en Bogota (para agrupar por día y por hora sin TZ del navegador).
const partsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hour12: false,
});
export function partesBogota(ms: number): { dia: string; hora: number; diaSemana: number } {
  const parts = partsFmt.formatToParts(ms);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const dia = `${get("year")}-${get("month")}-${get("day")}`;
  let hora = parseInt(get("hour"), 10);
  if (hora === 24) hora = 0;
  // día de la semana en Bogota
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(ms);
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dia, hora, diaSemana: map[wd] ?? 0 };
}

export function diasDisponibles(serie: [number, number][]): string[] {
  const set = new Set<string>();
  for (const [ms] of serie) set.add(partesBogota(ms).dia);
  return [...set].sort();
}

// Convierte 'YYYY-MM-DD' (interpretado en Bogota) a rango [desdeMs, hastaMs).
export function rangoDelDia(dia: string): [number, number] {
  // Bogota es UTC-5 fijo (sin DST), así que el día empieza a las 05:00Z.
  const desde = new Date(`${dia}T00:00:00-05:00`).getTime();
  const hasta = desde + 24 * 60 * 60 * 1000;
  return [desde, hasta];
}
