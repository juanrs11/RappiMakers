import type { Kpis } from "../lib/pure";
import { fmtNum } from "../lib/pure";

function pad(h: number) {
  return `${String(h).padStart(2, "0")}:00`;
}

function hhmm(ts: number) {
  const d = new Date(ts - 5 * 3600_000);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export type KpiExtra = {
  valle: { ts: number; valor: number } | null;
  deltaTipico: number | null; // % promedio del día vs. típico del mismo día de semana
  amplitud: number | null; // pico - valle
};

export function KpisRow({ k, extra }: { k: Kpis; extra?: KpiExtra }) {
  const items = [
    { label: "Pico del rango", valor: fmtNum(k.pico?.valor ?? null), sub: "índice máximo" },
    {
      label: "Valle del rango",
      valor: fmtNum(extra?.valle?.valor ?? null),
      sub: extra?.valle ? `a las ${hhmm(extra.valle.ts)}` : "índice mínimo",
    },
    { label: "Promedio", valor: fmtNum(k.promedio), sub: "excluye vaciados" },
    { label: "Hora pico", valor: k.horaPico == null ? "—" : pad(k.horaPico), sub: "hora Bogotá" },
    {
      label: "Cobertura de datos",
      valor: `${Math.round(k.cobertura * 100)}%`,
      sub: "intervalos con dato",
    },
  ];

  const d = extra?.deltaTipico;
  const tono = d == null ? "" : d >= 0 ? "pos" : "neg";
  const flecha = d == null ? "" : d >= 0 ? "▲" : "▼";

  return (
    <div className="kpis">
      {items.map((it) => (
        <div className="kpi" key={it.label}>
          <div className="kpi-label">{it.label}</div>
          <div className="kpi-valor">{it.valor}</div>
          <div className="kpi-sub">{it.sub}</div>
        </div>
      ))}
      <div className="kpi" key="delta">
        <div className="kpi-label">vs. día típico</div>
        <div className={`kpi-valor delta ${tono}`}>
          {d == null ? "—" : `${flecha} ${Math.abs(d).toFixed(1)}%`}
        </div>
        <div className="kpi-sub">
          {d == null ? "día único en la muestra" : d >= 0 ? "sobre lo normal" : "bajo lo normal"}
        </div>
      </div>
    </div>
  );
}
