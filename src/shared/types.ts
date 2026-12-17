// Tipos del contrato de datos (ver ARCHITECTURE.md).

/** Punto de serie: [epochMs, valor]. En series agregadas, valor = promedio del intervalo. */
export type Point = [number, number];

/** Hueco de datos. after/before son ISO con offset -05:00. valueBefore = último valor antes del corte. */
export type Gap = {
  after: string;
  before: string;
  minutes: number;
  valueBefore: number;
};

export type Quality = {
  files: number;
  points: number;
  conflicts: number;
  from: string;
  to: string;
  gaps: Gap[];
};

/** Evidencia que el chat muestra: herramienta + argumentos + resultado agregado usado. */
export type Evidence = {
  tool: string;
  args: Record<string, unknown>;
  result: unknown;
};

export type Rango = { desde: string; hasta: string };

export type Kpis = {
  pico: { ts: number; valor: number } | null;
  promedio: number | null;
  horaPico: string | null; // "HH:mm" en America/Bogota
  cobertura: number; // 0..1
};

export type PerfilTipico = {
  diaSemana: number; // 0=domingo .. 6=sábado
  porHora: { hora: number; mediana: number; p25: number; p75: number }[];
};

export type Anomalia = {
  inicio: number; // epochMs
  profundidad: number; // cuánto por debajo de la banda (valor negativo = déficit)
  duracion: number; // minutos fuera de banda
  recuperacion: number | null; // epochMs cuando vuelve a la banda, o null si no se recupera en rango
};

export type ComparacionDias = {
  curvaA: { hora: number; valor: number | null }[];
  curvaB: { hora: number; valor: number | null }[];
  deltaPct: number | null;
};
