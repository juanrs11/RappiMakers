# PLAN — Pulso (RappiMakers 2026)

## Reloj
- Inicio real: 10:48 (America/Bogota, vía Get-Date)
- Entrega: 12:00
- **Tiempo total de trabajo: ~72 min** (reescalado desde las 2,5 h del steering)

## Línea de tiempo reescalada
| Tramo | Min | Objetivo | Checkpoint |
|-------|-----|----------|------------|
| 10:48–10:55 | 7 | Datos ✅ + contratos (ARCHITECTURE.md) + lanzar especialistas | Contratos fijados |
| 10:55–11:08 | 13 | Esqueleto desplegado en Vercel (pide push/deploy) | URL pública viva |
| 11:08–11:42 | 34 | P0 completo en paralelo (pipeline✅, serie+filtro+KPIs, chat con tools+respaldo) | P0 en URL pública |
| 11:42–11:52 | 10 | P1 solo si P0 verificado (modo guardia → señala y pregunta → heatmap) + review | — |
| 11:52–12:00 | 8 | CONGELAR. README, EXPLAIN, AI-USAGE, pitch, verificación final | FINAL HANDOFF |

- **CORE-DONE**: 11:42 (P0 funcionando en URL pública)
- **FEATURE FREEZE**: 11:52
- **FINAL HANDOFF**: 12:00 (nunca después)

## Estado
- [x] Git init (branch main) + commit inicial local (ce3628b, 77 archivos, sin CSV crudos ni PDF)
- [x] Pipeline de datos: 201 archivos, 67.141 puntos, 0 conflictos, rango 01–11 feb
- [x] Hipótesis ventana móvil 5 min VALIDADA (ver DECISIONS)
- [x] Contratos ARCHITECTURE.md
- [ ] Esqueleto desplegado → **bloqueado: falta autorización de push/deploy**
- [x] P0 integrado y verde en local (build + typecheck + test:shared + test:chat)
- [x] Deploy público COMPLETO: frontend + `/api/series` + `/api/chat` → todos 200 en https://rappi-makers-frontend.vercel.app/
- [x] P0 verificado en URL pública (chat responde pico/comparación con evidencia, fuente y acciónVista)
- [~] P1: modo guardia hecho; faltan señala-y-pregunta y heatmap

## /api/chat 500 — RESUELTO
Causa raíz: el runtime serverless de Vercel no resuelve imports relativos con extensión `.ts` hacia `src/`. Fix aplicado: `api/chat.ts` reescrito como función AUTOCONTENIDA (espejo exacto de src/shared/series.ts + src/ai/rulesProvider.ts + tools.ts, sin ningún import a src/). Datos empaquetados vía `vercel.json functions.includeFiles`. Verificado en producción: pico 2026-02-08 = 4.928.356 @ 15:25 con evidencia y acciónVista.
Nota: esta versión usa SOLO el respaldo por reglas (se quitó el intento de Gemini para eliminar la dependencia de src/ai/). Reconectar Gemini cuando haya key = inline del GeminiProvider en api/chat.ts, mismo patrón.
- [ ] Entrega

## Requisitos → evidencia
| Req | Estado | Evidencia |
|-----|--------|-----------|
| Pipeline datos | ✅ | data/processed/quality.json, 0 conflictos |
| Serie + filtro fechas + huecos + KPIs | 🔧 | shared listo; UI en designer |
| Chat tools deterministas + evidencia + fuente | ✅ | api/chat.ts + src/ai, test:chat OK, fuente/evidencia |
| Deploy público Vercel | ⏳ | pendiente autorización push/deploy |
| Repo GitHub | ⏳ | pendiente autorización |
| Presentación AI (EXPLAIN/AI-USAGE) | 🔧 | en curso con reportes |

## Cut list (recorta de abajo hacia arriba)
1. P2 (días gemelos) — recortado por defecto
2. P1.7 heatmap día×hora
3. P1.6 señala y pregunta
4. P1.5 modo guardia
→ Núcleo intocable: P0 completo en URL pública.

## Supuestos
- Sin API key hoy → todo con respaldo por reglas usando las MISMAS tools. El usuario pondrá GEMINI_API_KEY en .env y Vercel cuando esté listo.
- Hora de entrega fija 12:00; no pasarse.

## Siguiente paso
Fijar contratos en docs/ARCHITECTURE.md y lanzar designer + fullstack + ai-engineer en paralelo.
