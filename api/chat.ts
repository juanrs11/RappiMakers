// POST /api/chat — wrapper delgado. Orquesta: elige proveedor (Gemini si hay
// GEMINI_API_KEY, si no Respaldo por reglas), deja que elija herramienta del
// catálogo, ejecuta la herramienta DETERMINISTA contra src/shared/, y pide al
// proveedor que redacte SOLO con el resultado agregado.
//
// Contrato (ver ARCHITECTURE.md):
//   req:  { message: string, contexto?: { rangoVisible?: {desde,hasta} } }
//   res:  { texto, fuente: "modelo"|"respaldo", evidencia: Evidence[], accionVista? }
//
// Honestidad (DECISIONS D3): si no hay key, fuente="respaldo". Si el modelo
// falla, se cae al respaldo y se marca "respaldo". El modelo NUNCA calcula.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CATALOGO, ejecutarTool } from "../src/ai/tools.ts";
import { RulesProvider } from "../src/ai/rulesProvider.ts";
import { GeminiProvider } from "../src/ai/geminiProvider.ts";
import type {
  ChatRequest,
  ChatResponse,
  Evidence,
  Point,
  Provider,
} from "../src/ai/types.ts";
import { crearSharedTools } from "./_sharedAdapter.ts";

const MAX_MSG = 500; // límite de entrada
const RES_SERIE = "5m"; // resolución usada por el chat (agregada, liviana)

const DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data",
  "processed"
);

let cache: { serie: Point[]; gaps: any[] } | null = null;
async function cargarDatos() {
  if (cache) return cache;
  const [serieRaw, qualityRaw] = await Promise.all([
    readFile(path.join(DIR, `series-${RES_SERIE}.json`), "utf8"),
    readFile(path.join(DIR, "quality.json"), "utf8"),
  ]);
  cache = { serie: JSON.parse(serieRaw), gaps: JSON.parse(qualityRaw).gaps ?? [] };
  return cache;
}

function leerCuerpo(req: any): Promise<string> {
  if (typeof req.body === "string") return Promise.resolve(req.body);
  if (req.body && typeof req.body === "object") return Promise.resolve(JSON.stringify(req.body));
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c: Buffer) => (data += c));
    req.on("end", () => resolve(data));
    req.on("error", () => resolve(""));
  });
}

export default async function handler(req: any, res: any) {
  res.setHeader("content-type", "application/json");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Usa POST." }));
    return;
  }

  // Parse + validación de entrada.
  let body: ChatRequest;
  try {
    const raw = await leerCuerpo(req);
    body = raw ? JSON.parse(raw) : ({} as ChatRequest);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "JSON inválido." }));
    return;
  }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "Falta 'message'." }));
    return;
  }
  if (message.length > MAX_MSG) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: `Mensaje demasiado largo (máx ${MAX_MSG}).` }));
    return;
  }

  try {
    const { serie, gaps } = await cargarDatos();
    const shared = crearSharedTools(gaps);
    const respuesta = await responder(message, body.contexto, serie, shared);
    res.statusCode = 200;
    res.end(JSON.stringify(respuesta));
  } catch (err) {
    // Un error no debe tumbar la función: devolvemos un mensaje honesto.
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        texto:
          "No pude responder esa pregunta con los datos disponibles. Prueba con el pico de un día (ej. 2026-02-08) o la cobertura de un rango.",
        fuente: "respaldo",
        evidencia: [],
      } satisfies ChatResponse)
    );
  }
}

async function responder(
  message: string,
  contexto: ChatRequest["contexto"],
  serie: Point[],
  shared: ReturnType<typeof crearSharedTools>
): Promise<ChatResponse> {
  // 1) Elegir proveedor. Con key intentamos modelo, con fallback a reglas.
  const reglas = new RulesProvider();
  let provider: Provider = reglas;
  let usandoModelo = false;
  if (process.env.GEMINI_API_KEY) {
    try {
      provider = new GeminiProvider();
      usandoModelo = true;
    } catch {
      provider = reglas;
    }
  }

  // 2) El proveedor elige herramienta. Si el modelo falla, caemos a reglas.
  let choice = null;
  try {
    choice = await provider.elegirTool(message, CATALOGO, contexto);
  } catch {
    provider = reglas;
    usandoModelo = false;
    choice = await reglas.elegirTool(message, CATALOGO, contexto);
  }

  if (!choice) {
    return {
      texto:
        "Puedo responder sobre el pico de un día, comparar dos días, la cobertura o un resumen de un rango. ¿Cuál te interesa?",
      fuente: usandoModelo ? "modelo" : "respaldo",
      evidencia: [],
    };
  }

  // 3) Ejecutar la herramienta DETERMINISTA contra src/shared/.
  const run = ejecutarTool(choice.tool, choice.args, serie, shared);

  // 4) Redactar SOLO con el resultado agregado.
  let texto: string;
  try {
    texto = await provider.redactar(message, run);
  } catch {
    usandoModelo = false;
    texto = await reglas.redactar(message, run);
  }

  const evidencia: Evidence[] = [
    { tool: run.tool, args: run.args, result: run.result },
  ];

  return {
    texto,
    fuente: usandoModelo ? "modelo" : "respaldo",
    evidencia,
    ...(run.accionVista ? { accionVista: run.accionVista } : {}),
  };
}
