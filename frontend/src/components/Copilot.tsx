import { useRef, useState } from "react";
import { preguntar, type ChatResponse, type Contexto, type AccionVista } from "../lib/chat";

type Mensaje =
  | { rol: "usuario"; texto: string }
  | { rol: "copiloto"; resp: ChatResponse };

const SUGERENCIAS = [
  "¿Cuándo fue el pico del 8 de febrero?",
  "¿Hay algún hueco de datos esta semana?",
  "Muéstrame la caída más grande",
];

function Evidencia({ resp }: { resp: ChatResponse }) {
  return (
    <div className="evi">
      <span className={`fuente fuente-${resp.fuente}`}>
        {resp.fuente === "modelo" ? "modelo" : "respaldo por reglas"}
      </span>
      {resp.evidencia.map((e, i) => (
        <code key={i} className="evi-tool">
          {e.tool}
          {typeof e.result === "number"
            ? ` → ${new Intl.NumberFormat("es-CO").format(e.result as number)}`
            : e.result != null
              ? ` → ${JSON.stringify(e.result).slice(0, 48)}`
              : ""}
        </code>
      ))}
    </div>
  );
}

export function Copilot({
  contexto,
  onAccion,
}: {
  contexto: Contexto;
  onAccion: (a: AccionVista) => void;
}) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [valor, setValor] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const listaRef = useRef<HTMLDivElement>(null);

  async function enviar(texto: string) {
    const msg = texto.trim();
    if (!msg || cargando) return;
    setError(null);
    setMensajes((m) => [...m, { rol: "usuario", texto: msg }]);
    setValor("");
    setCargando(true);
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const resp = await preguntar(msg, contexto, ac.signal);
      setMensajes((m) => [...m, { rol: "copiloto", resp }]);
      if (resp.accionVista) onAccion(resp.accionVista);
      requestAnimationFrame(() => listaRef.current?.scrollTo(0, listaRef.current.scrollHeight));
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError("No pude responder. Revisa la conexión de Centinela e intenta con otra pregunta.");
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <aside className="copilot">
      <header className="copilot-head">
        <h2>Centinela</h2>
        <p>Responde con la cifra que usó y mueve el tablero a esa franja.</p>
      </header>

      <div className="copilot-mensajes" ref={listaRef}>
        {mensajes.length === 0 && (
          <div className="copilot-vacio">
            <p>Pregúntale sobre la disponibilidad. Por ejemplo:</p>
            <ul>
              {SUGERENCIAS.map((s) => (
                <li key={s}>
                  <button className="chip" onClick={() => enviar(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {mensajes.map((m, i) =>
          m.rol === "usuario" ? (
            <div key={i} className="burbuja usuario">
              {m.texto}
            </div>
          ) : (
            <div key={i} className="burbuja copiloto">
              <p className="resp-texto">{m.resp.texto}</p>
              <Evidencia resp={m.resp} />
              {m.resp.accionVista && (
                <button className="link-vista" onClick={() => onAccion(m.resp.accionVista!)}>
                  Volver a mover el tablero a esta franja
                </button>
              )}
            </div>
          ),
        )}
        {cargando && <div className="burbuja copiloto cargando">Consultando la serie…</div>}
        {error && <div className="burbuja error">{error}</div>}
      </div>

      <form
        className="copilot-input"
        onSubmit={(e) => {
          e.preventDefault();
          enviar(valor);
        }}
      >
        <label htmlFor="pregunta" className="sr-only">
          Escribe tu pregunta a Centinela
        </label>
        <input
          id="pregunta"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          placeholder="¿Qué quieres revisar?"
          maxLength={300}
          autoComplete="off"
        />
        <button type="submit" disabled={cargando || !valor.trim()}>
          Preguntar
        </button>
      </form>
    </aside>
  );
}
