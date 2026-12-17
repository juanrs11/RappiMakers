// Handler principal del chat de Pulso. Lo importa api/chat.ts (wrapper delgado).
//
// Flujo:
//  1. Elegir proveedor: Gemini si hay GEMINI_API_KEY, si no respaldo por reglas.
//  2. El proveedor elige {tool, args} a partir de la pregunta + catálogo.
//  3. El handler EJECUTA la tool contra src/shared/ (única fuente de cifras).
//  4. El proveedor redacta SOLO con el resultado agregado.
//  5. Si Gemini falla en cualquier paso → respaldo por reglas (fuente:"respaldo").
//
// Regla dura: el modelo nunca calcula ni recibe la serie; solo elige y redacta.
import { CATALOGO, ejecutarTool } from "./tools.ts";
import { GeminiProvider } from "./geminiProvider.ts";
import { RulesProvider } from "./rulesProvider.ts";
import { sharedTools } from "./sharedAdapter.ts";
import type {
  ChatRequest,
  ChatResponse,
  Point,
  Provider,
  SharedTools,
} from "./types.js";

export type HandlerDeps = {
  serie: Point[]; // serie ya cargada por el llamante (api/chat.ts)
  shared?: SharedTools; // por defecto src/shared/ vía adapter
  provider?: Provider; // override para tests
};

const NO_PUEDO =
  "Con esta muestra no puedo responder eso. Puedo darte el pico de un día, comparar dos días, " +
  "la cobertura de datos de un rango, o un resumen de qué pasó en un intervalo.";

export async function responderChat(
  req: ChatRequest,
  deps: HandlerDeps
): Promise<ChatResponse> {
  const shared = deps.shared ?? sharedTools;
  const rules = new RulesProvider();

  // Selección de proveedor principal.
  let primario: Provider;
  if (deps.provider) {
    primario = deps.provider;
  } else {
    try {
      primario = new GeminiProvider(); // lanza si no hay key
    } catch {
      primario = rules;
    }
  }

  // Intento con el proveedor principal; si es Gemini y algo falla, caemos a reglas.
  const intento = await intentar(primario, req, deps.serie, shared);
  if (intento) return intento;

  // Fallback explícito a reglas (solo si el primario no era ya reglas).
  if (primario.nombre !== "respaldo") {
    const alt = await intentar(rules, req, deps.serie, shared);
    if (alt) return alt;
  }

  // No se pudo enrutar ni redactar: respuesta honesta, sin cifras inventadas.
  return { texto: NO_PUEDO, fuente: "respaldo", evidencia: [] };
}

async function intentar(
  provider: Provider,
  req: ChatRequest,
  serie: Point[],
  shared: SharedTools
): Promise<ChatResponse | null> {
  try {
    const choice = await provider.elegirTool(req.message, CATALOGO, req.contexto);
    if (!choice) return provider.nombre === "respaldo" ? null : null;

    const run = ejecutarTool(choice.tool, choice.args, serie, shared);
    const texto = await provider.redactar(req.message, run);

    return {
      texto,
      fuente: provider.nombre,
      evidencia: [{ tool: run.tool, args: run.args, result: run.result }],
      accionVista: run.accionVista,
    };
  } catch {
    // Cualquier fallo (red, timeout, args inválidos, día sin datos) → null:
    // el caller decide el fallback. No se exponen cifras no verificadas.
    return null;
  }
}

export { CATALOGO } from "./tools.ts";
export * from "./types.ts";
