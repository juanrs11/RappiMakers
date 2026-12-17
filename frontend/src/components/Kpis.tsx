import type { Kpis } from "../lib/pure";
import { fmtNum } from "../lib/pure";

function pad(h: number) {
  return `${String(h).padStart(2, "0")}:00`;
}

export function KpisRow({ k }: { k: Kpis }) {
  const items = [
    { label: "Pico del rango", valor: fmtNum(k.pico?.valor ?? null), sub: "índice máximo" },
    { label: "Promedio", valor: fmtNum(k.promedio), sub: "excluye vaciados" },
    { label: "Hora pico", valor: k.horaPico == null ? "—" : pad(k.horaPico), sub: "hora Bogotá" },
    {
      label: "Cobertura de datos",
      valor: `${Math.round(k.cobertura * 100)}%`,
      sub: "intervalos con dato",
    },
  ];
  return (
    <div className="kpis">
      {items.map((it) => (
        <div className="kpi" key={it.label}>
          <div className="kpi-label">{it.label}</div>
          <div className="kpi-valor">{it.valor}</div>
          <div className="kpi-sub">{it.sub}</div>
        </div>
      ))}
    </div>
  );
}
