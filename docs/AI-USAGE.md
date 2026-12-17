# AI-USAGE — Qué herramientas de AI se usaron, cómo y por qué

> Documento vivo. Es uno de los entregables del reto.

## 1. AI dentro del producto (el copiloto)
- **Para qué**: traducir una pregunta en lenguaje natural a la herramienta determinista correcta y redactar la respuesta. El modelo **no calcula ni inventa cifras**.
- **Cómo**: el endpoint desplegado `api/chat.ts` intenta Gemini (function calling) si hay `GEMINI_API_KEY`, y cae al **respaldo por reglas** ante cualquier fallo o ausencia de key.
  - Con modelo: Gemini elige `{tool, args}` por function calling y redacta a partir del resultado agregado. `fuente:"modelo"`.
  - Respaldo: enrutado por palabras clave a la misma tool, redacción por plantilla. `fuente:"respaldo"`.
  - En ambos casos la UI muestra `fuente` y la `evidencia` (herramienta + cifra).
- **Qué se le envía al modelo**: solo la pregunta y los resultados **agregados** de las herramientas. Nunca los CSV crudos ni la serie.
- **Por qué así**: en un panel de operaciones la confianza en la cifra es lo primero; separar "quién calcula" (código determinista) de "quién redacta" (modelo) hace cada número auditable. Como el modelo no calcula, la cifra y la evidencia son idénticas con o sin key.
- Modelo gratuito con function calling: default **`gemini-3.8-flash`** (configurable con `GEMINI_MODEL`). Nota de campo: `gemini-2.0-flash` fue **retirado** por Google (404, recomienda 3.8); al día de la prueba varios modelos flash devolvían 503 por alta demanda. El diseño lo absorbe: ante 503/timeout cae al respaldo con las mismas cifras.
- Protecciones de la llamada real: timeout 8 s, límite de entrada 2000 chars, validación de salida (la tool debe estar en el catálogo), y **fallback automático al respaldo por reglas** si falla o no hay key.

## 2. AI para construir el producto (proceso)
- Kiro CLI como orquestador + subagentes especializados con propiedad de carpetas separada:
  - **fullstack**: contratos TS, funciones puras `src/shared/`, `/api/series`, `api/chat.ts`, scripts de verificación.
  - **ai-engineer**: capa de proveedor Gemini (function calling) + respaldo por reglas, tests sin red.
  - **designer**: dashboard React + SVG propio (sin librería de charts), sistema de diseño, copiloto; crítica visual con capturas headless.
- Cada especialista calcula/dibuja con las mismas funciones puras, para que dashboard y chat nunca den cifras distintas.

## Límites y honestidad
- **En producción (URL pública), el chat usa SOLO el respaldo por reglas.** Razón técnica: el runtime serverless de Vercel no resuelve imports con extensión `.ts` hacia `src/`, así que `api/chat.ts` se reescribió como función autocontenida que replica la lógica (mismas funciones puras, mismas tools, misma redacción) sin el proveedor Gemini.
- El `GeminiProvider` real sigue en `src/ai/` (con function calling, timeout, fallback) y se prueba sin red con `src/ai/chat.test.ts`. Para activarlo en producción hay que inlinear ese proveedor en `api/chat.ts` (mismo patrón que ya se aplicó) y poner `GEMINI_API_KEY` + `GEMINI_MODEL` en Vercel.
- El respaldo por reglas da exactamente las mismas cifras que el modelo daría (el modelo nunca calcula), así que la demostración es fiel: lo único que cambia con la key es la redacción en lenguaje natural, no los números ni la evidencia.
