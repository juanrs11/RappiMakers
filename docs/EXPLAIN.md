# EXPLAIN — Pulso, explicado para un equipo tech

> Documento vivo. Lenguaje para defender el producto ante operaciones y tech de Rappi.

## Qué es Pulso
Una web que muestra cómo "respira" la disponibilidad de tiendas a lo largo del día, con un copiloto que responde preguntas moviendo el propio dashboard y citando la cifra exacta que usó.

## Qué son (y qué no son) los datos
- Métrica `synthetic_monitoring_visible_stores`: **índice de tiendas visibles**, acumulado en una **ventana móvil de 5 minutos**, muestreado cada 10 s (GMT-05).
- NO es el número de tiendas de Rappi, ni un conteo de cambios online/offline.
- Validación de la hipótesis: antes de cada corte nocturno el valor cae linealmente hacia ~0 en ~5 min (así se vacía una suma móvil al dejar de entrar datos). Ver DECISIONS D2.
- Por eso los ~5 min de vaciado antes de cada hueco se excluyen de mínimos, promedios y anomalías; y los huecos no se rellenan ni se cruzan con la línea.

## Arquitectura en una frase
Dashboard y chatbot calculan con **las mismas funciones puras** de `src/shared/`, así que siempre dan la misma cifra. El modelo elige la herramienta y redacta; nunca calcula.

## (se completa con los reportes de los especialistas)
### Pipeline de datos
- 201 archivos CSV anchos → series agregadas (10s/1m/5m/1h) + quality.json. 67.141 puntos, 0 conflictos, rango 01–11 feb 2026.

### Funciones compartidas (`src/shared/`)
- Una sola capa de funciones puras calcula TODAS las cifras; dashboard y chat la llaman igual, así nunca divergen. Cada función recibe la serie y los `gaps`.
- `filtrarRango, valorEn, picoDelDia, kpis, compararDias, perfilTipico, detectarAnomalias, cobertura`; horas en America/Bogota fijo (-05:00); etiquetas de la métrica aisladas en `metric.ts`.
- Exclusión de vaciados (D2) demostrada: promedio del 08-feb con exclusión 2.741.460 vs sin exclusión 2.738.422. Verificado con `npm.cmd run test:shared`.
- Acceso a datos vía `GET /api/series?res=10s|1m|5m|1h` (no se infla el bundle del frontend).

### Copiloto
- Capa de proveedor intercambiable en `src/ai/`: `GeminiProvider` (function calling, timeout 8s, límite 2000 chars, fallback a reglas) y `RulesProvider` (enruta por keywords a la tool y redacta con plantilla).
- El modelo es un **enrutador + redactor**, no una calculadora: elige `{tool, args}`, el código ejecuta la tool sobre la fuente de verdad, y el modelo redacta el resultado agregado. Cada respuesta lleva `fuente` (modelo/respaldo) y `evidencia` (tool + args + result).
- Probado sin red: `node --experimental-strip-types src/ai/chat.test.ts` → 5/5 (pico 08-feb = 4.928.356 a las 15:25; comparar días +11,4%; cobertura; "¿cuántas tiendas hay?" declina sin inventar).

### Dashboard
- React + SVG propio (sin librería de charts): segmenta la serie y **corta la línea en cada hueco real** (nunca interpola). Banda de normalidad por día de semana, marca del pico, 4 KPIs.
- Abre por defecto en el último día con cobertura ≥60% (no en un día parcial).
- Copiloto cableado a `POST /api/chat`: muestra respuesta, badge de **fuente**, **evidencia**, y si llega `accionVista` mueve el tablero (irADia/filtrarRango/resaltarAnomalia) con un banner.
- P1 ya incluido: **modo guardia** (barre el día en ~30 s, play/pausa, 0.5×/1×/2×).
- **Hover** en la gráfica: tooltip con hora y valor exacto del punto más cercano (no interpola).
- **6 indicadores**: pico, valle, promedio, hora pico, cobertura y **vs. día típico** (desviación del promedio del día frente a la mediana del mismo día de semana; se oculta con "día único" cuando ese día de semana aparece una sola vez, para no afirmar una comparación inexistente).
- Las cifras de la UI salen de funciones puras que replican el contrato de `src/shared/` y aplican la exclusión de vaciados.

## Cómo correr
- Raíz: `npm install` (frontend) + `npm run build` genera el estático de Vercel.
- Verificación: `npm run test:shared` (KPIs + exclusión), `npm run test:chat` (chat end-to-end), `npm run typecheck`.
- Dev del frontend: en `frontend/`, `npm install` && `npm run dev` → http://localhost:3000 (proxy /api → :3001).
