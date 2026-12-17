# AI-USAGE — Qué herramientas de AI se usaron, cómo y por qué

> Documento vivo. Es uno de los entregables del reto.

## 1. AI dentro del producto (el copiloto)
- **Para qué**: traducir una pregunta en lenguaje natural a la herramienta determinista correcta y redactar la respuesta. El modelo **no calcula ni inventa cifras**.
- **Cómo**: capa de proveedor intercambiable en `src/ai/`.
  - Proveedor previsto: **Gemini** (function calling), con `GEMINI_API_KEY` y `GEMINI_MODEL` por variables de entorno.
  - **Respaldo por reglas**: sin API key, el mismo flujo funciona enrutando por palabras clave a la misma herramienta. Cada respuesta muestra si vino del **modelo** o del **respaldo** y su **evidencia** (herramienta + cifra).
- **Qué se le envía al modelo**: solo la pregunta y los resultados **agregados** de las herramientas. Nunca los CSV crudos.
- **Por qué así**: en un panel de operaciones la confianza en la cifra es lo primero; separar "quién calcula" (código determinista) de "quién redacta" (modelo) hace cada número auditable.
- Modelo gratuito con function calling: por defecto `gemini-2.0-flash` (free tier soporta function calling), override por `GEMINI_MODEL`; `gemini-1.5-flash` como alternativa. **Pendiente**: verificar en vivo en la doc oficial de Gemini el día del reto (el subagente no tuvo acceso a web).
- Protecciones de la llamada real: timeout 8 s, límite de entrada 2000 chars, validación de salida, y **fallback automático al respaldo por reglas** si falla o no hay key.

## 2. AI para construir el producto (proceso)
- Kiro CLI como orquestador + subagentes especializados con propiedad de carpetas separada:
  - **fullstack**: contratos TS, funciones puras `src/shared/`, `/api/series`, `api/chat.ts`, scripts de verificación.
  - **ai-engineer**: capa de proveedor Gemini (function calling) + respaldo por reglas, tests sin red.
  - **designer**: dashboard React + SVG propio (sin librería de charts), sistema de diseño, copiloto; crítica visual con capturas headless.
- Cada especialista calcula/dibuja con las mismas funciones puras, para que dashboard y chat nunca den cifras distintas.

## Límites y honestidad
- Hoy se demuestra con el respaldo por reglas (no hay key todavía). La llamada real a Gemini queda cableada y se activa poniendo la key en `.env` y en Vercel.
