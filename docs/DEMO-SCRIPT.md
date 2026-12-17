# Guion de demo — casos exactos para el chat de Pulso

URL: https://rappi-makers-frontend.vercel.app/
Todas las respuestas de abajo están **verificadas contra producción**. Escribe el texto tal cual (en "Escribe esto") y verás la respuesta indicada; el dashboard se moverá según "El dashboard hace".

> Nota de fuente: hoy el badge dirá **respaldo** porque la API gratuita de Gemini está saturada (503). Las cifras y la evidencia son idénticas con o sin modelo (el modelo nunca calcula). Puedes mostrar el estado real en vivo en **/api/ai-status**.

---

## Orden sugerido (cubre toda la funcionalidad en 5 pasos)

### 1. Pico de un día — mueve la vista a ese día
- **Escribe esto:** `¿Cuál fue el pico del 2026-02-06?`
- **Responde:** "El pico del 2026-02-06 fue **6.184.654** (índice de tiendas visibles), alcanzado a las **16:00**."
- **El dashboard hace:** salta al **6 de febrero** (acción `irADia`). El pico del día es el más alto de toda la muestra → buen "momento alto".
- **Qué decir:** "El copiloto no calcula: eligió la herramienta `picoDelDia`, el código la ejecutó sobre la fuente de verdad y la cifra se muestra como evidencia. Y además mueve el tablero al día que cité."

### 2. Resumen de un día — filtra la vista y muestra los 4 KPIs
- **Escribe esto:** `dame un resumen del 2026-02-05`
- **Responde:** "En ese rango el índice de tiendas visibles promedió **3.659.459**, con un pico de **6.089.141** a las **15:45**. Cobertura: **100.0%**."
- **El dashboard hace:** filtra al **5 de febrero** (acción `filtrarRango`); los KPIs del panel coinciden con los que cita el chat.
- **Qué decir:** "Misma cifra en el chat y en los KPIs del dashboard, porque ambos usan las mismas funciones puras."

### 3. Comparar dos días — filtra al segundo día
- **Escribe esto:** `compara el 2026-02-05 con el 2026-02-08`
- **Responde:** "El 2026-02-08 estuvo **25.7% más bajo** que el 2026-02-05 en nivel del índice de tiendas visibles."
- **El dashboard hace:** filtra al **8 de febrero** (acción `filtrarRango`).
- **Qué decir:** "Elegí dos días con diferencia marcada para que el delta sea claro: el 5 fue de los más altos, el 8 de los más bajos."

### 4. Cobertura / honestidad con los huecos — día incompleto
- **Escribe esto:** `¿qué pasó el 2026-02-11?`
- **Responde:** "En ese rango el índice de tiendas visibles promedió **2.492.187**, con un pico de **5.688.704** a las **14:40**. Cobertura: **50.7%**."
- **El dashboard hace:** filtra al **11 de febrero** (medio día de datos; se ve el corte).
- **Qué decir:** "Esto es clave: el 11 solo tenemos medio día. El chat **no lo esconde**: reporta cobertura 50.7% y no inventa lo que falta. Los huecos se dibujan como cortes, nunca se rellenan."

### 5. Pregunta fuera de alcance — el límite honesto
- **Escribe esto:** `¿cuántas tiendas tiene Rappi?`
- **Responde:** "Puedo responder sobre el pico de un día, comparar dos días, la cobertura o un resumen de un rango. ¿Cuál te interesa? (ej. 'pico del 2026-02-08')"
- **El dashboard hace:** nada (no hay cifra que citar).
- **Qué decir:** "El dato es un *índice de tiendas visibles* en ventana móvil de 5 min, no el número de tiendas de Rappi. Cuando preguntan algo que la muestra no contiene, el copiloto lo dice y sugiere una pregunta que sí puede responder. Eso es honestidad de datos, un criterio explícito del reto."

---

## Casos de respaldo (por si quieres variar)
Todos verificados; sustituye la fecha por cualquier día **del 2026-02-01 al 2026-02-10** (días completos, cobertura ~100%):
- `pico del 2026-02-03` → 5.699.107 a las 15:50
- `pico del 2026-02-01` → 5.252.931 a las 17:00 (pico más tardío, útil para hablar de "forma del día")
- `cobertura del 2026-02-02` → 100.0%
- `resumen del 2026-02-10` → promedio **3.231.551**, pico 5.750.419 a las 15:15, cobertura 100%

## Si quieres mostrar el modelo real (si Gemini revive)
1. Abre `/api/ai-status`. Si `gemini.httpStatus` = **200**, el modelo responde.
2. Repite cualquier caso: el badge dirá **modelo** y la redacción será del LLM (los números no cambian).

## Formato de fechas
- Usa siempre `YYYY-MM-DD` (ej. `2026-02-06`). También entiende "6 de febrero" / "feb 6", pero el formato ISO es el más fiable para la demo.
