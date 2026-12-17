// GET /api/ai-status — diagnóstico del proveedor de IA SIN exponer la key.
// Reporta: si GEMINI_API_KEY está presente en el entorno de la función, qué modelo
// usaría, y qué responde Gemini a una llamada mínima (código HTTP + mensaje).
// No imprime la key. Útil para verificar la configuración en Vercel.

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";

export default async function handler(_req: any, res: any) {
  res.setHeader("content-type", "application/json");
  const key = process.env.GEMINI_API_KEY;
  const out: Record<string, unknown> = {
    keyPresente: Boolean(key),
    // Pista no sensible para confirmar que es la key correcta sin revelarla:
    keyLongitud: key ? key.length : 0,
    keyPrefijo: key ? key.slice(0, 3) + "…" : null,
    modelo: GEMINI_MODEL,
  };

  if (!key) {
    out.gemini = "sin key -> el chat usa respaldo por reglas";
    res.statusCode = 200;
    res.end(JSON.stringify(out, null, 2));
    return;
  }

  // Llamada mínima para ver el estado real de Gemini desde el entorno de Vercel.
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "di hola" }] }] }),
        signal: ctrl.signal,
      }
    );
    const texto = await r.text();
    out.gemini = {
      httpStatus: r.status,
      ok: r.ok,
      // Recortamos el cuerpo para no volcar nada grande.
      respuesta: texto.slice(0, 400),
    };
  } catch (e) {
    out.gemini = { error: `fallo de red/timeout: ${(e as Error).message}` };
  } finally {
    clearTimeout(t);
  }

  res.statusCode = 200;
  res.end(JSON.stringify(out, null, 2));
}
