---
inclusion: always
---

# Reto RappiMakers 2026 (v6)

Si algo aquí contradice un prompt, steering o skill de la v5, manda este archivo.

## Qué se entrega (2,5 h)
1. App web desplegada en Vercel: dashboard de disponibilidad + chatbot semántico sobre esos datos.
2. Repositorio en GitHub.
3. Presentación: qué herramientas de AI se usaron, cómo y por qué.
4. Envío a andrey.vargas@rappi.com y lorena.alvarado@rappi.com, subject `AI Interns Prueba`. Lo envía la persona.

Criterio explícito: "Si no entendiste lo que construiste, no cuenta" y "queremos ver cómo piensan".

## Concepto ya elegido (no gastar tiempo en concept-and-wow)
**Pulso**: cómo respira la disponibilidad de tiendas a lo largo del día, con un copiloto que responde moviendo el dashboard. El chatbot es obligatorio; su diferencia es que controla la vista y cita la cifra que usó.

## Prioridades (se recorta de abajo hacia arriba)
- P0: pipeline de datos, serie temporal con filtro de fechas, KPIs, chat con herramientas deterministas, deploy público.
- P1: día vs. día típico, heatmap día x hora, chat que mueve la vista, huecos visibles.
- P2: feed de anomalías, visual de reloj 24 h, animaciones.

## Línea de tiempo
- 0:00-0:15 datos procesados (skill `data-pipeline`) y contratos
- 0:15-0:35 esqueleto desplegado (skill `deploy`). Se despliega temprano.
- 0:35-1:40 P0 y luego P1, designer / fullstack / ai-engineer en paralelo
- 1:40-2:05 reviewer: exactitud, móvil, URL pública
- 2:05-2:20 congelar. README, AI-USAGE, EXPLAIN, presentación
- 2:20-2:30 ensayo y envío

## Arquitectura y propiedad
- `frontend/**` designer: Vite + React, su propio package.json.
- `api/**` fullstack: funciones de Vercel. `api/chat.ts` es un wrapper delgado que importa de `src/ai/`.
- `src/ai/**` ai-engineer: prompt, herramientas, respaldo por reglas.
- `src/shared/**` fullstack: tipos y funciones puras. Dashboard y chat calculan con las mismas funciones para dar la misma cifra. El cliente puede filtrar y agregar solo con ellas.
- `data/**` fullstack. `vercel.json` y `tsconfig*.json` fullstack.
- `docs/**` de documentación viva: la escribe solo el orchestrator.

## Documentación viva
Cada especialista termina su reporte con tres líneas: cómo explicar lo hecho, qué alternativa descartó, y qué herramienta de AI usó para qué. El orchestrator las pasa de inmediato a `docs/EXPLAIN.md` y `docs/AI-USAGE.md`.

## Excepciones a la v5
- La app es web desplegada: la prueba en modo avión no aplica. El respaldo por reglas sí.
- Ninguna credencial del enunciado ni clave de API entra en prompts, código, commits o docs.
