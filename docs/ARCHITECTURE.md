# Arquitectura — Pulso

## Stack
- Frontend: Vite + React + TypeScript (`frontend/`, su propio package.json). Gráficos: SVG propio o librería ligera sin CDN.
- API: funciones serverless de Vercel (`api/`). `api/chat.ts` = wrapper delgado que importa de `src/ai/`.
- IA: `src/ai/` capa de proveedor intercambiable (Gemini) + respaldo por reglas.
- Shared: `src/shared/` tipos + funciones puras deterministas. Dashboard y chat usan las MISMAS funciones → misma cifra.
- Datos: `data/processed/*.json` (ya generados). Deploy en Vercel.

## Propiedad de carpetas (sin solapamiento de escritura)
- `frontend/**` → **designer**
- `api/**` → **fullstack**
- `src/shared/**` → **fullstack**
- `src/ai/**` → **ai-engineer**
- `data/**`, `vercel.json`, `tsconfig*.json`, `.env.example`, root `package.json` → **fullstack**
- `docs/**`, `PLAN.md`, `README.md` → **orchestrator**

## Datos procesados (fuente de verdad)
`data/processed/`:
- `series-10s.json`, `series-1m.json`, `series-5m.json`, `series-1h.json`: array de `[epochMs, valor]`. En agregadas, valor = promedio del intervalo.
- `quality.json`: `{ files, points, conflicts, from, to, gaps[] }`. Cada gap: `{ after, before, minutes, valueBefore }`.
- Zona horaria de presentación: **America/Bogota** (fija, no depende del navegador).

## Reglas de datos (ver DECISIONS D1/D2)
- Excluir los ~5 min de vaciado previos a cada hueco de mínimos/promedios/anomalías.
- No rellenar huecos con ceros ni unir la línea a través de ellos (los huecos se dibujan como corte).
- Índice de tiendas visibles (ventana móvil 5 min). Nunca "número de tiendas".

## Contrato de funciones puras — `src/shared/` (las escribe fullstack)
Tipos:
```ts
type Point = [number, number];            // [epochMs, valor]
type Gap = { after: string; before: string; minutes: number; valueBefore: number };
type Evidence = { tool: string; args: Record<string,unknown>; result: unknown };
```
Funciones (deterministas, puras, sin red):
- `valorEn(serie, fechaHoraISO): { ts, valor } | null`
- `picoDelDia(serie, fechaYYYYMMDD): { ts, valor }` (excluye vaciados/huecos)
- `kpis(serie, rango): { pico, promedio, horaPico, cobertura }` (cobertura = % de intervalos con dato esperado)
- `compararDias(serie, diaA, diaB): { curvaA, curvaB, deltaPct }`
- `perfilTipico(serie, diaSemana): { porHora: {mediana, p25, p75}[] }`  // banda de normalidad
- `detectarAnomalias(serie, rango, perfil): { inicio, profundidad, duracion, recuperacion }[]`  // fuera de banda >10 min
- `cobertura(serie, rango): number`
- `filtrarRango(serie, desdeISO, hastaISO): Point[]`
Todas reciben la serie como parámetro (cargada por quien llame) para que cliente y API usen la misma lógica.

## Contrato de chat — `src/ai/` (ai-engineer) + `api/chat.ts` (fullstack)
Request: `POST /api/chat { message: string, contexto?: { rangoVisible?: {desde,hasta} } }`
Response:
```ts
{
  texto: string;                 // redacción
  fuente: "modelo" | "respaldo"; // honestidad: de dónde salió
  evidencia: Evidence[];         // tool + args + result agregado usado
  accionVista?: {                // opcional: mueve el dashboard
    tipo: "filtrarRango" | "irADia" | "resaltarAnomalia";
    payload: Record<string, unknown>;
  };
}
```
- El modelo SOLO elige herramienta y redacta. Los números salen de `src/shared/`.
- Al modelo solo se le envían la pregunta + resultados agregados de las tools (nunca CSV crudos).
- Sin key → `fuente: "respaldo"`, enrutado por reglas (keywords → tool). Con key → Gemini function calling.
- Cada respuesta en la UI muestra `fuente` y la `evidencia`.

## Gemini (a verificar en docs oficiales por ai-engineer)
`GEMINI_API_KEY`, `GEMINI_MODEL` por env. Modelo del plan gratuito con function calling. Timeout + límite de entrada + fallback a respaldo por reglas.
