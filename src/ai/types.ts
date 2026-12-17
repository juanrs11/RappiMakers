// Tipos de la capa de IA de Pulso.
// El contrato de datos y de chat vive en docs/ARCHITECTURE.md.
// Reglas duras (ver DECISIONS D1/D3):
//  - El modelo NUNCA calcula ni inventa cifras. Solo elige herramienta y redacta.
//  - Los números salen solo de las funciones puras de src/shared/.
//  - Al modelo solo se le envían la pregunta + los resultados AGREGADOS de las tools
//    (nunca CSV crudos ni la serie completa).

// ----- Tipos del contrato de datos (espejo de src/shared/, ver ARCHITECTURE.md) -----
export type Point = [number, number]; // [epochMs, valor]
export type Gap = {
  after: string;
  before: string;
  minutes: number;
  valueBefore: number;
};
export type Evidence = { tool: string; args: Record<string, unknown>; result: unknown };

// ----- Contrato de las funciones puras que expone src/shared/ -----
// Se define aquí como interfaz para poder trabajar en paralelo mientras
// fullstack las escribe. Al final se conecta el import real (ver sharedAdapter.ts).
export type Rango = { desde: string; hasta: string }; // ISO
export interface SharedTools {
  valorEn(serie: Point[], fechaHoraISO: string): { ts: number; valor: number } | null;
  picoDelDia(serie: Point[], fechaYYYYMMDD: string): { ts: number; valor: number };
  kpis(
    serie: Point[],
    rango: Rango
  ): { pico: number; promedio: number; horaPico: string; cobertura: number };
  compararDias(
    serie: Point[],
    diaA: string,
    diaB: string
  ): { curvaA: Point[]; curvaB: Point[]; deltaPct: number };
  cobertura(serie: Point[], rango: Rango): number;
  filtrarRango(serie: Point[], desdeISO: string, hastaISO: string): Point[];
}

// ----- Contrato de chat (ver ARCHITECTURE.md "Contrato de chat") -----
export type Contexto = { rangoVisible?: { desde: string; hasta: string } };

export type AccionVista = {
  tipo: "filtrarRango" | "irADia" | "resaltarAnomalia";
  payload: Record<string, unknown>;
};

export type ChatRequest = { message: string; contexto?: Contexto };

export type ChatResponse = {
  texto: string;
  fuente: "modelo" | "respaldo";
  evidencia: Evidence[];
  accionVista?: AccionVista;
};

// ----- Catálogo de herramientas que el proveedor puede elegir -----
// Son descripciones declarativas. La ejecución real la hace el handler
// contra SharedTools; el proveedor solo decide {tool, args}.
export type ToolName =
  | "picoDelDia"
  | "compararDias"
  | "cobertura"
  | "resumenRango";

export type ToolSpec = {
  name: ToolName;
  descripcion: string;
  args: Record<string, string>; // nombre -> descripción
};

// Lo que un Provider devuelve: qué tool ejecutar y con qué args.
export type ToolChoice = {
  tool: ToolName;
  args: Record<string, unknown>;
};

// Resultado agregado que el handler pasa de vuelta al proveedor para redactar.
export type ToolRun = {
  tool: ToolName;
  args: Record<string, unknown>;
  result: unknown;
  accionVista?: AccionVista;
};

export interface Provider {
  readonly nombre: "modelo" | "respaldo";
  // Paso 1: elegir herramienta + args a partir de la pregunta y el catálogo.
  elegirTool(pregunta: string, tools: ToolSpec[], contexto?: Contexto): Promise<ToolChoice | null>;
  // Paso 2: redactar la respuesta SOLO a partir del resultado agregado de la tool.
  redactar(pregunta: string, run: ToolRun): Promise<string>;
}
