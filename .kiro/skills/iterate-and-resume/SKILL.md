---
name: iterate-and-resume
description: Use when the project already has a PLAN.md with a Status, that is, a new session, a second sprint, user or mentor feedback, a change request, a pivot request or a change in the available time. Re-enters without repeating the kickoff, triages each request (bug, tweak, feature, pivot), sets a mini time budget and keeps git, docs and the cut list consistent.
---

# Retomar e iterar

No repitas el kickoff ni la elección de concepto: el proyecto ya tiene concepto y WOW.

## 1. Reentrada (5 minutos como máximo)
1. `Get-Date` y tiempo restante hasta el LÍMITE (o hasta la próxima entrega).
2. Lee `PLAN.md` (Estado y Siguiente paso exacto), `docs/BACKLOG.md`, `docs/DECISIONS.md` y `git log --oneline -15`.
3. `git status`. Si hay cambios manuales del equipo, no los pises (reglas de Git del equipo).
4. Ejecuta `npm run check` y `GET /api/health`. Si algo falla, eso va primero (skill `debug-protocol`).
5. Resume al usuario en 6 líneas: dónde estamos, qué funciona, qué falla, tiempo restante y propuesta.

## 2. Clasificar cada pedido
| Tipo | Cómo se trata |
|---|---|
| **Bug** | Skill `debug-protocol`. |
| **Ajuste** (texto, color, orden, un valor; no cambia contratos; máximo 10 min; un solo agente) | Se hace ya, se verifica y se hace commit. |
| **Función** (algo nuevo, o que cambia el contrato) | Mini plan: criterio de aceptación, dueño, archivos y coste en minutos. Se compara con el tiempo restante. Si no cabe, va al backlog. |
| **Pivote** (cambia usuario, problema o concepto) | Lo decide el usuario, no el agente. Presenta dos opciones con su coste: mantener el núcleo y cambiar el WOW, o rehacer. Después de NÚCLEO LISTO el concepto no cambia; solo el WOW y el pitch. |

## 3. Retroalimentación (mentores, jurado, compañeros, pruebas con usuarios)
Convierte cada comentario en una fila de `docs/BACKLOG.md` con valor (cuánto mejora los criterios de evaluación) y coste (minutos). Propón hacer solo 1 o 2 por ronda, las de mayor valor por minuto. El resto queda anotado. Lo que contradice el concepto se discute con el usuario; no se aplica en silencio.

## 4. Mini presupuesto adaptativo
No uses una duración fija ni una proporción rígida. Calcula el plan desde el tiempo restante R y el deadline real.
- Si R es muy corto (por ejemplo, menos de 20-25 minutos), evita nuevas funciones: arregla el flujo principal y prepara la entrega.
- Si R es intermedio, prioriza una función de alto valor solo si cabe junto con integración y entrega.
- Si R es amplio, reserva más tiempo para pruebas, robustez y pulido.
Protege siempre el tiempo de entrega exigido por el evento. Si el tiempo cambia, recalcula CORE-DONE, FEATURE FREEZE y FINAL HANDOFF con el tiempo restante, y actualiza PLAN.md.

## 5. Ejecutar
- Rama `iter/<n>-<tema>`, commit por cada tramo verificado (`feat:` o `fix:`), fusión a `main` solo con `npm run check` en verde y etiqueta `sprint<N>-ok` al cerrar.
- Si el cambio toca el contrato de API, pasa primero por el architect y actualiza `docs/ARCHITECTURE.md` en el mismo tramo. Si toca la identidad visual, actualiza `docs/DESIGN.md`.
- Al terminar cada iteración, pide al reviewer una pasada rápida (`git diff` contra la última etiqueta, máximo 15 líneas).
- Actualiza `docs/DECISIONS.md`, `docs/BACKLOG.md`, el Estado de `PLAN.md` y el `Siguiente paso exacto`.
- Si el cambio altera el WOW o el flujo, actualiza `PITCH.md`, las capturas de `docs/demo/` y el video de respaldo.
