// Respaldo por reglas: enruta la pregunta hacia la tool correcta por keywords y
// redacta una frase plantilla a partir del resultado agregado. Sin red, determinista.
// Es el proveedor por defecto cuando no hay GEMINI_API_KEY (ver DECISIONS D3).
import type { Contexto, Provider, ToolChoice, ToolRun, ToolSpec } from "./types.js";

// Normaliza: minúsculas y sin tildes, para que las keywords casen.
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Extrae fechas YYYY-MM-DD de la pregunta (acepta "2026-02-08" o "feb 8" simple).
function extraerFechas(q: string): string[] {
  const iso = q.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (iso.length) return iso;
  // "8 de febrero" / "feb 8" -> 2026-02-08 (año fijo del dataset)
  const meses: Record<string, string> = {
    enero: "01", ene: "01", febrero: "02", feb: "02", marzo: "03", mar: "03",
  };
  const out: string[] = [];
  const re = /(\d{1,2})\s*(?:de\s*)?(enero|ene|febrero|feb|marzo|mar)|(enero|ene|febrero|feb|marzo|mar)\s*(\d{1,2})/g;
  let m: RegExpExecArray | null;
  const n = norm(q);
  while ((m = re.exec(n))) {
    const dia = (m[1] ?? m[4] ?? "").padStart(2, "0");
    const mes = meses[m[2] ?? m[3] ?? ""];
    if (dia && mes) out.push(`2026-${mes}-${dia}`);
  }
  return out;
}

export class RulesProvider implements Provider {
  readonly nombre = "respaldo" as const;

  async elegirTool(
    pregunta: string,
    _tools: ToolSpec[],
    contexto?: Contexto
  ): Promise<ToolChoice | null> {
    const q = norm(pregunta);
    const fechas = extraerFechas(pregunta);

    // Comparar dos días.
    if (
      (q.includes("compar") || q.includes("versus") || q.includes(" vs")) &&
      fechas.length >= 2
    ) {
      return { tool: "compararDias", args: { diaA: fechas[0], diaB: fechas[1] } };
    }

    // Pico / punto más alto de un día.
    if ((q.includes("pico") || q.includes("mas alto") || q.includes("maximo") || q.includes("peak")) && fechas.length >= 1) {
      return { tool: "picoDelDia", args: { fecha: fechas[0] } };
    }

    // Cobertura / completitud / huecos.
    if (q.includes("cobertura") || q.includes("completitud") || q.includes("hueco") || q.includes("falta") || q.includes("datos")) {
      const r = rangoDe(fechas, contexto);
      if (r) return { tool: "cobertura", args: r };
    }

    // "Qué pasó" / resumen de un rango o día.
    if (q.includes("que paso") || q.includes("resumen") || q.includes("promedio") || q.includes("como estuvo") || q.includes("nivel")) {
      const r = rangoDe(fechas, contexto);
      if (r) return { tool: "resumenRango", args: r };
    }

    // Si solo hay una fecha y no casó nada, resumimos ese día.
    if (fechas.length >= 1) {
      const r = rangoDe([fechas[0]], contexto);
      if (r) return { tool: "resumenRango", args: r };
    }

    return null; // no se pudo enrutar → el handler responde "no puedo con esto".
  }

  async redactar(_pregunta: string, run: ToolRun): Promise<string> {
    const r = run.result as Record<string, unknown>;
    switch (run.tool) {
      case "picoDelDia": {
        const ts = Number(r.ts);
        const valor = Number(r.valor);
        return `El pico del ${run.args.fecha} fue ${fmt(valor)} (índice de tiendas visibles), alcanzado a las ${hora(ts)}.`;
      }
      case "compararDias": {
        const d = Number(r.deltaPct);
        const signo = d >= 0 ? "más alto" : "más bajo";
        return `El ${r.diaB} estuvo ${Math.abs(d).toFixed(1)}% ${signo} que el ${r.diaA} en nivel del índice de tiendas visibles.`;
      }
      case "cobertura": {
        const pct = Number(r.cobertura);
        return `La cobertura (intervalos con dato esperado) en ese rango fue ${pct.toFixed(1)}%.`;
      }
      case "resumenRango": {
        const pico = Number(r.pico);
        const prom = Number(r.promedio);
        const cob = Number(r.cobertura);
        return `En ese rango el índice de tiendas visibles promedió ${fmt(prom)}, con un pico de ${fmt(pico)} a las ${r.horaPico}. Cobertura: ${cob.toFixed(1)}%.`;
      }
      default:
        return "No tengo una redacción para esa herramienta.";
    }
  }
}

// Deriva un rango ISO de 1 día, de 2 fechas, o del rango visible del dashboard.
function rangoDe(
  fechas: string[],
  contexto?: Contexto
): { desde: string; hasta: string } | null {
  if (fechas.length >= 2) {
    return { desde: `${fechas[0]}T00:00:00-05:00`, hasta: `${fechas[1]}T23:59:59-05:00` };
  }
  if (fechas.length === 1) {
    return { desde: `${fechas[0]}T00:00:00-05:00`, hasta: `${fechas[0]}T23:59:59-05:00` };
  }
  if (contexto?.rangoVisible) {
    return { desde: contexto.rangoVisible.desde, hasta: contexto.rangoVisible.hasta };
  }
  return null;
}

function fmt(n: number): string {
  return new Intl.NumberFormat("es-CO").format(Math.round(n));
}

// Formatea epochMs como HH:MM en America/Bogota (fijo -05:00, sin DST en CO).
function hora(ts: number): string {
  const d = new Date(ts - 5 * 60 * 60 * 1000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}
