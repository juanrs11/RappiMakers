# Pulso — disponibilidad de tiendas + copiloto semántico

RappiMakers 2026. **Pulso** muestra cómo "respira" la disponibilidad de tiendas a lo largo del día, con un copiloto que responde preguntas **moviendo el propio dashboard** y **citando la cifra exacta** que usó.

## Qué hace
- **Dashboard**: serie temporal por día con filtro de fechas, huecos dibujados como cortes (nunca interpolados), banda de normalidad y 4 KPIs: pico, promedio, hora pico y cobertura de datos.
- **Copiloto**: responde en lenguaje natural usando **herramientas deterministas**. El modelo elige la herramienta y redacta; **nunca calcula ni inventa cifras**. Cada respuesta muestra su **fuente** (modelo o respaldo por reglas) y su **evidencia** (herramienta + cifra). Si procede, mueve la vista del dashboard.
- **Modo guardia**: reproduce un día en ~30 s sobre la banda de normalidad, con play/pausa y velocidad.

## Qué son los datos (honestidad)
Métrica `synthetic_monitoring_visible_stores`: un **índice de tiendas visibles** acumulado en una **ventana móvil de 5 minutos**, muestreado cada 10 s (GMT-05). **No** es el número de tiendas de Rappi ni un conteo de cambios online/offline. Los ~5 min de vaciado previos a cada hueco se excluyen de mínimos, promedios y anomalías. Ver `docs/DECISIONS.md` y `docs/EXPLAIN.md`.

## Cómo correr en local
```bash
# 1. Procesar datos (si cambian los CSV en data/raw/)
node .kiro/skills/data-pipeline/build-data.mjs data/raw data/processed

# 2. Instalar y verificar (desde la raíz)
npm install
npm run typecheck
npm run test:shared   # KPIs reales + demostración de exclusión de vaciados
npm run test:chat     # copiloto end-to-end (respaldo por reglas)

# 3. Dashboard en desarrollo
cd frontend && npm install && npm run dev   # http://localhost:3000
```

## Build y despliegue (Vercel)
`vercel.json` ya define `buildCommand` y `outputDirectory: frontend/dist`. El `/api/*` se sirve como funciones serverless. La app arranca **sin API key** (respaldo por reglas). Para activar el modelo real, define en Vercel:
- `GEMINI_API_KEY` — clave de Google Gemini
- `GEMINI_MODEL` — p.ej. `gemini-2.0-flash` (soporta function calling)

## Arquitectura
`src/shared/` (funciones puras, fuente de verdad) · `api/` (serverless, `api/chat.ts` delgado) · `src/ai/` (proveedor Gemini intercambiable + respaldo por reglas) · `frontend/` (React + SVG propio). Detalle en `docs/ARCHITECTURE.md`.
