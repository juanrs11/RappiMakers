import { useMemo, useRef, useState } from "react";
import type { Point, PerfilHora, Gap } from "../lib/pure";
import { segmentar } from "../lib/pure";
import { fmtHora, fmtFecha } from "../lib/time";

type Props = {
  serie: Point[];
  pasoMs: number;
  desdeMs: number;
  hastaMs: number;
  gaps?: Gap[];
  banda?: PerfilHora[] | null;
  picoTs?: number | null;
  resaltar?: [number, number] | null; // rango a resaltar (accionVista)
  cabezal?: number | null; // posición del "latido" en modo guardia (epochMs)
  reducedMotion: boolean;
};

const W = 1000;
const H = 360;
const PAD = { top: 24, right: 16, bottom: 28, left: 56 };

export function PulseChart({
  serie,
  pasoMs,
  desdeMs,
  hastaMs,
  gaps,
  banda,
  picoTs,
  resaltar,
  cabezal,
  reducedMotion,
}: Props) {
  const plot = useMemo(() => {
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const xs = (t: number) => PAD.left + ((t - desdeMs) / (hastaMs - desdeMs)) * innerW;

    let maxV = 1;
    for (const [, v] of serie) if (v > maxV) maxV = v;
    // incluir banda en el máximo
    if (banda) for (const b of banda) if (b.p75 > maxV) maxV = b.p75;
    const ys = (v: number) => PAD.top + innerH - (v / maxV) * innerH;

    const segs = segmentar(serie, pasoMs);
    const paths = segs.map((seg) =>
      seg.map(([t, v], i) => `${i === 0 ? "M" : "L"}${xs(t).toFixed(1)},${ys(v).toFixed(1)}`).join(" "),
    );

    // huecos: tomados de quality.json (fuente de verdad), recortados al rango visible.
    const huecos: { x1: number; x2: number }[] = [];
    if (gaps) {
      for (const g of gaps) {
        const gi = new Date(g.after).getTime();
        const gf = new Date(g.before).getTime();
        if (gf <= desdeMs || gi >= hastaMs) continue;
        const x1 = xs(Math.max(gi, desdeMs));
        const x2 = xs(Math.min(gf, hastaMs));
        if (x2 - x1 >= 1) huecos.push({ x1, x2 });
      }
    }

    // banda de normalidad como área (por hora, interpolada a x del día)
    let bandaPath = "";
    if (banda && banda.length) {
      const diaMs = 24 * 3600_000;
      const base = desdeMs;
      const bx = (hora: number) => xs(base + hora * 3600_000 + 1800_000);
      const dentroDia = hastaMs - desdeMs <= diaMs * 1.5;
      if (dentroDia) {
        const top = banda.map((b, i) => `${i === 0 ? "M" : "L"}${bx(b.hora).toFixed(1)},${ys(b.p75).toFixed(1)}`);
        const bot = [...banda].reverse().map((b) => `L${bx(b.hora).toFixed(1)},${ys(b.p25).toFixed(1)}`);
        bandaPath = `${top.join(" ")} ${bot.join(" ")} Z`;
      }
    }

    // ticks eje Y (4)
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: maxV * f, y: ys(maxV * f) }));
    // ticks eje X: según ancho, cada hora o cada día
    const span = hastaMs - desdeMs;
    const stepX = span <= 26 * 3600_000 ? 3 * 3600_000 : span <= 24 * 3600_000 * 4 ? 12 * 3600_000 : 24 * 3600_000;
    const xTicks: { x: number; label: string }[] = [];
    const first = Math.ceil(desdeMs / stepX) * stepX;
    for (let t = first; t <= hastaMs; t += stepX) {
      xTicks.push({ x: xs(t), label: span <= 24 * 3600_000 * 4 ? fmtHora(t) : fmtFecha(t) });
    }

    const picoXY = picoTs != null ? { x: xs(picoTs), y: ys(serie.find((p) => p[0] === picoTs)?.[1] ?? 0) } : null;
    const resaltarX = resaltar ? { x1: xs(resaltar[0]), x2: xs(resaltar[1]) } : null;
    const cabezalX = cabezal != null ? xs(cabezal) : null;

    // puntos con coordenadas, para el hover (buscar el más cercano en X)
    const pts = serie.map(([t, v]) => ({ t, v, x: xs(t), y: ys(v) }));

    return { paths, huecos, bandaPath, yTicks, xTicks, picoXY, resaltarX, cabezalX, innerH, pts };
  }, [serie, pasoMs, desdeMs, hastaMs, gaps, banda, picoTs, resaltar, cabezal]);

  // ---- hover: punto activo bajo el cursor ----
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hover, setHover] = useState<{ t: number; v: number; x: number; y: number } | null>(null);

  function alMover(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg || plot.pts.length === 0) return;
    const rect = svg.getBoundingClientRect();
    // el SVG se estira (preserveAspectRatio none): mapeamos px de pantalla a unidades del viewBox
    const xView = ((e.clientX - rect.left) / rect.width) * W;
    // punto más cercano en X
    let mejor = plot.pts[0];
    let mejorD = Infinity;
    for (const p of plot.pts) {
      const d = Math.abs(p.x - xView);
      if (d < mejorD) { mejorD = d; mejor = p; }
    }
    setHover(mejor);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="pulse"
      role="img"
      aria-label="Pulso de disponibilidad del rango seleccionado, con huecos sin señal marcados"
      preserveAspectRatio="none"
      onPointerMove={alMover}
      onPointerLeave={() => setHover(null)}
    >
      {/* rejilla Y */}
      {plot.yTicks.map((t, i) => (
        <g key={i}>
          <line x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} className="grid" />
          <text x={PAD.left - 8} y={t.y + 4} className="axis" textAnchor="end">
            {new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 }).format(t.v)}
          </text>
        </g>
      ))}
      {/* ticks X */}
      {plot.xTicks.map((t, i) => (
        <text key={i} x={t.x} y={H - 8} className="axis" textAnchor="middle">
          {t.label}
        </text>
      ))}

      {/* banda de normalidad */}
      {plot.bandaPath && <path d={plot.bandaPath} className="banda" />}

      {/* huecos: corte de señal (no se une la línea) */}
      {plot.huecos.map((h, i) => (
        <g key={i}>
          <rect x={h.x1} y={PAD.top} width={Math.max(2, h.x2 - h.x1)} height={plot.innerH} className="hueco" />
          {h.x2 - h.x1 > 40 && (
            <text x={(h.x1 + h.x2) / 2} y={PAD.top + plot.innerH / 2} className="hueco-txt" textAnchor="middle">
              sin señal
            </text>
          )}
        </g>
      ))}

      {/* resaltado de accionVista */}
      {plot.resaltarX && (
        <rect
          x={Math.min(plot.resaltarX.x1, plot.resaltarX.x2)}
          y={PAD.top}
          width={Math.abs(plot.resaltarX.x2 - plot.resaltarX.x1)}
          height={plot.innerH}
          className="resaltar"
        />
      )}

      {/* la traza del pulso, por segmentos */}
      {plot.paths.map((d, i) => (
        <path key={i} d={d} className={`traza ${reducedMotion ? "" : "traza-anim"}`} />
      ))}

      {/* marca del pico */}
      {plot.picoXY && (
        <>
          <line x1={plot.picoXY.x} x2={plot.picoXY.x} y1={PAD.top} y2={H - PAD.bottom} className="pico-line" />
          <circle cx={plot.picoXY.x} cy={plot.picoXY.y} r={4} className="pico-dot" />
        </>
      )}

      {/* cabezal del modo guardia */}
      {plot.cabezalX != null && (
        <line x1={plot.cabezalX} x2={plot.cabezalX} y1={PAD.top} y2={H - PAD.bottom} className="cabezal" />
      )}

      {/* hover: línea guía + punto + tooltip con el valor exacto */}
      {hover && (
        <g className="hover-g" pointerEvents="none">
          <line x1={hover.x} x2={hover.x} y1={PAD.top} y2={H - PAD.bottom} className="hover-line" />
          <circle cx={hover.x} cy={hover.y} r={4.5} className="hover-dot" />
          {(() => {
            const bw = 150;
            const bh = 46;
            const bx = Math.min(Math.max(hover.x - bw / 2, PAD.left), W - PAD.right - bw);
            const by = Math.max(hover.y - bh - 12, PAD.top + 2);
            const valor = new Intl.NumberFormat("es-CO").format(Math.round(hover.v));
            return (
              <g transform={`translate(${bx}, ${by})`}>
                <rect width={bw} height={bh} rx={6} className="hover-box" />
                <text x={10} y={18} className="hover-hora">{fmtHora(hover.t)}</text>
                <text x={10} y={36} className="hover-val">{valor}</text>
              </g>
            );
          })()}
        </g>
      )}
    </svg>
  );
}
