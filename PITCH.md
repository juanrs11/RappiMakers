# PITCH — Pulso (RappiMakers 2026)

Se presenta a un equipo de tech. Léelo en voz alta; frases cortas.
URL: https://rappi-makers-frontend.vercel.app/ · Repo: https://github.com/juanrs11/RappiMakers

---

## Una línea
Pulso ayuda a operaciones de Rappi a ver cómo respira la disponibilidad de tiendas a lo largo del día, y a preguntarle al dashboard en lenguaje natural —a través de su copiloto **Centinela**— sin tener que calcular nada a mano.

---

## El momento WOW
Le escribes al copiloto **Centinela** "¿qué pasó el 2026-02-11?" y **el dashboard se mueve solo** a ese día, mientras la respuesta **cita la cifra exacta** que usó y de dónde salió. El modelo no calcula: elige la herramienta, el código da el número, y lo ves como evidencia.

---

## Guion por bloques (3 minutos)

| Bloque | Tiempo | Qué digo |
|---|---|---|
| Problema y usuario | 25 s | "Operaciones mira la disponibilidad de tiendas en tableros que no explican la forma del día ni dejan preguntar. Para comparar dos días hay que exportar y calcular a mano." |
| Solución y diferencial | 25 s | "Pulso hace tres cosas: dibuja el pulso del día con sus huecos reales y seis indicadores (incluido cuánto se desvía de un día típico), deja ver el valor exacto de cualquier punto al pasar el cursor, y trae un copiloto que responde moviendo el tablero y citando su cifra. El diferencial: el modelo nunca inventa números." |
| Demo en vivo | 90 s | Los 6 momentos de `docs/DEMO-SCRIPT.md`. Arranco por los indicadores y el hover, y llego pronto al WOW (el chat mueve el tablero). |
| Cómo usamos IA | 25 s | "El copiloto usa Gemini con function calling para elegir la herramienta y redactar. Si Gemini no está disponible, cae a un respaldo por reglas que da **las mismas cifras**. Hoy corre en respaldo; se ve en vivo en /api/ai-status." |
| Impacto y datos | 20 s | "Lo más valioso fue entender qué eran los datos: un índice de tiendas visibles en ventana móvil de 5 min, no un conteo de tiendas. Lo validamos con los 201 archivos." |
| Siguientes pasos | 15 s | "Con más tiempo: reconectar el modelo cuando la cuota lo permita, y añadir heatmap día×hora y señala-y-pregunta." |

---

## Guion de demo (6 momentos, verificados en producción)

1. **Indicadores** — abre en `2026-02-09`: KPIs + "vs. día típico" **▲ 8.0% sobre lo normal** (verde).
2. **Hover** — pasa el cursor por la curva: tooltip con hora y valor exacto de cada punto.
3. **Chat mueve el tablero (WOW)** — `¿Cuál fue el pico del 2026-02-06?` → "6.184.654 a las 16:00" y el tablero salta al 6-feb.
4. **Resumen** — `dame un resumen del 2026-02-09` → promedio 3.077.171; los KPIs coinciden.
5. **Comparar** — `compara el 2026-02-05 con el 2026-02-08` → "25.7% más bajo"; filtra al 8-feb.
6. **Honestidad** — `¿qué pasó el 2026-02-11?` → cobertura 50.7% (medio día); y `¿cuántas tiendas tiene Rappi?` → declina sin inventar.

Detalle completo, con qué decir en cada paso: **`docs/DEMO-SCRIPT.md`**.

---

## Cómo usamos IA (para el equipo de tech)
- **Dentro del producto:** Gemini (function calling) elige una de 4 herramientas deterministas y redacta a partir del resultado agregado. Nunca recibe la serie ni calcula. Fallback a reglas con las mismas tools.
- **Para construir:** Kiro CLI como orquestador + subagentes (fullstack, designer, ai-engineer) con propiedad de carpetas separada.
- **Honestidad:** cada respuesta muestra `fuente` (modelo/respaldo) y `evidencia` (tool + cifra). Hoy la demo corre en respaldo porque la API gratuita de Gemini está saturada (503); la key está bien configurada, comprobable en `/api/ai-status`.
- Detalle en `docs/AI-USAGE.md` y `docs/EXPLAIN.md`.

---

## Plan B (si la red o la app fallan en vivo)
1. La app ya corre en **respaldo por reglas**, así que no depende de internet para responder (los datos van embebidos). Si Gemini falla, no pasa nada: es el estado normal de hoy.
2. Si falla la URL pública: ten el repo clonado y corre local. El **dashboard** funciona con `npm install` + `npm run dev` en `frontend/` (http://localhost:3000) porque los datos van embebidos en el bundle. El **chat** necesita las funciones serverless: `npx vercel dev` desde la raíz las levanta. Para la demo, lo más simple es depender de la URL pública, que ya está verificada.
3. Frase para ganar tiempo si algo se traba: "Vamos con el respaldo determinista, que muestra el mismo flujo y las mismas cifras."
4. Opcional: graba un video de 60–90 s del flujo (Win + G) y guárdalo en `docs/demo/` como último respaldo.

---

## Preguntas probables del jurado
1. **¿Por qué operaciones y no un analista?** Porque operaciones necesita leer el día de un vistazo y preguntar sin exportar; un analista ya tiene sus notebooks.
2. **¿Qué hace la IA que no haría una regla simple?** Entiende la pregunta en lenguaje natural y la mapea a la herramienta correcta; la regla sola no generaliza a cómo preguntan las personas. Pero el cálculo siempre es determinista, no del modelo.
3. **¿Qué pasa si el modelo se equivoca?** Solo puede equivocarse eligiendo herramienta o redactando; el número sale del código y se muestra como evidencia, así que un error es visible y verificable. Si el modelo falla, el respaldo responde igual.
4. **¿Cómo escala?** Las funciones son puras y la serie está agregada; para más datos se mueve el cálculo a un endpoint con la serie en almacenamiento y se cachean los agregados.
5. **¿Qué harían con una semana más?** Reconectar el modelo de forma estable, heatmap día×hora, señala-y-pregunta (seleccionar un rango y preguntar "¿qué pasó aquí?"), y días gemelos.
6. **(Clave del reto) ¿Entienden sus datos?** Sí: es un índice de tiendas visibles en ventana móvil de 5 min. Lo dedujimos porque antes de cada corte nocturno el valor cae a ~0 en 5 min, justo como se vacía una suma móvil. Por eso excluimos ese vaciado de promedios y mínimos.
7. **¿Cómo calculan "vs. día típico" y por qué a veces no aparece?** Comparamos el promedio del día con el nivel normal del mismo día de semana (medianas por hora). Solo lo mostramos si hay al menos dos días de ese tipo en la muestra; jueves, viernes y sábado aparecen una sola vez, así que ahí decimos "día único" en vez de un 0% engañoso.

---

## Corte de 60 segundos (si recortan el tiempo)
"Pulso le deja a operaciones ver el pulso de la disponibilidad y preguntarle al tablero. Cada día trae indicadores como cuánto se desvía de un día típico, y al pasar el cursor da el valor exacto de cualquier punto. [Demo] Escribo 'pico del 6 de febrero' y el tablero salta a ese día citando 6.184.654 a las 16:00: el modelo elige la herramienta, el número lo da el código y se muestra como evidencia. Y si pregunto por un día incompleto, no lo esconde: dice cobertura 50.7%. Honesto con el dato: es un índice de tiendas visibles, no un conteo de tiendas."

---

## Lista del día de la demo
1. Abre `/api/ai-status` para ver el estado del modelo.
2. Abre la app y deja el tablero en el día por defecto.
3. Ten `docs/DEMO-SCRIPT.md` a mano con los 5 casos.
4. Navegador en pantalla completa (F11), zoom 100%.
5. Si presentas desde otro equipo: `git clone`, `npm install`, probar antes de subir.

---

## Correo de entrega (lo envías tú)
- **Para:** andrey.vargas@rappi.com, lorena.alvarado@rappi.com
- **Asunto:** `AI Interns Prueba`
- **Cuerpo propuesto:**

> Hola Andrey y Lorena,
>
> Les comparto mi entrega de la prueba de RappiMakers.
>
> **Pulso** es una web con un dashboard de disponibilidad de tiendas y un copiloto que responde preguntas moviendo el propio tablero y citando la cifra exacta que usó.
>
> - App desplegada: https://rappi-makers-frontend.vercel.app/
> - Repositorio: https://github.com/juanrs11/RappiMakers
>
> Sobre las herramientas de AI, cómo y por qué las usé: el detalle está en `docs/AI-USAGE.md` y `docs/EXPLAIN.md` del repo. En resumen, el copiloto usa Gemini (function calling) para elegir una herramienta determinista y redactar; el modelo nunca calcula ni inventa cifras, y cada respuesta muestra su fuente y su evidencia. Si el modelo no está disponible, cae a un respaldo por reglas que da los mismos números.
>
> Una nota honesta: al momento de la entrega la API gratuita de Gemini estaba saturada, así que la demo corre con el respaldo por reglas; el estado real del modelo se puede ver en https://rappi-makers-frontend.vercel.app/api/ai-status
>
> Quedo atenta/o a sus comentarios.
>
> Un saludo,
> [Tu nombre]

> Nota: ajusta el saludo y la firma. El reto no especifica adjuntos; con los dos enlaces basta. Revisa que el repo esté en público antes de enviar.
