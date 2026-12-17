import { useEffect, useMemo, useRef, useState } from "react";
import { PulseChart } from "./components/PulseChart";
import { KpisRow } from "./components/Kpis";
import { Copilot } from "./components/Copilot";
import { GAPS, PASO_MS, QUALITY, resolucionPara, serie } from "./lib/data";
import { kpis, perfilTipico, filtrarRango } from "./lib/pure";
import { diasDisponibles, fmtFechaHora, partesBogota, rangoDelDia } from "./lib/time";
import { METRICA } from "./lib/metric";
import type { AccionVista, Contexto } from "./lib/chat";

const prefersReduced =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  const dias = useMemo(() => diasDisponibles(serie("1h")), []);
  // Día por defecto: el último día COMPLETO (mejor cobertura), no un día parcial.
  const diaInicial = useMemo(() => {
    let mejor = dias[dias.length - 1] ?? "";
    let mejorCob = -1;
    for (const d of dias) {
      const [de, ha] = rangoDelDia(d);
      const c = kpis(serie("1h"), de, ha, PASO_MS["1h"], GAPS).cobertura;
      if (c >= mejorCob && c >= 0.6) {
        mejorCob = c;
        mejor = d;
      }
    }
    return mejor;
  }, [dias]);
  const [diaSel, setDiaSel] = useState<string>(diaInicial);
  const [resaltar, setResaltar] = useState<[number, number] | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // modo guardia (P1)
  const [guardia, setGuardia] = useState(false);
  const [cabezal, setCabezal] = useState<number | null>(null);
  const [velocidad, setVelocidad] = useState(1);
  const rafRef = useRef<number | null>(null);

  const [desde, hasta] = rangoDelDia(diaSel);
  const res = resolucionPara(desde, hasta);
  const serieRes = serie(res);
  const enRango = useMemo(() => filtrarRango(serieRes, desde, hasta), [serieRes, desde, hasta]);

  const k = useMemo(() => kpis(serieRes, desde, hasta, PASO_MS[res], GAPS), [serieRes, desde, hasta, res]);

  const diaSemana = useMemo(() => partesBogota(desde + 43_200_000).diaSemana, [desde]);
  const banda = useMemo(() => perfilTipico(serie("1h"), diaSemana, GAPS), [diaSemana]);

  // Indicadores derivados (de datos ya calculados, sin tocar backend):
  // - valle: mínimo del día excluyendo vaciados (mismo criterio que el promedio).
  // - deltaTipico: promedio del día vs. mediana diaria típica del mismo día de semana.
  const extra = useMemo(() => {
    let valle: { ts: number; valor: number } | null = null;
    for (const [ts, v] of enRango) {
      if (!valle || v < valle.valor) valle = { ts, valor: v };
    }
    // ¿Cuántos días del mismo día de semana hay en la muestra? Si solo hay uno
    // (el actual), el "típico" se compara consigo mismo y daría 0% engañoso.
    const mismosDias = dias.filter((d) => partesBogota(rangoDelDia(d)[0] + 43_200_000).diaSemana === diaSemana).length;
    const medianas = banda.map((b) => b.mediana).filter((m) => m > 0);
    const tipicoDiario = medianas.length ? medianas.reduce((a, b) => a + b, 0) / medianas.length : null;
    const deltaTipico =
      mismosDias >= 2 && tipicoDiario && tipicoDiario > 0 && k.promedio != null
        ? ((k.promedio - tipicoDiario) / tipicoDiario) * 100
        : null;
    const amplitud = k.pico && valle ? k.pico.valor - valle.valor : null;
    return { valle, deltaTipico, amplitud };
  }, [enRango, banda, k, dias, diaSemana]);

  // modo guardia: barre el día en ~30s
  useEffect(() => {
    if (!guardia || !enRango.length) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setCabezal(null);
      return;
    }
    const dur = 30000 / velocidad;
    const t0 = performance.now();
    const loop = (now: number) => {
      const p = ((now - t0) % dur) / dur;
      setCabezal(desde + p * (hasta - desde));
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [guardia, velocidad, desde, hasta, enRango.length]);

  function aplicarAccion(a: AccionVista) {
    if (a.tipo === "irADia" && typeof a.payload.fecha === "string") {
      setDiaSel(a.payload.fecha);
      setResaltar(null);
      setBanner(`El copiloto movió el tablero al ${a.payload.fecha}`);
    } else if (a.tipo === "filtrarRango" && typeof a.payload.desde === "string") {
      const d = new Date(a.payload.desde as string).getTime();
      const h = new Date(a.payload.hasta as string).getTime();
      setDiaSel(partesBogota(d).dia);
      setResaltar([d, h]);
      setBanner(`El copiloto resaltó ${fmtFechaHora(d)} – ${fmtFechaHora(h)}`);
    } else if (a.tipo === "resaltarAnomalia") {
      const d = new Date(a.payload.inicio as string).getTime();
      const h = d + (Number(a.payload.duracionMin ?? 30) * 60000);
      setDiaSel(partesBogota(d).dia);
      setResaltar([d, h]);
      setBanner(`El copiloto resaltó una caída desde ${fmtFechaHora(d)}`);
    }
  }

  const contexto: Contexto = {
    rangoVisible: { desde: new Date(desde).toISOString(), hasta: new Date(hasta).toISOString() },
  };

  const idxDia = dias.indexOf(diaSel);

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="brand-dot" aria-hidden />
          <div>
            <h1>Pulso</h1>
            <p>Cómo respira la disponibilidad de tiendas a lo largo del día.</p>
          </div>
        </div>
        <div className="controles">
          <button
            className="nav"
            onClick={() => idxDia > 0 && setDiaSel(dias[idxDia - 1])}
            disabled={idxDia <= 0}
            aria-label="Día anterior"
          >
            ‹
          </button>
          <label className="sr-only" htmlFor="dia">
            Día a revisar
          </label>
          <select
            id="dia"
            value={diaSel}
            onChange={(e) => {
              setDiaSel(e.target.value);
              setResaltar(null);
              setBanner(null);
            }}
          >
            {dias.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            className="nav"
            onClick={() => idxDia < dias.length - 1 && setDiaSel(dias[idxDia + 1])}
            disabled={idxDia >= dias.length - 1}
            aria-label="Día siguiente"
          >
            ›
          </button>
        </div>
      </header>

      <main className="grid">
        <section className="panel pulso-panel">
          <div className="pulso-head">
            <div>
              <h2>El pulso del {diaSel}</h2>
              <p className="aclaracion">{METRICA.aclaracion}</p>
            </div>
            <div className="guardia-ctrl">
              <button
                className={`guardia-btn ${guardia ? "on" : ""}`}
                onClick={() => setGuardia((g) => !g)}
                aria-pressed={guardia}
              >
                {guardia ? "⏸ Pausar guardia" : "▶ Modo guardia"}
              </button>
              {guardia && (
                <select
                  value={velocidad}
                  onChange={(e) => setVelocidad(Number(e.target.value))}
                  aria-label="Velocidad de reproducción"
                >
                  <option value={0.5}>0.5×</option>
                  <option value={1}>1×</option>
                  <option value={2}>2×</option>
                </select>
              )}
            </div>
          </div>

          {banner && (
            <div className="banner" role="status">
              {banner}
              <button onClick={() => { setBanner(null); setResaltar(null); }} aria-label="Quitar resaltado">
                ✕
              </button>
            </div>
          )}

          {enRango.length === 0 ? (
            <div className="vacio">No hay datos en este rango. Prueba otro día.</div>
          ) : (
            <PulseChart
              serie={enRango}
              pasoMs={PASO_MS[res]}
              desdeMs={desde}
              hastaMs={hasta}
              gaps={GAPS}
              banda={banda}
              picoTs={k.pico?.ts ?? null}
              resaltar={resaltar}
              cabezal={cabezal}
              reducedMotion={!!prefersReduced}
            />
          )}

          <div className="leyenda">
            <span><i className="sw sw-traza" /> índice (ventana móvil 5 min)</span>
            <span><i className="sw sw-banda" /> banda típica del mismo día de semana</span>
            <span><i className="sw sw-hueco" /> sin señal (hueco, no se interpola)</span>
          </div>

          <KpisRow k={k} extra={extra} />
        </section>

        <Copilot contexto={contexto} onAccion={aplicarAccion} />
      </main>

      <footer className="pie">
        <span>
          {QUALITY.files} archivos · {new Intl.NumberFormat("es-CO").format(QUALITY.points)} puntos ·{" "}
          {QUALITY.gaps.length} huecos detectados · hora Bogotá
        </span>
      </footer>
    </div>
  );
}
