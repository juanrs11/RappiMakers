// Catálogo de herramientas deterministas que el proveedor puede elegir, y el
// ejecutor que las corre contra src/shared/. El proveedor NUNCA ejecuta ni
// calcula: solo decide {tool, args}. Aquí se ejecuta y se arma la evidencia.
import type {
  AccionVista,
  Point,
  Rango,
  SharedTools,
  ToolName,
  ToolRun,
  ToolSpec,
} from "./types.js";

// Catálogo con descripciones en lenguaje natural (lo ve el modelo o las reglas).
export const CATALOGO: ToolSpec[] = [
  {
    name: "picoDelDia",
    descripcion:
      "Momento y valor del punto más alto del índice de tiendas visibles en un día concreto (excluye vaciados y huecos).",
    args: { fecha: "fecha del día en formato YYYY-MM-DD" },
  },
  {
    name: "compararDias",
    descripcion:
      "Compara la forma del día entre dos fechas y da la diferencia porcentual de nivel entre ambas.",
    args: {
      diaA: "primera fecha YYYY-MM-DD",
      diaB: "segunda fecha YYYY-MM-DD",
    },
  },
  {
    name: "cobertura",
    descripcion:
      "Porcentaje de intervalos con dato esperado (completitud) dentro de un rango de fechas/horas.",
    args: { desde: "inicio ISO", hasta: "fin ISO" },
  },
  {
    name: "resumenRango",
    descripcion:
      "KPIs de un rango: pico, promedio, hora del pico y cobertura. Útil para 'qué pasó' en un intervalo.",
    args: { desde: "inicio ISO", hasta: "fin ISO" },
  },
];

// Deriva [desde, hasta] ISO de un día YYYY-MM-DD en America/Bogota (-05:00).
function diaARango(fecha: string): Rango {
  return { desde: `${fecha}T00:00:00-05:00`, hasta: `${fecha}T23:59:59-05:00` };
}

// Ejecuta una tool contra src/shared/ y arma el ToolRun con evidencia y acción de vista.
// Lanza Error si los args son inválidos (el handler decide cómo responder).
export function ejecutarTool(
  tool: ToolName,
  args: Record<string, unknown>,
  serie: Point[],
  shared: SharedTools
): ToolRun {
  switch (tool) {
    case "picoDelDia": {
      const fecha = String(args.fecha ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error("fecha YYYY-MM-DD requerida");
      const result = shared.picoDelDia(serie, fecha);
      const accionVista: AccionVista = { tipo: "irADia", payload: { fecha } };
      return { tool, args: { fecha }, result, accionVista };
    }
    case "compararDias": {
      const diaA = String(args.diaA ?? "");
      const diaB = String(args.diaB ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(diaA) || !/^\d{4}-\d{2}-\d{2}$/.test(diaB))
        throw new Error("diaA y diaB YYYY-MM-DD requeridos");
      const full = shared.compararDias(serie, diaA, diaB);
      // No devolvemos las curvas completas al proveedor (podrían ser grandes);
      // solo el agregado. Las curvas quedan para el dashboard vía accionVista.
      const result = { deltaPct: full.deltaPct, diaA, diaB };
      const accionVista: AccionVista = { tipo: "filtrarRango", payload: diaARango(diaB) };
      return { tool, args: { diaA, diaB }, result, accionVista };
    }
    case "cobertura": {
      const desde = String(args.desde ?? "");
      const hasta = String(args.hasta ?? "");
      if (!desde || !hasta) throw new Error("desde y hasta ISO requeridos");
      const pct = shared.cobertura(serie, { desde, hasta });
      const accionVista: AccionVista = { tipo: "filtrarRango", payload: { desde, hasta } };
      return { tool, args: { desde, hasta }, result: { cobertura: pct }, accionVista };
    }
    case "resumenRango": {
      const desde = String(args.desde ?? "");
      const hasta = String(args.hasta ?? "");
      if (!desde || !hasta) throw new Error("desde y hasta ISO requeridos");
      const k = shared.kpis(serie, { desde, hasta });
      const accionVista: AccionVista = { tipo: "filtrarRango", payload: { desde, hasta } };
      return { tool, args: { desde, hasta }, result: k, accionVista };
    }
    default: {
      const _exhaustive: never = tool;
      throw new Error(`tool desconocida: ${_exhaustive}`);
    }
  }
}
