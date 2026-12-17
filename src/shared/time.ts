// Utilidades de tiempo. America/Bogota es offset FIJO -05:00 (Colombia no usa DST),
// así que no dependemos de la zona del navegador ni de Intl para los cálculos.

export const BOGOTA_OFFSET_MIN = -5 * 60; // -300
const OFFSET_MS = BOGOTA_OFFSET_MIN * 60 * 1000;

/** Partes de fecha/hora en hora local de Bogotá para un epochMs. */
export function partesBogota(epochMs: number) {
  const d = new Date(epochMs + OFFSET_MS); // desplazamos y leemos en UTC
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    diaSemana: d.getUTCDay(), // 0=domingo
  };
}

/** "YYYY-MM-DD" en hora de Bogotá. */
export function fechaBogota(epochMs: number): string {
  const p = partesBogota(epochMs);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** "HH:mm" en hora de Bogotá. */
export function horaBogota(epochMs: number): string {
  const p = partesBogota(epochMs);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** Hora (0..23) en Bogotá. */
export function horaDelDia(epochMs: number): number {
  return partesBogota(epochMs).hour;
}

/** Convierte un ISO (con o sin offset) a epochMs. */
export function isoAEpoch(iso: string): number {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Fecha inválida: ${iso}`);
  return ms;
}

/** epochMs del inicio del día (00:00:00 Bogotá) para "YYYY-MM-DD". */
export function inicioDiaBogota(fechaYYYYMMDD: string): number {
  return isoAEpoch(`${fechaYYYYMMDD}T00:00:00-05:00`);
}

/** epochMs del fin del día (23:59:59.999 Bogotá) para "YYYY-MM-DD". */
export function finDiaBogota(fechaYYYYMMDD: string): number {
  return inicioDiaBogota(fechaYYYYMMDD) + 24 * 60 * 60 * 1000 - 1;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
