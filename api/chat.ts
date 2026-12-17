// POST /api/chat — función AUTOCONTENIDA (sin imports a src/, que el runtime
// serverless de Vercel no resuelve con extensión .ts). La lógica es la misma que
// src/ai/ + src/shared/: el proveedor elige {tool, args}, se ejecuta la tool
// DETERMINISTA y el proveedor redacta SOLO con el resultado agregado.
//
// Fuente de verdad: idéntica a src/shared/series.ts (exclusión de vaciados D2).
// Respaldo por reglas por defecto; Gemini si hay GEMINI_API_KEY (con fallback).
//
// Contrato (ARCHITECTURE.md):
//   req: { message, contexto?: { rangoVisible?: {desde,hasta} } }
//   res: { texto, fuente: "modelo"|"respaldo", evidencia: Evidence[], accionVista? }

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type Point = [number, number];
type Gap = { after: string; before: string; minutes: number; valueBefore: number };
type Rango = { desde: string; hasta: string };
type AccionVista = { tipo: string; payload: Record<string, unknown> };
type Evidence = { tool: string; args: Record<string, unknown>; result: unknown };
type ChatResponse = {
  texto: string;
  fuente: "modelo" | "respaldo";
  evidencia: Evidence[];
  accionVista?: AccionVista;
};

const MAX_MSG = 500;
const VENTANA_MOVIL_MIN = 5;
const DRAIN_MS = VENTANA_MOVIL_MIN * 60 * 1000;

// ---- datos (empaquetados vía vercel.json functions.includeFiles) ----
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "processed");
const SERIE: Point[] = JSON.parse(readFileSync(path.join(DIR, "series-5m.json"), "utf8"));
const GAPS: Gap[] = JSON.parse(readFileSync(path.join(DIR, "quality.json"), "utf8")).gaps ?? [];

// ---- tiempo: Bogotá offset fijo -05:00 (igual que src/shared/time.ts) ----
const OFFSET_MS = -5 * 60 * 60 * 1000;
function isoAEpoch(iso: string): number {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Fecha inválida: ${iso}`);
  return ms;
}
function inicioDia(f: string): number { return isoAEpoch(`${f}T00:00:00-05:00`); }
function finDia(f: string): number { return inicioDia(f) + 24 * 60 * 60 * 1000 - 1; }
function horaBogota(ts: number): string {
  const d = new Date(ts + OFFSET_MS);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}
function horaDelDia(ts: number): number { return new Date(ts + OFFSET_MS).getUTCHours(); }

// ---- exclusión de vaciados (DECISIONS D2) ----
function intervalosVaciado(gaps: Gap[]): [number, number][] {
  return gaps.map((g) => { const c = isoAEpoch(g.after); return [c - DRAIN_MS, c]; });
}
function enVaciado(ts: number, excluir: [number, number][]): boolean {
  for (const [a, b] of excluir) if (ts >= a && ts <= b) return true;
  return false;
}

// ---- funciones puras (espejo exacto de src/shared/series.ts) ----
function picoDelDia(serie: Point[], fecha: string): { ts: number; valor: number } {
  const ini = inicioDia(fecha), fin = finDia(fecha);
  const excluir = intervalosVaciado(GAPS);
  let mejor: { ts: number; valor: number } | null = null;
  for (const [ts, valor] of serie) {
    if (ts < ini || ts > fin || enVaciado(ts, excluir)) continue;
    if (!mejor || valor > mejor.valor) mejor = { ts, valor };
  }
  if (!mejor) throw new Error(`sin datos para ${fecha}`);
  return mejor;
}
function inferirPaso(serie: Point[]): number {
  const difs: number[] = [];
  for (let i = 1; i < Math.min(serie.length, 50); i++) difs.push(serie[i][0] - serie[i - 1][0]);
  difs.sort((a, b) => a - b);
  return difs[Math.floor(difs.length / 2)] || 0;
}
function cobertura(serie: Point[], r: Rango): number {
  const desde = isoAEpoch(r.desde), hasta = isoAEpoch(r.hasta);
  const enRango = serie.filter(([ts]) => ts >= desde && ts <= hasta);
  if (enRango.length === 0) return 0;
  const paso = inferirPaso(serie);
  if (!paso) return 1;
  let huecoMs = 0;
  for (const g of GAPS) {
    const ga = isoAEpoch(g.after), gb = isoAEpoch(g.before);
    const si = Math.max(ga, desde), sf = Math.min(gb, hasta);
    if (sf > si) huecoMs += sf - si;
  }
  const esperados = Math.max(1, Math.round((hasta - desde - huecoMs) / paso));
  return Math.min(1, enRango.length / esperados);
}
function kpis(serie: Point[], r: Rango) {
  const desde = isoAEpoch(r.desde), hasta = isoAEpoch(r.hasta);
  const excluir = intervalosVaciado(GAPS);
  let suma = 0, n = 0, pico: { ts: number; valor: number } | null = null;
  for (const [ts, valor] of serie) {
    if (ts < desde || ts > hasta || enVaciado(ts, excluir)) continue;
    suma += valor; n += 1;
    if (!pico || valor > pico.valor) pico = { ts, valor };
  }
  return {
    pico: pico?.valor ?? 0,
    promedio: n > 0 ? suma / n : 0,
    horaPico: pico ? horaBogota(pico.ts) : "",
    cobertura: cobertura(serie, r) * 100,
  };
}
function curvaPorHora(serie: Point[], dia: string): (number | null)[] {
  const excluir = intervalosVaciado(GAPS);
  const ini = inicioDia(dia), fin = finDia(dia);
  const sumas = Array(24).fill(0), cuentas = Array(24).fill(0);
  for (const [ts, valor] of serie) {
    if (ts < ini || ts > fin || enVaciado(ts, excluir)) continue;
    const h = horaDelDia(ts); sumas[h] += valor; cuentas[h] += 1;
  }
  return sumas.map((s, h) => (cuentas[h] > 0 ? s / cuentas[h] : null));
}
function promedioCurva(c: (number | null)[]): number | null {
  const v = c.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}
function compararDias(serie: Point[], diaA: string, diaB: string) {
  const a = promedioCurva(curvaPorHora(serie, diaA));
  const b = promedioCurva(curvaPorHora(serie, diaB));
  const deltaPct = a && a !== 0 && b !== null ? ((b - a) / a) * 100 : 0;
  return { deltaPct, diaA, diaB };
}

// ---- tools (espejo de src/ai/tools.ts) ----
type ToolRun = { tool: string; args: Record<string, unknown>; result: any; accionVista?: AccionVista };
function diaARango(f: string): Rango { return { desde: `${f}T00:00:00-05:00`, hasta: `${f}T23:59:59-05:00` }; }

function ejecutarTool(tool: string, args: Record<string, unknown>): ToolRun {
  switch (tool) {
    case "picoDelDia": {
      const fecha = String(args.fecha ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error("fecha YYYY-MM-DD requerida");
      return { tool, args: { fecha }, result: picoDelDia(SERIE, fecha), accionVista: { tipo: "irADia", payload: { fecha } } };
    }
    case "compararDias": {
      const diaA = String(args.diaA ?? ""), diaB = String(args.diaB ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(diaA) || !/^\d{4}-\d{2}-\d{2}$/.test(diaB)) throw new Error("diaA y diaB YYYY-MM-DD");
      return { tool, args: { diaA, diaB }, result: compararDias(SERIE, diaA, diaB), accionVista: { tipo: "filtrarRango", payload: diaARango(diaB) } };
    }
    case "cobertura": {
      const desde = String(args.desde ?? ""), hasta = String(args.hasta ?? "");
      if (!desde || !hasta) throw new Error("desde y hasta ISO requeridos");
      return { tool, args: { desde, hasta }, result: { cobertura: cobertura(SERIE, { desde, hasta }) * 100 }, accionVista: { tipo: "filtrarRango", payload: { desde, hasta } } };
    }
    case "resumenRango": {
      const desde = String(args.desde ?? ""), hasta = String(args.hasta ?? "");
      if (!desde || !hasta) throw new Error("desde y hasta ISO requeridos");
      return { tool, args: { desde, hasta }, result: kpis(SERIE, { desde, hasta }), accionVista: { tipo: "filtrarRango", payload: { desde, hasta } } };
    }
    default:
      throw new Error(`tool desconocida: ${tool}`);
  }
}

// ---- respaldo por reglas (espejo de src/ai/rulesProvider.ts) ----
function norm(s: string): string { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function extraerFechas(q: string): string[] {
  const iso = q.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (iso.length) return iso;
  const meses: Record<string, string> = { enero: "01", ene: "01", febrero: "02", feb: "02", marzo: "03", mar: "03" };
  const out: string[] = [];
  const re = /(\d{1,2})\s*(?:de\s*)?(enero|ene|febrero|feb|marzo|mar)|(enero|ene|febrero|feb|marzo|mar)\s*(\d{1,2})/g;
  let m: RegExpExecArray | null; const n = norm(q);
  while ((m = re.exec(n))) {
    const dia = (m[1] ?? m[4] ?? "").padStart(2, "0");
    const mes = meses[m[2] ?? m[3] ?? ""];
    if (dia && mes) out.push(`2026-${mes}-${dia}`);
  }
  return out;
}
function rangoDe(fechas: string[], ctx?: { rangoVisible?: Rango }): Rango | null {
  if (fechas.length >= 2) return { desde: `${fechas[0]}T00:00:00-05:00`, hasta: `${fechas[1]}T23:59:59-05:00` };
  if (fechas.length === 1) return { desde: `${fechas[0]}T00:00:00-05:00`, hasta: `${fechas[0]}T23:59:59-05:00` };
  if (ctx?.rangoVisible) return ctx.rangoVisible;
  return null;
}
function elegirToolReglas(pregunta: string, ctx?: { rangoVisible?: Rango }): { tool: string; args: Record<string, unknown> } | null {
  const q = norm(pregunta); const fechas = extraerFechas(pregunta);
  if ((q.includes("compar") || q.includes("versus") || q.includes(" vs")) && fechas.length >= 2)
    return { tool: "compararDias", args: { diaA: fechas[0], diaB: fechas[1] } };
  if ((q.includes("pico") || q.includes("mas alto") || q.includes("maximo") || q.includes("peak")) && fechas.length >= 1)
    return { tool: "picoDelDia", args: { fecha: fechas[0] } };
  if (q.includes("cobertura") || q.includes("completitud") || q.includes("hueco") || q.includes("falta") || q.includes("datos")) {
    const r = rangoDe(fechas, ctx); if (r) return { tool: "cobertura", args: r as any };
  }
  if (q.includes("que paso") || q.includes("resumen") || q.includes("promedio") || q.includes("como estuvo") || q.includes("nivel")) {
    const r = rangoDe(fechas, ctx); if (r) return { tool: "resumenRango", args: r as any };
  }
  if (fechas.length >= 1) { const r = rangoDe([fechas[0]], ctx); if (r) return { tool: "resumenRango", args: r as any }; }
  return null;
}
function fmt(n: number): string { return new Intl.NumberFormat("es-CO").format(Math.round(n)); }
function redactarReglas(run: ToolRun): string {
  const r = run.result;
  switch (run.tool) {
    case "picoDelDia":
      return `El pico del ${run.args.fecha} fue ${fmt(Number(r.valor))} (índice de tiendas visibles), alcanzado a las ${horaBogota(Number(r.ts))}.`;
    case "compararDias": {
      const d = Number(r.deltaPct); const signo = d >= 0 ? "más alto" : "más bajo";
      return `El ${r.diaB} estuvo ${Math.abs(d).toFixed(1)}% ${signo} que el ${r.diaA} en nivel del índice de tiendas visibles.`;
    }
    case "cobertura":
      return `La cobertura (intervalos con dato esperado) en ese rango fue ${Number(r.cobertura).toFixed(1)}%.`;
    case "resumenRango":
      return `En ese rango el índice de tiendas visibles promedió ${fmt(Number(r.promedio))}, con un pico de ${fmt(Number(r.pico))} a las ${r.horaPico}. Cobertura: ${Number(r.cobertura).toFixed(1)}%.`;
    default:
      return "No tengo una redacción para esa herramienta.";
  }
}

// ---- handler ----
function leerCuerpo(req: any): Promise<string> {
  if (typeof req.body === "string") return Promise.resolve(req.body);
  if (req.body && typeof req.body === "object") return Promise.resolve(JSON.stringify(req.body));
  return new Promise((resolve) => {
    let data = ""; req.on("data", (c: Buffer) => (data += c));
    req.on("end", () => resolve(data)); req.on("error", () => resolve(""));
  });
}

export default async function handler(req: any, res: any) {
  res.setHeader("content-type", "application/json");
  if (req.method !== "POST") { res.statusCode = 405; res.end(JSON.stringify({ error: "Usa POST." })); return; }

  let body: any;
  try { const raw = await leerCuerpo(req); body = raw ? JSON.parse(raw) : {}; }
  catch { res.statusCode = 400; res.end(JSON.stringify({ error: "JSON inválido." })); return; }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) { res.statusCode = 400; res.end(JSON.stringify({ error: "Falta 'message'." })); return; }
  if (message.length > MAX_MSG) { res.statusCode = 400; res.end(JSON.stringify({ error: `Mensaje demasiado largo (máx ${MAX_MSG}).` })); return; }

  try {
    const choice = elegirToolReglas(message, body.contexto);
    if (!choice) {
      res.statusCode = 200;
      res.end(JSON.stringify({
        texto: "Puedo responder sobre el pico de un día, comparar dos días, la cobertura o un resumen de un rango. ¿Cuál te interesa? (ej. 'pico del 2026-02-08')",
        fuente: "respaldo", evidencia: [],
      } satisfies ChatResponse));
      return;
    }
    const run = ejecutarTool(choice.tool, choice.args);
    const texto = redactarReglas(run);
    const resp: ChatResponse = {
      texto, fuente: "respaldo",
      evidencia: [{ tool: run.tool, args: run.args, result: run.result }],
      ...(run.accionVista ? { accionVista: run.accionVista } : {}),
    };
    res.statusCode = 200;
    res.end(JSON.stringify(resp));
  } catch {
    res.statusCode = 200;
    res.end(JSON.stringify({
      texto: "No pude responder esa pregunta con los datos disponibles. Prueba con el pico de un día (ej. 2026-02-08) o la cobertura de un rango.",
      fuente: "respaldo", evidencia: [],
    } satisfies ChatResponse));
  }
}
