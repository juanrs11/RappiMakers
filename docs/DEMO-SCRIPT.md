# Guion de demo — Pulso

URL: https://rappi-makers-frontend.vercel.app/
El copiloto se llama **Centinela**. Todo lo de abajo está **verificado contra producción**. Escribe el texto tal cual y verás la respuesta indicada; el dashboard se mueve según "El dashboard hace".

> **Fuente del chat:** hoy el badge dice **respaldo** (la API gratuita de Gemini está saturada, 503). Las cifras y la evidencia son idénticas con o sin modelo, porque el modelo nunca calcula. Estado real en vivo: **/api/ai-status**.

---

## La demo en 6 momentos (cubre todo)

### 1. El dashboard de un vistazo + los indicadores
- **Acción:** abre la app. En el selector de día, elige **2026-02-09**.
- **Qué se ve:** la curva del día, la banda de normalidad (sombra), y la fila de KPIs: pico, valle, promedio, hora pico, cobertura y **vs. día típico**.
- **Qué decir:** "Cada día tiene su forma. Arriba, seis indicadores. El más útil es **vs. día típico**: compara este día con el nivel normal del mismo día de semana. El 9 de febrero salió **▲ 8.0% sobre lo normal** (en verde)."

### 2. Hover — el valor exacto en cualquier punto
- **Acción:** pasa el cursor por la curva.
- **Qué se ve:** una guía vertical, un punto resaltado y un tooltip con la **hora** y el **valor exacto**.
- **Qué decir:** "No hay que adivinar: cualquier punto da su hora y su cifra exacta. El número sale de los datos, no de leer el eje."

### 3. Pregúntale al copiloto y mira cómo mueve el tablero  ← momento WOW
- **Escribe esto:** `¿Cuál fue el pico del 2026-02-06?`
- **Responde:** "El pico del 2026-02-06 fue **6.184.654** (índice de tiendas visibles), alcanzado a las **16:00**."
- **El dashboard hace:** salta al **6 de febrero** (acción `irADia`), con un banner "El copiloto movió el tablero al 2026-02-06". Es el pico más alto de toda la muestra.
- **Qué decir:** "El copiloto no calcula: eligió la herramienta `picoDelDia`, el código la ejecutó, y la cifra se muestra como evidencia. Y mueve el tablero al día que cité."
- **Nota:** el 6-feb es viernes y es el único viernes de la muestra, así que el indicador "vs. día típico" dirá **día único en la muestra** (no inventamos una comparación que no existe).

### 4. Resumen de un día — el chat y los KPIs coinciden
- **Escribe esto:** `dame un resumen del 2026-02-09`
- **Responde:** "En ese rango el índice de tiendas visibles promedió **3.077.171**, con un pico de **5.106.547** a las **16:40**. Cobertura: **100.0%**."
- **El dashboard hace:** filtra al **9 de febrero** (`filtrarRango`); los KPIs del panel coinciden con lo que dice el chat.
- **Qué decir:** "La misma cifra en el chat y en los KPIs, porque ambos usan las mismas funciones puras. Y el chat da el mismo pico que vimos."

### 5. Comparar dos días
- **Escribe esto:** `compara el 2026-02-05 con el 2026-02-08`
- **Responde:** "El 2026-02-08 estuvo **25.7% más bajo** que el 2026-02-05 en nivel del índice de tiendas visibles."
- **El dashboard hace:** filtra al **8 de febrero** (`filtrarRango`).
- **Qué decir:** "Elegí dos días con diferencia marcada: el 5 de los más altos, el 8 de los más bajos."

### 6. Honestidad con los datos — día incompleto y pregunta fuera de alcance
- **Escribe esto:** `¿qué pasó el 2026-02-11?`
- **Responde:** "...promedió **2.492.187**, con un pico de **5.688.704** a las **14:40**. Cobertura: **50.7%**."
- **Qué decir:** "El 11 solo tiene medio día. El chat **no lo esconde**: reporta cobertura 50.7% y los huecos se dibujan como cortes, nunca se rellenan."
- **Luego escribe:** `¿cuántas tiendas tiene Rappi?`
- **Responde:** "Puedo responder sobre el pico de un día, comparar dos días, la cobertura o un resumen de un rango. ¿Cuál te interesa?"
- **Qué decir:** "El dato es un *índice de tiendas visibles* en ventana móvil de 5 min, no el número de tiendas de Rappi. Si preguntan algo que la muestra no contiene, lo dice. Esa honestidad de datos es un criterio explícito del reto."

---

## Sobre los indicadores (por si preguntan)
- **vs. día típico:** promedio del día vs. promedio de las medianas horarias del mismo día de semana. Solo se muestra si hay **≥2 días** de ese día de semana; si no, dice "día único en la muestra". Días con comparación útil: 01 (▲7.6%), 02 (▼8.0%), 03 (▲2.3%), 08 (▼3.6%), 09 (▲8.0%), 10 (▼2.3%), 11 (▼23.9%). Únicos (sin comparación): 05, 06, 07.
- **Valle del rango:** es el mínimo real de la serie visible. En casi todos los días cae a ~2.000 a las **06:10**, que es el **reinicio del monitoreo** tras el corte nocturno, no un bajón de disponibilidad. Si alguien pregunta, dilo así: "el valle marca el arranque del monitoreo del día".

## Casos de respaldo (todos verificados, días completos 01–10)
- `pico del 2026-02-03` → 5.699.107 a las 15:50
- `pico del 2026-02-01` → 5.252.931 a las 17:00
- `cobertura del 2026-02-02` → 100.0%
- `resumen del 2026-02-10` → promedio 3.231.551, pico 5.750.419 a las 15:15, cobertura 100%

## Si Gemini revive (badge "modelo")
Abre `/api/ai-status`; si `gemini.httpStatus` = 200, repite cualquier caso: el badge dirá **modelo** y la redacción será del LLM (los números no cambian).

## Formato de fechas
Usa `YYYY-MM-DD` (ej. `2026-02-09`). También entiende "9 de febrero", pero el ISO es el más fiable.
