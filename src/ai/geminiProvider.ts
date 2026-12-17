// Proveedor Gemini (function calling). Elige herramienta vía function calling y
// redacta a partir del resultado agregado de la tool. NUNCA recibe la serie ni
// CSV crudos: solo la pregunta, el catálogo de tools y el resultado agregado.
//
// MODELO / FUNCTION CALLING (plan gratuito):
//   Según la documentación de Gemini (ai.google.dev), los modelos Flash actuales
//   soportan function calling y están disponibles en el free tier. Por defecto
//   usamos "gemini-2.0-flash" (free tier, soporta function calling); se puede
//   sobrescribir con la env GEMINI_MODEL (p.ej. "gemini-1.5-flash", también
//   soporta function calling en free tier). PENDIENTE de verificación en vivo
//   contra docs oficiales el día del reto (no había acceso a búsqueda web aquí).
//
// Config por env (nunca en código): GEMINI_API_KEY, GEMINI_MODEL.
import type { Contexto, Provider, ToolChoice, ToolName, ToolRun, ToolSpec } from "./types.js";

const DEFAULT_MODEL = "gemini-2.0-flash";
const TIMEOUT_MS = 8000;
const MAX_INPUT_CHARS = 2000; // límite de entrada: la pregunta del usuario

export class GeminiError extends Error {}

export class GeminiProvider implements Provider {
  readonly nombre = "modelo" as const;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey?: string, model?: string) {
    const key = apiKey ?? process.env.GEMINI_API_KEY;
    if (!key) throw new GeminiError("sin GEMINI_API_KEY");
    this.apiKey = key;
    this.model = model ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL;
  }

  private url(): string {
    return `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
  }

  private async post(body: unknown): Promise<any> {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(this.url(), {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": this.apiKey },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new GeminiError(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (e instanceof GeminiError) throw e;
      throw new GeminiError(`fallo de red/timeout: ${(e as Error).message}`);
    } finally {
      clearTimeout(t);
    }
  }

  async elegirTool(
    pregunta: string,
    tools: ToolSpec[],
    contexto?: Contexto
  ): Promise<ToolChoice | null> {
    const q = pregunta.slice(0, MAX_INPUT_CHARS);
    const functionDeclarations = tools.map((t) => ({
      name: t.name,
      description: t.descripcion,
      parameters: {
        type: "object",
        properties: Object.fromEntries(
          Object.entries(t.args).map(([k, d]) => [k, { type: "string", description: d }])
        ),
        required: Object.keys(t.args),
      },
    }));

    const sys =
      "Eres el enrutador de Pulso. Elige UNA herramienta para responder la pregunta " +
      "sobre un índice de tiendas visibles. NUNCA inventes cifras: solo eliges la herramienta y sus argumentos. " +
      "Fechas en formato YYYY-MM-DD, año 2026. Zona America/Bogota (-05:00). " +
      (contexto?.rangoVisible
        ? `Rango visible actual: ${contexto.rangoVisible.desde} a ${contexto.rangoVisible.hasta}. `
        : "");

    const data = await this.post({
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: "user", parts: [{ text: q }] }],
      tools: [{ functionDeclarations }],
      toolConfig: { functionCallingConfig: { mode: "ANY" } },
    });

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const call = parts.find((p: any) => p.functionCall)?.functionCall;
    if (!call?.name) return null;

    // Validación de salida: la tool debe estar en el catálogo.
    const name = call.name as ToolName;
    if (!tools.some((t) => t.name === name)) throw new GeminiError(`tool fuera de catálogo: ${name}`);
    const args = (call.args ?? {}) as Record<string, unknown>;
    return { tool: name, args };
  }

  async redactar(pregunta: string, run: ToolRun): Promise<string> {
    const q = pregunta.slice(0, MAX_INPUT_CHARS);
    // Solo se envía el resultado AGREGADO de la tool, nunca la serie.
    const prompt =
      "Redacta en español, en 1-2 frases, la respuesta a la pregunta usando EXCLUSIVAMENTE " +
      "las cifras de este resultado. No inventes ni recalcules números. " +
      "Habla de 'índice de tiendas visibles', nunca de 'número de tiendas'.\n" +
      `Pregunta: ${q}\n` +
      `Herramienta: ${run.tool}\n` +
      `Resultado: ${JSON.stringify(run.result)}`;

    const data = await this.post({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 200 },
    });
    const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "";
    const out = String(text).trim();
    if (!out) throw new GeminiError("respuesta vacía del modelo");
    return out;
  }
}
