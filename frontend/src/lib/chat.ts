// Cliente del copiloto. Contrato: POST /api/chat { message, contexto? }.
export type Evidence = { tool: string; args: Record<string, unknown>; result: unknown };

export type AccionVista = {
  tipo: "filtrarRango" | "irADia" | "resaltarAnomalia";
  payload: Record<string, unknown>;
};

export type ChatResponse = {
  texto: string;
  fuente: "modelo" | "respaldo";
  evidencia: Evidence[];
  accionVista?: AccionVista;
};

export type Contexto = { rangoVisible?: { desde: string; hasta: string } };

export async function preguntar(
  message: string,
  contexto?: Contexto,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, contexto }),
    signal,
  });
  if (!res.ok) {
    throw new Error(`El copiloto respondió ${res.status}`);
  }
  return (await res.json()) as ChatResponse;
}
